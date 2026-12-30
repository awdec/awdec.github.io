import {createServer} from 'node:http';
import {readFileSync,watch} from 'node:fs';
import {execFileSync} from 'node:child_process';
import './build.ts';

const port=Number(process.env.PORT || 4321);
const file=new URL('../index.html',import.meta.url);
let timer: NodeJS.Timeout;
watch(new URL('../src',import.meta.url),{recursive:true},()=>{
  clearTimeout(timer);
  timer=setTimeout(()=>{
    try{execFileSync(process.execPath,['scripts/build.ts'],{stdio:'inherit'})}catch{console.error('Fix build errors to continue')}
  },100);
});
createServer((req,res)=>{
  const path=req.url?.split('?')[0];
  if(path!=='/' && path!=='/index.html'){res.writeHead(404).end();return}
  res.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store'});
  res.end(readFileSync(file));
}).listen(port,'127.0.0.1',()=>console.log('http://127.0.0.1:'+port+'/'));
