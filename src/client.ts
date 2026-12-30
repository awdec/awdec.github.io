// Supplied by the pre-paint script and inline geometry module in scripts/build.ts.
declare const section:typeof import('./lib/knot.ts').section;
declare const preferred:MediaQueryList;
declare let manual:boolean;
const root = document.documentElement;
const select = <T extends HTMLElement=HTMLElement>(s:string) => document.querySelector<T>(s)!;
const theme = select('#theme'), language = select('#language'), motion = select('#motion');
const dialog = select<HTMLDialogElement>('dialog');
const canvas = select<HTMLCanvasElement>('canvas'), graphic = select('.graphic');
const ctx = canvas.getContext('2d');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
let paused = false, visible = true, frame = 0, elapsed = 0, lastTime=0;
const dark = () => root.dataset.theme==='c';
const chinese = () => root.lang==='zh-CN';
function store(key:string,value:string){try{localStorage.setItem('awdec.'+key,value)}catch{}}
function labels(){
  function label(button:HTMLElement, zh:string, en:string){
    button.title=chinese()?zh:en;
    button.setAttribute('aria-label',button.title);
  }
  if(dark()) label(theme,'切换至学术主题','Switch to Scholar');
  else label(theme,'切换至算法主题','Switch to Algorithm');
  if(paused) label(motion,'播放动画','Play animation');
  else label(motion,'暂停动画','Pause animation');
  label(select('#close'),'关闭','Close');
  language.setAttribute('aria-label',chinese()?'English':'中文');
  document.title=chinese()?'姚仁杰 · Renjie Yao':'Renjie Yao · awdec';
}
language.onclick=()=>{
  root.lang=chinese()?'en':'zh-CN';
  store('language',root.lang);
  labels();
};
document.addEventListener('click',event=>{
  const opener=(event.target as Element).closest<HTMLElement>('[data-open]');
  if(!opener)return;
  const source=select<HTMLTemplateElement>('template#'+opener.dataset.open);
  select('article').replaceChildren(source.content.cloneNode(true));
  if(!dialog.open) dialog.showModal();
  dialog.scrollTop=0;
  select('#close').focus();
  schedule();
});
select('#close').onclick=()=>dialog.close();
dialog.onclick=e=>{if(e.target===dialog)dialog.close()};
dialog.onclose=()=>schedule();

// CPU projection keeps the offline preview independent of WebGL and network access.
let samples:Float32Array|undefined;
function points(){
  const count=520, lines=46;
  const data=new Float32Array(count*lines*5);
  let k=0;
  for(let i=0;i<count;i++){
    const ring=section(i/count);
    for(let j=0;j<lines;j++){
      const p=ring(j/lines+2*i/count);
      data[k++]=p.x;data[k++]=p.y;data[k++]=p.z;data[k++]=p.nz;
      data[k++]=j%9===0?1.55:1;
    }
  }
  return data;
}
let mx=0,my=0,tx=0,ty=0;
graphic.onpointermove=e=>{
  if(e.pointerType!=='mouse')return;
  const box=graphic.getBoundingClientRect();
  tx=((e.clientX-box.left)/box.width-.5)*.32;
  ty=((e.clientY-box.top)/box.height-.5)*.28;
};
graphic.onpointerleave=()=>{tx=ty=0};
function paint(){
  if(!ctx || !dark())return;
  const data=samples??=points();
  const w=canvas.width,h=canvas.height;
  const s=Math.min(w/7.34,h/7.34);
  const time=elapsed*.00022;
  const still=reduced.matches;
  const ax=.54+(still?0:.13*Math.sin(time*.89)+my);
  const ay=-.15+(still?0:.33*Math.sin(time*.65)+mx);
  const twist=-.34+(still?0:.21*Math.sin(time*.45));
  const ca=Math.cos(ax),sa=Math.sin(ax),cb=Math.cos(ay),sb=Math.sin(ay),ct=Math.cos(twist),st=Math.sin(twist);
  ctx.clearRect(0,0,w,h);
  ctx.globalCompositeOperation='lighter';
  ctx.fillStyle='#83ffda';
  const size=Math.max(.82,s*.015);
  for(let i=0;i<data.length;i+=5){
    const x=data[i],y=data[i+1],z=data[i+2];
    const a=y*ca-z*sa,b=y*sa+z*ca;
    const c=x*cb+b*sb,d=b*cb-x*sb;
    const u=(c*ct-a*st)*s+w*.5,v=(c*st+a*ct)*s+h*.49;
    const power=data[i+4];
    const r=size*power*(1+d*.09);
    ctx.globalAlpha=Math.min(1,Math.max(.12,.46+.11*d+.2*data[i+3])*power);
    ctx.fillRect(u,v,r,r);
  }
}
function tick(now:number){
  if(now-lastTime>31){
    elapsed+=Math.min(55,now-lastTime);
    lastTime=now;
    mx+=(tx-mx)*.1;my+=(ty-my)*.1;
    paint();
  }
  frame=requestAnimationFrame(tick);
}
function schedule(){
  cancelAnimationFrame(frame);
  if(ctx && dark() && !paused && !reduced.matches && visible && !document.hidden && !dialog.open){
    lastTime=performance.now();
    frame=requestAnimationFrame(tick);
  }
}
function resize(){
  if(!dark())return;
  if(!ctx){
    canvas.hidden=true;
    motion.style.display='none';
    select('.engraving').style.opacity='1';
    return;
  }
  const ratio=Math.min(devicePixelRatio,2);
  canvas.width=Math.round(graphic.clientWidth*ratio);
  canvas.height=Math.round(graphic.clientHeight*ratio);
  paint();
}
motion.onclick=()=>{paused=!paused;motion.classList.toggle('paused',paused);labels();schedule()};
new ResizeObserver(resize).observe(graphic);
new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;schedule()}).observe(graphic);
document.addEventListener('visibilitychange',schedule);
reduced.onchange=()=>{paint();schedule()};

let animations:Animation[]=[];
function applyTheme(next:string){
  if(next===root.dataset.theme)return;
  const start=graphic.getBoundingClientRect();
  const animate=!reduced.matches && !dialog.open && start.bottom>0 && start.top<innerHeight;
  const oldLayer=dark()?canvas:select('.engraving');
  animations.forEach(a=>a.cancel());
  animations=[];
  root.classList.toggle('switching',animate);
  root.dataset.theme=next;
  labels();
  elapsed=mx=my=0;
  resize();
  if(animate){
    const end=graphic.getBoundingClientRect();
    const shiftX=start.left+start.width/2-end.left-end.width/2;
    const shiftY=start.top+start.height/2-end.top-end.height/2;
    const duration=innerWidth>760?550:270;
    const ease={duration,easing:'cubic-bezier(.22,.68,.22,1)'};
    if(innerWidth>760){
      const from='translate('+shiftX+'px,'+shiftY+'px) scale('+start.width/end.width+','+start.height/end.height+')';
      animations.push(graphic.animate([{transform:from},{transform:'none'}],ease));
    }
    const newLayer=dark()?canvas:select('.engraving');
    animations.push(oldLayer.animate([{opacity:1},{opacity:0,offset:.68},{opacity:0}],{duration}));
    animations.push(newLayer.animate([{opacity:0},{opacity:1}],{duration}));
    for(const node of document.querySelectorAll('.intro,.links,.work,figcaption')){
      animations.push(node.animate([{opacity:0},{opacity:0,offset:.26},{opacity:1}],{duration}));
    }
  }
  schedule();
}
theme.onclick=()=>{
  manual=true;
  applyTheme(dark()?'a':'c');
  store('theme',root.dataset.theme!);
};
preferred.onchange=()=>{if(!manual)applyTheme(preferred.matches?'c':'a')};
labels();
resize();
schedule();
