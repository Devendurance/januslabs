// SPDX-License-Identifier: MIT
pragma solidity 0.8.28;

/// @title JanusDemoMultisig
/// @notice A small 2-of-3 Safe-style stand-in for the demo. It is explicitly not
///         a Safe and has none of Safe's modules, guards or UI protections. It
///         owns the proposer role so the drill can show a full classical
///         threshold compromise failing at JanusGate.
contract JanusDemoMultisig {
    error NotOwner();
    error UnknownTx();
    error AlreadyApproved();
    error AlreadyExecuted();
    error NotEnoughApprovals();
    error CallFailed();

    struct Transaction {
        address to;
        uint256 value;
        bytes data;
        bool executed;
        uint8 approvals;
    }

    address[3] public owners;
    uint8 public constant threshold = 2;

    Transaction[] public transactions;
    mapping(uint256 => mapping(address => bool)) public approvedBy;

    event Submitted(uint256 indexed txId, address indexed owner, address to, uint256 value);
    event Approved(uint256 indexed txId, address indexed owner, uint8 approvals);
    event Executed(uint256 indexed txId, address indexed owner);

    constructor(address[3] memory owners_) {
        for (uint256 i = 0; i < 3; i++) {
            require(owners_[i] != address(0), "owner=0");
            owners[i] = owners_[i];
        }
    }

    modifier onlyOwner() {
        if (!_isOwner(msg.sender)) revert NotOwner();
        _;
    }

    function submit(address to, uint256 value, bytes calldata data) external onlyOwner returns (uint256 txId) {
        txId = transactions.length;
        transactions.push(Transaction({to: to, value: value, data: data, executed: false, approvals: 0}));
        emit Submitted(txId, msg.sender, to, value);
        _approve(txId, msg.sender);
    }

    function approve(uint256 txId) external onlyOwner {
        _approve(txId, msg.sender);
    }

    function execute(uint256 txId) external onlyOwner {
        Transaction storage t = _tx(txId);
        if (t.executed) revert AlreadyExecuted();
        if (t.approvals < threshold) revert NotEnoughApprovals();

        t.executed = true;
        (bool ok,) = t.to.call{value: t.value}(t.data);
        if (!ok) revert CallFailed();
        emit Executed(txId, msg.sender);
    }

    function txCount() external view returns (uint256) {
        return transactions.length;
    }

    function _approve(uint256 txId, address owner) internal {
        Transaction storage t = _tx(txId);
        if (t.executed) revert AlreadyExecuted();
        if (approvedBy[txId][owner]) revert AlreadyApproved();
        approvedBy[txId][owner] = true;
        t.approvals += 1;
        emit Approved(txId, owner, t.approvals);
    }

    function _tx(uint256 txId) internal view returns (Transaction storage t) {
        if (txId >= transactions.length) revert UnknownTx();
        return transactions[txId];
    }

    function _isOwner(address account) internal view returns (bool) {
        return account == owners[0] || account == owners[1] || account == owners[2];
    }
}
