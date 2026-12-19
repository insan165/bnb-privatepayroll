import { ethers } from 'ethers';
import { readFileSync } from 'node:fs';
export const artifact = JSON.parse(readFileSync(new URL('../artifacts/PrivatePayrollVault.json', import.meta.url), 'utf8'));
export const BSC_TESTNET = { chainId: 97, rpc: process.env.BSC_TESTNET_RPC || 'https://bsc-testnet-rpc.publicnode.com', explorer: 'https://testnet.bscscan.com' };
export const commitmentOf = secret => ethers.keccak256(secret);
export function makeNote(denominationWei) {
  const secret = ethers.hexlify(ethers.randomBytes(32));
  return { secret, commitment: commitmentOf(secret), denomination: denominationWei.toString() };
}
export function manifestHash(manifest) {
  return ethers.keccak256(ethers.toUtf8Bytes(JSON.stringify(manifest)));
}
