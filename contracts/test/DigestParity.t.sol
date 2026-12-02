// SPDX-License-Identifier: MIT
pragma solidity 0.8.28;

import {JanusTestBase} from "./JanusTestBase.sol";
import {JanusGate} from "../src/JanusGate.sol";

/// @notice The TS module in backend/src/lib/digest.js is the code the CLI uses.
///         This test proves it produces the same intent hash and digest as the
///         Solidity gate, byte for byte.
contract DigestParityTest is JanusTestBase {
    function test_IntentHashParityWithTypeScript() public {
        JanusGate.UpgradeIntent memory intent = JanusGate.UpgradeIntent({
            proxy: address(proxy),
            opType: 2,
            fromImpl: address(v1),
            fromCodehash: address(v1).codehash,
            toImpl: address(v2),
            toCodehash: address(v2).codehash,
            initDataHash: keccak256("init"),
            reviewHash: keccak256("review"),
            nonce: 3,
            expiry: 1_900_000_000
        });

        string memory objectKey = "janus-intent";
        string memory json = vm.serializeAddress(objectKey, "proxy", intent.proxy);
        json = vm.serializeUint(objectKey, "opType", intent.opType);
        json = vm.serializeAddress(objectKey, "fromImpl", intent.fromImpl);
        json = vm.serializeBytes32(objectKey, "fromCodehash", intent.fromCodehash);
        json = vm.serializeAddress(objectKey, "toImpl", intent.toImpl);
        json = vm.serializeBytes32(objectKey, "toCodehash", intent.toCodehash);
        json = vm.serializeBytes32(objectKey, "initDataHash", intent.initDataHash);
        json = vm.serializeBytes32(objectKey, "reviewHash", intent.reviewHash);
        json = vm.serializeUint(objectKey, "nonce", intent.nonce);
        json = vm.serializeUint(objectKey, "expiry", intent.expiry);

        string[] memory cmd = new string[](4);
        cmd[0] = "node";
        cmd[1] = "test/helpers/digest.mjs";
        cmd[2] = "intent";
        cmd[3] = vm.toString(bytes(json));
        bytes32 tsHash = abi.decode(vm.ffi(cmd), (bytes32));

        assertEq(tsHash, keccak256(abi.encode(intent)), "TS intent hash does not match Solidity");
    }

    function test_ActionDigestParityWithTypeScript() public {
        bytes32 opId = keccak256("parity-op");
        uint64 epoch = gate.guardianEpoch();

        string[] memory cmd = new string[](8);
        cmd[0] = "node";
        cmd[1] = "test/helpers/digest.mjs";
        cmd[2] = "digest";
        cmd[3] = vm.toString(block.chainid);
        cmd[4] = vm.toString(address(gate));
        cmd[5] = vm.toString(epoch);
        cmd[6] = vm.toString(uint256(gate.OP_UPGRADE_APPROVE()));
        cmd[7] = vm.toString(opId);
        bytes32 tsDigest = abi.decode(vm.ffi(cmd), (bytes32));

        assertEq(tsDigest, gate.digest(gate.OP_UPGRADE_APPROVE(), opId), "TS digest does not match Solidity");
    }
}
