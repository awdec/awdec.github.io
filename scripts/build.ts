import {mkdirSync,readFileSync,writeFileSync,copyFileSync,existsSync,unlinkSync,readdirSync} from 'node:fs';
import {stripTypeScriptTypes} from 'node:module';
import {article,page,projects,projectPageCount,projectPageUrl,PROJECTS_PER_PAGE} from '../src/page.ts';
import {favicon} from '../src/brand.ts';
import {site,escape} from '../src/content.ts';

const read=(file:string)=>readFileSync(new URL('../src/'+file,import.meta.url),'utf8');
export function build(){
  const reader=stripTypeScriptTypes(read('reader.ts'));
  const document=(body:string,script:string,title:string,description:string)=>`<!doctype html>
<html lang="zh-CN" data-theme="a">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${escape(title)}</title>
<meta name="description" content="${escape(description)}">
<link rel="icon" type="image/svg+xml" sizes="any" href="${favicon}">
<script>
const preferred=matchMedia('(prefers-color-scheme:dark)');
let manual=false;
document.documentElement.dataset.theme=preferred.matches?'c':'a';
try{
  const saved=localStorage.getItem('awdec.theme');
  if(saved==='a'||saved==='c'){document.documentElement.dataset.theme=saved;manual=true}
  if(localStorage.getItem('awdec.language')==='en')document.documentElement.lang='en';
}catch{}
if(location.protocol==='file:'){
  const options=new URLSearchParams(location.search);
  const mode=options.get('theme'),lang=options.get('lang');
  if(mode==='a'||mode==='c'){manual=true;document.documentElement.dataset.theme=mode}
  if(lang==='zh-CN'||lang==='en')document.documentElement.lang=lang;
  document.addEventListener('click',event=>{
    const link=event.target.closest('a[href]');
    if(!link||!link.href.startsWith('file:')||link.getAttribute('href').startsWith('#'))return;
    const url=new URL(link.href);
    url.searchParams.set('theme',document.documentElement.dataset.theme);
    url.searchParams.set('lang',document.documentElement.lang);
    link.href=url.href;
  });
}
</script>
<style>${read('style.css')}</style>
</head>
<body id="top">${body}
<script>(()=>{${script}})()</script>
</body></html>`;
  const pages = process.argv.includes('--pages');
  const output = new URL(pages ? '../dist/' : '../',import.meta.url);
  const {stories,profile,projects:items}=site;
  const pagesByName=new Map([
    ['index.html',document(page(),reader,profile.name.filter(Boolean).join(' · ')||'awdec',profile.intro[0]||profile.role[0]||'awdec')]
  ]);
  const totalProjectPages=projectPageCount();
  for(let p=0;p<totalProjectPages;p++){
    const pageItems=items.slice(p*PROJECTS_PER_PAGE,p*PROJECTS_PER_PAGE+PROJECTS_PER_PAGE);
    pagesByName.set(projectPageUrl(p),document(projects(p),reader,'项目 · awdec',pageItems.map(e=>e.title[0]).join(' · ')));
  }
  stories.forEach((story,i)=>{
    pagesByName.set(story.id+'.html',document(article(i),reader,story.title[0]+' · awdec',story.description));
  });

  const images=new URL('../content/images/',import.meta.url);
  const assets=existsSync(images)?readdirSync(images,{withFileTypes:true})
    .filter(f=>f.isFile() && /^[\w.-]+\.(webp|png|jpe?g|gif|avif)$/i.test(f.name))
    .map(f=>'images/'+f.name):[];
  if(profile.portrait&&!assets.includes(profile.portrait))throw Error('content/home.md — 找不到首页图片 '+profile.portrait);
  const files=[...pagesByName.keys(),...assets];
  const manifest=new URL(pages?'../.build-pages.json':'../.build-local.json',import.meta.url);
  const previous:string[]=existsSync(manifest)?JSON.parse(readFileSync(manifest,'utf8')):[];
  mkdirSync(new URL('images/',output),{recursive:true});
  for(const [name,html] of pagesByName)writeFileSync(new URL(name,output),html);
  for(const name of assets)copyFileSync(new URL('../content/'+name,import.meta.url),new URL(name,output));
  // Only retire generated pages and images from the preceding build.
  for(const file of previous){
    if(!/^(?:[a-z0-9-]+\.html|images\/[\w.-]+\.(?:webp|png|jpe?g|gif|avif))$/i.test(file)||files.includes(file))continue;
    const stale=new URL(file,output);
    if(existsSync(stale))unlinkSync(stale);
  }
  writeFileSync(manifest,JSON.stringify(files));
  console.log('Built',pagesByName.size,'pages and',assets.length,'images');
}
build();
