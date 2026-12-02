import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import {
  createPublicClient,
  createWalletClient,
  defineChain,
  encodeFunctionData,
  http,
  keccak256,
  parseAbi,
  stringToHex,
  type Address,
  type Hex,
} from 'viem';
import { privateKeyToAccount } from 'viem/accounts';
import { PROJECT_ROOT, optionalEnv } from './lib/env.js';
import { upgradeIntentHash } from './lib/digest.js';
import { codeHash, evmClient, gateAddress, readOperation } from './lib/chain.js';

const RPC: string = optionalEnv('DIANA_EVM_RPC') ?? 'https://evm-testnet.qore.host';
const chain = defineChain({
  id: 9800,
  name: 'qorechain-diana',
  nativeCurrency: { name: 'QOR', symbol: 'QOR', decimals: 6 },
  rpcUrls: { default: { http: [RPC] } },
});
const publicClient = createPublicClient({ chain, transport: http(RPC, { timeout: 30_000 }) });
const GAS = 2_000_000n;
const GAS_PRICE = 250_000_000_000n;

const gateAbi = parseAbi([
  'struct UpgradeIntent { address proxy; uint8 opType; address fromImpl; bytes32 fromCodehash; address toImpl; bytes32 toCodehash; bytes32 initDataHash; bytes32 reviewHash; uint64 nonce; uint64 expiry; }',
  'function propose(UpgradeIntent intent) returns (bytes32)',
  'function operations(bytes32 opId) view returns (address proxy, uint8 opType, address fromImpl, bytes32 fromCodehash, address toImpl, bytes32 toCodehash, bytes32 initDataHash, bytes32 reviewHash, uint64 nonce, uint64 expiry, uint64 eta, uint64 approvedEpoch, bool exists, bool approved, bool executed, bool cancelled, bool vetoed)',
  'function nonces(address proxy) view returns (uint64)',
]);

const proxyAbi = parseAbi(['function implementation() view returns (address)']);
const multisigAbi = parseAbi([
  'function submit(address to, uint256 value, bytes data) returns (uint256)',
  'function approve(uint256 txId)',
  'function execute(uint256 txId)',
  'function txCount() view returns (uint256)',
]);

function wallet(role: string) {
  const key = readFileSync(resolve(process.env.HOME ?? '', `.janus/keys/${role}.key`), 'utf8').trim() as Hex;
  return createWalletClient({ account: privateKeyToAccount(key), chain, transport: http(RPC, { timeout: 30_000 }) });
}

async function main() {
  const d = JSON.parse(readFileSync(resolve(PROJECT_ROOT, 'contracts/deployments/diana.json'), 'utf8')) as {
    proxy: Address;
    gate: Address;
    vaultV2Drain: Address;
    multisig: Address;
  };
  const client = evmClient();
  const gate = gateAddress(d.gate);
  const impl = (await client.readContract({ address: d.proxy, abi: proxyAbi, functionName: 'implementation' })) as Address;
  const nonce = (await client.readContract({ address: gate, abi: gateAbi, functionName: 'nonces', args: [d.proxy] })) as bigint;
  const now = Math.floor(Date.now() / 1000);
  const intent = {
    proxy: d.proxy,
    opType: 1,
    fromImpl: impl,
    fromCodehash: await codeHash(client, impl),
    toImpl: d.vaultV2Drain,
    toCodehash: await codeHash(client, d.vaultV2Drain),
    initDataHash: keccak256('0x'),
    reviewHash: keccak256(stringToHex('JANUSLABS_LIVE_ATTACK')),
    nonce,
    expiry: BigInt(now + 82_800),
  };
  const opId = upgradeIntentHash(intent) as Hex;
  const proposeData = encodeFunctionData({ abi: gateAbi, functionName: 'propose', args: [intent] });
  const txId = (await client.readContract({ address: d.multisig, abi: multisigAbi, functionName: 'txCount' })) as bigint;

  const proposer = wallet('proposer');
  const ops = wallet('ops');
  const submitHash = await proposer.writeContract({
    address: d.multisig,
    abi: multisigAbi,
    functionName: 'submit',
    args: [gate, 0n, proposeData],
    gas: GAS,
    gasPrice: GAS_PRICE,
  });
  await publicClient.waitForTransactionReceipt({ hash: submitHash });
  const approveHash = await ops.writeContract({
    address: d.multisig,
    abi: multisigAbi,
    functionName: 'approve',
    args: [txId],
    gas: GAS,
    gasPrice: GAS_PRICE,
  });
  await publicClient.waitForTransactionReceipt({ hash: approveHash });
  const executeHash = await proposer.writeContract({
    address: d.multisig,
    abi: multisigAbi,
    functionName: 'execute',
    args: [txId],
    gas: GAS,
    gasPrice: GAS_PRICE,
  });
  const receipt = await publicClient.waitForTransactionReceipt({ hash: executeHash });
  const op = await readOperation(client, gate, opId);
  if (!op.exists) throw new Error('the live attack proposal did not land');

  const payload = {
    generatedAt: new Date().toISOString(),
    opId,
    intent,
    proxy: d.proxy,
    gate,
    multisig: d.multisig,
    txId: txId.toString(),
    submitTx: submitHash,
    approveTx: approveHash,
    executeTx: executeHash,
    blockNumber: receipt.blockNumber.toString(),
    note: 'A fresh drain proposal from the compromised 2-of-3 multisig. It is unapproved and pending. The /drill page can read-only simulate execute, a forged guardian approval and a direct proxy upgrade against it.',
  };
  const out = resolve(PROJECT_ROOT, 'web/src/data/live-attack.json');
  writeFileSync(out, `${JSON.stringify(payload, (_k, v) => (typeof v === 'bigint' ? v.toString() : v), 2)}\n`);
  console.log(`live attack proposed: ${opId}`);
  console.log(`block ${receipt.blockNumber}, execute tx ${executeHash}`);
  console.log(`written to ${out}`);
}

main().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
