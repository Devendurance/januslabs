// Copies the real Diana evidence from the repository into web/src/data so the
// site can be built from the web/ folder alone. Run after any new deployment,
// drill or lifecycle run: `pnpm sync-evidence`.
import { copyFileSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, '../..');
const out = resolve(here, '../src/data');

const copies = [
  ['contracts/deployments/diana.json', 'deployment.json'],
  ['docs/evidence/diana-attacks.json', 'attacks.json'],
  ['docs/evidence/diana-lifecycle.json', 'lifecycle.json'],
];
for (const [from, to] of copies) copyFileSync(resolve(root, from), resolve(out, to));

const lens = readFileSync(resolve(root, 'docs/evidence/lens-legit-upgrade.txt'), 'utf8');
writeFileSync(resolve(out, 'lens.json'), `${JSON.stringify({ output: lens.trimEnd() }, null, 2)}\n`);
console.log(`synced ${copies.length + 1} evidence files into ${out}`);
