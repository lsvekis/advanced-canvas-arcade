import {test} from 'node:test';import assert from 'node:assert/strict';import {readFile} from 'node:fs/promises';import vm from 'node:vm';
const root=new URL('../',import.meta.url);const source=await readFile(new URL('assets/engine.js',root),'utf8');const projects=JSON.parse(await readFile(new URL('assets/authoring.json',root),'utf8'));
const context=vm.createContext({structuredClone});const make=vm.runInContext(source+';makeArcade',context);
function controller(config){const core=make(config);return {...core,advance(seconds){let left=seconds;while(left>1e-9){const dt=Math.min(1/120,left);core.step(dt);left-=dt;}}};}
for(const p of projects)test(p.id+' '+p.title,()=>{const g=controller({...p,tip:p.play});new Function('g','ok','const state=()=>g.getState();'+p.checks)(g,(condition,message)=>assert.ok(condition,message));});
test('Seeded random streams reproduce layouts',()=>{const alg=controller(projects[0]).algorithms;const a=alg.rng(42),b=alg.rng(42);assert.deepEqual(Array.from({length:10},a),Array.from({length:10},b));});
test('Dijkstra chooses lower total cost, not fewer cells',()=>{const alg=controller(projects[0]).algorithms;const r=alg.shortest([1,9,1,1,1,1],3,2,0,2);assert.equal(r.cost,4);assert.deepEqual(Array.from(r.path),[0,3,4,5,2]);});
test('Disconnected weighted graph reports no route',()=>{const alg=controller(projects[0]).algorithms;const r=alg.shortest([1,0,1],3,1,0,2);assert.equal(r.cost,Infinity);assert.equal(r.path.length,0);});
test('Grid neighbors do not wrap across rows',()=>{const alg=controller(projects[0]).algorithms;assert.deepEqual(Array.from(alg.neighbors(2,3,2)).sort(),[1,5]);});
test('Every project has three valid starting stages',()=>{for(const p of projects){const g=controller(p);for(let level=0;level<3;level++){g.loadLevel(level);g.advance(.1);assert.equal(g.getState().level,level);assert.ok(JSON.stringify(g.getState()).length>50);}assert.throws(()=>g.loadLevel(3));}});
test('Warehouse mission clears all three real stages through legal actions',()=>{const g=controller(projects.find(p=>p.mode==='sokoban'));for(let level=0;level<3;level++){const path=level===2?['right','right','right','left','up','up','right','right','right','down','down']:['right','right','right','up','right','right','down'];path.forEach(a=>g.act(a));assert.equal(g.getState().phase,level===2?'won':'cleared');if(level<2)g.act('next');}g.act('next');assert.equal(g.getState().level,2);});
test('Ballistic hoop has a reproducible legal solution at every stage',()=>{const g=controller(projects.find(p=>p.mode==='hoop'));for(let level=0;level<3;level++){g.loadLevel(level);for(let n=0;n<7+level;n++)g.act('up');g.act('right');g.act('fire');g.advance(1.6);assert.equal(g.getState().phase,level===2?'won':'cleared','Stage '+(level+1));}});
for(const project of projects.filter(p=>p.family==='platform'))test(project.id+' all platform stages have a legal completing route',()=>{
 const g=controller(project);
 for(let level=0;level<3;level++){
  g.loadLevel(level);
  // An input-only test player jumps and waits before the final hazard.
  // It reads snapshots but never assigns positions, health, coins or phase.
  for(let i=0;i<4000;i++){
   const s=g.getState();if(s.phase!=='playing')break;
   let right=true,left=false;
   if(s.player.x>790&&s.player.x<855&&s.player.vy>0){right=s.player.x<800;left=s.player.x>805;}
   g.input('right',right);g.input('left',left);if(s.grounded)g.act('jump');g.step(1/120);
  }
  assert.equal(g.getState().phase,level===2?'won':'cleared','Practice stage '+(level+1));
 }
});
