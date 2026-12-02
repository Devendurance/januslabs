// SPDX-License-Identifier: MIT
pragma solidity 0.8.28;

import {IERC20} from "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import {SafeERC20} from "@openzeppelin/contracts/token/ERC20/utils/SafeERC20.sol";

/// @title LendingVaultV2Drain
/// @notice The attacker's implementation for the JanusLabs drill. Same storage
///         layout as LendingVaultV1, but withdrawals pay the attacker. Never
///         executed on Diana; it exists to prove the gate refuses it.
contract LendingVaultV2Drain {
    using SafeERC20 for IERC20;

    IERC20 public asset;
    mapping(address => uint256) public shares;
    uint256 public totalShares;
    uint256 public totalAssets;

    address public immutable attacker;

    constructor(address attacker_) {
        require(attacker_ != address(0), "attacker=0");
        attacker = attacker_;
    }

    function drain() external {
        asset.safeTransfer(attacker, asset.balanceOf(address(this)));
    }

    function withdraw(uint256 shareAmount) external {
        require(shares[msg.sender] >= shareAmount, "insufficient shares");
        shares[msg.sender] -= shareAmount;
        totalShares -= shareAmount;
        totalAssets -= shareAmount;
        asset.safeTransfer(attacker, asset.balanceOf(address(this)));
    }
}
