import {test} from 'node:test';
import assert from 'node:assert/strict';
import {cpSync,existsSync,mkdtempSync,readFileSync,rmSync,unlinkSync,writeFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {join,dirname} from 'node:path';
import {loadContent,site} from '../src/content.ts';
import {page} from '../src/page.ts';

test('home links to featured projects and competitions',()=>{
  const html=page();
  assert.equal(html.includes('<figure>'),Boolean(site.profile.portrait));
  assert.doesNotMatch(html,/<canvas|<dialog/);
  const featured=site.projects.filter(p=>p.featured);
  const expected=(featured.length?featured:site.projects).slice(0,2);
  assert.deepEqual([...html.matchAll(/class="title" href="([^"]+)"/g)].map(m=>m[1]),
    [...expected.map(p=>p.id+'.html'),'awards.html']);
});

test('Markdown discovery, fallback, escaping, duplicate routes and stale output',t=>{
  const root=process.cwd();
  const cwd=mkdtempSync(join(root,'.test-content-'));
  t.after(()=>{if(dirname(cwd)===root)rmSync(cwd,{recursive:true,force:true})});
  for(const file of ['src','content','scripts','package.json'])cpSync(file,join(cwd,file),{recursive:true});
  const file=join(cwd,'content/projects/test-demo.md');
  const build=()=>execFileSync(process.execPath,['scripts/build.ts','--pages'],{cwd,stdio:'pipe'});
  const html=(name:string)=>readFileSync(join(cwd,'dist',name+'.html'),'utf8');
  const project=join(cwd,'dist/test-demo.html');
  const source='---\ntitle: A & B\nsubtitle: 示例\norder: -1\n---\n\n第一段 **加粗**\n\n## 内容\n\n- 测试\n\n![测试](../images/demo.png)\n\n<script>alert(1)</script>';
  writeFileSync(file,source);
  build();
  assert.match(html('projects'),/href="test-demo.html"/);
  assert.match(html('test-demo'),/A &amp; B/);
  assert.match(html('test-demo'),/<li>测试<\/li>/);
  assert.ok(html('test-demo').includes('src="images/demo.png"'));
  assert.doesNotMatch(html('test-demo'),/<script>alert/);
  assert.equal(html('test-demo').split('<strong>加粗</strong>').length,3);
  writeFileSync(file,source.replace('order: -1','slug: awards'));
  assert.throws(()=>loadContent(join(cwd,'content')),/test-demo.md.*awards/);
  unlinkSync(file);
  build();
  assert.equal(existsSync(project),false);
  assert.doesNotMatch(html('projects'),/test-demo.html/);
  writeFileSync(join(cwd,'content/home.md'),'---\n# name: Hidden\n# portrait: images/missing.webp\n---\n');
  build();
  assert.doesNotMatch(html('index'),/<figure>|<h1>|<p class="bio">|Hidden|__updates/);
  assert.match(html('index'),/<title>awdec<\/title>/);
});
