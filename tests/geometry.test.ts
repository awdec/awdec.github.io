import {test} from 'node:test';
import assert from 'node:assert/strict';
import {section} from '../src/lib/knot.ts';
import {engraving} from '../src/lib/engraving.ts';
import {entries,profile} from '../src/data/profile.ts';

test('the trefoil closes and has a unit normal at every sample',()=>{
  for(let i=0;i<100;i++){
    const u=i/100, v=(i*17%97)/97;
    const p=section(u)(v), q=section(u+1)(v+1);
    assert.ok(Math.hypot(q.x-p.x,q.y-p.y,q.z-p.z)<1e-10);
    assert.ok(Math.abs(Math.hypot(p.nx,p.ny,p.nz)-1)<1e-10);
    assert.ok(Math.hypot(p.x,p.y,p.z)<3.5);
  }
});

test('engraving emits seven valid stroke groups',()=>{
  const svg=engraving();
  const paths=Array.from(svg.matchAll(/<path stroke-width="[^"]+" d="([^"]+)"/g));
  assert.equal(paths.length,7);
  for(const [,d] of paths) assert.match(d,/^M[\dM ,]+$/);
});

test('all featured items and biographies have bilingual content',()=>{
  assert.equal(new Set(entries.map(e=>e.id)).size,3);
  for(const copy of [...profile.about,...entries.flatMap(e=>[e.subtitle,...e.paragraphs])]){
    assert.ok(copy[0] && copy[1]);
  }
});
