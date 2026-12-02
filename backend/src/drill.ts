import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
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
import { mldsa87 } from '@qorechain/pqc';
import { PROJECT_ROOT, optionalEnv } from './lib/env.js';
import { ACTION, actionDigest, approvalMessage, intentFromOperation, upgradeIntentHash } from './lib/digest.js';
import { readKeyFile, resolvePassphrase } from './lib/keys.js';
import { evmClient, gateAddress, readOperation } from './lib/chain.js';
import { ML_DSA_87 } from './lib/algorithms.js';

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
  'function approve(bytes32 opId, bytes signature)',
  'function veto(bytes32 opId, bytes signature)',
  'function execute(bytes32 opId, bytes initData)',
  'function operations(bytes32 opId) view returns (address proxy, uint8 opType, address fromImpl, bytes32 fromCodehash, address toImpl, bytes32 toCodehash, bytes32 initDataHash, bytes32 reviewHash, uint64 nonce, uint64 expiry, uint64 eta, uint64 approvedEpoch, bool exists, bool approved, bool executed, bool cancelled, bool vetoed)',
  'function nonces(address proxy) view returns (uint64)',
  'function guardianEpoch() view returns (uint64)',
  'function isProxy(address proxy) view returns (bool)',
  'error NotApproved()',
  'error NotProposer()',
  'error InvalidSignature()',
  'error OpNotPending()',
  'error GuardianKeyDrift()',
]);

const proxyAbi = parseAbi([
  'function implementation() view returns (address)',
  'function admin() view returns (address)',
  'function upgradeToAndCall(address newImplementation, bytes data)',
  'error NotAdmin()',
]);

const multisigAbi = parseAbi([
  'function submit(address to, uint256 value, bytes data) returns (uint256)',
  'function approve(uint256 txId)',
  'function execute(uint256 txId)',
  'function txCount() view returns (uint256)',
  'function approvedBy(uint256 txId, address owner) view returns (bool)',
]);

interface Deployment {
  chainId: number;
  gate: Address;
  proxy: Address;
  vaultV1: Address;
  vaultV2: Address;
  vaultV2Drain: Address;
  token: Address;
  multisig: Address;
  guardian: Address;
  recoveryGuardian: Address;
}

interface Result {
  name: string;
  expected: string;
  observed: string;
  txHash?: Hex;
  status?: 'success' | 'reverted';
  block?: string;
}

function loadDeployment(): Deployment {
  return JSON.parse(readFileSync(resolve(PROJECT_ROOT, 'contracts/deployments/diana.json'), 'utf8')) as Deployment;
}

function wallet(role: string) {
  const path = resolve(process.env.HOME ?? '', `.janus/keys/${role}.key`);
  const key = readFileSync(path, 'utf8').trim() as Hex;
  return createWalletClient({ account: privateKeyToAccount(key), chain, transport: http(RPC, { timeout: 30_000 }) });
}

async function sendRevert(
  name: string,
  from: ReturnType<typeof wallet>,
  to: Address,
  data: Hex,
  abi: typeof gateAbi | typeof proxyAbi,
  functionName: string,
  args: readonly unknown[],
  expected: string,
): Promise<Result> {
  const sender = from.account!.address;
  let observed = 'simulation did not revert';
  try {
    await publicClient.simulateContract({ address: to, abi: abi as never, functionName: functionName as never, args: args as never, account: sender });
  } catch (error) {
    observed = revertName(error);
  }
  const hash = await from.sendTransaction({ to, data, gas: GAS, gasPrice: GAS_PRICE });
  const receipt = await publicClient.waitForTransactionReceipt({ hash });
  return { name, expected, observed, txHash: hash, status: receipt.status, block: receipt.blockNumber.toString() };
}

async function main() {
  const d = loadDeployment();
  const client = evmClient();
  const gate = gateAddress(d.gate);
  const attacker = wallet('attacker');
  const relayer = wallet('relayer');
  const ownerA = wallet('proposer');
  const ownerB = wallet('deployer');

  const impl = (await client.readContract({ address: d.proxy, abi: proxyAbi, functionName: 'implementation' })) as Address;
  const nonce = (await client.readContract({ address: gate, abi: gateAbi, functionName: 'nonces', args: [d.proxy] })) as bigint;
  const epoch = (await client.readContract({ address: gate, abi: gateAbi, functionName: 'guardianEpoch' })) as bigint;
  const vaultBalanceBefore = (await client.readContract({
    address: d.token,
    abi: parseAbi(['function balanceOf(address) view returns (uint256)']),
    functionName: 'balanceOf',
    args: [d.proxy],
  })) as bigint;

  const intent = {
    proxy: d.proxy,
    opType: 1,
    fromImpl: impl,
    fromCodehash: await codehash(impl),
    toImpl: d.vaultV2Drain,
    toCodehash: await codehash(d.vaultV2Drain),
    initDataHash: keccak256('0x'),
    reviewHash: keccak256(stringToHex('JANUSLABS_DRILL_ATTACK')),
    nonce,
    expiry: BigInt(Math.floor(Date.now() / 1000) + 3600),
  };
  const opId = upgradeIntentHash(intent) as Hex;
  const results: Result[] = [];

  // 1. The compromised 2-of-3 multisig proposes the drain implementation.
  const proposeData = encodeFunctionData({ abi: gateAbi, functionName: 'propose', args: [intent] });
  const txId = (await client.readContract({ address: d.multisig, abi: multisigAbi, functionName: 'txCount' })) as bigint;
  const submitHash = await ownerA.writeContract({
    address: d.multisig,
    abi: multisigAbi,
    functionName: 'submit',
    args: [gate, 0n, proposeData],
    gas: GAS,
    gasPrice: GAS_PRICE,
  });
  const submitReceipt = await publicClient.waitForTransactionReceipt({ hash: submitHash });
  const approveHash = await ownerB.writeContract({
    address: d.multisig,
    abi: multisigAbi,
    functionName: 'approve',
    args: [txId],
    gas: GAS,
    gasPrice: GAS_PRICE,
  });
  await publicClient.waitForTransactionReceipt({ hash: approveHash });
  const proposeHash = await ownerA.writeContract({
    address: d.multisig,
    abi: multisigAbi,
    functionName: 'execute',
    args: [txId],
    gas: GAS,
    gasPrice: GAS_PRICE,
  });
  const proposeReceipt = await publicClient.waitForTransactionReceipt({ hash: proposeHash });
  const op = await readOperation(client, gate, opId);
  results.push({
    name: 'compromised multisig proposes drain upgrade',
    expected: 'proposal accepted, no approval',
    observed: op.exists ? 'UpgradeProposed' : 'missing operation',
    txHash: proposeHash,
    status: proposeReceipt.status,
    block: proposeReceipt.blockNumber.toString(),
  });
  if (!op.exists) throw new Error('proposal did not land');

  // 2. Classical-only execution: the attacker calls execute with no guardian approval.
  results.push(
    await sendRevert(
      'classical-only execute',
      attacker,
      gate,
      encodeFunctionData({ abi: gateAbi, functionName: 'execute', args: [opId, '0x'] }),
      gateAbi,
      'execute',
      [opId, '0x'],
      'NotApproved',
    ),
  );

  // 3. Foreign ML-DSA key signs a valid signature over the right digest.
  const foreign = mldsa87.keygen();
  const digest = actionDigest({ chainId: 9800, gate, guardianEpoch: epoch, action: ACTION.APPROVE, opHash: opId });
  const foreignSig = mldsa87.sign(foreign.secretKey, approvalMessage(digest));
  results.push(
    await sendRevert(
      'foreign guardian key approve',
      attacker,
      gate,
      encodeFunctionData({ abi: gateAbi, functionName: 'approve', args: [opId, `0x${Buffer.from(foreignSig).toString('hex')}`] }),
      gateAbi,
      'approve',
      [opId, `0x${Buffer.from(foreignSig).toString('hex')}`],
      'InvalidSignature',
    ),
  );

  // 4. The real guardian signs a different intent (altered review hash). The signature is real, the binding is wrong.
  const guardian = readKeyFile(resolve(process.env.HOME ?? '', '.janus/guardian/guardian.json'), resolvePassphrase());
  const altered = upgradeIntentHash({ ...intent, reviewHash: keccak256(stringToHex('ALTERED_INTENT')) }) as Hex;
  const alteredDigest = actionDigest({ chainId: 9800, gate, guardianEpoch: epoch, action: ACTION.APPROVE, opHash: altered });
  const alteredSig = mldsa87.sign(guardian.secretKey, approvalMessage(alteredDigest));
  const alteredHex = `0x${Buffer.from(alteredSig).toString('hex')}` as Hex;
  results.push(
    await sendRevert(
      'guardian signature over an altered intent',
      relayer,
      gate,
      encodeFunctionData({ abi: gateAbi, functionName: 'approve', args: [opId, alteredHex] }),
      gateAbi,
      'approve',
      [opId, alteredHex],
      'InvalidSignature',
    ),
  );

  // 5. Direct proxy upgrade from an EOA.
  results.push(
    await sendRevert(
      'direct proxy upgrade',
      attacker,
      d.proxy,
      encodeFunctionData({ abi: proxyAbi, functionName: 'upgradeToAndCall', args: [d.vaultV2Drain, '0x'] }),
      proxyAbi,
      'upgradeToAndCall',
      [d.vaultV2Drain, '0x'],
      'NotAdmin',
    ),
  );

  // 6. Guardian vetoes the attack proposal, then execution is still impossible.
  const vetoDigest = actionDigest({ chainId: 9800, gate, guardianEpoch: epoch, action: ACTION.VETO, opHash: opId });
  const vetoSig = mldsa87.sign(guardian.secretKey, approvalMessage(vetoDigest));
  const vetoHash = await relayer.writeContract({
    address: gate,
    abi: gateAbi,
    functionName: 'veto',
    args: [opId, `0x${Buffer.from(vetoSig).toString('hex')}`],
    gas: GAS,
    gasPrice: GAS_PRICE,
  });
  const vetoReceipt = await publicClient.waitForTransactionReceipt({ hash: vetoHash });
  results.push({
    name: 'guardian veto',
    expected: 'UpgradeVetoed',
    observed: vetoReceipt.status === 'success' ? 'UpgradeVetoed' : 'failed',
    txHash: vetoHash,
    status: vetoReceipt.status,
    block: vetoReceipt.blockNumber.toString(),
  });
  results.push(
    await sendRevert(
      'execute after veto',
      attacker,
      gate,
      encodeFunctionData({ abi: gateAbi, functionName: 'execute', args: [opId, '0x'] }),
      gateAbi,
      'execute',
      [opId, '0x'],
      'OpNotPending',
    ),
  );

  // 7. State is unchanged.
  const implAfter = (await client.readContract({ address: d.proxy, abi: proxyAbi, functionName: 'implementation' })) as Address;
  const vaultBalanceAfter = (await client.readContract({
    address: d.token,
    abi: parseAbi(['function balanceOf(address) view returns (uint256)']),
    functionName: 'balanceOf',
    args: [d.proxy],
  })) as bigint;
  const nonceAfter = (await client.readContract({ address: gate, abi: gateAbi, functionName: 'nonces', args: [d.proxy] })) as bigint;

  const evidence = {
    generatedAt: new Date().toISOString(),
    chainId: 9800,
    deployment: d,
    drainIntent: { ...intent, opId },
    multisig: { txId: txId.toString(), submit: submitHash, approve: approveHash, execute: proposeHash },
    results,
    state: {
      implementationBefore: impl,
      implementationAfter: implAfter,
      nonceBefore: nonce.toString(),
      nonceAfter: nonceAfter.toString(),
      vaultBalanceBefore: vaultBalanceBefore.toString(),
      vaultBalanceAfter: vaultBalanceAfter.toString(),
    },
  };

  const dir = resolve(PROJECT_ROOT, 'docs/evidence');
  mkdirSync(dir, { recursive: true });
  const jsonPath = resolve(dir, 'diana-attacks.json');
  writeFileSync(jsonPath, `${JSON.stringify(evidence, (_k, v) => (typeof v === 'bigint' ? v.toString() : v), 2)}\n`);

  console.log(`drain opId ${opId}`);
  for (const r of results) {
    console.log(`${r.status === 'reverted' ? 'REVERT' : 'OK    '} ${r.name}: ${r.observed} (${r.txHash})`);
  }
  console.log(`implementation unchanged: ${implAfter === impl}`);
  console.log(`vault balance unchanged: ${vaultBalanceAfter === vaultBalanceBefore} (${vaultBalanceAfter})`);
  console.log(`nonce unchanged: ${nonceAfter === nonce}`);
  console.log(`evidence written to ${jsonPath}`);
}

async function codehash(address: Address): Promise<Hex> {
  const code = await publicClient.getCode({ address });
  return code && code !== '0x' ? keccak256(code) : (`0x${'00'.repeat(32)}` as Hex);
}

function revertName(error: unknown): string {
  let current = error as { data?: { errorName?: string; args?: unknown[] }; errorName?: string; cause?: unknown; shortMessage?: string; message?: string } | undefined;
  while (current) {
    if (current.data?.errorName) {
      const args = current.data.args?.length ? `(${current.data.args.map(String).join(', ')})` : '';
      return `${current.data.errorName}${args}`;
    }
    if (current.errorName) return current.errorName;
    if (typeof current.cause === 'object' && current.cause) {
      current = current.cause as typeof current;
      continue;
    }
    return current.shortMessage ?? current.message ?? String(error);
  }
  return String(error);
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
