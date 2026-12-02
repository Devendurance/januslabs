// Adds the deployment block and tx hashes to contracts/deployments/diana.json
// after a Forge broadcast. Read-only against Diana.
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { createPublicClient, http } from 'viem';

const root = resolve(import.meta.dirname, '../..');
const broadcastPath = resolve(root, 'contracts/broadcast/Deploy.s.sol/9800/run-latest.json');
const outPath = resolve(root, 'contracts/deployments/diana.json');

const broadcast = JSON.parse(readFileSync(broadcastPath, 'utf8'));
const client = createPublicClient({ transport: http('https://evm-testnet.qore.host', { timeout: 30000 }) });
const deployment = JSON.parse(readFileSync(outPath, 'utf8'));

const gateTx = broadcast.transactions.find((t) => t.transactionType === 'CREATE' && t.contractName === 'JanusGate');
if (!gateTx) throw new Error('JanusGate CREATE not found in broadcast');
const receipt = await client.getTransactionReceipt({ hash: gateTx.hash });
deployment.deployBlock = Number(receipt.blockNumber);
deployment.deployTx = gateTx.hash;
deployment.txs = Object.fromEntries(
  broadcast.transactions.map((t) => [t.contractName ? `${t.transactionType}:${t.contractName}` : t.transactionType, t.hash]),
);
writeFileSync(outPath, `${JSON.stringify(deployment, null, 2)}\n`);
console.log(`gate deploy block ${deployment.deployBlock}, tx ${gateTx.hash}`);
