import {site} from '../src/content.ts';
import {createRequire} from 'node:module';
import {mkdirSync} from 'node:fs';
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
const {chromium,webkit}=createRequire(import.meta.url)('playwright');
const browser=process.env.WEBKIT_PATH?await webkit.launch({executablePath:process.env.WEBKIT_PATH}):await chromium.launch({channel:process.env.BROWSER_CHANNEL || 'chrome',headless:true});
const url=new URL('../index.html',import.meta.url).href;
const out=fileURLToPath(new URL('../docs/preview/',import.meta.url));
mkdirSync(out,{recursive:true});
const errors=[];
function watch(page) {
  page.on('pageerror',e=>errors.push(e.message));
  page.on('console',e=>{if(e.type()==='error')errors.push(e.text().slice(0,200))});
  page.setDefaultTimeout(4500);
}
async function checkStories(){
  for(const width of [320,390,768,1440]){
    const page=await browser.newPage({viewport:{width,height:800},colorScheme:'light',reducedMotion:'reduce'});
    watch(page);
    await page.goto(url);
    await page.click('#language');
    await page.click('#theme');
    for(const id of ['awards','projects']){
      await page.click('nav a[href^="'+id+'.html"]');
      await page.waitForSelector('.story');
      assert.equal(new URL(page.url()).pathname.split('/').pop(),id+'.html');
      assert.equal(await page.locator('nav [aria-current=page]').count(),1);
      if(id!=='projects')await page.goBack();
    }
    for(const project of site.projects){
      await page.click('.project-list h2 a[href="'+project.id+'.html"]');
      await page.waitForSelector('.story');
      assert.equal(new URL(page.url()).pathname.split('/').pop(),project.id+'.html');
      assert.equal(await page.getAttribute('html','lang'),'en');
      assert.equal(await page.getAttribute('html','data-theme'),'c');
      await page.reload();
      assert.equal(await page.title(),project.title[1]+' · awdec');
      await page.goBack();
      await page.waitForSelector('.project-list');
    }
    assert.equal(await page.isVisible('dialog'),false);
    for(const id of ['projects',...site.projects.map(p=>p.id),'awards']){
      await page.goto(new URL(id+'.html',url).href);
      for(let i=0;i<4;i++){
        assert.ok(await page.locator('h1').innerText());
        assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),id+' overflow '+width);
        await page.click(i%2?'#language':'#theme');
      }
      await page.emulateMedia({media:'print'});
      assert.equal(await page.isVisible('header'),false);
      assert.equal(await page.isVisible('.reading'),true);
      await page.emulateMedia({media:'screen'});
    }
    await page.click('footer .home');
    await page.waitForSelector('main .work');
    await page.close();
    console.log('PASS article navigation, layout, history and print',width);
  }
}
try{
  await checkStories();
  const sizes=[
    [320,650],[360,740],[390,844],[431,900],[768,1024],[900,700],[1024,600],[1024,768],[1024,1366],
    [1280,720],[1366,768],[1440,900],[1536,754],[1920,1080]
  ];
  for(const [width,height] of sizes){
    const page=await browser.newPage({viewport:{width,height},colorScheme:'light',hasTouch:width<760});
    watch(page);
    await page.goto(url);
    await page.evaluate(async()=>{
      const icon=new Image();
      icon.src=document.querySelector('link[rel=icon]').href;
      await icon.decode();
    });
    const current=()=>page.getAttribute('html','data-theme');
    assert.equal(await current(),'a');
    const controls=await page.locator('.controls').boundingBox();
    for(const theme of ['a','c']){
      if(theme==='c'){
        await page.focus('#theme');
        await page.keyboard.press('Enter');
        assert.equal(await current(),'c');
      }
      if(site.profile.portrait)await page.locator('figure img').evaluate(img=>img.decode());
      assert.equal(await page.locator('canvas,figcaption,figure button').count(),0);
      if([390,768,1440].includes(width)){
        const label=theme==='a'?'scholar':'algorithm';
        await page.screenshot({path:out+label+'-'+width+'.png',fullPage:true,animations:'disabled'});
      }
      for(const lang of ['zh-CN','en']){
        assert.equal(await page.getAttribute('html','lang'),lang);
        const context=[width,height,theme,lang].join('/');
        assert.ok(await page.isVisible('.brand svg'),context);
        assert.equal(await page.isVisible('.brand span'),width>430,context);
        assert.deepEqual(await page.locator('.controls').boundingBox(),controls,context);
        const issues=await page.evaluate(()=>{
          const bounds=Array.from(document.querySelectorAll('header,.brand,header button,.links>*,.work .entry,h1,figure'));
          const errors=bounds.filter(node=>{
            const box=node.getBoundingClientRect();
            return box.x<-.5 || box.right>innerWidth+.5 || node.scrollWidth>node.clientWidth+1;
          }).map(n=>n.outerHTML.slice(0,90));
          const root=document.documentElement;
          if(root.scrollWidth>innerWidth) errors.push('horizontal scrolling');
          if(innerWidth>760 && root.scrollHeight>innerHeight+1) errors.push('items below fold');
          for(const entry of document.querySelectorAll('.work .entry')){
            const title=entry.querySelector('strong').getBoundingClientRect();
            const description=entry.querySelector('.subtitle').getBoundingClientRect();
            if(title.bottom>description.top && title.right>description.left) errors.push(entry.href+' overlap');
          }
          return errors;
        });
        assert.deepEqual(issues,[],context+' '+issues.join(', '));
        await page.click('#language');
      }
      assert.deepEqual(await page.locator('.work .entry').evaluateAll(links=>links.map(a=>a.getAttribute('href'))),site.entries.map(e=>e.id+'.html'));
    }
    await page.click('#language');
    await page.reload();
    assert.equal(await current(),'c');
    assert.equal(await page.getAttribute('html','lang'),'en');
    await page.evaluate(()=>{for(let i=0;i<20;i++)document.querySelector('#theme').click()});
    assert.equal(await current(),'c');
    assert.equal(await page.locator('figure img').count(),Number(Boolean(site.profile.portrait)));
    await page.click('#theme');
    assert.equal(await current(),'a');
    await page.waitForFunction(()=>document.getAnimations().length===0,null,{timeout:2000});
    await page.close();
    console.log('PASS',width,height);
  }
  const page=await browser.newPage({colorScheme:'dark',reducedMotion:'reduce'});
  watch(page);
  await page.addInitScript(()=>Object.defineProperty(window,'localStorage',{get(){throw Error('Storage disabled')}}));
  await page.goto(url);
  assert.equal(await page.getAttribute('html','data-theme'),'c');
  await page.click('#theme');
  assert.equal(await page.getAttribute('html','data-theme'),'a');
  assert.equal(await page.evaluate(()=>document.getAnimations().length),0);
  assert.deepEqual(errors,[]);
  console.log('PASS reduced motion, blocked storage, no browser errors');
}finally{await browser.close()}
