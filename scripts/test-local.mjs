import Ganache from 'ganache';
import { ethers } from 'ethers';
import { artifact, makeNote, manifestHash } from './lib.mjs';

const server = Ganache.server({ logging: { quiet: true } });
await server.listen(0);
const port = server.address().port;
const provider = new ethers.JsonRpcProvider(`http://127.0.0.1:${port}`);
const [employer, employeeFresh, auditor] = await Promise.all([0,1,2].map(i => provider.getSigner(i)));
const vault = await new ethers.ContractFactory(artifact.abi, artifact.bytecode, employer).deploy();
await vault.waitForDeployment();
console.log('vault', await vault.getAddress());

// Payroll batch: 3 creators, fixed denominations, names stay off-chain
const manifest = [
  { name: 'Creator A (video)', amountNote: '0.010 tBNB' },
  { name: 'Creator B (design)', amountNote: '0.005 tBNB' },
  { name: 'Creator C (review)', amountNote: '0.005 tBNB' },
];
const denoms = [ethers.parseEther('0.01'), ethers.parseEther('0.005'), ethers.parseEther('0.005')];
const notes = denoms.map(makeNote);
const expiry = Math.floor(Date.now()/1000) + 30*86400;
const tx = await vault.fundBatch(manifestHash(manifest), notes.map(n=>n.commitment), denoms, expiry,
  { value: denoms.reduce((a,b)=>a+b,0n) });
console.log('fundBatch tx', tx.hash); await tx.wait();

// Employee redeems to a fresh address; chain only sees commitment+denom
const before = await provider.getBalance(await employeeFresh.getAddress());
const rtx = await vault.connect(employeeFresh).redeem(notes[0].secret, await employeeFresh.getAddress());
console.log('redeem tx', rtx.hash); await rtx.wait();
const after = await provider.getBalance(await employeeFresh.getAddress());
console.log('employee received ~', ethers.formatEther(after-before), 'tBNB (minus gas)');

// Double-spend must fail
let doubleSpendBlocked = false;
try { await vault.connect(employeeFresh).redeem.staticCall(notes[0].secret, await employeeFresh.getAddress()); }
catch { doubleSpendBlocked = true; }
console.log('double-spend blocked:', doubleSpendBlocked);

// Auditor selective disclosure: manifest -> commitments -> on-chain status
for (const [i,n] of notes.entries()) {
  const s = await vault.connect(auditor).noteStatus(n.commitment);
  console.log(`audit ${manifest[i].name}: denom=${ethers.formatEther(s[0])} spent=${s[3]}`);
}
console.log('totalFunded', ethers.formatEther(await vault.totalFunded()),
            'totalRedeemed', ethers.formatEther(await vault.totalRedeemed()),
            'notes', (await vault.noteCount()).toString());
await server.close();
if (!doubleSpendBlocked) process.exit(1);
console.log('LOCAL TEST PASS');
