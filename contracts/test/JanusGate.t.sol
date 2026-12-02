// SPDX-License-Identifier: MIT
pragma solidity 0.8.28;

import {JanusTestBase, IMockVerify} from "./JanusTestBase.sol";
import {JanusGate} from "../src/JanusGate.sol";
import {JanusProxy} from "../src/JanusProxy.sol";
import {LendingVaultV1} from "../src/demo/LendingVaultV1.sol";
import {LendingVaultV2} from "../src/demo/LendingVaultV2.sol";
import {QorePQC} from "../src/libraries/QorePQC.sol";

contract JanusGateTest is JanusTestBase {
    event UpgradeApproved(bytes32 indexed opId, uint64 guardianEpoch, bytes32 digest);
    event UpgradeExecuted(
        bytes32 indexed opId,
        address indexed proxy,
        address fromImpl,
        address toImpl,
        bytes32 toCodehash,
        bytes32 reviewHash
    );

    // ------------------------------------------------------------------- happy

    function test_LegitimateUpgrade() public {
        bytes32 reviewHash = keccak256("review-commit-1");
        JanusGate.UpgradeIntent memory intent = _plainIntent(reviewHash);
        bytes32 opId = _propose(intent);

        bytes memory sig = _approveSig(opId);
        vm.expectEmit(true, false, false, true, address(gate));
        emit UpgradeApproved(opId, 0, gate.digest(gate.OP_UPGRADE_APPROVE(), opId));
        gate.approve(opId, sig);

        vm.warp(block.timestamp + UPGRADE_DELAY + 1);
        vm.expectEmit(true, true, false, true, address(gate));
        emit UpgradeExecuted(opId, address(proxy), address(v1), address(v2), address(v2).codehash, reviewHash);
        gate.execute(opId, "");

        assertEq(proxy.implementation(), address(v2));
        assertEq(LendingVaultV2(address(proxy)).version(), "2.0.0");
        assertEq(gate.nonces(address(proxy)), 1);
    }

    function test_UpgradeAndCallChangesBehaviour() public {
        bytes32 opId = _propose(_v2Intent(keccak256("review-2")));
        _approveAndWait(opId);
        gate.execute(opId, _v2InitData());

        LendingVaultV2 vault = LendingVaultV2(address(proxy));
        assertEq(vault.version(), "2.0.0");
        assertEq(vault.withdrawalFeeBps(), 50);
        assertEq(vault.feeRecipient(), treasury);

        vm.prank(alice);
        vault.withdraw(100 ether);
        assertEq(token.balanceOf(treasury), 0.5 ether);
    }

    // -------------------------------------------------------- classical failure

    function test_ClassicalOnlyCompromiseIsRejected() public {
        bytes32 opId = _propose(_plainIntent(keccak256("evil")));
        uint256 aliceShares = LendingVaultV1(address(proxy)).shares(alice);
        uint256 vaultBalance = token.balanceOf(address(proxy));

        vm.warp(block.timestamp + UPGRADE_DELAY + 1);
        vm.expectRevert(JanusGate.NotApproved.selector);
        gate.execute(opId, "");

        assertEq(proxy.implementation(), address(v1));
        assertEq(LendingVaultV1(address(proxy)).shares(alice), aliceShares);
        assertEq(token.balanceOf(address(proxy)), vaultBalance);
    }

    function test_ForeignKeyIsRejected() public {
        bytes32 opId = _propose(_plainIntent(keccak256("foreign")));
        (bytes memory foreignSecret, bytes memory foreignPubkey) = _keygen(bytes32(uint256(99)));

        bytes32 d = gate.digest(gate.OP_UPGRADE_APPROVE(), opId);
        bytes memory message = gate.messageFor(d);
        bytes memory sig = _sign(foreignSecret, message);
        IMockVerify(VERIFY).allow(foreignPubkey, sig, message);

        vm.expectRevert(JanusGate.InvalidSignature.selector);
        gate.approve(opId, sig);
    }

    function test_GuardianNotRegistered() public {
        bytes32 opId = _propose(_plainIntent(keccak256("unregistered")));
        _setStatus(guardian, false, 1, guardianPubkey, true);
        bytes memory sig = _approveSig(opId);
        vm.expectRevert(JanusGate.GuardianNotRegistered.selector);
        gate.approve(opId, sig);
    }

    function test_GuardianWithoutPossessionProof() public {
        bytes32 opId = _propose(_plainIntent(keccak256("no-pop")));
        _setStatus(guardian, true, 1, guardianPubkey, false);
        bytes memory sig = _approveSig(opId);
        vm.expectRevert(JanusGate.GuardianNoPossessionProof.selector);
        gate.approve(opId, sig);
    }

    function test_WrongAlgorithmId() public {
        bytes32 opId = _propose(_plainIntent(keccak256("wrong-alg")));
        _setStatus(guardian, true, 2, guardianPubkey, true);
        bytes memory sig = _approveSig(opId);
        vm.expectRevert(JanusGate.GuardianWrongAlgorithm.selector);
        gate.approve(opId, sig);
    }

    function test_WrongPubkeyLength() public {
        bytes32 opId = _propose(_plainIntent(keccak256("short-key")));
        _setStatus(guardian, true, 1, hex"1234", true);
        bytes memory sig = _approveSig(opId);
        vm.expectRevert(JanusGate.GuardianWrongKeyLength.selector);
        gate.approve(opId, sig);
    }

    function test_WrongSignatureLength() public {
        bytes32 opId = _propose(_plainIntent(keccak256("short-sig")));
        vm.expectRevert(JanusGate.BadSignatureLength.selector);
        gate.approve(opId, hex"01");
    }

    function test_InvalidSignatureBytes() public {
        bytes32 opId = _propose(_plainIntent(keccak256("garbage-sig")));
        vm.expectRevert(JanusGate.InvalidSignature.selector);
        gate.approve(opId, new bytes(4627));
    }

    // --------------------------------------------------------------- intent binding

    function test_AlteredToCodehashRejected() public {
        JanusGate.UpgradeIntent memory intent = _plainIntent(keccak256("bad-codehash"));
        intent.toCodehash = address(drain).codehash;
        vm.prank(proposer);
        vm.expectRevert(JanusGate.ToCodehashMismatch.selector);
        gate.propose(intent);
    }

    function test_ToImplWithoutCodeRejected() public {
        JanusGate.UpgradeIntent memory intent = _plainIntent(keccak256("eoa-target"));
        intent.toImpl = attacker;
        intent.toCodehash = bytes32(uint256(0));
        vm.prank(proposer);
        vm.expectRevert(JanusGate.ToImplHasNoCode.selector);
        gate.propose(intent);
    }

    function test_CodeSwapAfterApprovalRejected() public {
        bytes32 opId = _propose(_plainIntent(keccak256("swap")));
        _approveAndWait(opId);
        // Same address, different runtime code. The approval is for the old hash.
        vm.etch(address(v2), address(drain).code);
        vm.expectRevert(JanusGate.ToCodehashMismatch.selector);
        gate.execute(opId, "");
    }

    function test_AlteredFromImplRejected() public {
        LendingVaultV1 other = new LendingVaultV1();
        JanusGate.UpgradeIntent memory intent = _plainIntent(keccak256("bad-from-impl"));
        intent.fromImpl = address(other);
        intent.fromCodehash = address(other).codehash;
        vm.prank(proposer);
        vm.expectRevert(JanusGate.FromImplMismatch.selector);
        gate.propose(intent);
    }

    function test_AlteredFromCodehashRejected() public {
        JanusGate.UpgradeIntent memory intent = _plainIntent(keccak256("bad-from-hash"));
        intent.fromCodehash = bytes32(uint256(1));
        vm.prank(proposer);
        vm.expectRevert(JanusGate.FromCodehashMismatch.selector);
        gate.propose(intent);
    }

    function test_StaleOperationAfterAnotherUpgradeRejected() public {
        bytes32 opA = _propose(_plainIntent(keccak256("first")));
        bytes32 opB = _propose(_plainIntent(keccak256("second")));
        _approveAndWait(opA);
        gate.approve(opB, _approveSig(opB));
        gate.execute(opA, "");

        vm.expectRevert(JanusGate.FromImplMismatch.selector);
        gate.execute(opB, "");
    }

    function test_AlteredInitDataRejected() public {
        bytes32 opId = _propose(_v2Intent(keccak256("init-data")));
        _approveAndWait(opId);
        vm.expectRevert(JanusGate.InitDataMismatch.selector);
        gate.execute(opId, abi.encodeCall(LendingVaultV2.initializeV2, (900, attacker)));
    }

    function test_WrongChainIdDigestRejected() public {
        bytes32 opId = _propose(_plainIntent(keccak256("wrong-chain")));
        bytes32 d = keccak256(
            abi.encode(
                gate.DOMAIN_TAG(), uint256(9999), address(gate), gate.guardianEpoch(), gate.OP_UPGRADE_APPROVE(), opId
            )
        );
        bytes memory message = gate.messageFor(d);
        bytes memory sig = _sign(guardianSecret, message);
        IMockVerify(VERIFY).allow(guardianPubkey, sig, message);

        vm.expectRevert(JanusGate.InvalidSignature.selector);
        gate.approve(opId, sig);
    }

    function test_WrongGateAddressDigestRejected() public {
        bytes32 opId = _propose(_plainIntent(keccak256("wrong-gate")));
        bytes32 d = keccak256(
            abi.encode(
                gate.DOMAIN_TAG(), block.chainid, attacker, gate.guardianEpoch(), gate.OP_UPGRADE_APPROVE(), opId
            )
        );
        bytes memory message = gate.messageFor(d);
        bytes memory sig = _sign(guardianSecret, message);
        IMockVerify(VERIFY).allow(guardianPubkey, sig, message);

        vm.expectRevert(JanusGate.InvalidSignature.selector);
        gate.approve(opId, sig);
    }

    // ------------------------------------------------------------------- replay

    function test_DoubleApprovalRejected() public {
        bytes32 opId = _propose(_plainIntent(keccak256("double-approve")));
        gate.approve(opId, _approveSig(opId));
        bytes memory second = _approveSig(opId);
        vm.expectRevert(JanusGate.AlreadyApproved.selector);
        gate.approve(opId, second);
    }

    function test_DoubleExecuteRejected() public {
        bytes32 opId = _propose(_plainIntent(keccak256("double-execute")));
        _approveAndWait(opId);
        gate.execute(opId, "");
        vm.expectRevert(JanusGate.OpNotPending.selector);
        gate.execute(opId, "");
    }

    function test_SignatureReusedForAnotherOpRejected() public {
        bytes32 opA = _propose(_plainIntent(keccak256("op-a")));
        bytes32 opB = _propose(_plainIntent(keccak256("op-b")));
        bytes memory sigA = _approveSig(opA);
        vm.expectRevert(JanusGate.InvalidSignature.selector);
        gate.approve(opB, sigA);
    }

    function test_ApprovalSignatureCannotBeVeto() public {
        bytes32 opId = _propose(_plainIntent(keccak256("approve-as-veto")));
        bytes memory sig = _approveSig(opId);
        vm.expectRevert(JanusGate.InvalidSignature.selector);
        gate.veto(opId, sig);
    }

    function test_NonceReuseAfterExecutionRejected() public {
        bytes32 opId = _propose(_plainIntent(keccak256("nonce")));
        _approveAndWait(opId);
        gate.execute(opId, "");

        JanusGate.UpgradeIntent memory intent = _plainIntent(keccak256("nonce-again"));
        intent.nonce = 0;
        vm.prank(proposer);
        vm.expectRevert(JanusGate.BadNonce.selector);
        gate.propose(intent);
    }

    // ---------------------------------------------------------------- time rules

    function test_ExpiredOperationRejected() public {
        uint64 expiry = uint64(block.timestamp) + 100;
        JanusGate.UpgradeIntent memory intent = _plainIntent(keccak256("expired"));
        intent.expiry = expiry;
        bytes32 opId = _propose(intent);
        bytes memory sig = _approveSig(opId);
        vm.warp(uint256(expiry) + 1);

        vm.expectRevert(JanusGate.OpExpired.selector);
        gate.approve(opId, sig);
    }

    function test_ExecutionAfterExpiryRejected() public {
        uint64 expiry = uint64(block.timestamp) + UPGRADE_DELAY + 10;
        JanusGate.UpgradeIntent memory intent = _plainIntent(keccak256("expired-exec"));
        intent.expiry = expiry;
        bytes32 opId = _propose(intent);
        gate.approve(opId, _approveSig(opId));
        vm.warp(uint256(expiry) + 1);

        vm.expectRevert(JanusGate.OpExpired.selector);
        gate.execute(opId, "");
    }

    function test_ExpiryBeyondMaxTtlRejected() public {
        JanusGate.UpgradeIntent memory intent = _plainIntent(keccak256("long-expiry"));
        intent.expiry = uint64(block.timestamp) + MAX_TTL + 1;
        vm.prank(proposer);
        vm.expectRevert(JanusGate.BadExpiry.selector);
        gate.propose(intent);
    }

    function test_DelayNotElapsedRejected() public {
        bytes32 opId = _propose(_plainIntent(keccak256("early")));
        gate.approve(opId, _approveSig(opId));
        vm.expectRevert(JanusGate.DelayNotElapsed.selector);
        gate.execute(opId, "");
    }

    // --------------------------------------------------------------- availability

    function test_PrecompileUnavailableFailsClosed() public {
        bytes32 opId = _propose(_plainIntent(keccak256("no-precompile")));
        bytes memory sig = _approveSig(opId);
        vm.etch(VERIFY, "");
        vm.expectRevert(QorePQC.PrecompileUnavailable.selector);
        gate.approve(opId, sig);
    }

    // ------------------------------------------------------------- proxy bypass

    function test_DirectProxyUpgradeRejected() public {
        vm.prank(attacker);
        vm.expectRevert(JanusProxy.NotAdmin.selector);
        proxy.upgradeToAndCall(address(drain), "");

        vm.prank(proposer);
        vm.expectRevert(JanusProxy.NotAdmin.selector);
        proxy.upgradeToAndCall(address(drain), "");
    }

    function test_AdminCannotCallThroughProxy() public {
        vm.prank(address(gate));
        vm.expectRevert(JanusProxy.NotAdmin.selector);
        LendingVaultV1(address(proxy)).asset();
    }

    // ------------------------------------------------------------------ rotation

    function test_RotationBumpsEpochAndInvalidatesApprovals() public {
        // A queued upgrade approved in epoch 0.
        bytes32 opId = _propose(_plainIntent(keccak256("pre-rotation")));
        bytes memory oldSig = _approveSig(opId);
        gate.approve(opId, oldSig);

        (address newGuardian, bytes memory newPubkey, bytes memory newSecret) = _newGuardian(bytes32(uint256(3)));
        JanusGate.RotationIntent memory ri = _rotation(newGuardian, keccak256(newPubkey));
        bytes memory sig = _rotationSig(ri);
        gate.proposeRotation(ri, sig);

        vm.warp(block.timestamp + ROTATION_DELAY + 1);
        gate.executeRotation();

        assertEq(gate.guardian(), newGuardian);
        assertEq(gate.guardianEpoch(), 1);
        assertEq(gate.rotationNonce(), 1);

        vm.warp(block.timestamp + UPGRADE_DELAY + 1);
        vm.expectRevert(JanusGate.NotApproved.selector);
        gate.execute(opId, "");

        // Old approval signature no longer works; the new key does.
        JanusGate.UpgradeIntent memory next = _plainIntent(keccak256("post-rotation"));
        bytes32 nextId = _propose(next);
        vm.expectRevert(JanusGate.InvalidSignature.selector);
        gate.approve(nextId, oldSig);

        bytes32 d = gate.digest(gate.OP_UPGRADE_APPROVE(), nextId);
        bytes memory message = gate.messageFor(d);
        bytes memory freshSig = _sign(newSecret, message);
        IMockVerify(VERIFY).allow(newPubkey, freshSig, message);
        gate.approve(nextId, freshSig);
    }

    function test_RotationToWrongKeyHashRejected() public {
        (address newGuardian, bytes memory newPubkey,) = _newGuardian(bytes32(uint256(4)));
        JanusGate.RotationIntent memory ri = _rotation(newGuardian, keccak256(newPubkey));
        ri.newKeyHash = keccak256("wrong");
        bytes memory sig = _rotationSig(ri);
        vm.expectRevert(JanusGate.GuardianKeyDrift.selector);
        gate.proposeRotation(ri, sig);
    }

    // --------------------------------------------------------------- registry drift

    function test_RegistryDriftRejected() public {
        bytes32 opId = _propose(_plainIntent(keccak256("drift")));
        (, bytes memory otherPubkey) = _keygen(bytes32(uint256(77)));
        _setStatus(guardian, true, 1, otherPubkey, true);
        bytes memory sig = _approveSig(opId);
        vm.expectRevert(JanusGate.GuardianKeyDrift.selector);
        gate.approve(opId, sig);
    }

    // ------------------------------------------------------------------ recovery

    function test_RecoveryCanBeCancelledByGuardian() public {
        (address newGuardian, bytes memory newPubkey,) = _newGuardian(bytes32(uint256(5)));
        JanusGate.RecoveryIntent memory ri = _recovery(newGuardian, keccak256(newPubkey));
        gate.proposeRecovery(ri, _recoverySig(ri));

        bytes32 intentHash = keccak256(abi.encode(ri));
        bytes32 d = gate.digest(gate.OP_CANCEL_RECOVERY(), intentHash);
        bytes memory cancelSig = _signDigest(guardianSecret, d);
        IMockVerify(VERIFY).allow(guardianPubkey, cancelSig, gate.messageFor(d));
        gate.cancelRecovery(cancelSig);

        (
            bytes32 storedHash,
            address storedGuardian,
            bytes32 storedKey,
            uint64 expiry,
            uint64 eta,
            bool exists,
            bool executed,
            bool cancelled
        ) = gate.pendingRecovery();
        assertEq(storedHash, intentHash);
        assertEq(storedGuardian, newGuardian);
        assertEq(storedKey, keccak256(newPubkey));
        assertGt(expiry, 0);
        assertGt(eta, 0);
        assertTrue(exists);
        assertFalse(executed);
        assertTrue(cancelled);

        vm.warp(block.timestamp + RECOVERY_DELAY + 1);
        vm.expectRevert(JanusGate.NoPendingRecovery.selector);
        gate.executeRecovery();
    }

    function test_RecoveryReplacesLostGuardian() public {
        (address newGuardian, bytes memory newPubkey,) = _newGuardian(bytes32(uint256(6)));
        JanusGate.RecoveryIntent memory ri = _recovery(newGuardian, keccak256(newPubkey));
        gate.proposeRecovery(ri, _recoverySig(ri));

        vm.warp(block.timestamp + RECOVERY_DELAY + 1);
        gate.executeRecovery();

        assertEq(gate.guardian(), newGuardian);
        assertEq(gate.guardianEpoch(), 1);
        assertEq(gate.recoveryNonce(), 1);
    }

    function test_ProposerCannotRecoverAlone() public {
        (address newGuardian, bytes memory newPubkey,) = _newGuardian(bytes32(uint256(7)));
        JanusGate.RecoveryIntent memory ri = _recovery(newGuardian, keccak256(newPubkey));
        bytes32 d = gate.digest(gate.OP_RECOVERY(), keccak256(abi.encode(ri)));
        bytes memory message = gate.messageFor(d);
        (bytes memory proposerKey,) = _keygen(bytes32(uint256(8)));
        bytes memory sig = _sign(proposerKey, message);
        IMockVerify(VERIFY).allow(guardianPubkey, sig, message);

        vm.expectRevert(JanusGate.InvalidSignature.selector);
        gate.proposeRecovery(ri, sig);

        // A valid recovery intent cannot execute before its delay either.
        gate.proposeRecovery(ri, _recoverySig(ri));
        vm.expectRevert(JanusGate.DelayNotElapsed.selector);
        gate.executeRecovery();
    }

    // --------------------------------------------------------------------- veto

    function test_GuardianVetoStopsUpgrade() public {
        bytes32 opId = _propose(_plainIntent(keccak256("veto")));
        gate.approve(opId, _approveSig(opId));
        gate.veto(opId, _vetoSig(opId));

        vm.warp(block.timestamp + UPGRADE_DELAY + 1);
        vm.expectRevert(JanusGate.OpNotPending.selector);
        gate.execute(opId, "");
    }

    // ------------------------------------------------------------------- fuzz

    function testFuzz_ReviewHashBindsApproval(bytes32 reviewA, bytes32 reviewB) public {
        vm.assume(reviewA != reviewB);
        bytes32 opA = _propose(_plainIntent(reviewA));
        bytes32 opB = _propose(_plainIntent(reviewB));
        assertTrue(opA != opB);

        bytes memory sigA = _approveSig(opA);
        vm.expectRevert(JanusGate.InvalidSignature.selector);
        gate.approve(opB, sigA);
    }

    function testFuzz_UnauthorizedProposerRejected(address caller) public {
        vm.assume(caller != proposer);
        JanusGate.UpgradeIntent memory intent = _plainIntent(keccak256("caller"));
        vm.prank(caller);
        vm.expectRevert(JanusGate.NotProposer.selector);
        gate.propose(intent);
    }

    // --------------------------------------------------------------- helpers

    function _newGuardian(bytes32 seed) internal returns (address account, bytes memory pubkey, bytes memory secret) {
        account = makeAddr(string(abi.encodePacked("newGuardian-", vm.toString(seed))));
        (secret, pubkey) = _keygen(seed);
        _setStatus(account, true, 1, pubkey, true);
    }

    function _rotation(address newGuardian, bytes32 newKeyHash)
        internal
        view
        returns (JanusGate.RotationIntent memory)
    {
        return JanusGate.RotationIntent({
            newGuardian: newGuardian,
            newKeyHash: newKeyHash,
            nonce: gate.rotationNonce(),
            expiry: uint64(block.timestamp) + MAX_TTL - 1
        });
    }

    function _rotationSig(JanusGate.RotationIntent memory ri) internal returns (bytes memory sig) {
        bytes32 d = gate.digest(gate.OP_ROTATE(), keccak256(abi.encode(ri)));
        sig = _signDigest(guardianSecret, d);
        IMockVerify(VERIFY).allow(guardianPubkey, sig, gate.messageFor(d));
    }

    function _recovery(address newGuardian, bytes32 newKeyHash)
        internal
        view
        returns (JanusGate.RecoveryIntent memory)
    {
        return JanusGate.RecoveryIntent({
            newGuardian: newGuardian,
            newKeyHash: newKeyHash,
            nonce: gate.recoveryNonce(),
            expiry: uint64(block.timestamp) + MAX_TTL - 1
        });
    }

    function _recoverySig(JanusGate.RecoveryIntent memory ri) internal returns (bytes memory sig) {
        bytes32 d = gate.digest(gate.OP_RECOVERY(), keccak256(abi.encode(ri)));
        sig = _signDigest(recoverySecret, d);
        IMockVerify(VERIFY).allow(recoveryPubkey, sig, gate.messageFor(d));
    }
}
