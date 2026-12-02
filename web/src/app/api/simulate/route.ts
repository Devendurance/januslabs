import { connection } from 'next/server';
import { createPublicClient, http, parseAbi, toBytes, toHex, type Address, type Hex } from 'viem';
import { mldsa87 } from '@qorechain/pqc';
import { contracts } from '@/lib/evidence';

const RPC = process.env.DIANA_EVM_RPC ?? 'https://evm-testnet.qore.host';

const gateAbi = parseAbi([
  'function execute(bytes32 opId, bytes initData)',
  'function approve(bytes32 opId, bytes signature)',
  'function digest(uint8 action, bytes32 opHash) view returns (bytes32)',
  'error NotApproved()',
  'error InvalidSignature()',
  'error OpNotPending()',
  'error OpExpired()',
  'error DelayNotElapsed()',
  'error AlreadyApproved()',
  'error GuardianKeyDrift()',
]);

const proxyAbi = parseAbi([
  'function upgradeToAndCall(address newImplementation, bytes data)',
  'error NotAdmin()',
]);

const ACCOUNT = '0x0000000000000000000000000000000000000001' as Address;

type Simulation = { ok: boolean; reason: string; data?: Hex };

function findReason(error: unknown): string {
  let current = error as {
    data?: { errorName?: string } | string;
    errorName?: string;
    cause?: unknown;
    shortMessage?: string;
    message?: string;
  } | undefined;
  while (current) {
    if (typeof current.data === 'object' && current.data?.errorName) return current.data.errorName;
    if (current.errorName) return current.errorName;
    if (typeof current.data === 'string' && current.data.startsWith('0x') && current.data.length >= 10) {
      return current.data.slice(0, 10);
    }
    if (typeof current.cause === 'object' && current.cause) {
      current = current.cause as typeof current;
      continue;
    }
    return current.shortMessage ?? current.message ?? 'reverted';
  }
  return 'reverted';
}

async function simulate(
  client: ReturnType<typeof createPublicClient>,
  address: Address,
  abi: typeof gateAbi | typeof proxyAbi,
  functionName: 'execute' | 'approve' | 'upgradeToAndCall',
  args: readonly unknown[],
): Promise<Simulation> {
  try {
    await client.simulateContract({
      address,
      abi: abi as never,
      functionName: functionName as never,
      args: args as never,
      account: ACCOUNT,
    });
    return { ok: true, reason: 'call succeeded' };
  } catch (error) {
    return { ok: false, reason: findReason(error) };
  }
}

export async function POST(req: Request) {
  await connection();
  const body = (await req.json()) as { opId?: string; action?: string };
  const { opId, action } = body;
  if (!opId || !/^0x[0-9a-fA-F]{64}$/.test(opId)) {
    return Response.json({ ok: false, reason: 'opId must be 32 bytes of hex' }, { status: 400 });
  }
  if (action !== 'execute' && action !== 'foreign' && action !== 'proxy') {
    return Response.json({ ok: false, reason: 'unknown action' }, { status: 400 });
  }

  const client = createPublicClient({ transport: http(RPC, { timeout: 12_000 }) });
  const gate = contracts.gate as Address;
  const proxy = contracts.proxy as Address;
  const block = await client.getBlockNumber();

  if (action === 'execute') {
    const result = await simulate(client, gate, gateAbi, 'execute', [opId, '0x']);
    return Response.json({ action, block: Number(block), ...result });
  }

  if (action === 'proxy') {
    const result = await simulate(client, proxy, proxyAbi, 'upgradeToAndCall', [contracts.drain, '0x']);
    return Response.json({ action, block: Number(block), ...result });
  }

  // A fresh random ML-DSA-87 key signs the exact digest. It is not the guardian
  // registered in pqcKeyStatus, so the gate must reject it with InvalidSignature.
  const digest = (await client.readContract({
    address: gate,
    abi: gateAbi,
    functionName: 'digest',
    args: [1, opId as Hex],
  })) as Hex;
  const keypair = mldsa87.keygen();
  const message = toBytes(`0x${Buffer.concat([Buffer.from('janus-v1:'), Buffer.from(toBytes(digest))]).toString('hex')}`);
  const signature = mldsa87.sign(keypair.secretKey, message);
  const signatureHex = toHex(signature);
  const result = await simulate(client, gate, gateAbi, 'approve', [opId, signatureHex]);
  return Response.json({ action, block: Number(block), ...result });
}
