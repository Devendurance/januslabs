// SPDX-License-Identifier: MIT
pragma solidity =0.8.28;

// src/JanusProxy.sol

/// @title JanusProxy
/// @notice Minimal EIP-1967 proxy whose admin is fixed to JanusGate in the
///         constructor. The admin can only upgrade. Implementations have no
///         upgrade function, so there is no second path to the implementation.
contract JanusProxy {
    // bytes32(uint256(keccak256("eip1967.proxy.implementation")) - 1)
    bytes32 internal constant IMPLEMENTATION_SLOT = 0x360894a13ba1a3210667c828492db98dca3e2076cc3735a920a3ca505d382bbc;
    // bytes32(uint256(keccak256("eip1967.proxy.admin")) - 1)
    bytes32 internal constant ADMIN_SLOT = 0xb53127684a568b3173ae13b9f8a6016e243e63b6e8ee1178d6a717850b5d6103;

    error NotAdmin();
    error BadImplementation();

    event Upgraded(address indexed implementation);

    constructor(address admin_, address implementation_, bytes memory initData) {
        if (admin_ == address(0) || implementation_ == address(0)) revert BadImplementation();
        assembly {
            sstore(ADMIN_SLOT, admin_)
            sstore(IMPLEMENTATION_SLOT, implementation_)
        }
        if (initData.length != 0) {
            (bool ok, bytes memory ret) = implementation_.delegatecall(initData);
            if (!ok) _bubble(ret);
        }
        emit Upgraded(implementation_);
    }

    function admin() external view returns (address a) {
        assembly {
            a := sload(ADMIN_SLOT)
        }
    }

    function implementation() external view returns (address i) {
        assembly {
            i := sload(IMPLEMENTATION_SLOT)
        }
    }

    /// @notice Only the fixed JanusGate admin may call this. The gate re-checks
    ///         the full intent before it gets here.
    function upgradeToAndCall(address newImplementation, bytes calldata data) external {
        if (msg.sender != _admin()) revert NotAdmin();
        if (newImplementation.code.length == 0) revert BadImplementation();
        assembly {
            sstore(IMPLEMENTATION_SLOT, newImplementation)
        }
        if (data.length != 0) {
            (bool ok, bytes memory ret) = newImplementation.delegatecall(data);
            if (!ok) _bubble(ret);
        }
        emit Upgraded(newImplementation);
    }

    fallback() external payable {
        if (msg.sender == _admin()) revert NotAdmin();
        assembly {
            let impl := sload(IMPLEMENTATION_SLOT)
            calldatacopy(0, 0, calldatasize())
            let result := delegatecall(gas(), impl, 0, calldatasize(), 0, 0)
            returndatacopy(0, 0, returndatasize())
            switch result
            case 0 { revert(0, returndatasize()) }
            default { return(0, returndatasize()) }
        }
    }

    function _admin() internal view returns (address a) {
        assembly {
            a := sload(ADMIN_SLOT)
        }
    }

    function _bubble(bytes memory ret) internal pure {
        assembly {
            revert(add(ret, 32), mload(ret))
        }
    }
}
