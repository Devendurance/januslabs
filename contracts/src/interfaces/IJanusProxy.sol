// SPDX-License-Identifier: MIT
pragma solidity 0.8.28;

/// @notice The only two calls JanusGate can make on a proxy.
interface IJanusProxy {
    function admin() external view returns (address);
    function implementation() external view returns (address);
    function upgradeToAndCall(address newImplementation, bytes calldata data) external;
}
