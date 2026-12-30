import {createRequire} from 'node:module';
import {mkdirSync} from 'node:fs';
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
const {chromium}=createRequire(import.meta.url)('playwright');
const browser=await chromium.launch({channel:process.env.BROWSER_CHANNEL || 'chrome',headless:true});
const url=new URL('../index.html',import.meta.url).href;
const out=fileURLToPath(new URL('../docs/preview/',import.meta.url));
mkdirSync(out,{recursive:true});
const errors=[];
function watch(page) {
  page.on('pageerror',e=>errors.push(e.message));
  page.on('console',e=>{if(e.type()==='error')errors.push(e.text().slice(0,200))});
  page.setDefaultTimeout(4500);
}
try{
  for(const [width,height] of [[1440,900],[390,844],[360,740],[768,1024],[1024,768],[1920,1080],[1280,720],[320,650]]){
    const page=await browser.newPage({viewport:{width,height},colorScheme:'light',hasTouch:width<760});
    watch(page);
    await page.goto(url);
    const current=()=>page.getAttribute('html','data-theme');
    assert.equal(await current(),'a');
    for(const theme of ['a','c']){
      if(theme==='c'){
        await page.focus('#theme');
        await page.keyboard.press('Enter');
        await page.waitForTimeout(650);
        assert.equal(await current(),'c');
        await page.click('#motion');
        assert.equal(await page.getAttribute('#motion','aria-label'),'播放动画');
        const sample=()=>page.evaluate(()=>document.querySelector('canvas').toDataURL().slice(-5000));
        const still=await sample();
        await page.waitForTimeout(80);
        assert.equal(await sample(),still);
        await page.evaluate(()=>window.scrollTo(0,0));
      }
      if(width===1440 || width===390){
        const label=theme==='a'?'scholar':'algorithm';
        await page.screenshot({path:out+label+'-'+width+'.png',fullPage:true});
      }
      for(const lang of ['zh-CN','en']){
        assert.equal(await page.getAttribute('html','lang'),lang);
        const overflow=await page.evaluate(()=>{
          const bounds=Array.from(document.querySelectorAll('header button,.links>*,.work button,h1,figure'));
          return bounds.filter(node=>{
            const box=node.getBoundingClientRect();
            return box.x<-.5 || box.right>innerWidth+.5 || node.scrollWidth>node.clientWidth+1;
          }).map(n=>n.outerHTML.slice(0,90));
        });
        assert.deepEqual(overflow,[],[width,theme,lang,overflow].join('/'));
        await page.click('#language');
      }
      if(width===390 || width===1440){
        for(const id of ['oj','atlas','awards']){
          const button=page.locator('.work [data-open='+id+']');
          await button.click();
          assert.equal(await page.locator('dialog p').count(),2);
          await page.keyboard.press('Escape');
          assert.equal(await button.evaluate(b=>b===document.activeElement),true);
        }
        await page.click('nav [data-open=projects]');
        await page.click('dialog [data-open=atlas]');
        assert.equal(await page.textContent('#detail-title'),'XCPCAtlas');
        await page.click('#close');
      }
    }
    await page.click('#language');
    await page.reload();
    assert.equal(await current(),'c');
    assert.equal(await page.getAttribute('html','lang'),'en');
    await page.evaluate(()=>{for(let i=0;i<20;i++)document.querySelector('#theme').click()});
    assert.equal(await current(),'c');
    assert.equal(await page.locator('canvas').count(),1);
    await page.click('#theme');
    await page.waitForTimeout(600);
    assert.equal(await current(),'a');
    assert.equal(await page.evaluate(()=>document.getAnimations().length),0);
    await page.close();
    console.log('PASS',width,height);
  }
  const page=await browser.newPage({colorScheme:'dark',reducedMotion:'reduce'});
  watch(page);
  await page.addInitScript(()=>Object.defineProperty(window,'localStorage',{get(){throw Error('Storage disabled')}}));
  await page.goto(url);
  assert.equal(await page.getAttribute('html','data-theme'),'c');
  assert.equal(await page.isVisible('#motion'),false);
  await page.click('#theme');
  assert.equal(await page.getAttribute('html','data-theme'),'a');
  assert.equal(await page.evaluate(()=>document.getAnimations().length),0);
  assert.deepEqual(errors,[]);
  console.log('PASS reduced motion, blocked storage, no browser errors');
}finally{await browser.close()}
