// Build challenge: Integrate inverse-square attraction and measure angular travel.
// Active makeArcade is deliberately incomplete; the named reference is a study aid.
// Integrate inverse-square attraction and measure angular travel.
// Acceleration points toward the attractor with magnitude proportional to inverse squared distance. Angle differences must wrap at ±π.
// This project embeds the shared engine so exports and the editor are self-contained.
const CONFIG={
  "title": "Orbital navigation lab",
  "family": "physics",
  "mode": "orbit",
  "seed": 20261674,
  "tip": "The craft begins in an orbital starting state. Start simulation and complete the required angular travel, then Fire near the left-hand starting zone to dock. Hold Right for tangential thrust or Left to brake. Later stages require longer travel."
};

/* Advanced Canvas Arcade: shared engine, with five readable game families.
   All positions use logical pixels. dt is seconds. No external assets or network. */
function makeArcadeReference(config){
 const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
 const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
 const overlap=(a,b)=>a.x<b.x+b.w&&a.x+a.w>b.x&&a.y<b.y+b.h&&a.y+a.h>b.y;
 function rng(seed){let n=seed>>>0;return ()=>{n=(1664525*n+1013904223)>>>0;return n/4294967296;};}
 function neighbors(i,w,h){const r=Math.floor(i/w),c=i%w;return [[r-1,c],[r+1,c],[r,c-1],[r,c+1]].filter(([y,x])=>x>=0&&x<w&&y>=0&&y<h).map(([y,x])=>y*w+x);}
 function shortest(cells,w,h,start,goal){
  const dist=Array(w*h).fill(Infinity),parent=Array(w*h).fill(-1),todo=new Set(cells.map((_,i)=>i).filter(i=>cells[i]>0));dist[start]=0;
  while(todo.size){let u=-1;for(const i of todo)if(u<0||dist[i]<dist[u])u=i;if(!Number.isFinite(dist[u]))break;todo.delete(u);if(u===goal)break;for(const v of neighbors(u,w,h)){if(!todo.has(v))continue;const next=dist[u]+cells[v];if(next<dist[v]){dist[v]=next;parent[v]=u;}}}
  const path=[];if(Number.isFinite(dist[goal]))for(let i=goal;i!==-1;i=parent[i])path.unshift(i);return {cost:dist[goal],path};
 }
 const colors={ink:'#173c35',green:'#287653',gold:'#edbf58',pink:'#bd5b70',blue:'#4d7cab',paper:'#edf4ee',white:'#fff'};
 let state,keys={};
 function create(level=0){
  const random=rng(config.seed+level*97),s={family:config.family,mode:config.mode,level,time:0,score:0,phase:'playing',hp:7,cooldown:0,note:config.tip,events:[],selected:0};
  if(config.family==='arena'){
   Object.assign(s,{player:{x:45,y:160,r:12,angle:0},bullets:[],enemies:[],mines:[],field:0,shield:0,energy:100,dash:0,escort:{x:35,y:280,hp:5},cores:0});
   s.walls=[{x:180,y:55,w:30,h:75},{x:285,y:205,w:30,h:70}];
   for(let i=0;i<level+2;i++)s.enemies.push({x:300+i*55,y:80+i*70,hp:config.mode==='boss'?3+level:2,r:15,cooldown:1+i*.2,kind:i%2?'chaser':'turret'});
   if(config.mode==='boss')s.enemies=[{x:390,y:160,hp:8+level*3,r:28,cooldown:1,kind:'boss'}];
  }
  if(config.family==='platform'){
   Object.assign(s,{player:{x:25,y:240,w:22,h:30,vx:0,vy:0},grounded:false,jumps:0,dash:0,gravity:1,checkpoint:25,coins:0,collected:[],camera:0,grapple:false});
   s.platforms=[{x:0,y:280,w:135,h:30},{x:175,y:280,w:160,h:30},{x:375,y:280,w:170,h:30},{x:585,y:280,w:175,h:30},{x:800,y:280,w:160,h:30},{x:105,y:210,w:95,h:15},{x:300,y:210,w:100,h:15},{x:520,y:205,w:100,h:15},{x:720,y:195,w:95,h:15},{x:0,y:5,w:960,h:15,ceiling:true}];
   if(level>0)s.platforms.filter(b=>b.y===280&&b.x>0).forEach(b=>b.w-=level*8);
   s.coinsAt=[{x:110,y:185},{x:310,y:180},{x:525,y:175},{x:735,y:165}];
   s.hazards=[{x:455,y:264,w:25,h:16},{x:855,y:264,w:25,h:16}];
   if(level>0)s.hazards.push({x:650,y:264,w:20+level*5,h:16});
   if(config.mode==='moving')s.platforms.push({x:335,y:235,w:45,h:12,moving:true});
   if(config.mode==='oneway')s.platforms.push({x:430,y:165,w:140,h:12,oneway:true});
  }
  if(config.family==='physics'){
   Object.assign(s,{ball:{x:65,y:230,vx:0,vy:0,r:9},angle:40,power:230,launched:false,lives:5,shots:0,paddle:240,objects:[],hits:0,lastAngle:Math.PI,orbit:0,charge:0});
   if(['golf','pool','hockey','bowling'].includes(config.mode)){s.ball.y=160;s.angle=0;s.power=230;}
   if(config.mode==='breakout'){s.ball={x:240,y:230,vx:0,vy:0,r:8};s.angle=75;for(let y=0;y<3;y++)for(let x=0;x<6;x++)s.objects.push({x:38+x*68,y:35+y*25,w:58,h:17,hp:1+(level>0&&y===0?1:0)});}
   if(['pinball','pachinko'].includes(config.mode)){s.ball.x=240;s.ball.y=25;s.angle=-75;for(let i=0;i<7;i++)s.objects.push({x:70+i%4*105+(i>=4?45:0)+level*4,y:90+Math.floor(i/4)*90,r:17,cooldown:0});}
   if(config.mode==='pool')s.objects=Array.from({length:level+1},(_,i)=>({x:285+i*28,y:160+i*24,vx:0,vy:0,r:13,pocket:false}));
   if(config.mode==='orbit'){s.ball={x:100,y:160,vx:0,vy:-100,r:9};s.launched=true;}
   if(config.mode==='tilt'){s.ball={x:45,y:45,vx:0,vy:0,r:9};s.launched=true;s.objects=[{x:110,y:0,w:18,h:205},{x:230,y:105,w:18,h:215},{x:350,y:0,w:18,h:205}];}
   if(config.mode==='bowling')for(let row=0;row<3;row++)for(let i=0;i<=row;i++)s.objects.push({x:340+row*24,y:160+(i-row/2)*30,vx:0,vy:0,r:11,hit:false});
  }
  if(config.family==='puzzle'){
   Object.assign(s,{w:8,h:6,player:{x:1,y:1},boxes:[],goals:[],tokens:[],walls:[],ice:[],portals:[],conveyors:[],key:false,doorOpen:false,bridge:false,rotation:0,wired:[],moves:0,exit:{x:6,y:4}});
   for(let y=0;y<6;y++)for(let x=0;x<8;x++)if(x===0||y===0||x===7||y===5)s.walls.push({x,y});
   if(config.mode==='sokoban'){s.player={x:1,y:4};s.boxes=[{x:3,y:4,color:0}];s.goals=[{x:5,y:4,color:0}];}
   if(config.mode==='keys'){s.tokens=[{x:2,y:1}];s.door={x:6,y:3};}
   if(config.mode==='portals'){s.portals=[{x:2,y:1},{x:5,y:4}];s.tokens=[{x:5,y:2},{x:2,y:3}];}
   if(config.mode==='ice'){s.ice=[{x:2,y:1},{x:3,y:1},{x:4,y:1},{x:4,y:2}];s.tokens=[{x:5,y:1}];}
   if(config.mode==='conveyor'){s.conveyors=[{x:2,y:1,dx:1,dy:0},{x:3,y:1,dx:0,dy:1}];s.tokens=[{x:3,y:2},{x:5,y:3}];}
   if(config.mode==='switch'){s.switch={x:2,y:1};s.door={x:5,y:4};}
   if(config.mode==='colors'){s.boxes=[{x:3,y:2,color:0},{x:4,y:4,color:1}];s.goals=[{x:5,y:2,color:0},{x:5,y:4,color:1}];}
   if(config.mode==='mirror'){s.player={x:1,y:4};const x=level===2?2:3;s.mirrors=[{x,y:4,slash:level===1},{x,y:2,slash:true},{x:5,y:2,slash:false}];s.sensor={x:5,y:1};s.beam=[];}
   if(config.mode==='circuit')s.wired=[9];
   if(config.mode==='bridge'){s.boxes=[{x:2,y:1,color:0}];s.water={x:3+level,y:1};}
   if(level===1&&config.mode!=='mirror')s.walls.push({x:3,y:3});if(level===2&&config.mode!=='mirror')s.walls.push({x:4,y:3});
  }
  if(config.family==='strategy'){
   Object.assign(s,{w:7,h:6,cursor:0,turn:1,coins:90,grid:[],towers:[],enemies:[],projectiles:[],wave:0,spawn:0,lives:5,hits:0,attempts:0,cost:0,path:[0],belts:{},ore:{x:0,y:0,progress:0},step:0,generation:0,stability:0,hitSteps:[],misses:0});
   if(config.mode==='tower'){s.spawn=4+level*2;s.route=[{x:15,y:150},{x:160,y:150},{x:160,y:260},{x:330,y:260},{x:330,y:70},{x:465,y:70}];}
   if(config.mode==='harvest'){s.worker={x:40,y:250,load:0};s.deposit=0;s.wood=0;s.harvestTimer=0;}
   if(config.mode==='flood'){s.w=8;s.h=6;s.grid=Array.from({length:48},(_,i)=>Math.floor(i%8/2));s.color=1;s.moves=0;}
   if(config.mode==='life'){s.w=7;s.h=6;s.grid=Array(42).fill(0);for(const i of [8+level,9+level,15+level])s.grid[i]=1;}
   if(config.mode==='four'){s.grid=Array(42).fill(0);s.cursor=3;for(let n=0;n<level;n++){drop(s.grid,3+n,2);drop(s.grid,2-n,1);}}
   if(config.mode==='reversi'){s.w=6;s.h=6;s.grid=Array(36).fill(0);s.grid[14]=s.grid[21]=1;s.grid[15]=s.grid[20]=2;}
   if(config.mode==='fleet'){s.w=5;s.h=5;s.grid=Array(25).fill(0);s.ships=level===0?[1,2,11,16,21]:level===1?[5,6,12,17,22]:[2,7,12,20,21];}
   if(config.mode==='route'){s.w=7;s.h=6;s.grid=Array.from({length:42},()=>1+Math.floor(random()*3));s.grid[0]=1;s.optimal=shortest(s.grid,7,6,0,41).cost;s.cost=0;}
   if(config.mode==='factory'){s.w=7;s.h=6;s.goal={x:6,y:5-level};}
   if(config.mode==='rhythm'){s.pattern=[[0,3,6,10,14],[1,4,7,9,13],[0,2,5,8,11,15]][level];s.beat=-1;s.hitSteps=[];s.duration=.5-level*.08;}
  }
  return s;
 }
 function clear(s){s.phase='cleared';s.note='Stage cleared. Choose Next stage.';if(s.level===2){s.phase='won';s.note='All three stages complete.';}}
 function hurt(s,amount=1){if(s.cooldown<=0){s.hp-=amount;s.cooldown=.7;if(s.hp<=0){s.phase='lost';s.note='Out of health. Restart this stage.';}}}
 function moveGrid(s,dx,dy){
  const blocked=(x,y)=>s.walls.some(p=>p.x===x&&p.y===y)||(s.door&&!s.doorOpen&&s.door.x===x&&s.door.y===y)||(s.water&&!s.bridge&&s.water.x===x&&s.water.y===y);
  let x=s.player.x+dx,y=s.player.y+dy;if(x<0||x>=s.w||y<0||y>=s.h||s.walls.some(p=>p.x===x&&p.y===y))return;
  if(s.door&&s.door.x===x&&s.door.y===y){if(!s.key&&config.mode==='keys')return;if(config.mode==='keys')s.doorOpen=true;if(!s.doorOpen)return;}
  const box=s.boxes.find(b=>b.x===x&&b.y===y);
  if(box){const bx=x+dx,by=y+dy;if(s.walls.some(p=>p.x===bx&&p.y===by)||s.boxes.some(b=>b.x===bx&&b.y===by))return;if(s.water&&bx===s.water.x&&by===s.water.y){s.bridge=true;s.boxes=s.boxes.filter(b=>b!==box);}else{if(blocked(bx,by))return;box.x=bx;box.y=by;}}
  if(s.water&&!s.bridge&&s.water.x===x&&s.water.y===y)return;
  s.player={x,y};s.moves++;
  for(let i=0;i<10&&s.ice.some(p=>p.x===s.player.x&&p.y===s.player.y);i++){x=s.player.x+dx;y=s.player.y+dy;if(blocked(x,y))break;s.player={x,y};}
  const portal=s.portals.findIndex(p=>p.x===s.player.x&&p.y===s.player.y);if(portal>=0)s.player={...s.portals[1-portal]};
  const belt=s.conveyors.find(p=>p.x===s.player.x&&p.y===s.player.y);if(belt&&!blocked(s.player.x+belt.dx,s.player.y+belt.dy))s.player={x:s.player.x+belt.dx,y:s.player.y+belt.dy};
  const before=s.tokens.length;s.tokens=s.tokens.filter(p=>p.x!==s.player.x||p.y!==s.player.y);if(s.tokens.length<before){s.key=true;s.score++;}
  puzzleGoal(s);
 }
 function puzzleGoal(s){
  if(config.mode==='mirror'){
   let x=1,y=4,dx=1,dy=0;s.beam=[{x,y}];const seen=new Set();
   for(let n=0;n<80;n++){x+=dx;y+=dy;const key=[x,y,dx,dy].join(',');if(seen.has(key)||s.walls.some(w=>w.x===x&&w.y===y))break;seen.add(key);s.beam.push({x,y});if(x===s.sensor.x&&y===s.sensor.y){clear(s);break;}const mirror=s.mirrors.find(m=>m.x===x&&m.y===y);if(mirror)[dx,dy]=mirror.slash?[-dy,-dx]:[dy,dx];}return;
  }
  if(config.mode==='circuit'){const cells=Array(s.w*s.h).fill(0);for(const i of s.wired)cells[i]=1;const target=s.exit.y*s.w+s.exit.x;if(shortest(cells,s.w,s.h,9,target).path.length)clear(s);return;}
  const boxesOK=s.goals.every(g=>s.boxes.some(b=>b.x===g.x&&b.y===g.y&&b.color===g.color));
  const extra=config.mode==='keys'?s.key&&s.doorOpen:config.mode==='switch'?s.doorOpen:config.mode==='bridge'?s.bridge:true;
  if(s.player.x===s.exit.x&&s.player.y===s.exit.y&&boxesOK&&s.tokens.length===0&&extra)clear(s);
 }
 function fourWin(board,who){for(let r=0;r<6;r++)for(let c=0;c<7;c++)for(const [dr,dc]of [[0,1],[1,0],[1,1],[1,-1]])if([0,1,2,3].every(i=>r+dr*i>=0&&r+dr*i<6&&c+dc*i>=0&&c+dc*i<7&&board[(r+dr*i)*7+c+dc*i]===who))return true;return false;}
 function drop(board,col,who){for(let r=5;r>=0;r--)if(!board[r*7+col]){board[r*7+col]=who;return r*7+col;}return -1;}
 function flips(board,index,who){if(board[index])return [];const out=[],r=Math.floor(index/6),c=index%6;for(let dr=-1;dr<=1;dr++)for(let dc=-1;dc<=1;dc++){if(!dr&&!dc)continue;const line=[];let rr=r+dr,cc=c+dc;while(rr>=0&&rr<6&&cc>=0&&cc<6&&board[rr*6+cc]===3-who){line.push(rr*6+cc);rr+=dr;cc+=dc;}if(line.length&&rr>=0&&rr<6&&cc>=0&&cc<6&&board[rr*6+cc]===who)out.push(...line);}return out;}
 function legalReversi(board,who){return board.map((_,i)=>({i,flips:flips(board,i,who)})).filter(x=>x.flips.length);}
 function input(action,pressed){keys[action]=pressed;}
 function act(a){
  const s=state;if(a==='next'){if(s.phase==='cleared'){state=create(s.level+1);keys={};}return;}if(a==='restart'){state=create(s.level);keys={};return;}if(s.phase!=='playing')return;
  if(typeof a==='object'&&a.type==='select'){if(config.family==='strategy'&&Number.isInteger(a.index)&&a.index>=0&&a.index<s.w*s.h)s.cursor=a.index;return;}
  if(typeof a==='object'&&a.type==='aim'){s.aim={x:a.x,y:a.y};if(s.player&&config.family==='arena')s.player.angle=Math.atan2(a.y-s.player.y,a.x-s.player.x);return;}
  const dirs={left:[-1,0],right:[1,0],up:[0,-1],down:[0,1]};
  if(config.family==='arena'){
   if(dirs[a]){const x=clamp(s.player.x+dirs[a][0]*18,12,468),y=clamp(s.player.y+dirs[a][1]*18,12,308);if(!s.walls.some(b=>x>b.x-12&&x<b.x+b.w+12&&y>b.y-12&&y<b.y+b.h+12)){s.player.x=x;s.player.y=y;}s.player.angle=Math.atan2(dirs[a][1],dirs[a][0]);}
   if(a==='fire'&&s.cooldownFire<=0||a==='fire'&&s.cooldownFire===undefined){s.bullets.push({x:s.player.x,y:s.player.y,vx:Math.cos(s.player.angle)*300,vy:Math.sin(s.player.angle)*300,life:3,bounces:0,friendly:true});s.cooldownFire=.18;}
   if(a==='special'&&s.energy>=25){
    s.energy-=25;
    if(config.mode==='shield')s.shield=2;
    else if(config.mode==='dash'){s.dash=.2;s.player.x=clamp(s.player.x+Math.cos(s.player.angle)*70,12,468);s.player.y=clamp(s.player.y+Math.sin(s.player.angle)*70,12,308);}
    else if(config.mode==='mines')s.mines.push({x:s.player.x,y:s.player.y,armed:.4});
    else if(config.mode==='slow')s.field=3;
    else if(config.mode==='chain'){const targets=s.enemies.filter(e=>distance(e,s.player)<230).slice(0,3);targets.forEach(e=>e.hp-=2);s.events.push({type:'chain',time:s.time,targets:targets.length});}
    else if(config.mode==='escort'){s.escort.hp=Math.min(5,s.escort.hp+1);}
    else {s.bullets.push({x:s.player.x,y:s.player.y,vx:300,vy:0,life:3,bounces:0,friendly:true});}
   }
  }
  if(config.family==='platform'){
   const p=s.player;
   if(a==='jump'&&(s.grounded||s.jumps<(config.mode==='double'?2:1)||config.mode==='wall'&&(p.x<3||s.platforms.some(b=>Math.abs(p.x-b.x)<24)))){p.vy=-330*s.gravity;s.jumps++;s.grounded=false;}
   if(a==='left')p.vx=-150;if(a==='right')p.vx=150;
   if(a==='special'){
    if(config.mode==='dash'){s.dash=.22;p.vx=keys.left?-380:380;}
    if(config.mode==='gravity'){s.gravity*=-1;p.vy=0;s.grounded=false;s.jumps=0;}
    if(config.mode==='grapple')s.grapple=!s.grapple;
    if(config.mode==='checkpoint'&&s.grounded)s.checkpoint=p.x;if(config.mode==='glide')s.gliding=!s.gliding;
   }
  }
  if(config.family==='physics'){
   if(a==='left'){s.angle=clamp(s.angle-5,-85,85);s.paddle=clamp(s.paddle-25,45,435);}if(a==='right'){s.angle=clamp(s.angle+5,-85,85);s.paddle=clamp(s.paddle+25,45,435);}
   if(a==='up')s.power=clamp(s.power+15,60,400);if(a==='down')s.power=clamp(s.power-15,60,400);
   if(config.mode==='orbit'&&a==='fire'){if(s.orbitReady&&s.ball.x<125&&Math.abs(s.ball.y-160)<40)clear(s);else s.note='Complete the required orbit, then dock near the starting side.';}
   if(a==='fire'&&!s.launched){const r=s.angle*Math.PI/180;s.ball.vx=Math.cos(r)*s.power;s.ball.vy=-Math.sin(r)*s.power;s.launched=true;s.shots++;}
   if(a==='special'&&['bowling','golf','pool','hoop'].includes(config.mode)){s.ball={x:65,y:config.mode==='hoop'?230:160,vx:0,vy:0,r:9};s.launched=false;}
  }
  if(config.family==='puzzle'){
   if(dirs[a])moveGrid(s,...dirs[a]);
   if(a==='special'&&config.mode==='switch'&&distance(s.player,s.switch)<=1)s.doorOpen=!s.doorOpen;
   if(a==='special'&&config.mode==='mirror'){const mirror=s.mirrors.filter(m=>distance(m,s.player)<=1.1).sort((a,b)=>distance(a,s.player)-distance(b,s.player))[0];if(mirror)mirror.slash=!mirror.slash;puzzleGoal(s);}
   if(a==='fire'&&config.mode==='circuit'){const i=s.player.y*s.w+s.player.x;if(!s.wired.includes(i))s.wired.push(i);else if(i!==9)s.wired=s.wired.filter(v=>v!==i);puzzleGoal(s);}
   puzzleGoal(s);
  }
  if(config.family==='strategy'){
   const total=s.w*s.h;if(dirs[a]){const [dx,dy]=dirs[a],x=clamp(s.cursor%s.w+dx,0,s.w-1),y=clamp(Math.floor(s.cursor/s.w)+dy,0,s.h-1);s.cursor=y*s.w+x;}
   if(config.mode==='tower'&&a==='fire'&&s.coins>=30&&!s.towers.some(t=>t.cell===s.cursor)){s.coins-=30;s.towers.push({cell:s.cursor,x:(s.cursor%s.w+.5)*480/s.w,y:(Math.floor(s.cursor/s.w)+.5)*320/s.h,cooldown:0});}
   if(config.mode==='tower'&&a==='special'){const tower=s.towers.find(t=>t.cell===s.cursor);if(tower&&s.coins>=20){tower.upgraded=true;s.coins-=20;}}
   if(config.mode==='harvest'&&a==='fire')s.worker.target=s.cursor%7>=4?'forest':'base';
   if(config.mode==='harvest'&&a==='special'&&s.wood>=5){s.wood-=5;s.upgraded=true;}
   if(config.mode==='flood'){
    if(a==='special')s.color=(s.color+1)%4;
    if(a==='fire'&&s.grid[0]!==s.color){const old=s.grid[0],queue=[0],seen=new Set();while(queue.length){const i=queue.shift();if(seen.has(i)||s.grid[i]!==old)continue;seen.add(i);s.grid[i]=s.color;queue.push(...neighbors(i,s.w,s.h));}s.moves++;if(s.grid.every(v=>v===s.grid[0]))clear(s);else if(s.moves>=8)s.phase='lost';}
   }
   if(config.mode==='life'){
    if(a==='fire'){s.grid[s.cursor]=1-s.grid[s.cursor];s.stability=0;}
    if(a==='special'){const old=[...s.grid];s.grid=old.map((v,i)=>{const r=Math.floor(i/s.w),c=i%s.w;let n=0;for(let dr=-1;dr<=1;dr++)for(let dc=-1;dc<=1;dc++){const rr=r+dr,cc=c+dc;if((dr||dc)&&rr>=0&&rr<s.h&&cc>=0&&cc<s.w)n+=old[rr*s.w+cc];}return n===3||v&&n===2?1:0;});s.generation++;s.stability=s.grid.every((v,i)=>v===old[i])?s.stability+1:0;if(s.stability>=3&&s.grid.reduce((a,b)=>a+b,0)===4)clear(s);}
   }
   if(config.mode==='four'&&a==='fire'){
    const col=s.cursor%7;if(drop(s.grid,col,1)<0)return;if(fourWin(s.grid,1)){clear(s);return;}
    const options=[3,2,4,1,5,0,6].filter(c=>!s.grid[c]);let chosen=options[0];for(const who of [1,2])for(const c of options){const b=[...s.grid];drop(b,c,who);if(fourWin(b,who))chosen=c;}
    if(chosen===undefined){clear(s);s.note='Draw. The next stage is available.';return;}drop(s.grid,chosen,2);if(fourWin(s.grid,2))s.phase='lost';
   }
   if(config.mode==='reversi'&&a==='fire'){
    const flipped=flips(s.grid,s.cursor,1);if(!flipped.length){s.note='Choose a cell that brackets opponent pieces.';return;}s.grid[s.cursor]=1;flipped.forEach(i=>s.grid[i]=1);
    const options=legalReversi(s.grid,2).sort((a,b)=>b.flips.length-a.flips.length);if(options.length){s.grid[options[0].i]=2;options[0].flips.forEach(i=>s.grid[i]=2);}
    if(!legalReversi(s.grid,1).length&&!legalReversi(s.grid,2).length){if(s.grid.filter(v=>v===1).length>=s.grid.filter(v=>v===2).length)clear(s);else s.phase='lost';}
   }
   if(config.mode==='reversi'&&a==='special'&&!legalReversi(s.grid,1).length){const options=legalReversi(s.grid,2).sort((a,b)=>b.flips.length-a.flips.length);if(options.length){s.grid[options[0].i]=2;options[0].flips.forEach(i=>s.grid[i]=2);}else if(s.grid.filter(v=>v===1).length>=s.grid.filter(v=>v===2).length)clear(s);else s.phase='lost';}
   if(config.mode==='fleet'&&a==='fire'&&!s.grid[s.cursor]){s.attempts++;s.grid[s.cursor]=s.ships.includes(s.cursor)?2:1;if(s.grid[s.cursor]===2)s.hits++;if(s.hits===5)clear(s);else if(s.attempts>=18)s.phase='lost';}
   if(config.mode==='route'){
    if(a==='fire'&&neighbors(s.path.at(-1),s.w,s.h).includes(s.cursor)&&!s.path.includes(s.cursor)){s.path.push(s.cursor);s.cost+=s.grid[s.cursor];if(s.cursor===41){if(s.cost<=s.optimal+2)clear(s);else s.note='Route too expensive. Undo and find a cheaper route.';}}
    if(a==='special'&&s.path.length>1){s.cost-=s.grid[s.path.pop()];s.cursor=s.path.at(-1);}
   }
   if(config.mode==='factory'&&a==='fire'){s.belts[s.cursor]=(s.belts[s.cursor]??-1)+1;s.belts[s.cursor]%=4;}
   if(config.mode==='rhythm'&&a==='fire'){const beat=Math.floor(s.time/s.duration),part=s.time/s.duration-beat;const i=beat%16;if(s.pattern.includes(i)&&part<.45&&!s.hitSteps.includes(i)){s.hitSteps.push(i);if(s.hitSteps.length===s.pattern.length)clear(s);}else {s.misses++;if(s.misses>=3)s.phase='lost';}}
  }
 }
 function collideCircle(ball,box){const x=clamp(ball.x,box.x,box.x+box.w),y=clamp(ball.y,box.y,box.y+box.h),dx=ball.x-x,dy=ball.y-y;if(dx*dx+dy*dy>ball.r*ball.r)return false;const len=Math.hypot(dx,dy)||1,nx=dx/len,ny=dy/len,dot=ball.vx*nx+ball.vy*ny;if(dot<0){ball.vx-=1.85*dot*nx;ball.vy-=1.85*dot*ny;}ball.x=x+nx*(ball.r+.2);ball.y=y+ny*(ball.r+.2);return true;}
 function step(dt){
  if(!Number.isFinite(dt)||dt<=0||dt>.05)throw Error('Use a positive simulation step no larger than 0.05 seconds');
  const s=state;if(s.phase!=='playing')return;s.time+=dt;s.cooldown=Math.max(0,s.cooldown-dt);
  if(config.family==='arena'){
   const p=s.player,dx=(keys.right?1:0)-(keys.left?1:0),dy=(keys.down?1:0)-(keys.up?1:0),len=Math.hypot(dx,dy)||1;
   const old={x:p.x,y:p.y};p.x=clamp(p.x+dx/len*140*dt,12,468);p.y=clamp(p.y+dy/len*140*dt,12,308);
   if(s.walls.some(b=>p.x>b.x-12&&p.x<b.x+b.w+12&&p.y>b.y-12&&p.y<b.y+b.h+12)){p.x=old.x;p.y=old.y;}
   if(dx||dy)p.angle=Math.atan2(dy,dx);s.cooldownFire=(s.cooldownFire||0)-dt;if(keys.fire)act('fire');s.energy=Math.min(100,s.energy+8*dt);s.shield=Math.max(0,s.shield-dt);s.field=Math.max(0,s.field-dt);s.dash=Math.max(0,s.dash-dt);
   if(config.mode==='drone'&&Math.floor(s.time*2)>Math.floor((s.time-dt)*2)&&s.enemies.length){const e=s.enemies[0],a=Math.atan2(e.y-p.y,e.x-p.x);s.bullets.push({x:p.x,y:p.y-20,vx:Math.cos(a)*270,vy:Math.sin(a)*270,life:2,friendly:true,bounces:0});}
   for(const e of s.enemies){
    e.cooldown-=dt;const speed=s.field>0?12:config.mode==='boss'&&e.hp<4?75:45;
    if(e.kind!=='turret'){const d=distance(e,p)||1;e.x+=(p.x-e.x)/d*speed*dt;e.y+=(p.y-e.y)/d*speed*dt;}
    if(distance(e,p)<e.r+p.r&&s.shield<=0&&s.dash<=0)hurt(s);
    if(e.cooldown<=0){const angle=Math.atan2(p.y-e.y,p.x-e.x);s.bullets.push({x:e.x,y:e.y,vx:Math.cos(angle)*105,vy:Math.sin(angle)*105,life:4,friendly:false,bounces:0});e.cooldown=e.kind==='boss'?.55:1.7;}
   }
   for(const mine of s.mines){mine.armed-=dt;if(mine.armed<=0&&s.enemies.some(e=>distance(e,mine)<70)){s.enemies.filter(e=>distance(e,mine)<100).forEach(e=>e.hp-=3);mine.dead=true;}}
   s.mines=s.mines.filter(m=>!m.dead);
   for(const b of s.bullets){
    if(b.friendly&&config.mode==='homing'&&s.enemies.length){const e=s.enemies.reduce((a,e)=>distance(e,b)<distance(a,b)?e:a),a=Math.atan2(e.y-b.y,e.x-b.x);b.vx+=(Math.cos(a)*270-b.vx)*dt*4;b.vy+=(Math.sin(a)*270-b.vy)*dt*4;}
    b.x+=b.vx*dt;b.y+=b.vy*dt;b.life-=dt;
    if(b.x<5||b.x>475){if(config.mode==='ricochet'&&b.friendly&&b.bounces<3){b.vx*=-1;b.x=clamp(b.x,5,475);b.bounces++;}else b.life=0;}
    if(b.y<5||b.y>315){if(config.mode==='ricochet'&&b.friendly&&b.bounces<3){b.vy*=-1;b.y=clamp(b.y,5,315);b.bounces++;}else b.life=0;}
    if(s.walls.some(w=>b.x>=w.x&&b.x<=w.x+w.w&&b.y>=w.y&&b.y<=w.y+w.h)){if(config.mode==='ricochet'&&b.friendly&&b.bounces<3){b.vx*=-1;b.bounces++;}else b.life=0;}
    if(b.friendly){const e=s.enemies.find(e=>distance(e,b)<e.r+4);if(e&&b.life>0){e.hp--;b.life=0;s.score+=10;}}
    else if(distance(b,p)<p.r+4){if(s.shield<=0&&s.dash<=0)hurt(s);b.life=0;}
   }
   const dead=s.enemies.filter(e=>e.hp<=0);s.cores+=dead.length;s.enemies=s.enemies.filter(e=>e.hp>0);s.bullets=s.bullets.filter(b=>b.life>0);
   if(config.mode==='escort'){if(distance(p,s.escort)<120)s.escort.x+=25*dt;if(s.enemies.some(e=>distance(e,s.escort)<25))s.escort.hp-=dt;if(s.escort.hp<=0)s.phase='lost';if(!s.enemies.length&&s.escort.x>=435)clear(s);}
   else if(!s.enemies.length)clear(s);
  }
  if(config.family==='platform'){
   const p=s.player;const desired=(keys.right?1:0)-(keys.left?1:0);if(desired)p.vx=desired*(s.dash>0?380:155);else if(s.dash<=0)p.vx*=Math.pow(.04,dt);s.dash=Math.max(0,s.dash-dt);
   let gravity=590*s.gravity;if(config.mode==='glide'&&(keys.special||s.gliding)&&p.vy>0)gravity=80;
   p.vy=clamp(p.vy+gravity*dt,-400,config.mode==='glide'&&(keys.special||s.gliding)?65:420);
   if(config.mode==='grapple'&&s.grapple){const dx=500-p.x,dy=80-p.y,d=Math.hypot(dx,dy)||1;p.vx+=dx/d*600*dt;p.vy+=dy/d*600*dt;}
   for(const b of s.platforms)if(b.moving)b.x=335+Math.sin(s.time*1.5)*50;
   const oldX=p.x;p.x=clamp(p.x+p.vx*dt,0,938);for(const b of s.platforms)if(!b.oneway&&overlap(p,b)){p.x=oldX;p.vx=0;}
   const oldY=p.y;p.y+=p.vy*dt;s.grounded=false;
   for(const b of s.platforms){if(!overlap(p,b)||b.oneway&&!(p.vy>0&&oldY+p.h<=b.y+1))continue;if(p.vy*s.gravity>0){p.y=s.gravity>0?b.y-p.h:b.y+b.h;s.grounded=true;s.jumps=0;p.vy=0;if(config.mode==='spring'&&b.x===300){p.vy=-380;s.grounded=false;}}else {p.y=s.gravity>0?b.y+b.h:b.y-p.h;p.vy=0;}}
   if(s.hazards.some(h=>overlap(p,h))||p.y>350||p.y< -80){hurt(s);p.x=s.checkpoint;p.y=230;p.vx=0;p.vy=0;s.gravity=1;}
   s.coinsAt.forEach((coin,i)=>{if(!s.collected.includes(i)&&Math.hypot(p.x+p.w/2-coin.x,p.y+p.h/2-coin.y)<27){s.collected.push(i);s.coins++;s.score+=25;}});
   s.camera=clamp(p.x-160,0,480);if(p.x>=915&&s.coins>=2)clear(s);else if(p.x>=915)s.note='Collect at least two coins before the exit.';
  }
  if(config.family==='physics'){
   const b=s.ball;if(keys.left)s.paddle=clamp(s.paddle-220*dt,45,435);if(keys.right)s.paddle=clamp(s.paddle+220*dt,45,435);if(!s.launched)return;
   if(['hoop','pinball','pachinko'].includes(config.mode))b.vy+=config.mode==='hoop'?(220+s.level*20)*dt:180*dt;
   if(config.mode==='orbit'){const dx=240-b.x,dy=160-b.y,d=Math.max(40,Math.hypot(dx,dy));b.vx+=1400000*dx/d**3*dt;b.vy+=1400000*dy/d**3*dt;const angle=Math.atan2(b.y-160,b.x-240);let delta=angle-s.lastAngle;if(delta>Math.PI)delta-=Math.PI*2;if(delta< -Math.PI)delta+=Math.PI*2;s.orbit+=Math.abs(delta);s.lastAngle=angle;if(keys.right){b.vx+=-(b.y-160)/d*12*dt;b.vy+=(b.x-240)/d*12*dt;}if(keys.left){b.vx*=Math.pow(.8,dt);b.vy*=Math.pow(.8,dt);}if(s.orbit>=Math.PI*2*(1+s.level*.5)&&d>70&&d<180){s.orbitReady=true;s.note='Orbit complete. Fire to dock near the left-hand starting zone.';}}
   if(config.mode==='tilt'){b.vx+=((keys.right?1:0)-(keys.left?1:0))*180*dt;b.vy+=((keys.down?1:0)-(keys.up?1:0))*180*dt;for(const wall of s.objects)collideCircle(b,wall);}
   b.x+=b.vx*dt;b.y+=b.vy*dt;
   if(['golf','pool','hockey','bowling','tilt'].includes(config.mode)){b.vx*=Math.pow(config.mode==='golf'?.55:.65,dt);b.vy*=Math.pow(config.mode==='golf'?.55:.65,dt);}
   if(b.x<b.r){b.x=b.r;b.vx=Math.abs(b.vx)*.9;}if(b.x>480-b.r){b.x=480-b.r;b.vx=-Math.abs(b.vx)*.9;}if(b.y<b.r){b.y=b.r;b.vy=Math.abs(b.vy)*.9;}
   if(config.mode==='breakout'){
    const paddle={x:s.paddle-45,y:285,w:90,h:12};if(collideCircle(b,paddle)&&b.y<285){b.vy=-Math.abs(b.vy);b.vx+=(b.x-s.paddle)*3;}
    for(const brick of s.objects)if(brick.hp>0&&collideCircle(b,brick)){brick.hp--;s.hits++;s.score+=10;}
    if(s.objects.every(o=>o.hp<=0))clear(s);
   }
   if(['pinball','pachinko'].includes(config.mode))for(const o of s.objects){o.cooldown=Math.max(0,o.cooldown-dt);if(distance(b,o)<b.r+o.r&&o.cooldown<=0){const d=distance(b,o)||1,nx=(b.x-o.x)/d,ny=(b.y-o.y)/d;b.vx=nx*190;b.vy=ny*190;o.cooldown=.18;s.hits++;s.score+=10;}}
   if(config.mode==='pinball'&&b.y>260&&Math.abs(b.x-s.paddle)<70){b.y=260;b.vy=-240;b.vx+=(b.x-s.paddle)*3;}if(config.mode==='pinball'&&s.hits>=6+2*s.level)clear(s);
   if(config.mode==='pachinko'&&b.y>=295){if(b.x>300&&b.x<410)clear(s);else {s.launched=false;s.lives--;b.x=240;b.y=25;b.vx=b.vy=0;}}
   if(config.mode==='golf'){collideCircle(b,{x:230,y:100,w:22,h:140});if(Math.hypot(b.x-410,b.y-75)<20&&Math.hypot(b.vx,b.vy)<65)clear(s);}
   if(['pool','bowling'].includes(config.mode)){
    for(const o of s.objects){if(o.pocket)continue;o.x+=o.vx*dt;o.y+=o.vy*dt;o.vx*=Math.pow(.6,dt);o.vy*=Math.pow(.6,dt);if(o.x<o.r||o.x>480-o.r)o.vx*=-1;if(o.y<o.r||o.y>320-o.r)o.vy*=-1;o.x=clamp(o.x,o.r,480-o.r);o.y=clamp(o.y,o.r,320-o.r);
     const d=distance(b,o);if(d<b.r+o.r&&d>0){const nx=(o.x-b.x)/d,ny=(o.y-b.y)/d,relative=(b.vx-o.vx)*nx+(b.vy-o.vy)*ny;if(relative>0){o.vx+=relative*nx;o.vy+=relative*ny;b.vx-=relative*nx;b.vy-=relative*ny;if(config.mode==='bowling'&&!o.hit){o.hit=true;s.hits++;}}o.x=b.x+nx*(b.r+o.r+.2);o.y=b.y+ny*(b.r+o.r+.2);}
    }
    if(config.mode==='pool'){for(const o of s.objects)if(Math.hypot(o.x-450,o.y-160)<28){o.pocket=true;o.vx=o.vy=0;}if(s.objects.every(o=>o.pocket))clear(s);}
    if(config.mode==='bowling'&&s.hits===6)clear(s);
   }
   if(config.mode==='hoop'){if(b.x>375&&b.x<420&&b.y>105&&b.y<127&&b.vy>0)clear(s);collideCircle(b,{x:370,y:120,w:7,h:8});collideCircle(b,{x:420,y:120,w:7,h:8});}
   if(config.mode==='hockey'){const defenderY=160+Math.sin(s.time*(2+s.level*.5))*70;collideCircle(b,{x:405,y:defenderY-35,w:12,h:70});if(b.x>450&&b.y>110&&b.y<210)clear(s);}
   if(config.mode==='tilt'&&b.x>425&&b.y>260)clear(s);
   if(b.y>320-b.r){if(['breakout','pinball','hoop'].includes(config.mode)){s.lives--;s.launched=false;b.x=config.mode==='breakout'?s.paddle:65;b.y=230;b.vx=b.vy=0;}else{b.y=320-b.r;b.vy=-Math.abs(b.vy)*.8;}}
   if(['golf','pool','bowling','hockey'].includes(config.mode)&&Math.hypot(b.vx,b.vy)<3&&s.objects.every(o=>Math.hypot(o.vx||0,o.vy||0)<3)){b.vx=b.vy=0;s.launched=false;}
   if(s.lives<=0){s.phase='lost';s.note='Out of attempts.';}
  }
  if(config.family==='strategy'){
   if(config.mode==='tower'){
    s.spawnTimer=(s.spawnTimer||0)-dt;if(s.spawn>0&&s.spawnTimer<=0){s.enemies.push({x:15,y:150,waypoint:1,hp:3+s.level});s.spawn--;s.spawnTimer=1.1;}
    for(const e of s.enemies){const target=s.route[e.waypoint];if(!target)continue;const dx=target.x-e.x,dy=target.y-e.y,d=Math.hypot(dx,dy);if(d<2)e.waypoint++;else{e.x+=dx/d*43*dt;e.y+=dy/d*43*dt;}if(e.waypoint===s.route.length){e.hp=0;e.escaped=true;s.lives--;}}
    for(const tower of s.towers){tower.cooldown-=dt;const target=s.enemies.find(e=>e.hp>0&&distance(e,tower)<120);if(target&&tower.cooldown<=0){s.projectiles.push({x:tower.x,y:tower.y,target,damage:tower.upgraded?2:1});tower.cooldown=tower.upgraded?.35:.65;}}
    for(const shot of s.projectiles){const d=distance(shot,shot.target);if(d<8){shot.target.hp-=shot.damage;shot.dead=true;}else {shot.x+=(shot.target.x-shot.x)/d*280*dt;shot.y+=(shot.target.y-shot.y)/d*280*dt;}}
    s.projectiles=s.projectiles.filter(p=>!p.dead&&p.target.hp>0);for(const e of s.enemies.filter(e=>e.hp<=0&&!e.escaped)){s.coins+=15;s.score+=20;}s.enemies=s.enemies.filter(e=>e.hp>0);
    if(s.lives<=0)s.phase='lost';else if(!s.spawn&&!s.enemies.length)clear(s);
   }
   if(config.mode==='harvest'){
    const w=s.worker,target=w.target==='forest'?{x:405,y:70}:{x:40,y:250},d=distance(w,target);if(d>4){w.x+=(target.x-w.x)/d*110*dt;w.y+=(target.y-w.y)/d*110*dt;}else if(w.target==='forest'){s.harvestTimer+=dt;if(s.harvestTimer>=(s.upgraded?.25:.5)){w.load++;s.harvestTimer=0;if(w.load>=5)w.target='base';}}else if(w.load){s.wood+=w.load;s.deposit+=w.load;w.load=0;if(s.deposit>=15+s.level*5)clear(s);}
   }
   if(config.mode==='factory'){
    const o=s.ore;o.progress+=dt;if(o.progress>=.4){o.progress=0;const index=o.y*s.w+o.x,dir=s.belts[index];if(dir!==undefined){const [dx,dy]=[[1,0],[0,1],[-1,0],[0,-1]][dir],x=o.x+dx,y=o.y+dy;if(x>=0&&x<s.w&&y>=0&&y<s.h){o.x=x;o.y=y;}else s.note='The belt points off the board. Rotate it.';}if(o.x===s.goal.x&&o.y===s.goal.y)clear(s);}
   }
   if(config.mode==='rhythm'){const beat=Math.floor(s.time/s.duration);if(beat>s.beat){if(s.beat>=0&&s.pattern.includes(s.beat%16)&&!s.hitSteps.includes(s.beat%16)){s.misses++;if(s.misses>=3)s.phase='lost';}s.beat=beat;}}
  }
 }
 function draw(ctx){
  const s=state,C=colors;ctx.clearRect(0,0,480,320);ctx.fillStyle=C.paper;ctx.fillRect(0,0,480,320);
  const rect=(x,y,w,h,color)=>{ctx.fillStyle=color;ctx.fillRect(x,y,w,h);};
  const circle=(x,y,r,color)=>{ctx.fillStyle=color;ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill();};
  const text=(t,x,y,color=C.ink)=>{ctx.fillStyle=color;ctx.font='13px system-ui';ctx.fillText(String(t),x,y);};
  const line=(a,b,color,width=2)=>{ctx.strokeStyle=color;ctx.lineWidth=width;ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.stroke();};
  if(config.family==='arena'){
   s.walls.forEach(b=>rect(b.x,b.y,b.w,b.h,C.ink));if(s.field>0){ctx.strokeStyle=C.blue;ctx.beginPath();ctx.arc(s.player.x,s.player.y,150,0,Math.PI*2);ctx.stroke();}
   s.mines.forEach(m=>circle(m.x,m.y,8,C.gold));s.enemies.forEach(e=>{circle(e.x,e.y,e.r,e.kind==='boss'?C.ink:C.pink);text(e.hp,e.x-4,e.y+4,C.white);});s.bullets.forEach(b=>circle(b.x,b.y,4,b.friendly?C.gold:C.pink));
   circle(s.player.x,s.player.y,12,C.green);line(s.player,{x:s.player.x+24*Math.cos(s.player.angle),y:s.player.y+24*Math.sin(s.player.angle)},C.ink,3);
   if(s.shield>0){ctx.strokeStyle=C.blue;ctx.beginPath();ctx.arc(s.player.x,s.player.y,21,0,Math.PI*2);ctx.stroke();}if(config.mode==='drone')circle(s.player.x-15,s.player.y-20,6,C.blue);
   if(config.mode==='escort'){rect(s.escort.x-10,s.escort.y-10,20,20,C.blue);text('ESCORT '+Math.ceil(s.escort.hp),s.escort.x-20,s.escort.y-15);}
   text('Health '+s.hp+' · energy '+Math.round(s.energy)+' · enemies '+s.enemies.length,10,18);
  }
  if(config.family==='platform'){
   ctx.save();ctx.translate(-s.camera,0);s.platforms.forEach(b=>rect(b.x,b.y,b.w,b.h,b.oneway?C.blue:b.moving?C.gold:C.ink));s.hazards.forEach(h=>rect(h.x,h.y,h.w,h.h,C.pink));s.coinsAt.forEach((coin,i)=>{if(!s.collected.includes(i))circle(coin.x,coin.y,9,C.gold);});rect(920,210,20,70,C.green);rect(s.player.x,s.player.y,s.player.w,s.player.h,C.green);if(s.grapple)line(s.player,{x:500,y:80},C.blue,2);ctx.restore();text('Health '+s.hp+' · coins '+s.coins+'/2 · ability '+config.mode,10,28);
  }
  if(config.family==='physics'){
   if(config.mode==='breakout'){s.objects.filter(o=>o.hp>0).forEach(o=>rect(o.x,o.y,o.w,o.h,o.hp>1?C.pink:C.green));rect(s.paddle-45,285,90,12,C.blue);}
   if(['pinball','pachinko'].includes(config.mode)){s.objects.forEach(o=>circle(o.x,o.y,o.r,o.cooldown>0?C.pink:C.gold));if(config.mode==='pinball')rect(s.paddle-65,275,130,12,C.green);else rect(300,300,110,20,C.green);}
   if(config.mode==='golf'){rect(230,100,22,140,C.ink);circle(410,75,20,C.green);}
   if(['pool','bowling'].includes(config.mode)){s.objects.filter(o=>!o.pocket).forEach(o=>circle(o.x,o.y,o.r,o.hit?C.pink:C.blue));if(config.mode==='pool')circle(450,160,25,C.green);}
   if(config.mode==='hoop'){rect(375,120,45,6,C.pink);rect(428,60,5,100,C.ink);}
   if(config.mode==='orbit'){circle(240,160,18,C.gold);text('Orbit '+(s.orbit/Math.PI/2).toFixed(2),10,45);}
   if(config.mode==='hockey'){rect(450,110,30,100,C.green);rect(405,125+Math.sin(s.time*(2+s.level*.5))*70,12,70,C.pink);}
   if(config.mode==='tilt'){s.objects.forEach(o=>rect(o.x,o.y,o.w,o.h,C.ink));rect(425,260,50,55,C.green);}
   circle(s.ball.x,s.ball.y,s.ball.r,C.ink);if(!s.launched)line(s.ball,{x:s.ball.x+55*Math.cos(s.angle*Math.PI/180),y:s.ball.y-55*Math.sin(s.angle*Math.PI/180)},C.gold,3);text('Lives '+s.lives+' · angle '+s.angle+'° · power '+s.power+' · hits '+s.hits,10,18);
  }
  if(config.family==='puzzle'){
   const tw=52,th=47,ox=32,oy=18,cell=(p,color)=>rect(ox+p.x*tw+2,oy+p.y*th+2,tw-4,th-4,color);
   for(let y=0;y<s.h;y++)for(let x=0;x<s.w;x++)cell({x,y},'#d9e8de');s.walls.forEach(p=>cell(p,C.ink));s.ice.forEach(p=>cell(p,'#b8dce8'));s.conveyors.forEach(p=>{cell(p,C.blue);text(p.dx?'→':'↓',ox+p.x*tw+18,oy+p.y*th+28,C.white);});s.portals.forEach(p=>cell(p,C.pink));s.goals.forEach(p=>{cell(p,p.color?C.pink:C.gold);text('GOAL',ox+p.x*tw+6,oy+p.y*th+30);});s.boxes.forEach(p=>{cell(p,p.color?C.pink:C.blue);text('BOX',ox+p.x*tw+10,oy+p.y*th+28,C.white);});s.tokens.forEach(p=>circle(ox+p.x*tw+tw/2,oy+p.y*th+th/2,10,C.gold));cell(s.exit,C.green);text('EXIT',ox+s.exit.x*tw+8,oy+s.exit.y*th+28,C.white);
   if(s.door){cell(s.door,s.doorOpen?'#c8d8ca':C.pink);text(s.doorOpen?'OPEN':'DOOR',ox+s.door.x*tw+6,oy+s.door.y*th+27);}
   if(s.switch){cell(s.switch,C.gold);text('SW',ox+s.switch.x*tw+12,oy+s.switch.y*th+28);}
   if(s.water)cell(s.water,s.bridge?C.gold:C.blue);for(const i of s.wired){cell({x:i%s.w,y:Math.floor(i/s.w)},C.gold);}
   if(s.mirrors){for(let i=1;i<s.beam.length;i++)line({x:ox+(s.beam[i-1].x+.5)*tw,y:oy+(s.beam[i-1].y+.5)*th},{x:ox+(s.beam[i].x+.5)*tw,y:oy+(s.beam[i].y+.5)*th},C.gold,4);for(const m of s.mirrors)text(m.slash?'/':'\\',ox+m.x*tw+20,oy+m.y*th+28);cell(s.sensor,C.blue);}
   circle(ox+s.player.x*tw+tw/2,oy+s.player.y*th+th/2,11,C.green);text('Moves '+s.moves+' · tokens '+s.tokens.length,10,315);
  }
  if(config.family==='strategy'){
   if(config.mode==='tower'){for(let i=1;i<s.route.length;i++)line(s.route[i-1],s.route[i],C.ink,15);s.towers.forEach(t=>{circle(t.x,t.y,12,t.upgraded?C.gold:C.green);});s.enemies.forEach(e=>{circle(e.x,e.y,10,C.pink);text(e.hp,e.x-4,e.y+3,C.white);});s.projectiles.forEach(p=>circle(p.x,p.y,4,C.gold));}
   else if(config.mode==='harvest'){rect(10,220,60,70,C.blue);for(let i=0;i<4;i++)circle(380+i*20,60+i%2*20,18,C.green);circle(s.worker.x,s.worker.y,10,C.gold);text('Delivered '+s.deposit+' / '+(15+s.level*5)+' · load '+s.worker.load,10,28);}
   else if(config.mode==='rhythm'){for(let i=0;i<16;i++){rect(12+i*29,110,25,80,s.hitSteps.includes(i)?C.green:s.pattern.includes(i)?C.gold:C.ink);text(i+1,15+i*29,210);if(s.beat%16===i)rect(12+i*29,90,25,8,C.pink);}text('Hits '+s.hitSteps.length+'/'+s.pattern.length+' · mistakes '+s.misses+'/3',10,30);}
   else {
    const w=480/s.w,h=280/s.h;for(let i=0;i<s.w*s.h;i++){const x=i%s.w*w,y=35+Math.floor(i/s.w)*h,value=s.grid[i]||0;let color='#d8e7dc';if(config.mode==='flood')color=[C.green,C.gold,C.blue,C.pink][value];if(config.mode==='life'&&value)color=C.green;if(['four','reversi'].includes(config.mode)&&value)color=value===1?C.gold:C.pink;if(config.mode==='fleet'&&value)color=value===2?C.pink:C.blue;if(config.mode==='route'&&s.path.includes(i))color=C.gold;rect(x+2,y+2,w-4,h-4,color);if(config.mode==='route')text(value,x+8,y+25);if(config.mode==='factory'&&s.belts[i]!==undefined)text(['→','↓','←','↑'][s.belts[i]],x+w/2-5,y+h/2+4);if(['four','reversi'].includes(config.mode)&&value)text(value===1?'X':'O',x+w/2-4,y+h/2+4);}
    if(config.mode==='factory'){circle((s.ore.x+.5)*w,35+(s.ore.y+.5)*h,9,C.pink);rect(s.goal.x*w+8,35+s.goal.y*h+8,w-16,h-16,C.green);}
   }
   const cw=480/s.w,ch=280/s.h;ctx.strokeStyle=C.ink;ctx.lineWidth=3;ctx.strokeRect(s.cursor%s.w*cw+3,35+Math.floor(s.cursor/s.w)*ch+3,cw-6,ch-6);text(config.mode==='tower'?'Coins '+s.coins+' · base '+s.lives:config.mode==='route'?'Route cost '+s.cost+' · budget '+(s.optimal+2):config.mode==='fleet'?'Hits '+s.hits+'/5 · attempts '+s.attempts+'/18':'Mode '+config.mode,10,18);
  }
  if(s.phase!=='playing'){ctx.fillStyle='#173c35e8';ctx.fillRect(30,112,420,100);text(s.phase==='won'?'COLLECTION MISSION COMPLETE':s.phase==='cleared'?'STAGE CLEARED':'ROUND OVER',80,150,C.white);text(s.note.slice(0,57),50,180,C.white);}
 }
 state=create(0);
 return {loadLevel:level=>{if(!Number.isInteger(level)||level<0||level>2)throw Error('Choose stage 1–3');state=create(level);keys={};},input,act,step,draw,getState:()=>structuredClone(state),reset:()=>{state=create(state.level);keys={};},algorithms:{shortest,neighbors,fourWin,flips,rng}};
}


// Implement this contract. Rendering and input are deliberately incomplete.
function makeArcade(config){
 let value={phase:'playing',level:0,time:0,score:0,note:'Build the game rules using this scaffold.'};
 return {getState:()=>({...value}),input(){},act(){},step(dt){value.time+=dt;},draw(ctx){ctx.clearRect(0,0,480,320);ctx.fillStyle='#173c35';ctx.font='16px system-ui';ctx.fillText('Implement the engine contract for this game.',20,150);},reset(){value.time=0;},loadLevel(n){value.level=n;}};
}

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

