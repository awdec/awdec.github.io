import {createServer,type ServerResponse} from 'node:http';
import {existsSync,readFileSync,watch} from 'node:fs';
import {spawnSync} from 'node:child_process';
import {extname} from 'node:path';

const port=Number(process.env.PORT || 4321);
const root=new URL('../',import.meta.url);
const types:Record<string,string>={'.html':'text/html; charset=utf-8','.webp':'image/webp','.jpg':'image/jpeg','.jpeg':'image/jpeg','.png':'image/png','.gif':'image/gif','.avif':'image/avif'};
const clients=new Set<ServerResponse>();
let files=new Set<string>();
let error='';
let revision=Date.now();

function notify(client:ServerResponse){
  client.write('data: '+revision+'\n\n');
}
function rebuild(){
  const result=spawnSync(process.execPath,['scripts/build.ts'],{cwd:root,encoding:'utf8'});
  if(result.status===0){
    files=new Set(JSON.parse(readFileSync(new URL('.build-local.json',root),'utf8')));
    error='';
    console.log(result.stdout.trim());
  }else{
    const message=result.stderr||result.error?.message||'构建失败';
    error=message.split(/\r?\nError: /).pop()!.split(/\r?\n\s+at /)[0];
    console.error(message);
  }
  revision++;
  clients.forEach(notify);
}

// Only the HTTP preview receives this script. Send the current version on
// connect too, so a save between page load and subscription is never lost.
function preview(html:string){
  const script=`<script>
    const stream=new EventSource('/__updates');
    stream.onmessage=event=>{
      if(Number(event.data)!==${revision}){stream.close();location.reload()}
    };
    window.addEventListener('pagehide',()=>stream.close());
    window.addEventListener('pageshow',event=>{if(event.persisted)location.reload()});
  </script>`;
  return html.replace('</body>',script+'</body>');
}

let timer:NodeJS.Timeout;
for(const dir of ['src','content'])watch(new URL(dir,root),{recursive:true},()=>{
  clearTimeout(timer);
  timer=setTimeout(rebuild,120);
});
rebuild();
const server=createServer((req,res)=>{
  const path=req.url?.split('?')[0];
  res.setHeader('Cache-Control','no-store');
  if(path==='/__updates'){
    res.writeHead(200,{'Content-Type':'text/event-stream'});
    clients.add(res);
    res.on('close',()=>clients.delete(res));
    notify(res);
    return;
  }
  const name=path==='/'?'index.html':path?.slice(1)??'';
  if(error&&name.endsWith('.html')){
    const message=error.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
    res.writeHead(500,{'Content-Type':types['.html']});
    res.end(preview(`<!doctype html><html lang="zh-CN"><meta charset="utf-8">
      <meta name="viewport" content="width=device-width,initial-scale=1">
      <title>本地预览 · 构建失败</title>
      <style>body{max-width:48rem;margin:10vh auto;padding:0 6vw;font:17px/1.7 system-ui;background:#faf8f3;color:#182965}pre{white-space:pre-wrap;overflow-wrap:anywhere;background:#fff;padding:1em;border-left:4px solid #aa4335;color:#742820}</style>
      <body><h1>构建失败</h1><pre role="alert">${message}</pre>
      <p>修正后按 Ctrl + S 保存，页面会自动刷新。</p></body></html>`));
    return;
  }
  if(!files.has(name)){res.writeHead(404).end();return}
  const file=new URL(name,root);
  if(!existsSync(file)){res.writeHead(404).end();return}
  const ext=extname(name).toLowerCase();
  res.writeHead(200,{'Content-Type':types[ext]});
  res.end(ext==='.html'?preview(readFileSync(file,'utf8')):readFileSync(file));
});
server.listen(port,'127.0.0.1',()=>{
  const address=server.address();
  if(address&&typeof address!=='string')console.log('http://127.0.0.1:'+address.port+'/');
});
