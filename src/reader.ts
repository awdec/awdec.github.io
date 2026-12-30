declare let manual:boolean;
{
  const html=document.documentElement;
  const themeButton=document.getElementById('theme')!;
  const languageButton=document.getElementById('language')!;
  const scheme=matchMedia('(prefers-color-scheme: dark)');
  const initialTitle=document.title;
  function refresh(){
    const zh=html.lang==='zh-CN', dark=html.dataset.theme==='c';
    const themeLabel=dark?(zh?'切换至学术主题':'Switch to Scholar'):(zh?'切换至算法主题':'Switch to Algorithm');
    themeButton.setAttribute('aria-label',themeLabel);
    themeButton.title=themeLabel;
    languageButton.setAttribute('aria-label',zh?'English':'中文');
    const title=document.querySelector<HTMLElement>('h1');
    const name=title?.querySelector('i')?.textContent;
    document.title=title&&document.querySelector('.story')?title.innerText+' · awdec':
      (!zh&&name?name+' · awdec':initialTitle);
    refreshToc();
  }
  const tocLinks=[...document.querySelectorAll<HTMLAnchorElement>('.toc a[href^="#"]')];
  let tocObserver:IntersectionObserver|undefined;
  function refreshToc(){
    tocObserver?.disconnect();
    tocLinks.forEach(link=>link.classList.remove('active'));
    if(!tocLinks.length)return;
    const targets=new Map<string,HTMLAnchorElement>();
    const headings:HTMLElement[]=[];
    for(const link of tocLinks){
      if(link.parentElement?.lang!==html.lang)continue;
      const id=link.getAttribute('href')!.slice(1);
      const heading=document.getElementById(id);
      if(heading){targets.set(id,link);headings.push(heading)}
    }
    if(!headings.length)return;
    const observer=new IntersectionObserver(entries=>{
      for(const entry of entries){
        if(!entry.isIntersecting)continue;
        tocLinks.forEach(link=>link.classList.remove('active'));
        targets.get(entry.target.id)?.classList.add('active');
      }
    },{rootMargin:'-12% 0px -75% 0px'});
    tocObserver=observer;
    headings.forEach(heading=>observer.observe(heading));
  }
  themeButton.onclick=()=>{
    manual=true;
    html.dataset.theme=html.dataset.theme==='a'?'c':'a';
    try{localStorage.setItem('awdec.theme',html.dataset.theme)}catch{}
    refresh();
  };
  languageButton.onclick=()=>{
    html.lang=html.lang==='zh-CN'?'en':'zh-CN';
    try{localStorage.setItem('awdec.language',html.lang)}catch{}
    refresh();
  };
  scheme.onchange=()=>{
    if(!manual){html.dataset.theme=scheme.matches?'c':'a';refresh()}
  };
  refresh();
}
