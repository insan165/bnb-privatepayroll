# PrivatePayroll BNB

**Pay creators and freelancers on BNB Chain without publishing who got paid, or how much.**

Built for the BNB Chain Privacy Hackathon — **Hinkal track** (Private Transactions on BNB Chain).

![PrivatePayroll BNB](docs/screenshot-home.png)

## The problem

On-chain payroll is a public salary database. Every creator payout, freelancer rate and
employee salary paid in BNB or stablecoins is visible to competitors, colleagues and
scrapers forever. Companies avoid crypto payroll for exactly this reason.

## How it works

1. **Employer creates a batch.** Names and amounts live only in an off-chain manifest.
   The app generates one fixed-denomination payroll note per recipient:
   `commitment = keccak256(secret)`. On-chain, `PrivatePayrollVault.fundBatch` records
   only commitments, denominations and a hash of the manifest.
2. **Employee redeems privately.** Each employee receives only their own secret and
   redeems to a fresh address. The chain sees a note of a fixed denomination redeemed —
   inside an anonymity set of every note that size — never a name.
3. **Auditor gets selective disclosure.** The employer shares the manifest as a
   **view key**. The auditor recomputes commitments and verifies funding and redemption
   status on-chain, read-only. This mirrors Hinkal's read-only nullifying-key sessions.
4. **Mainnet payouts via Hinkal.** `scripts/hinkal-pay.mjs` routes the actual transfer
   through Hinkal shielded balances (`@hinkal/common`: `prepareEthersHinkal` → `deposit`
   → `transfer`), hiding sender, recipient and amount, with `getNullifyingKey()` for
   compliance viewing. Dry-run by default; `--execute` moves real funds.

## What's public vs private

| Public on-chain | Never public |
|---|---|
| Employer funded N notes, denominations, manifest hash | Employee names, who a note belongs to |
| A note was redeemed to a fresh address | The manifest, other employees' pay |
| Batch total | Individual salary mapping |

## Honest limits

- The vault layer hides identity and the salary mapping; denominations are public
  (fixed sizes are the anonymity set). Full amount hiding needs the Hinkal shielded
  transfer path, which is integrated for BNB Chain mainnet (chainId 56) — Hinkal has
  no BSC testnet deployment, so the testnet demo exercises the vault + app layer.
- Note secrets are bearer instruments: whoever holds a secret can redeem. Deliver them
  over a private channel; expiry + employer reclaim bound the risk.
- This is a hackathon prototype, not audited. Do not use with real payroll yet.

## Run it

```bash
npm install
npm run compile        # solc -> artifacts/PrivatePayrollVault.json
npm test               # local EVM end-to-end: fund batch, redeem, double-spend block, audit
npm run serve          # web app at http://localhost:4317
```

### BSC Testnet demo

The deployer wallet needs tBNB (official faucet requires 0.002 BNB on BSC mainnet
at the same address, or ask in BNB Chain Discord/Telegram):

```bash
# claim tBNB for the deployer address in .env.testnet, then:
npm run deploy:testnet # deploys vault, writes deployment.json
npm run demo:testnet   # funds a 3-creator batch, redeems one note, saves auditor manifest
```

### Hinkal mainnet payout (dry-run)

```bash
node scripts/hinkal-pay.mjs            # prints the planned shielded payout
node scripts/hinkal-pay.mjs --execute  # real funds; needs env vars, see script header
```

## Layout

- `contracts/PrivatePayrollVault.sol` — commitment-note vault (fund / redeem / reclaim / audit)
- `web/index.html` — employer, employee and auditor flows in one page
- `scripts/` — compile, local test, testnet deploy + demo, Hinkal payout, static server
- `SUBMISSION.md` — HackQuest submission text, X post draft, video pitch script

## Roadmap

- ERC-20 payroll (USDT) notes + Hinkal shielded settlement as the default path
- ZK redemption proofs so even the funding batch link disappears
- Recurring payroll schedules, tax-report export from the auditor view key
