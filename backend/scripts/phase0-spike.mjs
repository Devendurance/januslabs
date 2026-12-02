// Phase 0 risk spike. Proves that an @qorechain/pqc ML-DSA-87 signature over
// raw bytes verifies through the real pqcVerify precompile on Diana.
// This is throwaway evidence gathering, not production code.
import 'dotenv/config';
import { mldsa87 } from '@qorechain/pqc';
import { createPublicClient, http, encodeFunctionData, decodeFunctionResult, keccak256, toHex, hexToBytes } from 'viem';

const RPC = process.env.DIANA_EVM_RPC || 'https://evm-testnet.qore.host';
const PQC_VERIFY = '0x0000000000000000000000000000000000000a01';
const PQC_KEY_STATUS = '0x0000000000000000000000000000000000000a02';

const pqcVerifyAbi = [{
  type: 'function', name: 'pqcVerify', stateMutability: 'view',
  inputs: [{ name: 'pubkey', type: 'bytes' }, { name: 'signature', type: 'bytes' }, { name: 'message', type: 'bytes' }],
  outputs: [{ name: 'valid', type: 'bool' }],
}];
const pqcKeyStatusAbi = [{
  type: 'function', name: 'pqcKeyStatus', stateMutability: 'view',
  inputs: [{ name: 'account', type: 'address' }],
  outputs: [
    { name: 'registered', type: 'bool' }, { name: 'algorithmId', type: 'uint8' },
    { name: 'pubkey', type: 'bytes' }, { name: 'possessionProven', type: 'bool' },
  ],
}];

const client = createPublicClient({ transport: http(RPC, { timeout: 30000 }) });

async function rawCall(to, data) {
  const res = await client.call({ to, data });
  return res.data;
}

const chainId = await client.getChainId();
console.log('chain id:', chainId, 'rpc:', RPC);

// Random 32-byte digest, as Phase 0 specifies. In the real contract this is
// the intent digest; here the point is only that arbitrary 32-byte input works.
const digest = hexToBytes(keccak256(toHex(crypto.getRandomValues(new Uint8Array(32)))));
const message = new Uint8Array([...new TextEncoder().encode('janus-v1:'), ...digest]);
console.log('message length:', message.length, 'prefix:', new TextDecoder().decode(message.slice(0, 9)));

const kp = mldsa87.keygen();
console.log('pubkey length:', kp.publicKey.length, 'secret length:', kp.secretKey.length);
const sig = mldsa87.sign(kp.secretKey, message);
console.log('signature length:', sig.length);
console.log('local verify:', mldsa87.verify(kp.publicKey, message, sig));

const call = (msg, signature) => rawCall(PQC_VERIFY, encodeFunctionData({
  abi: pqcVerifyAbi, functionName: 'pqcVerify',
  args: [toHex(kp.publicKey), toHex(signature), toHex(msg)],
}));

const goodRaw = await call(message, sig);
console.log('pqcVerify raw return:', goodRaw);
const good = decodeFunctionResult({ abi: pqcVerifyAbi, functionName: 'pqcVerify', data: goodRaw });
console.log('pqcVerify(true case):', good);

const tampered = new Uint8Array(message);
tampered[0] ^= 0x01;
const badRaw = await call(tampered, sig);
const bad = decodeFunctionResult({ abi: pqcVerifyAbi, functionName: 'pqcVerify', data: badRaw });
console.log('pqcVerify(tampered case):', bad);

const deployer = process.env.DEPLOYER_ADDRESS || '0x09000Dafc24505d39A1B66Fd224B16eF838E2B93';
const statusRaw = await rawCall(PQC_KEY_STATUS, encodeFunctionData({
  abi: pqcKeyStatusAbi, functionName: 'pqcKeyStatus', args: [deployer],
}));
console.log('pqcKeyStatus(deployer) raw:', statusRaw);
if (statusRaw && statusRaw.length >= 2 + 128 * 2) {
  console.log('pqcKeyStatus(deployer):', decodeFunctionResult({ abi: pqcKeyStatusAbi, functionName: 'pqcKeyStatus', data: statusRaw }));
}

const ok = good === true && bad === false;
console.log(ok ? 'PHASE0 PASS' : 'PHASE0 FAIL');
process.exit(ok ? 0 : 1);
