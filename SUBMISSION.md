# HackQuest submission — PrivatePayroll BNB

**Track:** Hinkal — Private Transactions on BNB Chain ($2,500)
**Deadline:** 15 Jan 2027 23:59 UTC (16 Jan 06:59 WIB)

## Project name
PrivatePayroll BNB

## One-liner
Private creator/freelancer payroll on BNB Chain: employers fund hash-commitment payroll
notes, employees redeem to fresh addresses, auditors verify via a selective-disclosure
view key, and mainnet payouts route through Hinkal shielded transfers.

## Description (paste into HackQuest)
On-chain payroll is a public salary database. PrivatePayroll BNB fixes that.
Employers create a payroll batch where names and amounts live only in an off-chain
manifest; on-chain, our PrivatePayrollVault records fixed-denomination notes identified
only by keccak256 commitments plus a manifest hash. Each employee redeems their note
to a fresh address with a secret only they received, inside an anonymity set of
same-size notes. For compliance, the employer shares the manifest as a view key:
auditors recompute commitments and verify funding/redemption read-only, mirroring
Hinkal's nullifying-key read-only sessions. For mainnet, payouts settle through
Hinkal shielded transfers (@hinkal/common prepareEthersHinkal -> deposit -> transfer),
hiding sender, recipient and amount. Working today: vault contract with fund/redeem/
reclaim/audit, full employer-employee-auditor web app, local EVM end-to-end test
(double-spend blocked), BSC testnet deploy+demo scripts, Hinkal payout integration
(dry-run default).

## Links to fill in before submitting
- Codebase: <GitHub repo URL after push>
- App website: <deployed web/index.html URL>
- X post: <link after posting the draft below>
- Video pitch: <link after recording the script below>
- Vault contract (BSC Testnet): <from deployment.json after npm run deploy:testnet>
- Demo txs: <fundBatch + redeem hashes from npm run demo:testnet>

## X post draft
Payroll on-chain = everyone's salary, public forever. 💸

We built PrivatePayroll BNB for the @BNBChain Privacy Hackathon (Hinkal track):
🔒 Employers fund hash-commitment payroll notes — no names on-chain
🐠 Creators redeem to fresh addresses
👀 Auditors verify with a selective-disclosure view key
🛡️ Mainnet payouts via @HinkalProtocol shielded transfers

Private pay, public proof. #BNBChain #Privacy #Hinkal

## Video pitch script (90 seconds)
0:00 Problem: "Every on-chain salary is public. Competitors scrape it, colleagues compare it."
0:15 Demo employer: create batch for 3 creators, show only commitments + manifest hash go on-chain.
0:40 Demo employee: redeem note secret to a fresh address; explorer shows a denomination, no name.
0:60 Demo auditor: paste view key, verify all three notes and redemption status read-only.
1:15 Mainnet: Hinkal shielded transfer hides sender, recipient, amount; nullifying key for compliance.
1:25 Close: "PrivatePayroll BNB — private pay, public proof."
