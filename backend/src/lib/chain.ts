import { createPublicClient, http, keccak256, zeroHash, type Hex, type PublicClient } from 'viem';
import { optionalEnv } from './env.js';

export const PQ_VERIFY = '0x0000000000000000000000000000000000000a01' as const;
export const PQ_KEY_STATUS = '0x0000000000000000000000000000000000000a02' as const;

export const gateAbi = [
  {
    type: 'function',
    name: 'operations',
    stateMutability: 'view',
    inputs: [{ name: 'opId', type: 'bytes32' }],
    outputs: [
      { name: 'proxy', type: 'address' },
      { name: 'opType', type: 'uint8' },
      { name: 'fromImpl', type: 'address' },
      { name: 'fromCodehash', type: 'bytes32' },
      { name: 'toImpl', type: 'address' },
      { name: 'toCodehash', type: 'bytes32' },
      { name: 'initDataHash', type: 'bytes32' },
      { name: 'reviewHash', type: 'bytes32' },
      { name: 'nonce', type: 'uint64' },
      { name: 'expiry', type: 'uint64' },
      { name: 'eta', type: 'uint64' },
      { name: 'approvedEpoch', type: 'uint64' },
      { name: 'exists', type: 'bool' },
      { name: 'approved', type: 'bool' },
      { name: 'executed', type: 'bool' },
      { name: 'cancelled', type: 'bool' },
      { name: 'vetoed', type: 'bool' },
    ],
  },
  {
    type: 'function',
    name: 'digest',
    stateMutability: 'view',
    inputs: [{ name: 'action', type: 'uint8' }, { name: 'opHash', type: 'bytes32' }],
    outputs: [{ type: 'bytes32' }],
  },
  { type: 'function', name: 'guardian', stateMutability: 'view', inputs: [], outputs: [{ type: 'address' }] },
  { type: 'function', name: 'guardianEpoch', stateMutability: 'view', inputs: [], outputs: [{ type: 'uint64' }] },
  { type: 'function', name: 'guardianKeyHash', stateMutability: 'view', inputs: [], outputs: [{ type: 'bytes32' }] },
  { type: 'function', name: 'proposer', stateMutability: 'view', inputs: [], outputs: [{ type: 'address' }] },
  { type: 'function', name: 'upgradeDelay', stateMutability: 'view', inputs: [], outputs: [{ type: 'uint64' }] },
  { type: 'function', name: 'maxTtl', stateMutability: 'view', inputs: [], outputs: [{ type: 'uint64' }] },
] as const;

export const proxyAbi = [
  { type: 'function', name: 'implementation', stateMutability: 'view', inputs: [], outputs: [{ type: 'address' }] },
  { type: 'function', name: 'admin', stateMutability: 'view', inputs: [], outputs: [{ type: 'address' }] },
] as const;

export const keyStatusAbi = [
  {
    type: 'function',
    name: 'pqcKeyStatus',
    stateMutability: 'view',
    inputs: [{ name: 'account', type: 'address' }],
    outputs: [
      { name: 'registered', type: 'bool' },
      { name: 'algorithmId', type: 'uint8' },
      { name: 'pubkey', type: 'bytes' },
      { name: 'possessionProven', type: 'bool' },
    ],
  },
] as const;

export interface Operation {
  proxy: `0x${string}`;
  opType: number;
  fromImpl: `0x${string}`;
  fromCodehash: `0x${string}`;
  toImpl: `0x${string}`;
  toCodehash: `0x${string}`;
  initDataHash: `0x${string}`;
  reviewHash: `0x${string}`;
  nonce: bigint;
  expiry: bigint;
  eta: bigint;
  approvedEpoch: bigint;
  exists: boolean;
  approved: boolean;
  executed: boolean;
  cancelled: boolean;
  vetoed: boolean;
}

export interface KeyStatus {
  registered: boolean;
  algorithmId: number;
  pubkey: Hex;
  possessionProven: boolean;
}

export function evmClient(rpc = optionalEnv('DIANA_EVM_RPC')): PublicClient {
  return createPublicClient({ transport: http(rpc ?? 'https://evm-testnet.qore.host', { timeout: 30_000 }) });
}

export function gateAddress(explicit?: string): `0x${string}` {
  const value = explicit ?? optionalEnv('JANUS_GATE_ADDRESS');
  if (!value || !/^0x[0-9a-fA-F]{40}$/.test(value)) {
    throw new Error('Set JANUS_GATE_ADDRESS or pass --gate');
  }
  return value as `0x${string}`;
}

export async function readOperation(client: PublicClient, gate: `0x${string}`, opId: Hex): Promise<Operation> {
  const values = (await client.readContract({
    address: gate,
    abi: gateAbi,
    functionName: 'operations',
    args: [opId],
  })) as readonly unknown[];
  const [
    proxy,
    opType,
    fromImpl,
    fromCodehash,
    toImpl,
    toCodehash,
    initDataHash,
    reviewHash,
    nonce,
    expiry,
    eta,
    approvedEpoch,
    exists,
    approved,
    executed,
    cancelled,
    vetoed,
  ] = values as [
    `0x${string}`,
    number,
    `0x${string}`,
    `0x${string}`,
    `0x${string}`,
    `0x${string}`,
    `0x${string}`,
    `0x${string}`,
    bigint,
    bigint,
    bigint,
    bigint,
    boolean,
    boolean,
    boolean,
    boolean,
    boolean,
  ];
  return {
    proxy,
    opType: Number(opType),
    fromImpl,
    fromCodehash,
    toImpl,
    toCodehash,
    initDataHash,
    reviewHash,
    nonce,
    expiry,
    eta,
    approvedEpoch,
    exists,
    approved,
    executed,
    cancelled,
    vetoed,
  };
}

export async function readProxyImplementation(client: PublicClient, proxy: `0x${string}`): Promise<`0x${string}`> {
  return (await client.readContract({
    address: proxy,
    abi: proxyAbi,
    functionName: 'implementation',
  })) as `0x${string}`;
}

export async function readGateValue<T>(client: PublicClient, gate: `0x${string}`, functionName: 'guardian' | 'guardianEpoch' | 'guardianKeyHash' | 'proposer' | 'upgradeDelay' | 'maxTtl'): Promise<T> {
  return (await client.readContract({ address: gate, abi: gateAbi, functionName })) as T;
}

export async function readKeyStatus(client: PublicClient, account: `0x${string}`): Promise<KeyStatus> {
  const [registered, algorithmId, pubkey, possessionProven] = (await client.readContract({
    address: PQ_KEY_STATUS,
    abi: keyStatusAbi,
    functionName: 'pqcKeyStatus',
    args: [account],
  })) as [boolean, number, Hex, boolean];
  return { registered, algorithmId: Number(algorithmId), pubkey, possessionProven };
}

/** EIP-1052 code hash, zero for an address without code. */
export async function codeHash(client: PublicClient, address: `0x${string}`): Promise<`0x${string}`> {
  const code = await client.getCode({ address });
  if (!code || code === '0x') return zeroHash as `0x${string}`;
  return keccak256(code);
}
