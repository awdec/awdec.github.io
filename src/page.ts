import {site,escape,type Copy,type Heading} from './content.ts';
import {mark} from './brand.ts';
const {profile:p,entries,stories}=site;

const shapes = {
  sun:'<circle cx="12" cy="12" r="4"/><path d="M12 1v3m0 16v3M1 12h3m16 0h3M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2"/>',
  moon:'<path d="M20.8 14a9.2 9.2 0 0 1-10.9-11 9.2 9.2 0 1 0 10.9 11Z"/>',
  arrow:'<path d="M5 19 19 5M5 5h14v14"/>',
  github:'<path d="M9 21v-3.3c-4.2 1.2-4.1-1.9-5.8-2.4M15 21v-3a3 3 0 0 0-.8-2.4c3-.3 6-1.5 6-6a4.6 4.6 0 0 0-1.3-3.3c.4-1.1.3-2.4-.2-3.5 0 0-1.1-.4-3.7 1a13 13 0 0 0-6 0c-2.6-1.4-3.7-1-3.7-1a5 5 0 0 0-.2 3.5 4.6 4.6 0 0 0-1.3 3.3c0 4.5 3 5.7 6 6A3.4 3.4 0 0 0 9 18"/>'
};
function icon(id:keyof typeof shapes){
  return `<svg class="icon ${id}" width="24" height="24" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round">${shapes[id]}</svg>`;
}

function toc(headings:[Heading[],Heading[]]){
  return headings.map((list,i)=>{
    if(!list.length)return '';
    const lang=i===0?'zh-CN':'en';
    const label=i===0?'目录':'Contents';
    const links=list.map(h=>`<a href="#${h.id}"${h.level===3?' class="sub"':''}>${h.html}</a>`).join('');
    return `<nav class="toc" lang="${lang}" aria-label="${label}"><span class="toc-title">${label}</span>${links}</nav>`;
  }).join('');
}
export function article(index:number){
  const story=stories[index];
  const prev=stories[(index-1+stories.length)%stories.length];
  const next=stories[(index+1)%stories.length];
  return `${header(story.id)}
  <article role="main" class="story">
    <aside><a class="home" href="index.html">← ${t(['返回首页','Home'])}</a>
      ${toc(story.headings)}
    </aside>
    <div class="reading">
      <h1>${t(story.title)}</h1>
      ${story.subtitle.some(Boolean)?(story.repo
        ?`<a class="deck repo-link" href="${escape(story.repo)}" target="_blank" rel="noopener">${icon('github')}${t(story.subtitle)}${arrow}</a>`
        :'<div class="deck'+(story.id==='awards'?' align-right':'')+'">'+t(story.subtitle)+'</div>'):''}
      <p class="lead">${inline(story.summary)}</p>
      <div class="markdown" lang="zh-CN">${story.html[0]}</div>
      <div class="markdown" lang="en">${story.html[1]}</div>
      <footer><a class="home" href="${prev.id}.html">← ${t(prev.title)}</a>
        <a href="${next.id}.html">${t(next.title)} →</a></footer>
    </div>
  </article>`;
}
function t([zh,en]:Copy){return inline([escape(zh),escape(en)])}
function inline([zh,en]:Copy){
  return `<span lang="zh-CN">${zh}</span><span lang="en">${en}</span>`;
}
const arrow=icon('arrow');
const github = p.github && `<a href="${escape(p.github)}" target="_blank" rel="noopener">${icon('github')}GitHub ${arrow}</a>`;
function heading(zh:string,en:string){
  return `<h2><span lang="zh-CN">${zh}</span><i>${en}</i></h2>`;
}
function row(i:number) {
  const e=entries[i];
  const subtitle=e.repo
    ?`<a class="subtitle repo-link" href="${escape(e.repo)}" target="_blank" rel="noopener">${icon('github')}${t(e.subtitle)}</a>`
    :`<a class="subtitle" href="${e.id}.html">${t(e.subtitle)}</a>`;
  return `<div class="entry">
    <a class="index" href="${e.id}.html">0${i+1} &nbsp;/&nbsp; ${escape(e.category)}</a>
    <a class="title" href="${e.id}.html"><strong>${t(e.title)}</strong></a>
    ${subtitle}
    <a class="arrow-link" href="${e.id}.html">${arrow}</a>
  </div>`;
}

function header(current='') {
  const item=(id:string,copy:Copy)=>
    `<a href="${id}.html"${id===current?' aria-current="page"':''}>${t(copy)}</a>`;
  return `<header>
    <a class="brand" href="${current?'index.html':'#top'}" aria-label="awdec">${mark}<span>awdec</span></a>
    <nav>
      ${item('projects',['项目','Projects'])}
      ${item('awards',['竞赛','Competitions'])}
    </nav>
    <div class="controls">
      <button id="language">${t(['EN','中'])}</button>
      <button id="theme">${icon('moon')}${icon('sun')}</button>
    </div>
  </header>`;
}
export const PROJECTS_PER_PAGE=3;
export function projectPageCount(){return Math.max(1,Math.ceil(site.projects.length/PROJECTS_PER_PAGE))}
export function projectPageUrl(p:number){return p===0?'projects.html':`projects-${p+1}.html`}
export function projects(page=0){
  const total=projectPageCount();
  const items=site.projects.slice(page*PROJECTS_PER_PAGE,page*PROJECTS_PER_PAGE+PROJECTS_PER_PAGE);
  const pagination=total>1?`<nav class="pagination">
    ${page>0?`<a href="${projectPageUrl(page-1)}">← ${t(['上一页','Prev'])}</a>`:'<span></span>'}
    <span class="page-indicator">${page+1} / ${total}</span>
    ${page<total-1?`<a href="${projectPageUrl(page+1)}">${t(['下一页','Next'])} →</a>`:'<span></span>'}
  </nav>`:'';
  return `${header('projects')}
  <article role="main" class="story">
    <aside><a class="home" href="index.html">← ${t(['返回首页','Home'])}</a></aside>
    <div class="reading">
      <h1>${t(['项目','Projects'])}</h1>
      <div class="project-list">
        ${items.map(e=>`<section>
          <h2><a href="${e.id}.html">${t(e.title)} ${arrow}</a></h2>
          <p>${inline(e.summary)}</p>
        </section>`).join('')}
      </div>
      ${pagination}
    </div>
  </article>`;
}

export function page() {
  const [zh,en]=p.name.map(escape);
  const name=zh&&en?`<span>${zh}</span><i>${en}</i>`:zh||en;
  const study=p.intro.some(Boolean)?`<span class="study">${t(p.intro)}</span>`:'';
  return `${header()}
  <main>
    <div class="intro">
      <div class="index">01 &nbsp;/&nbsp; About</div>
      ${name?`<h1>${name}</h1>`:''}
      ${p.role.some(Boolean)?`<div class="role">${zh&&en?`<span class="local-name">${zh}</span>`:''}${t(p.role)}</div>`:''}
      ${study||p.work.some(Boolean)?`<p class="bio">${study}${inline(p.work)}</p>`:''}
    </div>
    ${p.portrait?`<figure><img src="${p.portrait}" alt="" fetchpriority="high"></figure>`:''}
    <div class="links">
      <a href="projects.html" class="cta">${t(['查看项目','Projects'])}${arrow}</a>
      ${github}
    </div>
    <section class="work" id="projects">
      <div>${heading('代表项目','Selected Projects')}${entries.slice(0,-1).map((_,i)=>row(i)).join('')}</div>
      <div>${heading('竞赛经历','Competitions')}${row(entries.length-1)}</div>
    </section>
  </main>`;
}
