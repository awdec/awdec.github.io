import {createRequire} from 'node:module';
import {spawn} from 'node:child_process';
import {once} from 'node:events';
import {mkdtempSync,cpSync,rmSync,writeFileSync} from 'node:fs';
import {join,dirname} from 'node:path';
import assert from 'node:assert/strict';
const {chromium}=createRequire(import.meta.url)('playwright');
const browser=await chromium.launch({channel:process.env.BROWSER_CHANNEL||'chrome'});
const root=process.cwd();
const cwd=mkdtempSync(join(root,'.test-dev-'));
let server;
try{
  for(const file of ['src','scripts','content','package.json'])cpSync(file,join(cwd,file),{recursive:true});
  const save=body=>writeFileSync(join(cwd,'content/home.md'),'---\n'+body+'\n---\n');
  save('portrait: invalid');
  server=spawn(process.execPath,['scripts/dev.ts'],{cwd,env:{...process.env,PORT:'0'}});
  const url=await new Promise((resolve,reject)=>{
    const timer=setTimeout(()=>reject(Error('Dev server did not start')),10000);
    server.stdout.on('data',chunk=>{
      const address=chunk.toString().match(/http:\/\/127\.0\.0\.1:\d+\//);
      if(address){clearTimeout(timer);resolve(address[0])}
    });
  });
  const page=await browser.newPage({colorScheme:'light'});
  page.setDefaultTimeout(6000);
  await page.goto(url);
  await page.locator('[role=alert]').filter({hasText:'home.md'}).waitFor();
  save('name: Demo\nintro: Hello');
  await page.locator('h1').filter({hasText:'Demo'}).waitFor();
  await page.locator('.study').filter({hasText:'Hello'}).waitFor();
  save('# name: Demo\n# intro: Hello\nrole: Developer');
  await page.waitForFunction(()=>document.title==='awdec'&&document.querySelector('main'));
  assert.equal(await page.locator('figure,h1,.study').count(),0);
  for(const width of [320,390,768,1440]){
    await page.setViewportSize({width,height:800});
    for(let i=0;i<2;i++){
      assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
      await page.click('#theme');
    }
  }
  save('portrait: images/missing.webp');
  await page.locator('[role=alert]').filter({hasText:'missing.webp'}).waitFor();
  save('name: Recovered');
  await page.locator('h1').filter({hasText:'Recovered'}).waitFor();
  console.log('PASS automatic save, optional fields, initial error, rebuild failure and recovery');
}finally{
  await browser.close();
  if(server&&server.exitCode===null){server.kill();await once(server,'exit')}
  if(dirname(cwd)===root)rmSync(cwd,{recursive:true,force:true});
}
