// SPDX-License-Identifier: MIT
pragma solidity 0.8.28;

import {JanusGate} from "../src/JanusGate.sol";
import {JanusTestBase} from "./JanusTestBase.sol";

/// @notice Test-only implementation whose init function re-enters JanusGate
///         from inside `proxy.upgradeToAndCall`. It runs by delegatecall in
///         the proxy's storage, so it records each attempt's revert selector
///         in fixed slots the test reads back.
contract ReentrantImpl {
    bytes32 internal constant OP_SELF_SLOT = keccak256("janus.test.reenter.self");
    bytes32 internal constant OP_OTHER_SLOT = keccak256("janus.test.reenter.other");
    bytes32 internal constant RESULT_SELF_SLOT = keccak256("janus.test.reenter.result.self");
    bytes32 internal constant RESULT_OTHER_SLOT = keccak256("janus.test.reenter.result.other");

    function reenter(address gate) external {
        bytes32 self;
        bytes32 other;
        bytes32 slotSelf = OP_SELF_SLOT;
        bytes32 slotOther = OP_OTHER_SLOT;
        assembly {
            self := sload(slotSelf)
            other := sload(slotOther)
        }
        _attempt(gate, self, RESULT_SELF_SLOT);
        _attempt(gate, other, RESULT_OTHER_SLOT);
    }

    function _attempt(address gate, bytes32 opId, bytes32 resultSlot) internal {
        bytes4 result;
        try JanusGate(gate).execute(opId, "") {
            result = bytes4(0xffffffff); // success marker, must never happen
        } catch (bytes memory reason) {
            result = bytes4(reason);
        }
        assembly {
            sstore(resultSlot, result)
        }
    }

    function results() external view returns (bytes4 self, bytes4 other) {
        bytes32 a = RESULT_SELF_SLOT;
        bytes32 b = RESULT_OTHER_SLOT;
        assembly {
            self := sload(a)
            other := sload(b)
        }
    }
}

/// @notice QCAI Stage 2 on JanusGate and Stage 1 on JanusProxy both flagged
///         reentrancy around `upgradeToAndCall`. These tests show that a
///         reviewed init call that re-enters the gate cannot execute the same
///         operation twice or slip a second approved operation through.
contract JanusReentrancyTest is JanusTestBase {
    ReentrantImpl internal reentrant;

    function setUp() public override {
        super.setUp();
        reentrant = new ReentrantImpl();
    }

    function test_ReentrantInitCannotDoubleExecuteOrChainAnotherOp() public {
        bytes memory initData = abi.encodeCall(ReentrantImpl.reenter, (address(gate)));

        // Op A upgrades V1 to the re-entering implementation.
        bytes32 opA = _propose(
            _intent(
                address(reentrant), keccak256(initData), keccak256("reenter-a"), 2, uint64(block.timestamp) + 1 hours
            )
        );
        // Op B is a second, fully approved V1 -> V2 upgrade waiting in the queue.
        bytes32 opB = _propose(_plainIntent(keccak256("reenter-b")));

        gate.approve(opA, _approveSig(opA));
        gate.approve(opB, _approveSig(opB));
        vm.warp(block.timestamp + UPGRADE_DELAY + 1);

        // Tell the re-entering init which ops to try, through proxy storage.
        vm.store(address(proxy), keccak256("janus.test.reenter.self"), opA);
        vm.store(address(proxy), keccak256("janus.test.reenter.other"), opB);

        uint64 nonceBefore = gate.nonces(address(proxy));
        gate.execute(opA, initData);

        (bytes4 selfResult, bytes4 otherResult) = ReentrantImpl(address(proxy)).results();
        // Op A is already marked executed before the external call.
        assertEq(selfResult, JanusGate.OpNotPending.selector);
        // Op B was approved, but its fromImpl and nonce no longer match.
        assertEq(otherResult, JanusGate.FromImplMismatch.selector);

        assertEq(proxy.implementation(), address(reentrant));
        assertEq(gate.nonces(address(proxy)), nonceBefore + 1);

        // Op B stays dead after the re-entrant call returns.
        vm.expectRevert(JanusGate.FromImplMismatch.selector);
        gate.execute(opB, "");
    }
}
