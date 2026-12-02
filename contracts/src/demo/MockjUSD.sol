// SPDX-License-Identifier: MIT
pragma solidity 0.8.28;

import {ERC20} from "@openzeppelin/contracts/token/ERC20/ERC20.sol";

/// @notice Demo-only token for the JanusLabs drill. Has no value, is not a
///         stablecoin and is labelled jUSD in every UI.
contract MockjUSD is ERC20 {
    constructor(uint256 supply) ERC20("Janus Demo USD", "jUSD") {
        _mint(msg.sender, supply);
    }
}
