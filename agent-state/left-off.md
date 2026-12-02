# Left off

## Doing
- Phase 2: guardian CLI (keygen, register, lens, sign, veto, window open) and shared digest module.

## Done
- Phase 0 passed: random @qorechain/pqc ML-DSA-87 key signs `janus-v1:` + 32 bytes; `pqcVerify` on Diana returns true, tampered returns false. qor1 forms match the SDK derivation.
- Phase 1: all contracts and 61 Foundry tests. Full TRD attack matrix, rotation, recovery, veto, proxy bypass, fuzz. `forge fmt` done.
- Neon db provisioned. Test accounts generated and funded (deployer 100 QOR).

## Next
- Guardian keygen with encrypted random ML-DSA key, register with PoP on Diana, verify REST `possession_proven`.
- Register the recovery guardian key too, then deploy contracts.
- Open the deployer EVM window and deploy.

## Known issues
- Deployer, proposer and guardian classical keys exist. Recovery guardian and multisig ops keys still need generating and funding.
- Registration must be the first tx from each guardian account. Fund first, then register.
- `forge coverage` needs `--skip script --ir-minimum`; the deploy script is excluded.
