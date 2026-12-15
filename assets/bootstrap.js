// Browser adapter: the engine stays independent of DOM, animation and storage.
const canvas=document.querySelector('#canvas'),context=canvas.getContext('2d');
const model=makeArcade(CONFIG);
let running=false,frameId=0,previous=0;
function render(){
 model.draw(context);const state=model.getState();
 const message=`Stage ${state.level+1}/3 · ${state.phase} · score ${state.score}. ${state.note||''}`;
 if(document.querySelector('#message').textContent!==message)document.querySelector('#message').textContent=message;
 document.querySelector('#state').textContent=JSON.stringify(state,null,2);
 document.querySelector('#pause').disabled=!running;
 document.querySelector('#start').disabled=running||state.phase!=='playing';
 document.querySelector('#next').disabled=state.phase!=='cleared';
 document.querySelector('#stage').value=state.level;
}
function stop(){running=false;cancelAnimationFrame(frameId);previous=0;for(const key of ['left','right','up','down','fire','special'])model.input(key,false);render();}
function advance(seconds){
 if(!Number.isFinite(seconds)||seconds<0||seconds>20)throw Error('Advance 0–20 seconds at a time');
 let remaining=seconds;while(remaining>1e-9){const dt=Math.min(1/120,remaining);model.step(dt);remaining-=dt;if(model.getState().phase!=='playing')break;}
 render();
}
function frame(time){
 if(!running)return;if(previous)advance(Math.min(.05,(time-previous)/1000));previous=time;
 if(model.getState().phase!=='playing'){stop();return;}frameId=requestAnimationFrame(frame);
}
function act(action){model.act(action);render();}
document.querySelector('#start').onclick=()=>{if(running||model.getState().phase!=='playing')return;running=true;previous=0;render();frameId=requestAnimationFrame(frame);};
document.querySelector('#pause').onclick=stop;
document.querySelector('#restart').onclick=()=>{stop();model.reset();render();};
document.querySelector('#next').onclick=()=>{stop();model.act('next');render();};
document.querySelector('#stage').onchange=event=>{const level=Number(event.target.value);stop();model.loadLevel(level);render();};
for(const button of document.querySelectorAll('[data-action]')){
 button.onclick=()=>act(button.dataset.action);
 // Holding a movement control is optional; a click remains an ordinary action.
 if(['arena','platform','physics'].includes(CONFIG.family)&&['left','right','up','down'].includes(button.dataset.action)){
  button.onpointerdown=()=>model.input(button.dataset.action,true);
  const release=()=>model.input(button.dataset.action,false);button.onpointerup=release;button.onpointerleave=release;button.onpointercancel=release;
 }
}
function keyAction(event){
 const raw={ArrowLeft:'left',a:'left',ArrowRight:'right',d:'right',ArrowUp:'up',w:'up',ArrowDown:'down',s:'down',' ':'fire',e:'special',z:'jump'}[event.key];
 if(CONFIG.family==='platform'&&(event.key===' '||event.key==='ArrowUp'||event.key==='w'))return 'jump';return raw;
}
canvas.addEventListener('keydown',event=>{
 const action=keyAction(event);if(!action)return;event.preventDefault();model.input(action,true);
 if(!event.repeat||['puzzle','strategy'].includes(CONFIG.family)&&['left','right','up','down'].includes(action))act(action);
});
canvas.addEventListener('keyup',event=>{const action=keyAction(event);if(action){event.preventDefault();model.input(action,false);}});
canvas.addEventListener('blur',()=>{for(const action of ['left','right','up','down','fire','special'])model.input(action,false);});
canvas.addEventListener('pointerdown',event=>{
 const bounds=canvas.getBoundingClientRect(),x=Math.max(0,Math.min(479.99,(event.clientX-bounds.left)*480/bounds.width)),y=Math.max(0,Math.min(319.99,(event.clientY-bounds.top)*320/bounds.height));canvas.focus();
 if(CONFIG.family==='arena')act({type:'aim',x,y});
 if(CONFIG.family==='strategy'){const state=model.getState(),col=Math.floor(x/(480/state.w)),row=Math.max(0,Math.min(state.h-1,Math.floor((y-35)/(280/state.h))));act({type:'select',index:row*state.w+col});}
});
window.addEventListener('blur',stop);
// Tests invoke real engine input and time advancement; they cannot assign game state.
window.canvasGame={act,input:(a,p)=>model.input(a,p),advance,getState:()=>model.getState(),reset:()=>{stop();model.reset();render();},loadLevel:level=>{stop();model.loadLevel(level);render();}};
render();
