// SPDX-License-Identifier: MIT
pragma solidity 0.8.28;

import {IQorePQC} from "../interfaces/IQorePQC.sol";

/// @title QorePQC
/// @notice Fail-closed wrappers around the QoreChain PQC precompiles.
/// @dev The precompiles are Diana-only. An inactive address returns success with
///      empty data, so both call success and return length are checked.
library QorePQC {
    address internal constant VERIFY = 0x0000000000000000000000000000000000000a01;
    address internal constant STATUS = 0x0000000000000000000000000000000000000a02;

    uint8 internal constant ML_DSA_87 = 1;
    uint256 internal constant PUBKEY_LENGTH = 2592;
    uint256 internal constant SIGNATURE_LENGTH = 4627;

    uint256 internal constant MIN_VERIFY_RETURN = 32;
    // bool, uint8, bytes offset, bool, plus the bytes length word for an empty key.
    uint256 internal constant MIN_STATUS_RETURN = 160;

    error PrecompileUnavailable();

    struct KeyStatus {
        address account;
        bool registered;
        uint8 algorithmId;
        bytes pubkey;
        bool possessionProven;
    }

    /// @notice Reads the key registry entry for an account. Reverts on an
    ///         unavailable or truncated precompile, never decodes empty data.
    function keyStatus(address account) internal view returns (KeyStatus memory ks) {
        (bool ok, bytes memory ret) = STATUS.staticcall(abi.encodeWithSelector(IQorePQC.pqcKeyStatus.selector, account));
        if (!ok || ret.length < MIN_STATUS_RETURN) revert PrecompileUnavailable();

        (bool registered, uint8 algorithmId, bytes memory pubkey, bool possessionProven) =
            abi.decode(ret, (bool, uint8, bytes, bool));

        ks = KeyStatus({
            account: account,
            registered: registered,
            algorithmId: algorithmId,
            pubkey: pubkey,
            possessionProven: possessionProven
        });
    }

    /// @notice Verifies an ML-DSA-87 signature over the exact message bytes.
    function verify(bytes memory pubkey, bytes calldata signature, bytes memory message) internal view returns (bool) {
        (bool ok, bytes memory ret) =
            VERIFY.staticcall(abi.encodeWithSelector(IQorePQC.pqcVerify.selector, pubkey, signature, message));
        if (!ok || ret.length < MIN_VERIFY_RETURN) revert PrecompileUnavailable();
        return abi.decode(ret, (bool));
    }
}
