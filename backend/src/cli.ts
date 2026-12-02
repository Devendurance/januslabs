#!/usr/bin/env node
import { Command } from 'commander';
import { readFileSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { resolve } from 'node:path';
import { keccak256, toHex, type Hex } from 'viem';
import { mldsa87 } from '@qorechain/pqc';
import { evmWindowCost } from '@qorechain/evm';
import { ACTION, actionDigest, approvalMessage, intentFromOperation, reviewHash, upgradeIntentHash } from './lib/digest.js';
import { optionalEnv } from './lib/env.js';
import { encryptKeyFile, readKeyFile, resolvePassphrase, writeKeyFile } from './lib/keys.js';
import {
  codeHash,
  evmClient,
  gateAddress,
  readGateValue,
  readKeyStatus,
  readOperation,
  readProxyImplementation,
  proxyAbi,
  type Operation,
} from './lib/chain.js';
import { NETWORK, loadClassicalAccount, openWindow, pqcStatus, registerPqcKey, sendQor, waitForRegistration, windowStatus } from './lib/qore.js';
import { ML_DSA_87 } from './lib/algorithms.js';

const program = new Command().name('janus').description('JanusLabs guardian and operator tooling').version('0.1.0');

function guardianKeyPath(explicit?: string): string {
  return resolve(explicit ?? optionalEnv('JANUS_GUARDIAN_KEY_FILE') ?? `${homedir()}/.janus/guardian/guardian.json`);
}

function guardianAccountKeyPath(explicit?: string): string {
  return resolve(explicit ?? optionalEnv('GUARDIAN_CLASSICAL_KEY_FILE') ?? `${homedir()}/.janus/keys/guardian.key`);
}

function printJson(value: unknown): void {
  console.log(JSON.stringify(value, (_key, v) => (typeof v === 'bigint' ? v.toString() : v), 2));
}

function short(value: string, head = 10, tail = 8): string {
  return value.length > head + tail + 3 ? `${value.slice(0, head)}...${value.slice(-tail)}` : value;
}

async function keygen(role: string, out: string): Promise<void> {
  const { secretKey, publicKey } = mldsa87.keygen();
  const passphrase = resolvePassphrase(true);
  const file = encryptKeyFile(secretKey, publicKey, role, passphrase);
  writeKeyFile(out, file);
  console.log(`generated ${role} ML-DSA-87 key`);
  printJson({ role, file: resolve(out), publicKey: file.publicKey, keyHash: keccak256(file.publicKey as Hex) });
  console.log('The secret is encrypted in the key file. It was never printed.');
}

async function register(accountKey: string, pqcKey: string, wait: boolean): Promise<void> {
  const key = readKeyFile(pqcKey, resolvePassphrase());
  const account = loadClassicalAccount(accountKey);
  console.log(`account ${account.cosmos} (${account.evm})`);

  const before = await pqcStatus(account.cosmos);
  if (before.registered) {
    const matches = before.pubkey && keccak256(`0x${Buffer.from(key.publicKey).toString('hex')}`) === keccak256(before.pubkey as Hex);
    console.log(`already registered. Algorithm ${before.algorithmId}, possession proven ${before.possessionProven}, key matches ${matches}`);
    if (!matches) throw new Error('The account has a different PQ key registered. Refusing to register a second key.');
    return;
  }

  console.log('registering with proof of possession (classical-only bootstrap tx)');
  const result = await registerPqcKey(account, key);
  console.log(`tx ${result.transactionHash} code ${result.code}`);
  if (result.code !== 0) throw new Error(`registration failed: ${result.rawLog ?? 'unknown'}`);
  if (!wait) return;

  const { status, matches } = await waitForRegistration(account.cosmos, key.publicKey);
  if (!status?.registered) throw new Error('registration not visible over REST yet');
  if (!matches) throw new Error('the registered key does not match the local key');
  console.log(`registered. algorithm ${status.algorithmId}, possession proven ${status.possessionProven}`);
}

program
  .command('keygen')
  .description('Generate a random ML-DSA-87 key, encrypted at rest')
  .requiredOption('--role <role>', 'deployer, proposer, guardian, recovery or ops')
  .requiredOption('--out <path>', 'key file path')
  .action(async (opts) => keygen(opts.role, opts.out));

const guardian = program.command('guardian').description('Guardian key custody');
guardian
  .command('keygen')
  .description('Generate the guardian key in ~/.janus/guardian')
  .option('--out <path>', 'key file path')
  .action(async (opts) => keygen('guardian', guardianKeyPath(opts.out)));
guardian
  .command('register')
  .description('Register the guardian key on its account with proof of possession')
  .option('--account-key <path>', 'classical private key file')
  .option('--pqc-key <path>', 'encrypted ML-DSA-87 key file')
  .option('--no-wait', 'do not poll REST after broadcast')
  .action(async (opts) => register(guardianAccountKeyPath(opts.accountKey), guardianKeyPath(opts.pqcKey), opts.wait));

program
  .command('register')
  .description('Register any account PQ key with proof of possession')
  .requiredOption('--account-key <path>', 'classical private key file')
  .requiredOption('--pqc-key <path>', 'encrypted ML-DSA-87 key file')
  .option('--no-wait', 'do not poll REST after broadcast')
  .action(async (opts) => register(resolve(opts.accountKey), resolve(opts.pqcKey), opts.wait));

const window = program.command('window').description('QoreChain EVM authorisation windows');
window
  .command('open')
  .description('Open a window for an account, optionally scoped to target contracts')
  .requiredOption('--account-key <path>', 'classical private key file')
  .requiredOption('--pqc-key <path>', 'encrypted ML-DSA-87 key file')
  .option('--blocks <n>', 'blocks the window stays open', '2000')
  .option('--txs <n>', 'transactions admitted', '20')
  .option('--targets <list>', 'comma-separated 0x addresses the tx recipient must be')
  .option('--max-value <uqor>', 'total value plus fees budget in uqor')
  .action(async (opts) => {
    const key = readKeyFile(resolve(opts.pqcKey), resolvePassphrase());
    const account = loadClassicalAccount(resolve(opts.accountKey), key);
    const blocks = BigInt(opts.blocks);
    const maxTxs = BigInt(opts.txs);
    const targets = opts.targets
      ? String(opts.targets)
          .split(',')
          .map((t) => t.trim())
          .filter(Boolean)
      : undefined;
    if (targets && targets.some((t) => !/^0x[0-9a-fA-F]{40}$/.test(t))) throw new Error('targets must be 0x addresses');
    const perTx = evmWindowCost({ gas: 3_000_000n, maxFeePerGas: 250_000_000_000n });
    const maxValue = opts.maxValue ? BigInt(opts.maxValue) : perTx * maxTxs;
    const result = await openWindow({ account, blocks, maxTxs, maxValue, allowedTargets: targets as `0x${string}`[] });
    console.log(`window opened in ${result.transactionHash} code ${result.code}`);
    console.log(`${blocks} blocks, ${maxTxs} txs, ${maxValue} uqor budget${targets ? `, targets ${targets.join(',')}` : ''}`);
    console.log('Opening advanced the nonce. Send EVM transactions now.');
  });
window
  .command('status <account>')
  .description('Show PQC status and EVM window for a qor1 address')
  .action(async (account) => {
    const [pqc, win] = await Promise.all([pqcStatus(account), windowStatus(account)]);
    printJson({ pqc, window: win });
  });

program
  .command('fund')
  .description('Send native test QOR from a funded hybrid account')
  .requiredOption('--from-account-key <path>', 'classical private key file')
  .requiredOption('--from-pqc-key <path>', 'encrypted ML-DSA-87 key file')
  .requiredOption('--to <qor1>', 'recipient qor1 address')
  .requiredOption('--amount <qor>', 'amount in QOR')
  .action(async (opts) => {
    const key = readKeyFile(resolve(opts.fromPqcKey), resolvePassphrase());
    const account = loadClassicalAccount(resolve(opts.fromAccountKey), key);
    const amount = BigInt(Math.round(Number(opts.amount) * 1_000_000));
    const result = await sendQor(account, opts.to, amount);
    console.log(`sent ${opts.amount} QOR to ${opts.to} in ${result.transactionHash} code ${result.code}`);
  });

program
  .command('lens <opId>')
  .description('Rebuild an upgrade intent from chain and print the guardian card')
  .option('--gate <address>', 'gate address')
  .option('--proxy <address>', 'override the proxy address')
  .option('--artifact <path>', 'Foundry artifact JSON to compare against toCodehash')
  .option('--review-commit <sha>', 'git commit SHA1 (40 hex chars) bound into reviewHash')
  .option('--review-audit <sha256>', 'audit report SHA-256 (64 hex chars) bound into reviewHash')
  .option('--export <path>', 'write a signing intent JSON')
  .action(async (opId, opts) => {
    const client = evmClient();
    const gate = gateAddress(opts.gate);
    const op = await readOperation(client, gate, opId as Hex);
    if (!op.exists) throw new Error(`operation ${opId} does not exist on this gate`);

    const intent = intentFromOperation(op);
    const recomputedOpId = upgradeIntentHash(intent);
    const epoch = await readGateValue<bigint>(client, gate, 'guardianEpoch');
    const digest = actionDigest({ chainId: NETWORK.evmChainId, gate, guardianEpoch: epoch, action: ACTION.APPROVE, opHash: recomputedOpId });
    const message = approvalMessage(digest);
    const proxy = opts.proxy ? (opts.proxy as `0x${string}`) : op.proxy;
    const currentImpl = await readProxyImplementation(client, proxy);
    const fromHash = await codeHash(client, op.fromImpl);
    const toHash = await codeHash(client, op.toImpl);
    const guardian = await readGateValue<`0x${string}`>(client, gate, 'guardian');
    const pinned = await readGateValue<`0x${string}`>(client, gate, 'guardianKeyHash');
    const status = await readKeyStatus(client, guardian);

    let artifactLine = 'not checked';
    if (opts.artifact) {
      const artifact = JSON.parse(readFileSync(resolve(opts.artifact), 'utf8')) as { deployedBytecode?: { object?: string } };
      const code = artifact.deployedBytecode?.object ?? '0x';
      const hash = code === '0x' ? null : keccak256(code as Hex);
      artifactLine = hash === op.toCodehash ? `matches artifact ${opts.artifact}` : `MISMATCH against artifact (${hash})`;
    }

    let reviewLine = short(op.reviewHash, 14, 10) + ' (chain)';
    if (opts.reviewCommit && opts.reviewAudit) {
      const local = reviewHash(opts.reviewCommit, opts.reviewAudit);
      reviewLine += local === op.reviewHash ? ', matches commit + audit' : `, MISMATCH with commit + audit (${local})`;
    }

    const card = {
      opId: recomputedOpId,
      opIdMatchesChain: recomputedOpId.toLowerCase() === String(opId).toLowerCase(),
      state: op.executed ? 'executed' : op.cancelled ? 'cancelled' : op.vetoed ? 'vetoed' : op.approved ? 'approved' : 'proposed',
      proxy,
      proxyAdminIsGate:
        ((await client
          .readContract({ address: proxy, abi: proxyAbi, functionName: 'admin' })
          .catch(() => '0x')) as string) === gate,
      currentImplementation: currentImpl,
      fromImplMatchesChain: currentImpl.toLowerCase() === op.fromImpl.toLowerCase(),
      fromCodehashMatchesChain: fromHash === op.fromCodehash,
      toImplMatchesChain: toHash === op.toCodehash,
      artifactLine,
      opType: op.opType === 2 ? 'UPGRADE_AND_CALL' : 'UPGRADE',
      fromImpl: op.fromImpl,
      fromCodehash: op.fromCodehash,
      toImpl: op.toImpl,
      toCodehash: op.toCodehash,
      initDataHash: op.initDataHash,
      reviewHash: reviewLine,
      nonce: op.nonce,
      expiry: new Date(Number(op.expiry) * 1000).toISOString(),
      eta: new Date(Number(op.eta) * 1000).toISOString(),
      guardian,
      guardianEpoch: epoch,
      guardianKeyRegistered: status.registered,
      guardianAlgorithmId: status.algorithmId,
      guardianPossessionProven: status.possessionProven,
      pinnedKeyHash: pinned,
      registryKeyMatchesPin: keccak256(status.pubkey) === pinned,
      digest,
      message: toHex(message),
      signatureLength: ML_DSA_87.signatureLength,
    };

    console.log(`Janus Lens, ${card.state}`);
    console.log(`  opId              ${card.opId} ${card.opIdMatchesChain ? '(matches chain)' : '(MISMATCH)'}`);
    console.log(`  proxy             ${card.proxy}, admin is gate: ${card.proxyAdminIsGate}`);
    console.log(`  current impl      ${card.currentImplementation} ${card.fromImplMatchesChain ? '(matches approved fromImpl)' : '(CHANGED since approval)'}`);
    console.log(`  from code hash    ${card.fromCodehash} ${card.fromCodehashMatchesChain ? 'verified' : 'MISMATCH'}`);
    console.log(`  to impl           ${card.toImpl}`);
    console.log(`  to code hash      ${card.toCodehash} ${card.toImplMatchesChain ? 'verified on chain' : 'MISMATCH'}`);
    console.log(`  review            ${card.reviewHash}`);
    console.log(`  artifact          ${card.artifactLine}`);
    console.log(`  init data hash    ${card.initDataHash}`);
    console.log(`  nonce / expiry    ${card.nonce} / ${card.expiry}`);
    console.log(`  execute after     ${card.eta}`);
    console.log(`  guardian          ${card.guardian}, epoch ${card.guardianEpoch}`);
    console.log(`  PQ registry       registered ${card.guardianKeyRegistered}, alg ${card.guardianAlgorithmId}, possession ${card.guardianPossessionProven}, pin match ${card.registryKeyMatchesPin}`);
    console.log(`  digest            ${card.digest}`);
    console.log(`  message           ${short(card.message, 18, 18)} (${message.length} bytes)`);
    const blockers = [
      !card.opIdMatchesChain && 'opId mismatch',
      !card.proxyAdminIsGate && 'proxy admin is not the gate',
      !card.fromImplMatchesChain && 'current implementation changed',
      !card.fromCodehashMatchesChain && 'from code hash changed',
      !card.toImplMatchesChain && 'to implementation code hash mismatch',
      !card.registryKeyMatchesPin && 'registry key drift',
      card.state !== 'proposed' && card.state !== 'approved' ? `state is ${card.state}` : null,
    ].filter(Boolean);
    console.log(blockers.length ? `  BLOCKERS          ${blockers.join(', ')}` : '  verdict           intent is coherent, guardian can review and sign');

    if (opts.export) {
      writeFileSync(
        resolve(opts.export),
        `${JSON.stringify({ version: 1, chainId: NETWORK.evmChainId, gate, opId: recomputedOpId, intent, guardianEpoch: epoch, digest, message: toHex(message), reviewHash: reviewLine }, (_k, v) => (typeof v === 'bigint' ? v.toString() : v), 2)}\n`,
        { mode: 0o600 },
      );
      console.log(`exported signing intent to ${resolve(opts.export)}`);
    }
  });

async function signOp(opId: string | undefined, opts: { gate?: string; pqcKey?: string; out?: string; intent?: string }, action: number): Promise<void> {
  const key = readKeyFile(guardianKeyPath(opts.pqcKey), resolvePassphrase());
  let message: Hex;
  let context: Record<string, unknown>;

  if (opts.intent) {
    const exported = JSON.parse(readFileSync(resolve(opts.intent), 'utf8')) as {
      chainId: number;
      opId: Hex;
      gate: Hex;
      guardianEpoch: string;
      intent: unknown;
    };
    const digest = actionDigest({
      chainId: exported.chainId,
      gate: exported.gate,
      guardianEpoch: BigInt(exported.guardianEpoch),
      action,
      opHash: exported.opId,
    });
    message = toHex(approvalMessage(digest));
    context = { mode: 'offline intent', opId: exported.opId, gate: exported.gate, guardianEpoch: exported.guardianEpoch, digest };
  } else {
    if (!opId) throw new Error('Pass an opId or --intent <file>');
    const client = evmClient();
    const gate = gateAddress(opts.gate);
    const op = await readOperation(client, gate, opId as Hex);
    if (!op.exists) throw new Error(`operation ${opId} does not exist`);
    const epoch = await readGateValue<bigint>(client, gate, 'guardianEpoch');
    const digest = actionDigest({ chainId: NETWORK.evmChainId, gate, guardianEpoch: epoch, action, opHash: opId as Hex });
    message = toHex(approvalMessage(digest));
    context = { mode: 'online', opId, gate, guardianEpoch: epoch, digest };
  }

  const signature = mldsa87.sign(key.secretKey, Buffer.from(message.slice(2), 'hex'));
  const out = toHex(signature);
  if (opts.out) {
    writeFileSync(resolve(opts.out), `${out}\n`, { mode: 0o600 });
    console.log(`signature written to ${resolve(opts.out)}`);
  } else {
    console.log(out);
  }
  printJson({ ...context, signatureLength: signature.length, publicKeyHash: keccak256(key.file.publicKey as Hex) });
}

program
  .command('sign [opId]')
  .description('Sign an approval for an operation; works offline with --intent')
  .option('--gate <address>', 'gate address')
  .option('--pqc-key <path>', 'encrypted guardian key file')
  .option('--out <path>', 'write the signature to a file instead of stdout')
  .option('--intent <path>', 'exported signing intent JSON from lens')
  .action(async (opId, opts) => signOp(opId, opts, ACTION.APPROVE));

program
  .command('veto [opId]')
  .description('Sign a veto for an operation; works offline with --intent')
  .option('--gate <address>', 'gate address')
  .option('--pqc-key <path>', 'encrypted guardian key file')
  .option('--out <path>', 'write the signature to a file instead of stdout')
  .option('--intent <path>', 'exported signing intent JSON from lens')
  .action(async (opId, opts) => signOp(opId, opts, ACTION.VETO));

program
  .command('status <account>')
  .description('Show PQC registration and EVM window state')
  .action(async (account) => {
    const [pqc, win] = await Promise.all([pqcStatus(account), windowStatus(account)]);
    printJson({ pqc, window: win });
  });

program.parseAsync(process.argv).catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
