import { ethers } from 'ethers';
import { readFileSync, writeFileSync } from 'node:fs';
import { artifact, BSC_TESTNET, makeNote, manifestHash } from './lib.mjs';
const env = Object.fromEntries(readFileSync(new URL('../.env.testnet', import.meta.url),'utf8').trim().split('\n').map(l=>l.split('=')));
const dep = JSON.parse(readFileSync(new URL('../deployment.json', import.meta.url),'utf8'));
const provider = new ethers.JsonRpcProvider(BSC_TESTNET.rpc);
const employer = new ethers.Wallet(env.DEPLOYER_PRIVATE_KEY, provider);
const vault = new ethers.Contract(dep.vault, artifact.abi, employer);
const manifest = [
  { name:'Creator A (video)', note:'0.010 tBNB' },
  { name:'Creator B (design)', note:'0.005 tBNB' },
  { name:'Creator C (review)', note:'0.005 tBNB' }];
const denoms = [ethers.parseEther('0.01'), ethers.parseEther('0.005'), ethers.parseEther('0.005')];
const notes = denoms.map(makeNote);
const expiry = Math.floor(Date.now()/1000) + 30*86400;
let tx = await vault.fundBatch(manifestHash(manifest), notes.map(n=>n.commitment), denoms, expiry,
  { value: denoms.reduce((a,b)=>a+b,0n) });
console.log('fundBatch', tx.hash, BSC_TESTNET.explorer+'/tx/'+tx.hash); await tx.wait();
// Creator A redeems to a fresh address (gas sponsored by employer for demo)
const fresh = ethers.Wallet.createRandom().connect(provider);
await (await employer.sendTransaction({ to: fresh.address, value: ethers.parseEther('0.001') })).wait();
tx = await vault.connect(fresh).redeem(notes[0].secret, fresh.address);
console.log('redeem', tx.hash, BSC_TESTNET.explorer+'/tx/'+tx.hash); await tx.wait();
writeFileSync(new URL('../demo-manifest.json', import.meta.url),
  JSON.stringify({ manifest, notes, expiry }, null, 2));
console.log('manifest (auditor view key) saved to demo-manifest.json — keep private');
