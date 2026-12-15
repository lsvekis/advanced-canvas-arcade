import {readFile} from 'node:fs/promises';import {Script} from 'node:vm';import assert from 'node:assert/strict';
const root=new URL('../',import.meta.url),manifest=JSON.parse(await readFile(new URL('assets/projects.json',root),'utf8'));
assert.equal(manifest.length,50);assert.equal(new Set(manifest.map(p=>p.id)).size,50);assert.equal(new Set(manifest.map(p=>p.title)).size,50);
let scripts=0;
for(const entry of manifest){
 const p=JSON.parse(await readFile(new URL('assets/content/'+entry.id+'.json',root),'utf8'));
 for(const file of ['app.js','starter.js','tests.js']){new Script(await readFile(new URL(p.folder+'/'+file,root),'utf8'),{filename:p.folder+'/'+file});scripts++;}
 assert.equal((await readFile(new URL(p.folder+'/app.js',root),'utf8')).trim(),p.js.trim(),'Editor source matches export');
 assert.ok(p.html.includes('id="stage"')&&p.html.includes('<canvas'),'Scene contains stage control and Canvas');
 assert.ok(p.js.includes('loadLevel')&&p.checks.includes('g.loadLevel(2)'),'Actual third-stage initialization is checked');
 assert.ok((await readFile(new URL('lessons/'+p.id+'-'+p.slug+'.html',root),'utf8')).includes('Complete commented JavaScript'),'Explained lesson exists');
}
console.log(`PASS: 50 game payloads, ${scripts} standalone scripts, fifty lessons, source parity and stage controls.`);
