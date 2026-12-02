// SPDX-License-Identifier: MIT
pragma solidity =0.8.28;

// src/interfaces/IJanusProxy.sol

/// @notice The only two calls JanusGate can make on a proxy.
interface IJanusProxy {
    function admin() external view returns (address);
    function implementation() external view returns (address);
    function upgradeToAndCall(address newImplementation, bytes calldata data) external;
}

// src/interfaces/IQorePQC.sol

/// @notice The QoreChain PQC precompiles, as documented for Diana testnet.
interface IQorePQC {
    function pqcVerify(bytes calldata pubkey, bytes calldata signature, bytes calldata message)
        external
        view
        returns (bool valid);

    function pqcKeyStatus(address account)
        external
        view
        returns (bool registered, uint8 algorithmId, bytes memory pubkey, bool possessionProven);
}

// src/libraries/QorePQC.sol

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

// src/JanusGate.sol

/// @title JanusGate
/// @notice The only path that can upgrade a JanusProxy. An upgrade needs a
///         classical proposal, a public delay, and an ML-DSA-87 approval from a
///         guardian key loaded from QoreChain's registry and pinned here.
/// @dev Not upgradeable. Owns no funds. Configuration is fixed at deployment
///      except for the guardian key, which moves only through PQ-signed rotation
///      or recovery with its own delay.
contract JanusGate {
    // ---------------------------------------------------------------- constants

    bytes32 public constant DOMAIN_TAG = keccak256("JANUSLABS_UPGRADE_V1");

    uint8 public constant OP_UPGRADE_APPROVE = 1;
    uint8 public constant OP_VETO = 2;
    uint8 public constant OP_ROTATE = 3;
    uint8 public constant OP_RECOVERY = 4;
    uint8 public constant OP_CANCEL_RECOVERY = 5;

    uint8 public constant UPGRADE = 1;
    uint8 public constant UPGRADE_AND_CALL = 2;

    // ------------------------------------------------------------------- types

    struct UpgradeIntent {
        address proxy;
        uint8 opType;
        address fromImpl;
        bytes32 fromCodehash;
        address toImpl;
        bytes32 toCodehash;
        bytes32 initDataHash;
        bytes32 reviewHash;
        uint64 nonce;
        uint64 expiry;
    }

    struct Operation {
        address proxy;
        uint8 opType;
        address fromImpl;
        bytes32 fromCodehash;
        address toImpl;
        bytes32 toCodehash;
        bytes32 initDataHash;
        bytes32 reviewHash;
        uint64 nonce;
        uint64 expiry;
        uint64 eta;
        uint64 approvedEpoch;
        bool exists;
        bool approved;
        bool executed;
        bool cancelled;
        bool vetoed;
    }

    struct RotationIntent {
        address newGuardian;
        bytes32 newKeyHash;
        uint64 nonce;
        uint64 expiry;
    }

    struct PendingRotation {
        bytes32 intentHash;
        address newGuardian;
        bytes32 newKeyHash;
        uint64 expiry;
        uint64 eta;
        bool exists;
        bool executed;
    }

    struct RecoveryIntent {
        address newGuardian;
        bytes32 newKeyHash;
        uint64 nonce;
        uint64 expiry;
    }

    struct PendingRecovery {
        bytes32 intentHash;
        address newGuardian;
        bytes32 newKeyHash;
        uint64 expiry;
        uint64 eta;
        bool exists;
        bool executed;
        bool cancelled;
    }

    // ------------------------------------------------------------------ storage

    address public immutable proposer;
    address public immutable recoveryGuardian;

    uint64 public immutable upgradeDelay;
    uint64 public immutable rotationDelay;
    uint64 public immutable recoveryDelay;
    uint64 public immutable maxTtl;

    address public guardian;
    bytes32 public guardianKeyHash;
    bytes32 public recoveryKeyHash;
    uint64 public guardianEpoch;
    uint64 public rotationNonce;
    uint64 public recoveryNonce;

    mapping(address => bool) public isProxy;
    mapping(address => uint64) public nonces;
    mapping(bytes32 => Operation) internal _operations;

    PendingRotation public pendingRotation;
    PendingRecovery public pendingRecovery;

    // ------------------------------------------------------------------- events

    event ProxyRegistered(address indexed proxy, address indexed implementation);

    event UpgradeProposed(
        bytes32 indexed opId,
        address indexed proxy,
        address fromImpl,
        address toImpl,
        bytes32 toCodehash,
        bytes32 reviewHash,
        uint64 expiry,
        uint64 eta
    );
    event UpgradeApproved(bytes32 indexed opId, uint64 guardianEpoch, bytes32 digest);
    event UpgradeExecuted(
        bytes32 indexed opId,
        address indexed proxy,
        address fromImpl,
        address toImpl,
        bytes32 toCodehash,
        bytes32 reviewHash
    );
    event UpgradeCancelled(bytes32 indexed opId);
    event UpgradeVetoed(bytes32 indexed opId, uint64 guardianEpoch);

    event RotationProposed(
        bytes32 indexed intentHash, address indexed newGuardian, bytes32 newKeyHash, uint64 expiry, uint64 eta
    );
    event RotationExecuted(
        bytes32 indexed intentHash, address indexed oldGuardian, address indexed newGuardian, uint64 newEpoch
    );

    event RecoveryProposed(
        bytes32 indexed intentHash, address indexed newGuardian, bytes32 newKeyHash, uint64 expiry, uint64 eta
    );
    event RecoveryCancelled(bytes32 indexed intentHash, uint64 guardianEpoch);
    event RecoveryExecuted(
        bytes32 indexed intentHash, address indexed oldGuardian, address indexed newGuardian, uint64 newEpoch
    );

    // ------------------------------------------------------------------- errors

    error NotProposer();
    error UnknownProxy();
    error ProxyAlreadyRegistered();
    error NotProxyContract();
    error NotGateAdmin();
    error BadOpType();
    error BadNonce();
    error BadExpiry();
    error BadInitDataHash();
    error FromImplMismatch();
    error FromCodehashMismatch();
    error ToImplHasNoCode();
    error ToCodehashMismatch();
    error OpAlreadyExists();
    error UnknownOp();
    error AlreadyApproved();
    error OpNotPending();
    error OpExpired();
    error DelayNotElapsed();
    error NotApproved();
    error InvalidSignature();
    error BadSignatureLength();
    error GuardianNotRegistered();
    error GuardianWrongAlgorithm();
    error GuardianNoPossessionProof();
    error GuardianWrongKeyLength();
    error GuardianKeyDrift();
    error BadGuardian();
    error RotationPending();
    error NoPendingRotation();
    error NoPendingRecovery();
    error RecoveryPending();
    error InitDataMismatch();
    error BadDelay();
    error NonceExhausted();

    // -------------------------------------------------------------- constructor

    /// @dev The pinned hashes must be keccak256 of the ML-DSA-87 public keys
    ///      registered to the two guardian accounts. They are passed in so the
    ///      gate can deploy without calling the precompile in the constructor.
    ///      Every use validates the registry entry against the pin.
    constructor(
        address proposer_,
        address guardian_,
        bytes32 guardianKeyHash_,
        address recoveryGuardian_,
        bytes32 recoveryKeyHash_,
        uint64 upgradeDelay_,
        uint64 rotationDelay_,
        uint64 recoveryDelay_,
        uint64 maxTtl_
    ) {
        if (
            proposer_ == address(0) || guardian_ == address(0) || recoveryGuardian_ == address(0)
                || guardianKeyHash_ == bytes32(0) || recoveryKeyHash_ == bytes32(0)
        ) revert BadGuardian();
        if (
            upgradeDelay_ == 0 || rotationDelay_ == 0 || recoveryDelay_ == 0 || maxTtl_ < upgradeDelay_
                || maxTtl_ < rotationDelay_ || maxTtl_ < recoveryDelay_
        ) revert BadDelay();

        proposer = proposer_;
        guardian = guardian_;
        guardianKeyHash = guardianKeyHash_;
        recoveryGuardian = recoveryGuardian_;
        recoveryKeyHash = recoveryKeyHash_;
        upgradeDelay = upgradeDelay_;
        rotationDelay = rotationDelay_;
        recoveryDelay = recoveryDelay_;
        maxTtl = maxTtl_;
    }

    // --------------------------------------------------------------- proxy admin

    /// @notice Registers a proxy whose EIP-1967 admin is this gate. Permissionless
    ///         on purpose: a proxy that names this gate as admin already relies on
    ///         it, and no upgrade happens without the full PQ-approved lifecycle.
    function addProxy(address proxy) external {
        if (isProxy[proxy]) revert ProxyAlreadyRegistered();
        if (proxy.code.length == 0) revert NotProxyContract();
        if (IJanusProxy(proxy).admin() != address(this)) revert NotGateAdmin();
        address impl = IJanusProxy(proxy).implementation();
        if (impl == address(0) || impl.code.length == 0) revert ToImplHasNoCode();
        isProxy[proxy] = true;
        emit ProxyRegistered(proxy, impl);
    }

    // ------------------------------------------------------------------ propose

    /// @notice The classical proposer queues an upgrade intent. The code hashes
    ///         are checked against chain state now and again at execution.
    function propose(UpgradeIntent calldata intent) external returns (bytes32 opId) {
        if (msg.sender != proposer) revert NotProposer();
        if (!isProxy[intent.proxy]) revert UnknownProxy();
        if (intent.opType != UPGRADE && intent.opType != UPGRADE_AND_CALL) revert BadOpType();
        if (intent.nonce != nonces[intent.proxy]) revert BadNonce();
        if (intent.expiry <= block.timestamp || intent.expiry > block.timestamp + maxTtl) revert BadExpiry();
        if (intent.fromImpl.code.length == 0) revert FromCodehashMismatch();
        if (IJanusProxy(intent.proxy).implementation() != intent.fromImpl) revert FromImplMismatch();
        if (intent.fromImpl.codehash != intent.fromCodehash) revert FromCodehashMismatch();
        if (intent.toImpl == address(0) || intent.toImpl.code.length == 0) revert ToImplHasNoCode();
        if (intent.toImpl.codehash != intent.toCodehash) revert ToCodehashMismatch();
        if (intent.opType == UPGRADE && intent.initDataHash != keccak256("")) revert BadInitDataHash();

        opId = keccak256(abi.encode(intent));
        if (_operations[opId].exists) revert OpAlreadyExists();

        uint64 eta = uint64(block.timestamp) + upgradeDelay;
        Operation storage op = _operations[opId];
        op.proxy = intent.proxy;
        op.opType = intent.opType;
        op.fromImpl = intent.fromImpl;
        op.fromCodehash = intent.fromCodehash;
        op.toImpl = intent.toImpl;
        op.toCodehash = intent.toCodehash;
        op.initDataHash = intent.initDataHash;
        op.reviewHash = intent.reviewHash;
        op.nonce = intent.nonce;
        op.expiry = intent.expiry;
        op.eta = eta;
        op.exists = true;

        emit UpgradeProposed(
            opId, intent.proxy, intent.fromImpl, intent.toImpl, intent.toCodehash, intent.reviewHash, intent.expiry, eta
        );
    }

    // ------------------------------------------------------------------ approve

    /// @notice Anyone may relay the guardian's ML-DSA-87 approval. The key is
    ///         loaded from the registry, not from the caller.
    function approve(bytes32 opId, bytes calldata signature) external {
        Operation storage op = _operations[opId];
        if (!op.exists) revert UnknownOp();
        if (op.approved) revert AlreadyApproved();
        if (op.cancelled || op.vetoed || op.executed) revert OpNotPending();
        if (block.timestamp > op.expiry) revert OpExpired();

        bytes memory pubkey = _pinnedKey(guardian, guardianKeyHash);
        bytes32 d = digest(OP_UPGRADE_APPROVE, opId);
        _verify(pubkey, signature, d);

        op.approved = true;
        op.approvedEpoch = guardianEpoch;
        emit UpgradeApproved(opId, guardianEpoch, d);
    }

    // ------------------------------------------------------------------ execute

    /// @notice Upgrades the proxy after the delay. Re-checks the proxy state, both
    ///         code hashes and the init data against the approved intent.
    /// @dev Permissionless on purpose. The authorization is the guardian approval
    ///      bound to the exact intent plus the delay, not msg.sender. Restricting
    ///      the caller would add a liveness dependency without adding security.
    function execute(bytes32 opId, bytes calldata initData) external {
        Operation storage op = _operations[opId];
        if (!op.exists) revert UnknownOp();
        if (op.executed || op.cancelled || op.vetoed) revert OpNotPending();
        if (!op.approved || op.approvedEpoch != guardianEpoch) revert NotApproved();
        if (block.timestamp < op.eta) revert DelayNotElapsed();
        if (block.timestamp > op.expiry) revert OpExpired();

        if (IJanusProxy(op.proxy).implementation() != op.fromImpl) revert FromImplMismatch();
        if (op.fromImpl.code.length == 0 || op.fromImpl.codehash != op.fromCodehash) revert FromCodehashMismatch();
        if (op.toImpl.code.length == 0 || op.toImpl.codehash != op.toCodehash) revert ToCodehashMismatch();
        if (keccak256(initData) != op.initDataHash) revert InitDataMismatch();
        if (op.nonce == type(uint64).max) revert NonceExhausted();

        op.executed = true;
        nonces[op.proxy] = op.nonce + 1;
        IJanusProxy(op.proxy).upgradeToAndCall(op.toImpl, initData);

        emit UpgradeExecuted(opId, op.proxy, op.fromImpl, op.toImpl, op.toCodehash, op.reviewHash);
    }

    // ------------------------------------------------------------ cancel and veto

    function cancel(bytes32 opId) external {
        if (msg.sender != proposer) revert NotProposer();
        Operation storage op = _operations[opId];
        if (!op.exists) revert UnknownOp();
        if (op.executed || op.cancelled || op.vetoed) revert OpNotPending();
        op.cancelled = true;
        emit UpgradeCancelled(opId);
    }

    /// @notice The guardian can stop a queued upgrade with a PQ signature over the
    ///         veto action. A signature for an approval cannot be replayed here.
    function veto(bytes32 opId, bytes calldata signature) external {
        Operation storage op = _operations[opId];
        if (!op.exists) revert UnknownOp();
        if (op.executed || op.cancelled || op.vetoed) revert OpNotPending();
        if (block.timestamp > op.expiry) revert OpExpired();

        bytes memory pubkey = _pinnedKey(guardian, guardianKeyHash);
        bytes32 d = digest(OP_VETO, opId);
        _verify(pubkey, signature, d);

        op.vetoed = true;
        emit UpgradeVetoed(opId, guardianEpoch);
    }

    // ----------------------------------------------------------------- rotation

    /// @notice The current guardian PQ-signs a rotation to a new guardian account
    ///         and key. After the rotation delay anyone may execute it.
    function proposeRotation(RotationIntent calldata intent, bytes calldata signature) external {
        if (intent.nonce != rotationNonce) revert BadNonce();
        if (intent.expiry <= block.timestamp || intent.expiry > block.timestamp + maxTtl) revert BadExpiry();
        if (intent.newGuardian == address(0) || intent.newGuardian == guardian) revert BadGuardian();
        if (pendingRotation.exists && !pendingRotation.executed && block.timestamp <= pendingRotation.expiry) {
            revert RotationPending();
        }

        bytes32 intentHash = keccak256(abi.encode(intent));
        bytes32 d = digest(OP_ROTATE, intentHash);
        bytes memory pubkey = _pinnedKey(guardian, guardianKeyHash);
        _verify(pubkey, signature, d);
        _pinnedKey(intent.newGuardian, intent.newKeyHash);

        uint64 eta = uint64(block.timestamp) + rotationDelay;
        pendingRotation = PendingRotation({
            intentHash: intentHash,
            newGuardian: intent.newGuardian,
            newKeyHash: intent.newKeyHash,
            expiry: intent.expiry,
            eta: eta,
            exists: true,
            executed: false
        });

        emit RotationProposed(intentHash, intent.newGuardian, intent.newKeyHash, intent.expiry, eta);
    }

    /// @dev No call to untrusted code: the registry read is a staticcall and the
    ///      state changes are atomic, so there is no reentrancy path.
    function executeRotation() external {
        PendingRotation storage p = pendingRotation;
        if (!p.exists || p.executed) revert NoPendingRotation();
        if (block.timestamp < p.eta) revert DelayNotElapsed();
        if (block.timestamp > p.expiry) revert OpExpired();

        _pinnedKey(p.newGuardian, p.newKeyHash);
        if (rotationNonce == type(uint64).max) revert NonceExhausted();

        address oldGuardian = guardian;
        uint64 newEpoch = guardianEpoch + 1;
        p.executed = true;
        guardian = p.newGuardian;
        guardianKeyHash = p.newKeyHash;
        guardianEpoch = newEpoch;
        rotationNonce += 1;

        emit RotationExecuted(p.intentHash, oldGuardian, p.newGuardian, newEpoch);
    }

    // ----------------------------------------------------------------- recovery

    /// @notice The recovery guardian PQ-signs a recovery to a new guardian. The
    ///         current guardian can cancel during the public recovery delay.
    function proposeRecovery(RecoveryIntent calldata intent, bytes calldata signature) external {
        if (intent.nonce != recoveryNonce) revert BadNonce();
        if (intent.expiry <= block.timestamp || intent.expiry > block.timestamp + maxTtl) revert BadExpiry();
        if (intent.newGuardian == address(0) || intent.newGuardian == guardian) revert BadGuardian();
        if (
            pendingRecovery.exists && !pendingRecovery.executed && !pendingRecovery.cancelled
                && block.timestamp <= pendingRecovery.expiry
        ) revert RecoveryPending();

        bytes32 intentHash = keccak256(abi.encode(intent));
        bytes32 d = digest(OP_RECOVERY, intentHash);
        bytes memory pubkey = _pinnedKey(recoveryGuardian, recoveryKeyHash);
        _verify(pubkey, signature, d);
        _pinnedKey(intent.newGuardian, intent.newKeyHash);

        uint64 eta = uint64(block.timestamp) + recoveryDelay;
        pendingRecovery = PendingRecovery({
            intentHash: intentHash,
            newGuardian: intent.newGuardian,
            newKeyHash: intent.newKeyHash,
            expiry: intent.expiry,
            eta: eta,
            exists: true,
            executed: false,
            cancelled: false
        });

        emit RecoveryProposed(intentHash, intent.newGuardian, intent.newKeyHash, intent.expiry, eta);
    }

    function cancelRecovery(bytes calldata signature) external {
        PendingRecovery storage p = pendingRecovery;
        if (!p.exists || p.executed || p.cancelled) revert NoPendingRecovery();
        if (block.timestamp > p.expiry) revert OpExpired();

        bytes memory pubkey = _pinnedKey(guardian, guardianKeyHash);
        bytes32 d = digest(OP_CANCEL_RECOVERY, p.intentHash);
        _verify(pubkey, signature, d);

        p.cancelled = true;
        emit RecoveryCancelled(p.intentHash, guardianEpoch);
    }

    function executeRecovery() external {
        PendingRecovery storage p = pendingRecovery;
        if (!p.exists || p.executed || p.cancelled) revert NoPendingRecovery();
        if (block.timestamp < p.eta) revert DelayNotElapsed();
        if (block.timestamp > p.expiry) revert OpExpired();

        _pinnedKey(p.newGuardian, p.newKeyHash);
        if (recoveryNonce == type(uint64).max) revert NonceExhausted();

        address oldGuardian = guardian;
        uint64 newEpoch = guardianEpoch + 1;
        p.executed = true;
        guardian = p.newGuardian;
        guardianKeyHash = p.newKeyHash;
        guardianEpoch = newEpoch;
        recoveryNonce += 1;

        emit RecoveryExecuted(p.intentHash, oldGuardian, p.newGuardian, newEpoch);
    }

    /// @notice Full operation record. Same tuple as a public mapping getter.
    function operations(bytes32 opId) external view returns (Operation memory) {
        return _operations[opId];
    }

    // ------------------------------------------------------------------- digest

    /// @notice The digest the guardian signs, bound to chain, gate and epoch.
    function digest(uint8 action, bytes32 opHash) public view returns (bytes32) {
        return keccak256(abi.encode(DOMAIN_TAG, block.chainid, address(this), guardianEpoch, action, opHash));
    }

    /// @notice The exact 41 bytes passed to pqcVerify: "janus-v1:" + digest.
    function messageFor(bytes32 d) public pure returns (bytes memory) {
        return abi.encodePacked("janus-v1:", d);
    }

    // ----------------------------------------------------------------- internal

    function _registeredKey(address account) internal view returns (bytes memory pubkey) {
        QorePQC.KeyStatus memory ks = QorePQC.keyStatus(account);
        if (!ks.registered) revert GuardianNotRegistered();
        if (ks.algorithmId != QorePQC.ML_DSA_87) revert GuardianWrongAlgorithm();
        if (!ks.possessionProven) revert GuardianNoPossessionProof();
        if (ks.pubkey.length != QorePQC.PUBKEY_LENGTH) revert GuardianWrongKeyLength();
        return ks.pubkey;
    }

    function _pinnedKey(address account, bytes32 expectedHash) internal view returns (bytes memory pubkey) {
        pubkey = _registeredKey(account);
        if (keccak256(pubkey) != expectedHash) revert GuardianKeyDrift();
    }

    function _verify(bytes memory pubkey, bytes calldata signature, bytes32 d) internal view {
        if (signature.length != QorePQC.SIGNATURE_LENGTH) revert BadSignatureLength();
        if (!QorePQC.verify(pubkey, signature, messageFor(d))) revert InvalidSignature();
    }
}
