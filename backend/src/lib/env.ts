import { existsSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { config } from 'dotenv';

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, '../../..');
for (const candidate of [resolve(root, '.env.local'), resolve(process.cwd(), '.env.local')]) {
  if (existsSync(candidate)) {
    config({ path: candidate, override: false });
    break;
  }
}

export const PROJECT_ROOT = root;

export function env(name: string, fallback?: string): string {
  const value = process.env[name] ?? fallback;
  if (value === undefined) throw new Error(`Missing required environment variable ${name}`);
  return value;
}

export function optionalEnv(name: string): string | undefined {
  return process.env[name];
}
