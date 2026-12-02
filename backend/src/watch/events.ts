import { parseAbi } from 'viem';

export const gateEvents = parseAbi([
  'event ProxyRegistered(address indexed proxy, address indexed implementation)',
  'event UpgradeProposed(bytes32 indexed opId, address indexed proxy, address fromImpl, address toImpl, bytes32 toCodehash, bytes32 reviewHash, uint64 expiry, uint64 eta)',
  'event UpgradeApproved(bytes32 indexed opId, uint64 guardianEpoch, bytes32 digest)',
  'event UpgradeExecuted(bytes32 indexed opId, address indexed proxy, address fromImpl, address toImpl, bytes32 toCodehash, bytes32 reviewHash)',
  'event UpgradeCancelled(bytes32 indexed opId)',
  'event UpgradeVetoed(bytes32 indexed opId, uint64 guardianEpoch)',
  'event RotationProposed(bytes32 indexed intentHash, address indexed newGuardian, bytes32 newKeyHash, uint64 expiry, uint64 eta)',
  'event RotationExecuted(bytes32 indexed intentHash, address indexed oldGuardian, address indexed newGuardian, uint64 newEpoch)',
  'event RecoveryProposed(bytes32 indexed intentHash, address indexed newGuardian, bytes32 newKeyHash, uint64 expiry, uint64 eta)',
  'event RecoveryCancelled(bytes32 indexed intentHash, uint64 guardianEpoch)',
  'event RecoveryExecuted(bytes32 indexed intentHash, address indexed oldGuardian, address indexed newGuardian, uint64 newEpoch)',
]);
