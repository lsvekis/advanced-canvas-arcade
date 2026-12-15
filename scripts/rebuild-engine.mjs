import {readFile,writeFile} from 'node:fs/promises';
const root=new URL('../',import.meta.url),read=async path=>readFile(new URL(path,root),'utf8'),write=async(path,text)=>writeFile(new URL(path,root),text);
const engine=await read('assets/engine.js'),adapter=await read('assets/bootstrap.js'),manifest=JSON.parse(await read('assets/projects.json'));
const escape=text=>text.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#x27;');
for(const entry of manifest){
 const path='assets/content/'+entry.id+'.json',p=JSON.parse(await read(path));
 const config={title:p.title,family:p.family,mode:p.mode,seed:p.seed,tip:p.play};
 p.js='// '+p.objective+'\n// '+p.lesson+'\n// This project embeds the shared engine so exports and the editor are self-contained.\nconst CONFIG='+JSON.stringify(config,null,2)+';\n\n'+engine+'\n\n'+adapter;
 const stub=p.starter.slice(p.starter.indexOf('// Implement this contract'),p.starter.indexOf('// Browser adapter:'));
 const marker='// Browser adapter:';const at=p.js.indexOf(marker);
 p.starter='// Build challenge: '+p.objective+'\n// Active makeArcade is deliberately incomplete; the named reference is a study aid.\n'+p.js.slice(0,at).replace('function makeArcade(config){','function makeArcadeReference(config){')+stub+p.js.slice(at);
 let lesson=await read('lessons/'+p.id+'-'+p.slug+'.html');
 const heading='<h2>Complete commented JavaScript</h2>',start=lesson.indexOf('<pre><code>',lesson.indexOf(heading)),end=lesson.indexOf('</code></pre>',start);
 if(start>=0&&end>=0)lesson=lesson.slice(0,start+11)+escape(p.js)+lesson.slice(end);
 for(const w of p.walkthrough){const old=w.line;const line=p.js.split('\n').findIndex(line=>line.trim()===w.code);if(line>=0){w.line=line+1;lesson=lesson.replace('Reference line '+old+'</h3>','Reference line '+w.line+'</h3>');}}
 await write(path,JSON.stringify(p));await write(p.folder+'/app.js',p.js+'\n');await write(p.folder+'/starter.js',p.starter+'\n');await write('lessons/'+p.id+'-'+p.slug+'.html',lesson);
}
console.log('Updated fifty game payloads, app/starter source and lesson code blocks. Run checks, then python3 scripts/package.py to refresh downloads.');
