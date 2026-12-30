import {mkdirSync,readFileSync,writeFileSync} from 'node:fs';
import {stripTypeScriptTypes} from 'node:module';
import {page} from '../src/page.ts';

const read=(file:string)=>readFileSync(new URL('../src/'+file,import.meta.url),'utf8');
export function build(){
  const client=stripTypeScriptTypes(read('lib/knot.ts').replace('export function','function')+'\n'+read('client.ts'));
  const html=`<!doctype html>
<html lang="zh-CN" data-theme="a">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>姚仁杰 · Renjie Yao</title>
<meta name="description" content="姚仁杰（awdec），算法竞赛选手、开发者。在线评测系统与算法竞赛数据分析。">
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 48 48'%3E%3Crect width='48' height='48' fill='%23182965'/%3E%3Ctext x='10' y='35' font-family='serif' font-style='italic' font-size='40' fill='white'%3Ea%3C/text%3E%3C/svg%3E">
<script>
const preferred=matchMedia('(prefers-color-scheme:dark)');
let manual=false;
document.documentElement.dataset.theme=preferred.matches?'c':'a';
try{
  const saved=localStorage.getItem('awdec.theme');
  if(saved==='a'||saved==='c'){document.documentElement.dataset.theme=saved;manual=true}
  if(localStorage.getItem('awdec.language')==='en')document.documentElement.lang='en';
}catch{}
</script>
<style>${read('style.css')}</style>
</head>
<body id="top">${page()}
<script>(()=>{${client}})()</script>
</body></html>`;
  const pages = process.argv.includes('--pages');
  const output = new URL(pages ? '../dist/' : '../',import.meta.url);
  if (pages) mkdirSync(output,{recursive:true});
  writeFileSync(new URL('index.html',output),html);
  console.log('Built',pages ? 'dist/index.html' : 'index.html',Math.round(Buffer.byteLength(html)/1024),'KiB');
}
build();
