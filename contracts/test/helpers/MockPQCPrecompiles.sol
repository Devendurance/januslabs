// SPDX-License-Identifier: MIT
pragma solidity 0.8.28;

/// @notice Test stand-in for pqcVerify at 0x...0a01. It does not implement
///         ML-DSA. It only returns true for triples the test generated with a
///         real qorechain pqc signature through FFI, so a made-up signature
///         can never pass.
contract MockPQCVerify {
    mapping(bytes32 => bool) public allowed;

    function allow(bytes calldata pubkey, bytes calldata signature, bytes calldata message) external {
        allowed[_key(pubkey, signature, message)] = true;
    }

    function pqcVerify(bytes calldata pubkey, bytes calldata signature, bytes calldata message)
        external
        view
        returns (bool)
    {
        return allowed[_key(pubkey, signature, message)];
    }

    function _key(bytes calldata pubkey, bytes calldata signature, bytes calldata message)
        internal
        pure
        returns (bytes32)
    {
        return keccak256(abi.encode(pubkey, signature, message));
    }
}

/// @notice Test stand-in for pqcKeyStatus at 0x...0a02.
contract MockPQCKeyStatus {
    struct Entry {
        bool registered;
        uint8 algorithmId;
        bytes pubkey;
        bool possessionProven;
    }

    mapping(address => Entry) internal entries;

    function set(address account, bool registered, uint8 algorithmId, bytes calldata pubkey, bool possessionProven)
        external
    {
        entries[account] = Entry({
            registered: registered, algorithmId: algorithmId, pubkey: pubkey, possessionProven: possessionProven
        });
    }

    function pqcKeyStatus(address account)
        external
        view
        returns (bool registered, uint8 algorithmId, bytes memory pubkey, bool possessionProven)
    {
        Entry storage e = entries[account];
        return (e.registered, e.algorithmId, e.pubkey, e.possessionProven);
    }
}
