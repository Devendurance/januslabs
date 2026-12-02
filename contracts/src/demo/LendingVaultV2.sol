// SPDX-License-Identifier: MIT
pragma solidity 0.8.28;

import {IERC20} from "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import {SafeERC20} from "@openzeppelin/contracts/token/ERC20/utils/SafeERC20.sol";
import {LendingVaultV1} from "./LendingVaultV1.sol";

/// @title LendingVaultV2
/// @notice The legitimate upgrade. Appends storage only and adds a withdrawal
///         fee to a treasury address, so the drill can show the behaviour change.
contract LendingVaultV2 is LendingVaultV1 {
    using SafeERC20 for IERC20;

    uint256 public withdrawalFeeBps;
    address public feeRecipient;

    event WithdrawalFeeSet(uint256 bps, address recipient);

    function initializeV2(uint256 bps, address recipient) external reinitializer(2) {
        require(bps <= 1000, "fee too high");
        require(recipient != address(0), "recipient=0");
        withdrawalFeeBps = bps;
        feeRecipient = recipient;
        emit WithdrawalFeeSet(bps, recipient);
    }

    function version() external pure override returns (string memory) {
        return "2.0.0";
    }

    function withdraw(uint256 shareAmount) external override {
        require(shareAmount != 0, "amount=0");
        require(shares[msg.sender] >= shareAmount, "insufficient shares");

        shares[msg.sender] -= shareAmount;
        totalShares -= shareAmount;
        totalAssets -= shareAmount;

        uint256 fee = (shareAmount * withdrawalFeeBps) / 10_000;
        if (fee != 0) asset.safeTransfer(feeRecipient, fee);
        asset.safeTransfer(msg.sender, shareAmount - fee);
        emit Withdraw(msg.sender, shareAmount - fee);
    }
}
