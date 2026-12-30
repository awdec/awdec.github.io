import {profile as p,entries,type Copy} from './data/profile.ts';
import {engraving} from './lib/engraving.ts';

const shapes = {
  sun:'<circle cx="12" cy="12" r="4"/><path d="M12 1v3m0 16v3M1 12h3m16 0h3M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2"/>',
  moon:'<path d="M20.8 14a9.2 9.2 0 0 1-10.9-11 9.2 9.2 0 1 0 10.9 11Z"/>',
  arrow:'<path d="M5 19 19 5M5 5h14v14"/>',
  close:'<path d="m5 5 14 14M5 19 19 5"/>',
  pause:'<path stroke-width="3" d="M8 5v14M16 5v14"/>',
  play:'<path d="M6 4v16l13-8Z"/>',
  github:'<path d="M9 21v-3.3c-4.2 1.2-4.1-1.9-5.8-2.4M15 21v-3a3 3 0 0 0-.8-2.4c3-.3 6-1.5 6-6a4.6 4.6 0 0 0-1.3-3.3c.4-1.1.3-2.4-.2-3.5 0 0-1.1-.4-3.7 1a13 13 0 0 0-6 0c-2.6-1.4-3.7-1-3.7-1a5 5 0 0 0-.2 3.5 4.6 4.6 0 0 0-1.3 3.3c0 4.5 3 5.7 6 6A3.4 3.4 0 0 0 9 18"/>',
  user:'<circle cx="12" cy="7" r="4"/><path d="M4 21v-2a6 6 0 0 1 6-6h4a6 6 0 0 1 6 6v2"/>'
};
function icon(id:keyof typeof shapes){
  return `<svg class="icon ${id}" width="24" height="24" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round">${shapes[id]}</svg>`;
}
function t([zh,en]:Copy){
  return `<span lang="zh-CN">${zh}</span><span lang="en">${en}</span>`;
}
const arrow=icon('arrow');
const github = `<a href="${p.github}" target="_blank" rel="noopener">${icon('github')}GitHub ${arrow}</a>`;
function heading(zh:string,en:string){
  return `<h2><span lang="zh-CN">${zh}</span><i>${en}</i></h2>`;
}
function row(i:number) {
  const e=entries[i];
  return `<button class="entry" data-open="${e.id}">
    <span class="index">0${i+1} &nbsp;/&nbsp; ${e.category}</span>
    <strong>${e.name}</strong><span class="subtitle">${t(e.subtitle)}</span>${arrow}
  </button>`;
}
function detail(id:string,title:string,paragraphs:Copy[],suffix=''){
  return `<template id="${id}"><h2 id="detail-title">${title}</h2>${paragraphs.map(c=>'<p>'+t(c)+'</p>').join('')}${suffix}</template>`;
}

export function page() {
  return `<header>
    <a class="brand" href="#top" aria-label="awdec">awdec</a>
    <nav>
      <button data-open="about">${t(['关于','About'])}</button>
      <button data-open="projects">${t(['项目','Projects'])}</button>
      <button data-open="awards">${t(['竞赛','Awards'])}</button>
    </nav>
    <div class="controls">
      <button id="language">${t(['EN','中'])}</button>
      <button id="theme">${icon('moon')}${icon('sun')}</button>
    </div>
  </header>
  <main>
    <div class="intro">
      <div class="index">01 &nbsp;/&nbsp; About</div>
      <h1><span>${p.name[0]}</span><i>${p.name[1]}</i></h1>
      <div class="role"><span>${p.name[0]}</span>${t(p.role)}</div>
      <p class="bio"><span class="study">${t(p.intro)}</span>${t([p.work[0].replace('\n','<br class="break">'),p.work[1]])}</p>
    </div>
    <figure>
      <div class="graphic">
        <div class="engraving">${engraving()}</div>
        <canvas aria-hidden="true"></canvas>
      </div>
      <figcaption><button id="motion">${icon('pause')}${icon('play')}</button>
        <span>Fig. 01</span><b>/</b> Torus Knot <i>T(2, 3)</i>
      </figcaption>
    </figure>
    <div class="links">
      <button data-open="projects" class="cta">${t(['查看项目','Projects'])}${arrow}</button>
      ${github}
      <button data-open="about" class="about-link">${icon('user')}${t(['关于我','About me'])}${arrow}</button>
    </div>
    <section class="work">
      <div>${heading('代表项目','Selected Projects')}${row(0)}${row(1)}</div>
      <div>${heading('竞赛经历','Competitions')}${row(2)}</div>
    </section>
  </main>
  <dialog aria-labelledby="detail-title">
    <div class="panel">
      <button id="close">${icon('close')}</button>
      <article></article>
    </div>
  </dialog>
  ${detail('about',t(['关于我','About me']),p.about,github)}
  ${detail('projects',t(['代表项目','Selected Projects']),[],row(0)+row(1))}
  ${entries.map(e=>detail(e.id,e.name,e.paragraphs)).join('')}
  `;
}
