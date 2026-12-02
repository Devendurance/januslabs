// SPDX-License-Identifier: MIT
pragma solidity 0.8.28;

import {JanusTestBase} from "./JanusTestBase.sol";
import {JanusGate} from "../src/JanusGate.sol";
import {JanusProxy} from "../src/JanusProxy.sol";
import {LendingVaultV1} from "../src/demo/LendingVaultV1.sol";

/// @notice Rejection paths that the main matrix does not need but keep the gate
///         fail-closed and the coverage report honest.
contract JanusGateEdgesTest is JanusTestBase {
    function test_AddProxyRejectsAlreadyRegistered() public {
        vm.expectRevert(JanusGate.ProxyAlreadyRegistered.selector);
        gate.addProxy(address(proxy));
    }

    function test_AddProxyRejectsNonContract() public {
        vm.expectRevert(JanusGate.NotProxyContract.selector);
        gate.addProxy(attacker);
    }

    function test_AddProxyRejectsForeignAdmin() public {
        JanusProxy foreign = new JanusProxy(attacker, address(v1), "");
        vm.expectRevert(JanusGate.NotGateAdmin.selector);
        gate.addProxy(address(foreign));
    }

    function test_AddProxyRejectsImplementationWithoutCode() public {
        JanusProxy broken = new JanusProxy(address(gate), attacker, "");
        vm.expectRevert(JanusGate.ToImplHasNoCode.selector);
        gate.addProxy(address(broken));
    }

    function test_ProposeRejectsUnknownProxy() public {
        JanusGate.UpgradeIntent memory intent = _plainIntent(keccak256("unknown-proxy"));
        intent.proxy = attacker;
        vm.prank(proposer);
        vm.expectRevert(JanusGate.UnknownProxy.selector);
        gate.propose(intent);
    }

    function test_ProposeRejectsBadOpType() public {
        JanusGate.UpgradeIntent memory intent = _plainIntent(keccak256("bad-type"));
        intent.opType = 3;
        vm.prank(proposer);
        vm.expectRevert(JanusGate.BadOpType.selector);
        gate.propose(intent);
    }

    function test_ProposeRejectsBadInitDataHashForPlainUpgrade() public {
        JanusGate.UpgradeIntent memory intent = _plainIntent(keccak256("bad-init-hash"));
        intent.initDataHash = keccak256("not-empty");
        vm.prank(proposer);
        vm.expectRevert(JanusGate.BadInitDataHash.selector);
        gate.propose(intent);
    }

    function test_ProposeRejectsDuplicate() public {
        JanusGate.UpgradeIntent memory intent = _plainIntent(keccak256("dupe"));
        _propose(intent);
        vm.prank(proposer);
        vm.expectRevert(JanusGate.OpAlreadyExists.selector);
        gate.propose(intent);
    }

    function test_ProposeRejectsWrongNonce() public {
        JanusGate.UpgradeIntent memory intent = _plainIntent(keccak256("wrong-nonce"));
        intent.nonce = 7;
        vm.prank(proposer);
        vm.expectRevert(JanusGate.BadNonce.selector);
        gate.propose(intent);
    }

    function test_ProposeRejectsPastExpiry() public {
        JanusGate.UpgradeIntent memory intent = _plainIntent(keccak256("past"));
        intent.expiry = uint64(block.timestamp);
        vm.prank(proposer);
        vm.expectRevert(JanusGate.BadExpiry.selector);
        gate.propose(intent);
    }

    function test_ApproveUnknownOp() public {
        vm.expectRevert(JanusGate.UnknownOp.selector);
        gate.approve(keccak256("missing"), hex"01");
    }

    function test_ExecuteUnknownOp() public {
        vm.expectRevert(JanusGate.UnknownOp.selector);
        gate.execute(keccak256("missing"), "");
    }

    function test_VetoUnknownOp() public {
        vm.expectRevert(JanusGate.UnknownOp.selector);
        gate.veto(keccak256("missing"), hex"01");
    }

    function test_CancelStopsQueuedUpgrade() public {
        bytes32 opId = _propose(_plainIntent(keccak256("cancel")));
        vm.prank(proposer);
        gate.cancel(opId);

        vm.warp(block.timestamp + UPGRADE_DELAY + 1);
        vm.expectRevert(JanusGate.OpNotPending.selector);
        gate.execute(opId, "");
    }

    function test_CancelOnlyProposer() public {
        bytes32 opId = _propose(_plainIntent(keccak256("cancel-auth")));
        vm.prank(attacker);
        vm.expectRevert(JanusGate.NotProposer.selector);
        gate.cancel(opId);
    }

    function test_ExecuteRotationWithoutProposal() public {
        vm.expectRevert(JanusGate.NoPendingRotation.selector);
        gate.executeRotation();
    }

    function test_ExecuteRecoveryWithoutProposal() public {
        vm.expectRevert(JanusGate.NoPendingRecovery.selector);
        gate.executeRecovery();
    }

    function test_CancelRecoveryWithoutProposal() public {
        vm.expectRevert(JanusGate.NoPendingRecovery.selector);
        gate.cancelRecovery(hex"01");
    }

    function test_ConstructorRejectsZeroGuardian() public {
        vm.expectRevert(JanusGate.BadGuardian.selector);
        new JanusGate(
            proposer,
            address(0),
            keccak256("guardian"),
            recoveryGuardian,
            keccak256("recovery"),
            UPGRADE_DELAY,
            ROTATION_DELAY,
            RECOVERY_DELAY,
            MAX_TTL
        );
    }

    function test_ConstructorRejectsZeroDelay() public {
        vm.expectRevert(JanusGate.BadDelay.selector);
        new JanusGate(
            proposer,
            guardian,
            keccak256(guardianPubkey),
            recoveryGuardian,
            keccak256(recoveryPubkey),
            0,
            ROTATION_DELAY,
            RECOVERY_DELAY,
            MAX_TTL
        );
    }

    function test_AnyoneCanExecuteAfterApproval() public {
        address keeper = makeAddr("keeper");
        bytes32 opId = _propose(_plainIntent(keccak256("permissionless-execute")));
        gate.approve(opId, _approveSig(opId));
        vm.warp(block.timestamp + UPGRADE_DELAY + 1);

        vm.prank(keeper);
        gate.execute(opId, "");
        assertEq(proxy.implementation(), address(v2));
    }

    function test_NonceExhaustedFailsClosed() public {
        // nonces is the sixth declared storage variable, slot 5.
        bytes32 slot = keccak256(abi.encode(address(proxy), uint256(5)));
        vm.store(address(gate), slot, bytes32(uint256(type(uint64).max)));

        bytes32 opId = _propose(_plainIntent(keccak256("nonce-max")));
        _approveAndWait(opId);

        vm.expectRevert(JanusGate.NonceExhausted.selector);
        gate.execute(opId, "");
        assertEq(proxy.implementation(), address(v1));
    }

    function test_ProxyUsesEIP1967Slots() public {
        bytes32 implementationSlot = 0x360894a13ba1a3210667c828492db98dca3e2076cc3735a920a3ca505d382bbc;
        bytes32 adminSlot = 0xb53127684a568b3173ae13b9f8a6016e243e63b6e8ee1178d6a717850b5d6103;

        assertEq(address(uint160(uint256(vm.load(address(proxy), implementationSlot)))), address(v1));
        assertEq(address(uint160(uint256(vm.load(address(proxy), adminSlot)))), address(gate));

        bytes32 opId = _propose(_plainIntent(keccak256("eip1967")));
        _approveAndWait(opId);
        gate.execute(opId, "");
        assertEq(address(uint160(uint256(vm.load(address(proxy), implementationSlot)))), address(v2));
    }

    function test_GateOwnsNoFundsAndProxyHoldsTheAsset() public view {
        assertEq(address(gate).balance, 0);
        assertEq(address(proxy).balance, 0);
        assertEq(token.balanceOf(address(proxy)), 1_000 ether);
    }
}
