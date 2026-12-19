import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
const port = process.env.PORT || 4317;
createServer(async (req,res)=>{
  try{ const body = await readFile(new URL('../web/index.html', import.meta.url));
    res.writeHead(200,{'content-type':'text/html'}); res.end(body);
  }catch{ res.writeHead(404); res.end('not found'); }
}).listen(port, ()=>console.log('PrivatePayroll BNB at http://localhost:'+port));
