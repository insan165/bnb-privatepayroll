import { ethers } from 'ethers';
import { readFileSync, writeFileSync } from 'node:fs';
import { artifact, BSC_TESTNET } from './lib.mjs';
const env = Object.fromEntries(readFileSync(new URL('../.env.testnet', import.meta.url),'utf8').trim().split('\n').map(l=>l.split('=')));
const provider = new ethers.JsonRpcProvider(BSC_TESTNET.rpc);
const wallet = new ethers.Wallet(env.DEPLOYER_PRIVATE_KEY, provider);
const bal = await provider.getBalance(wallet.address);
console.log('deployer', wallet.address, 'balance', ethers.formatEther(bal), 'tBNB');
if (bal === 0n) { console.error('No tBNB. Claim from https://testnet.bnbchain.org/faucet-smart for', wallet.address); process.exit(2); }
const vault = await new ethers.ContractFactory(artifact.abi, artifact.bytecode, wallet).deploy();
const tx = vault.deploymentTransaction(); console.log('deploy tx', tx.hash);
await vault.waitForDeployment();
const address = await vault.getAddress();
console.log('PrivatePayrollVault', address, BSC_TESTNET.explorer + '/address/' + address);
writeFileSync(new URL('../deployment.json', import.meta.url), JSON.stringify(
  { network:'bsc-testnet', chainId:97, vault:address, deployTx:tx.hash, deployer:wallet.address }, null, 2));
