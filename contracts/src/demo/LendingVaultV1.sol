// SPDX-License-Identifier: MIT
pragma solidity 0.8.28;

import {IERC20} from "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import {SafeERC20} from "@openzeppelin/contracts/token/ERC20/utils/SafeERC20.sol";
import {Initializable} from "@openzeppelin/contracts/proxy/utils/Initializable.sol";

/// @title LendingVaultV1
/// @notice Minimal demo lending vault behind a JanusProxy. Shares are 1:1 with
///         the demo asset. The interesting part is who can replace this code,
///         not the lending maths.
contract LendingVaultV1 is Initializable {
    using SafeERC20 for IERC20;

    IERC20 public asset;
    mapping(address => uint256) public shares;
    uint256 public totalShares;
    uint256 public totalAssets;

    event Deposit(address indexed account, uint256 amount);
    event Withdraw(address indexed account, uint256 amount);

    /// @custom:oz-upgrades-unsafe-allow constructor
    constructor() {
        _disableInitializers();
    }

    function initialize(address asset_) external initializer {
        require(asset_ != address(0), "asset=0");
        asset = IERC20(asset_);
    }

    function version() external pure virtual returns (string memory) {
        return "1.0.0";
    }

    function deposit(uint256 amount) external {
        require(amount != 0, "amount=0");
        asset.safeTransferFrom(msg.sender, address(this), amount);
        shares[msg.sender] += amount;
        totalShares += amount;
        totalAssets += amount;
        emit Deposit(msg.sender, amount);
    }

    function withdraw(uint256 shareAmount) external virtual {
        require(shareAmount != 0, "amount=0");
        require(shares[msg.sender] >= shareAmount, "insufficient shares");
        shares[msg.sender] -= shareAmount;
        totalShares -= shareAmount;
        totalAssets -= shareAmount;
        asset.safeTransfer(msg.sender, shareAmount);
        emit Withdraw(msg.sender, shareAmount);
    }
}
