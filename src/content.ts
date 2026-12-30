import {readFileSync,readdirSync} from 'node:fs';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
import MarkdownIt from 'markdown-it';
import {parse} from 'yaml';

export type Copy=[string,string];
type Fields=Record<string,unknown>;
const md=new MarkdownIt({html:false});
// Markdown in projects/ resolves images relative to content/ after publishing.
const renderImage=md.renderer.rules.image!;
md.renderer.rules.image=(tokens,index,options,env,self)=>{
  const token=tokens[index];
  const url=String(token.attrGet('src')??'');
  token.attrSet('src',url.replace(/^\.\.\/images\//,'images/'));
  return renderImage(tokens,index,options,env,self);
};
export const escape=md.utils.escapeHtml;

function text(fields:Fields,key:string,fallback?:string){
  const value=fields[key]??fallback;
  if((typeof value!=='string' && typeof value!=='number') || !String(value).trim())
    throw Error('缺少或无效的字段 '+key);
  return String(value).trim();
}
function pair(fields:Fields,key:string):Copy{
  const zh=text(fields,key);
  return [zh,text(fields,key+'_en',zh)];
}
function read<T>(dir:string,file:string,convert:(source:string)=>T){
  try{
    return convert(readFileSync(join(dir,file),'utf8').replace(/^\uFEFF/,'').replaceAll('\r\n','\n'));
  }catch(error){
    throw Error('content/'+file+' — '+(error instanceof Error?error.message:error));
  }
}
function document(source:string,allowEmpty=false){
  const header=/^---\n([\s\S]*?)\n---[ \t]*(?:\n|$)/.exec(source);
  if(!header)throw Error('请用两行 --- 包围 YAML 头部');
  const meta:Fields=parse(header[1])??{};
  const parts=source.slice(header[0].length).split(/^[ \t]*<!-- en -->[ \t]*$/m).map(s=>s.trim());
  if(parts.length>2 || (!allowEmpty&&!parts[0]))throw Error('请提供中文正文，最多使用一个 <!-- en --> 分隔符');
  const body:Copy=[parts[0],parts[1]||parts[0]];
  return {meta,body};
}
export type Heading={id:string;level:number;html:string};
function article({meta,body}:ReturnType<typeof document>){
  const title=pair(meta,'title');
  const subtitle=pair(meta,'subtitle');
  const category=text(meta,'category','Project');
  const repo=meta.repo?text(meta,'repo'):'';
  if(repo&&!/^https?:\/\//i.test(repo))throw Error('repo 需要 HTTP 或 HTTPS 地址');
  // The opening paragraph is also the project list summary.
  const parts=body.map((value,lang)=>{
    const tokens=md.parse(value,{});
    if(tokens[0]?.type!=='paragraph_open')throw Error('正文请以一段简介开头');
    const lead=tokens[1];
    const headings:Heading[]=[];
    let n=0;
    for(let i=3;i<tokens.length;i++){
      const token=tokens[i];
      if(token.type==='heading_open'&&(token.tag==='h2'||token.tag==='h3')){
        const id=(lang===0?'zh-':'en-')+(++n);
        token.attrSet('id',id);
        headings.push({id,level:token.tag==='h2'?2:3,
          html:md.renderer.renderInline(tokens[i+1].children??[],md.options,{})});
      }
    }
    return {
      description:lead.content.replace(/\[([^\]]+)\]\([^)]+\)/g,'$1').replace(/[*_`]/g,'').replace(/\s+/g,' '),
      summary:md.renderer.renderInline(lead.children??[],md.options,{}),
      html:md.renderer.render(tokens.slice(3),md.options,{}),
      headings
    };
  });
  const summary:Copy=[parts[0].summary,parts[1].summary];
  const html:Copy=[parts[0].html,parts[1].html];
  const headings:[Heading[],Heading[]]=[parts[0].headings,parts[1].headings];
  return {title,subtitle,category,repo,summary,html,headings,description:parts[0].description};
}

export function loadContent(dir=fileURLToPath(new URL('../content/',import.meta.url))){
  const profile=read(dir,'home.md',source=>{
    const {meta,body}=document(source,true);
    const optional=(key:string)=>meta[key]==null||meta[key]===''?'':text(meta,key);
    const localized=(key:string):Copy=>[optional(key),optional(key+'_en')||optional(key)];
    const name:Copy=[optional('name'),optional('name_en')];
    const github=optional('github');
    if(github&&!/^https?:\/\//i.test(github))throw Error('github 需要 HTTP 或 HTTPS 地址');
    const portrait=optional('portrait');
    if(portrait&&!/^images\/[\w.-]+\.(webp|png|jpe?g|gif|avif)$/i.test(portrait))throw Error('portrait 需要 images/ 下的图片文件名');
    const work:Copy=[md.renderInline(body[0]).replaceAll('\n','<br class="break">'),md.renderInline(body[1])];
    return {name,role:localized('role'),github,portrait,intro:localized('intro'),work};
  });
  const awards=read(dir,'competitions.md',source=>{
    const story={id:'awards',...article(document(source))};
    const html:Copy=[story.html[0].replaceAll('<table>','<table class="results">'),story.html[1].replaceAll('<table>','<table class="results">')];
    return {...story,html};
  });
  const ids=new Set(['index','projects','awards']);
  const projects=readdirSync(join(dir,'projects')).filter(f=>f.endsWith('.md')).sort().map(file=>
    read(dir,'projects/'+file,source=>{
      const doc=document(source);
      const {meta}=doc;
      const id=text(meta,'slug',file.slice(0,-3));
      if(!/^[a-z0-9][a-z0-9-]*$/.test(id)||ids.has(id)||/^(con|prn|aux|nul|com\d|lpt\d)$/.test(id))
        throw Error('页面地址无效或重复 '+id);
      ids.add(id);
      const order=meta.order??100;
      if(typeof order!=='number'||!Number.isFinite(order))throw Error('order 必须是数字');
      return {id,order,featured:meta.featured===true,...article(doc)};
    })
  ).sort((a,b)=>a.order-b.order);
  const featured=projects.filter(p=>p.featured);
  const homepageProjects=(featured.length?featured:projects).slice(0,2);
  return {profile,projects,stories:[...projects,awards],entries:[...homepageProjects,awards]};
}
export const site=loadContent();
