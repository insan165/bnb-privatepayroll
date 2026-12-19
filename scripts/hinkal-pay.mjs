// Hinkal shielded payout path (BNB Chain mainnet, chainId 56).
// The vault registry hides who a payroll note belongs to; Hinkal hides
// sender, recipient and amount of the actual transfer. Dry-run by default:
// real funds move only with --execute and a funded signer you control.
import { ethers } from 'ethers';

const args = process.argv.slice(2);
const execute = args.includes('--execute');
const recipientInfo = process.env.HINKAL_RECIPIENT_INFO; // from recipient getRecipientInfo()
const token = process.env.PAYROLL_TOKEN;                 // ERC-20 on BNB Chain
const amount = process.env.PAYROLL_AMOUNT_WEI;

if (!execute) {
  console.log('[dry-run] Hinkal private payroll payout');
  console.log('  chainId: 56 (BNB Chain)  token:', token || '(set PAYROLL_TOKEN)');
  console.log('  amount (wei):', amount || '(set PAYROLL_AMOUNT_WEI)');
  console.log('  recipientInfo:', recipientInfo ? recipientInfo.slice(0, 24) + '…' : '(set HINKAL_RECIPIENT_INFO)');
  console.log('  flow: prepareEthersHinkal -> deposit (shield) -> transfer (private -> private)');
  console.log('  auditor: export read-only nullifying key via hinkal.getNullifyingKey()');
  process.exit(0);
}
if (!process.env.EMPLOYER_PRIVATE_KEY || !recipientInfo || !token || !amount) {
  console.error('Missing EMPLOYER_PRIVATE_KEY / HINKAL_RECIPIENT_INFO / PAYROLL_TOKEN / PAYROLL_AMOUNT_WEI');
  process.exit(2);
}
const { prepareEthersHinkal } = await import('@hinkal/common/providers/prepareEthersHinkal');
const provider = new ethers.JsonRpcProvider(process.env.BNB_RPC || 'https://bsc-dataseed.binance.org');
const signer = new ethers.Wallet(process.env.EMPLOYER_PRIVATE_KEY, provider);
const hinkal = await prepareEthersHinkal(signer, {});
await hinkal.deposit(56, [token], [BigInt(amount)]);
const txHash = await hinkal.transfer(56, [token], [BigInt(amount)], recipientInfo, token);
console.log('private transfer tx', txHash);
