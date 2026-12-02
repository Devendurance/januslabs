import { readFileSync } from 'node:fs';
import { randomBytes } from 'node:crypto';
import { hexToBytes, type Hex } from 'viem';
import { StargateClient } from '@cosmjs/stargate';
import {
  EthNativeSigner,
  buildRegisterPqcKeyMsg,
  fetchPqcStatus,
  getNetwork,
  isRegisteredPqcKey,
  openEvmWindowMsg,
  signProofOfPossession,
  unifiedAccountFromSeed,
  type EncodeObject,
  type PqcKeypair,
  type UnifiedAccount,
} from '@qorechain/sdk';
import { evmWindowStatus } from '@qorechain/evm';

export const NETWORK = getNetwork('testnet');
export const FEE = { amount: [{ denom: 'uqor', amount: '100000' }], gas: '800000' };

export interface LocalPqcKeypair {
  publicKey: Uint8Array;
  secretKey: Uint8Array;
}

export function loadClassicalAccount(keyFile: string, pqc?: LocalPqcKeypair): UnifiedAccount {
  const raw = readFileSync(keyFile, 'utf8').trim();
  if (!/^0x[0-9a-fA-F]{64}$/.test(raw)) throw new Error(`${keyFile} is not a 0x-prefixed 32-byte private key`);
  const seed = hexToBytes(raw as Hex);
  // The derived PQC half is unused when we override it; pass independent entropy.
  const account = unifiedAccountFromSeed(seed, { pqcSecret: randomBytes(32) });
  if (pqc) account.pqc = pqc as PqcKeypair;
  return account;
}

async function accountSequence(rest: string, address: string): Promise<{ accountNumber: bigint; sequence: bigint }> {
  const res = await fetch(`${rest}/cosmos/auth/v1beta1/accounts/${address}`);
  if (res.status === 404) throw new Error(`${address} does not exist on chain yet. Send it some test QOR first.`);
  if (!res.ok) throw new Error(`account query failed: HTTP ${res.status}`);
  const body = (await res.json()) as { account?: Record<string, unknown> };
  const acc = (body.account?.base_account ?? body.account ?? {}) as Record<string, string>;
  return { accountNumber: BigInt(acc.account_number ?? '0'), sequence: BigInt(acc.sequence ?? '0') };
}

export async function broadcast(account: UnifiedAccount, messages: EncodeObject[], mode: 'hybrid' | 'classical') {
  const { accountNumber, sequence } = await accountSequence(NETWORK.endpoints.rest, account.cosmos);
  const signer = new EthNativeSigner(account, { signMode: mode, rest: NETWORK.endpoints.rest });
  const transport = await StargateClient.connect(NETWORK.endpoints.rpc);
  try {
    return await signer.signAndBroadcast(transport, {
      chainId: NETWORK.chainId,
      accountNumber,
      sequence,
      fee: FEE,
      messages,
    });
  } finally {
    transport.disconnect();
  }
}

export async function registerPqcKey(account: UnifiedAccount, keypair: LocalPqcKeypair) {
  const proofOfPossession = signProofOfPossession({
    chainId: NETWORK.chainId,
    account: account.cosmos,
    keypair: keypair as PqcKeypair,
  });
  const msg = buildRegisterPqcKeyMsg(account.cosmos, {
    pqcKeypair: keypair as PqcKeypair,
    proofOfPossession,
  });
  const result = await broadcast(account, [msg], 'classical');
  return result;
}

export async function waitForRegistration(address: string, publicKey: Uint8Array, timeoutMs = 90_000) {
  const started = Date.now();
  let last;
  while (Date.now() - started < timeoutMs) {
    last = await fetchPqcStatus({ rest: NETWORK.endpoints.rest, address });
    if (last.registered) {
      return { status: last, matches: isRegisteredPqcKey(last, publicKey) };
    }
    await new Promise((resolve) => setTimeout(resolve, 3000));
  }
  return { status: last, matches: false };
}

export async function openWindow(params: {
  account: UnifiedAccount;
  blocks: bigint;
  maxTxs: bigint;
  maxValue: bigint;
  allowedTargets?: readonly `0x${string}`[];
}) {
  const msg = openEvmWindowMsg({
    sender: params.account.cosmos,
    blocks: params.blocks,
    maxTxs: params.maxTxs,
    maxValue: params.maxValue,
    ...(params.allowedTargets?.length ? { allowedTargets: params.allowedTargets } : {}),
  });
  return broadcast(params.account, [msg], 'hybrid');
}

export async function sendQor(account: UnifiedAccount, to: string, uqor: bigint) {
  const { accountNumber, sequence } = await accountSequence(NETWORK.endpoints.rest, account.cosmos);
  const signer = new EthNativeSigner(account, { signMode: 'hybrid', rest: NETWORK.endpoints.rest });
  const transport = await StargateClient.connect(NETWORK.endpoints.rpc);
  try {
    return await signer.bankSend(transport, to, [{ denom: 'uqor', amount: uqor.toString() }], {
      chainId: NETWORK.chainId,
      accountNumber,
      sequence,
      fee: FEE,
    });
  } finally {
    transport.disconnect();
  }
}

export async function windowStatus(address: string) {
  return evmWindowStatus({ rest: NETWORK.endpoints.rest, address });
}

export async function pqcStatus(address: string) {
  return fetchPqcStatus({ rest: NETWORK.endpoints.rest, address });
}
