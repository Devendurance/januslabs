# Video script and shot list

Target length: 2 minutes 30 seconds to 2 minutes 50 seconds. The limit is 3 minutes. Record at 1440x900 or 1920x1080, with the live site and the Diana explorer.

The message: a valid classical threshold is not enough to change code. JanusLabs makes an independent ML-DSA-87 guardian sign the exact bytecode, and the chain re-checks it at execution.

## 0:00-0:20 The problem

Shot: the JanusLabs hero, then scroll to the incidents.

Narration:

"An upgrade can rewrite every rule of a lending protocol, including who gets paid. Radiant Capital lost over fifty-three million dollars when a valid multisig signed a malicious implementation. Bybit lost about one and a half billion the same way. Nobody broke the cryptography. The approval process failed."

On screen: the Radiant and Bybit rows, with the sources.

## 0:20-0:45 What JanusLabs adds

Shot: the four condition cards, then the Q-Day section.

Narration:

"JanusLabs keeps the existing multisig and timelock. It adds one more condition before the code can change. A separately held ML-DSA-87 guardian signs the exact intent: both implementations, both code hashes, the calldata hash, the nonce, the chain and the gate. If anything moves between approval and execution, the approval dies."

On screen: cards 01 to 04, then the intent card with the real opId and review hash.

## 0:45-1:15 The attack drill

Shot: open https://januslabs.vercel.app/drill. Scroll through the attack table.

Narration:

"This is the live drill on QoreChain Diana. Two of the three multisig keys are compromised. They propose a drain implementation. Then they try every path around the guardian. Classical-only execute reverts NotApproved. A foreign ML-DSA key reverts InvalidSignature. A real signature over a different intent reverts InvalidSignature. A direct call to the proxy reverts NotAdmin. The implementation, the nonce and the ten thousand jUSD in the vault never change."

On screen: click one real transaction hash and show the explorer. Return to the page.

## 1:15-1:50 The legitimate lifecycle

Shot: the drill page's legitimate upgrade table, then the Janus Lens page.

Narration:

"The same gate lets a real change through. The multisig proposes. Janus Lens rebuilds the intent from chain, checks the compiled V2 bytecode against the deployed code hash, checks the review receipt, and exports the intent. The guardian signs offline on a separate machine. An early execute is refused before the delay. After the delay, the vault moves to V2 with its balance intact."

On screen: the Lens output, then the execution event with `toCodehash` and `reviewHash`.

## 1:50-2:20 QoreChain and the audit

Shot: the four condition cards again, then the mobile view with the menu and intent sheet. Cut to the audit table or the README evidence.

Narration:

"JanusLabs uses the QoreChain PQC precompiles, a scoped EVM window, registered keys with proof of possession, the QoreChain SDK and a two-stage QCAI audit. Sixty-seven Foundry tests use real ML-DSA-87 signatures. The deployed gate is the exact audited source, checked byte for byte outside the constructor immutables."

On screen: the audit mapping and the test command output, if it reads well.

## 2:20-2:40 Honest limits

Shot: the README's limits section, or the closing CTA.

Narration:

"The limits are real. If the guardian key is stolen or coerced, this guardian stops helping. If the guardian reviews malicious code and signs it, the gate executes it. JanusLabs makes the decision exact and binding. It cannot make the decision correct. A compromised classical authority can still propose and can still cancel, which is a denial of service. Only proxies whose admin is the gate are covered."

## 2:40-2:50 Close

Shot: the hero, then the live URL.

Narration:

"JanusLabs. Every upgrade faces both ways. Live on QoreChain Diana at januslabs.vercel.app."

## Recording notes

- Use the live site, not a local build.
- Open the explorer links in a second tab before recording so the clicks are quick.
- Keep the cursor still when narration is explaining a card.
- Do not show `.env.local`, key files, terminals with secrets or the Vercel dashboard.
- If a transaction takes time to load, cut it in the edit.
- The page is the source of truth. Do not add numbers or claims that are not in the README.
