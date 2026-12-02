// SPDX-License-Identifier: MIT
pragma solidity 0.8.28;

import {Test} from "forge-std/Test.sol";
import {JanusGate} from "../src/JanusGate.sol";
import {JanusProxy} from "../src/JanusProxy.sol";
import {MockjUSD} from "../src/demo/MockjUSD.sol";
import {LendingVaultV1} from "../src/demo/LendingVaultV1.sol";
import {LendingVaultV2} from "../src/demo/LendingVaultV2.sol";
import {LendingVaultV2Drain} from "../src/demo/LendingVaultV2Drain.sol";
import {MockPQCVerify, MockPQCKeyStatus} from "./helpers/MockPQCPrecompiles.sol";

interface IMockVerify {
    function allow(bytes calldata pubkey, bytes calldata signature, bytes calldata message) external;
}

interface IMockStatus {
    function set(address account, bool registered, uint8 algorithmId, bytes calldata pubkey, bool possessionProven)
        external;
}

abstract contract JanusTestBase is Test {
    address internal constant VERIFY = 0x0000000000000000000000000000000000000a01;
    address internal constant STATUS = 0x0000000000000000000000000000000000000a02;

    uint64 internal constant UPGRADE_DELAY = 120;
    uint64 internal constant ROTATION_DELAY = 180;
    uint64 internal constant RECOVERY_DELAY = 300;
    uint64 internal constant MAX_TTL = 1 days;

    address internal proposer = makeAddr("proposer");
    address internal guardian = makeAddr("guardian");
    address internal recoveryGuardian = makeAddr("recoveryGuardian");
    address internal alice = makeAddr("alice");
    address internal attacker = makeAddr("attacker");
    address internal treasury = makeAddr("treasury");

    JanusGate internal gate;
    JanusProxy internal proxy;
    MockjUSD internal token;
    LendingVaultV1 internal v1;
    LendingVaultV2 internal v2;
    LendingVaultV2Drain internal drain;

    bytes internal guardianSecret;
    bytes internal guardianPubkey;
    bytes internal recoverySecret;
    bytes internal recoveryPubkey;

    function setUp() public virtual {
        vm.etch(VERIFY, address(new MockPQCVerify()).code);
        vm.etch(STATUS, address(new MockPQCKeyStatus()).code);

        (guardianSecret, guardianPubkey) = _keygen(bytes32(uint256(1)));
        (recoverySecret, recoveryPubkey) = _keygen(bytes32(uint256(2)));
        _setStatus(guardian, true, 1, guardianPubkey, true);
        _setStatus(recoveryGuardian, true, 1, recoveryPubkey, true);

        gate = new JanusGate(
            proposer,
            guardian,
            keccak256(guardianPubkey),
            recoveryGuardian,
            keccak256(recoveryPubkey),
            UPGRADE_DELAY,
            ROTATION_DELAY,
            RECOVERY_DELAY,
            MAX_TTL
        );

        token = new MockjUSD(1_000_000 ether);
        v1 = new LendingVaultV1();
        v2 = new LendingVaultV2();
        drain = new LendingVaultV2Drain(attacker);

        bytes memory initData = abi.encodeCall(LendingVaultV1.initialize, (address(token)));
        proxy = new JanusProxy(address(gate), address(v1), initData);
        gate.addProxy(address(proxy));

        token.transfer(alice, 10_000 ether);
        vm.startPrank(alice);
        token.approve(address(proxy), type(uint256).max);
        LendingVaultV1(address(proxy)).deposit(1_000 ether);
        vm.stopPrank();
    }

    // ---------------------------------------------------------------- fixtures

    function _keygen(bytes32 seed) internal returns (bytes memory secret, bytes memory pubkey) {
        string[] memory cmd = new string[](3);
        cmd[0] = "node";
        cmd[1] = "test/helpers/keygen.mjs";
        cmd[2] = vm.toString(seed);
        return abi.decode(vm.ffi(cmd), (bytes, bytes));
    }

    function _sign(bytes memory secret, bytes memory message) internal returns (bytes memory) {
        string[] memory cmd = new string[](4);
        cmd[0] = "node";
        cmd[1] = "test/helpers/sign.mjs";
        cmd[2] = vm.toString(secret);
        cmd[3] = vm.toString(message);
        // Foundry hex-decodes FFI stdout that starts with 0x, so this is the raw signature.
        return vm.ffi(cmd);
    }

    function _setStatus(address account, bool registered, uint8 algorithmId, bytes memory pubkey, bool pop) internal {
        IMockStatus(STATUS).set(account, registered, algorithmId, pubkey, pop);
    }

    // ----------------------------------------------------------------- intents

    function _intent(address toImpl, bytes32 initDataHash, bytes32 reviewHash, uint8 opType, uint64 expiry)
        internal
        view
        returns (JanusGate.UpgradeIntent memory)
    {
        address fromImpl = proxy.implementation();
        return JanusGate.UpgradeIntent({
            proxy: address(proxy),
            opType: opType,
            fromImpl: fromImpl,
            fromCodehash: fromImpl.codehash,
            toImpl: toImpl,
            toCodehash: toImpl.codehash,
            initDataHash: initDataHash,
            reviewHash: reviewHash,
            nonce: gate.nonces(address(proxy)),
            expiry: expiry
        });
    }

    function _plainIntent(bytes32 reviewHash) internal view returns (JanusGate.UpgradeIntent memory) {
        return _intent(address(v2), keccak256(""), reviewHash, 1, uint64(block.timestamp) + MAX_TTL - 1);
    }

    function _v2InitData() internal view returns (bytes memory) {
        return abi.encodeCall(LendingVaultV2.initializeV2, (50, treasury));
    }

    function _v2Intent(bytes32 reviewHash) internal view returns (JanusGate.UpgradeIntent memory) {
        return _intent(address(v2), keccak256(_v2InitData()), reviewHash, 2, uint64(block.timestamp) + MAX_TTL - 1);
    }

    function _propose(JanusGate.UpgradeIntent memory intent) internal returns (bytes32 opId) {
        vm.prank(proposer);
        return gate.propose(intent);
    }

    function _approveSig(bytes32 opId) internal returns (bytes memory sig) {
        bytes32 d = gate.digest(gate.OP_UPGRADE_APPROVE(), opId);
        bytes memory message = gate.messageFor(d);
        sig = _sign(guardianSecret, message);
        IMockVerify(VERIFY).allow(guardianPubkey, sig, message);
    }

    function _vetoSig(bytes32 opId) internal returns (bytes memory sig) {
        bytes32 d = gate.digest(gate.OP_VETO(), opId);
        bytes memory message = gate.messageFor(d);
        sig = _sign(guardianSecret, message);
        IMockVerify(VERIFY).allow(guardianPubkey, sig, message);
    }

    function _approveAndWait(bytes32 opId) internal {
        gate.approve(opId, _approveSig(opId));
        vm.warp(block.timestamp + UPGRADE_DELAY + 1);
    }

    function _signDigest(bytes memory secret, bytes32 d) internal returns (bytes memory sig) {
        bytes memory message = gate.messageFor(d);
        sig = _sign(secret, message);
        return sig;
    }
}
