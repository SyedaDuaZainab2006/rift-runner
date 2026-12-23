(function(root){
'use strict';
const TILE=40,COLS=24,ROWS=15,W=COLS*TILE,H=ROWS*TILE;
const clamp=(n,a,b)=>Math.min(b,Math.max(a,n)),len=(x,y)=>Math.hypot(x,y);
const distance=(a,b)=>len(a.x-b.x,a.y-b.y);
const cell=(x,y)=>({c:clamp(Math.floor(x/TILE),0,COLS-1),r:clamp(Math.floor(y/TILE),0,ROWS-1)});
const center=(c,r)=>({x:c*TILE+TILE/2,y:r*TILE+TILE/2});
function random(seed){return ()=>{seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function shuffle(arr,rng){let out=[...arr];for(let i=out.length-1;i>0;i--){let j=Math.floor(rng()*(i+1));[out[i],out[j]]=[out[j],out[i]]}return out}
function open(grid,c,r){return r>=0&&r<ROWS&&c>=0&&c<COLS&&grid[r][c]===0}
const dirs=[[1,0],[-1,0],[0,1],[0,-1]];
function flowField(grid,target){
 const dist=Array.from({length:ROWS},()=>Array(COLS).fill(Infinity)),q=[target];dist[target.r][target.c]=0;
 for(let i=0;i<q.length;i++){let {c,r}=q[i];for(let [dc,dr] of dirs){let nc=c+dc,nr=r+dr;if(open(grid,nc,nr)&&dist[nr][nc]===Infinity){dist[nr][nc]=dist[r][c]+1;q.push({c:nc,r:nr})}}}
 return dist;
}
function makeArena(seed,sector){
 const rng=random(seed^Math.imul(sector,0x45d9f3b)),grid=Array.from({length:ROWS},(_,r)=>Array.from({length:COLS},(_,c)=>+(r===0||c===0||r===ROWS-1||c===COLS-1)));
 const start={c:2,r:7};let placed=0;
 for(let i=0;i<160&&placed<11+sector;i++){
 const c=3+Math.floor(rng()*(COLS-7)),r=2+Math.floor(rng()*(ROWS-5)),w=1+Math.floor(rng()*3),h=1+Math.floor(rng()*2),changed=[];
 for(let y=r;y<r+h;y++)for(let x=c;x<c+w;x++)if(open(grid,x,y)&&Math.abs(x-start.c)+Math.abs(y-start.r)>3){grid[y][x]=1;changed.push([x,y])}
 if(!changed.length)continue;let f=flowField(grid,start),connected=true;for(let y=1;y<ROWS-1;y++)for(let x=1;x<COLS-1;x++)if(open(grid,x,y)&&f[y][x]===Infinity)connected=false;
 if(!connected)changed.forEach(([x,y])=>grid[y][x]=0);else placed++;
 }
 const field=flowField(grid,start),cells=[];for(let r=1;r<ROWS-1;r++)for(let c=1;c<COLS-1;c++)if(open(grid,c,r)&&field[r][c]>3)cells.push({...center(c,r),c,r,d:field[r][c]});
 const portal=[...cells].sort((a,b)=>b.d-a.d)[Math.floor(rng()*Math.min(4,cells.length))];
 const available=shuffle(cells.filter(c=>distance(c,portal)>70),rng),shards=[];
 // Keep crystals distributed so each one requires navigating the arena.
 for(let pass=0;pass<2&&shards.length<sector+3;pass++){
 for(const p of available){if(shards.length>=sector+3)break;if(shards.some(s=>s.c===p.c&&s.r===p.r))continue;if(pass===0&&shards.some(s=>distance(s,p)<125))continue;shards.push({...p,collected:false,phase:rng()*Math.PI*2})}}
 const enemies=[],count=[0,3,4,6,7,9][sector],enemyCells=shuffle(cells.filter(c=>c.d>=8&&distance(c,portal)>65&&shards.every(s=>distance(c,s)>38)),rng);
 for(let i=0;i<count;i++){const p=enemyCells[i]||available[i];let type=sector>=2&&i%3===2?'sentry':sector>=3&&i%4===1?'charger':'hunter';enemies.push({x:p.x,y:p.y,type,phase:rng()*6.28,radius:type==='charger'?15:13,stun:0,flash:0,fire:1.5+rng()*2,chargeTime:0,chargeCooldown:2+rng()*2,angle:0,hp:type==='charger'?4:type==='sentry'?3:2,maxHp:type==='charger'?4:type==='sentry'?3:2})}
 return{grid,start:center(start.c,start.r),portal:{x:portal.x,y:portal.y},shards,enemies,seed,sector};
}
function solid(grid,x,y,radius){
 const x0=Math.floor((x-radius)/TILE),x1=Math.floor((x+radius)/TILE),y0=Math.floor((y-radius)/TILE),y1=Math.floor((y+radius)/TILE);
 for(let r=y0;r<=y1;r++)for(let c=x0;c<=x1;c++)if(!open(grid,c,r)){let px=clamp(x,c*TILE,(c+1)*TILE),py=clamp(y,r*TILE,(r+1)*TILE);if((x-px)**2+(y-py)**2<radius**2)return true}return false;
}
function move(grid,obj,dx,dy,radius=obj.radius||12){
 const steps=Math.max(1,Math.ceil(Math.max(Math.abs(dx),Math.abs(dy))/6));let moved=0;
 for(let i=0;i<steps;i++){const sx=dx/steps,sy=dy/steps;if(!solid(grid,obj.x+sx,obj.y,radius)){obj.x+=sx;moved+=Math.abs(sx)}if(!solid(grid,obj.x,obj.y+sy,radius)){obj.y+=sy;moved+=Math.abs(sy)}}return moved;
}
function visible(grid,a,b,radius=2){const d=distance(a,b),steps=Math.ceil(d/12);for(let i=1;i<=steps;i++)if(solid(grid,a.x+(b.x-a.x)*i/steps,a.y+(b.y-a.y)*i/steps,radius))return false;return true}
function targetFor(grid,field,enemy,player){if(visible(grid,enemy,player,enemy.radius+1))return player;const {c,r}=cell(enemy.x,enemy.y);let best={c,r},value=field[r][c];for(const [dc,dr] of dirs){const nr=r+dr,nc=c+dc;if(open(grid,nc,nr)&&field[nr][nc]<value){value=field[nr][nc];best={c:nc,r:nr}}}const own=center(c,r);if(distance(enemy,own)>7&&!visible(grid,enemy,center(best.c,best.r),enemy.radius+1))return own;return center(best.c,best.r)}
const UPGRADES=[
 {id:'drive',icon:'ϟ',name:'Overclocked Drive',description:'Move 12% faster through every sector.',apply:p=>{p.speed*=1.12}},
 {id:'phase',icon:'◇',name:'Phase Capacitor',description:'Dash recharges 24% faster.',apply:p=>{p.dashMax=Math.max(.65,p.dashMax*.76)}},
 {id:'pulse',icon:'◎',name:'Resonance Core',description:'Pulse radius +35%; recharge 16% faster.',apply:p=>{p.pulseRadius*=1.35;p.pulseMax*=.84}},
 {id:'armor',icon:'⬡',name:'Titan Plating',description:'Gain 1 maximum heart and restore 2.',apply:p=>{p.maxHp=Math.min(6,p.maxHp+1);p.hp=Math.min(p.maxHp,p.hp+2)}},
 {id:'magnet',icon:'✧',name:'Gravity Collector',description:'Collect crystals from 20 pixels farther away.',apply:p=>{p.collectRadius+=20}},
 {id:'rapid',icon:'✦',name:'Rapid Plasma',description:'Fire your blaster 25% faster.',apply:p=>{p.fireMax=Math.max(.09,p.fireMax*.75)}},
 {id:'heavy',icon:'⊕',name:'Heavy Rounds',description:'Increase blaster damage by one.',apply:p=>{p.damage++}},
 {id:'split',icon:'✺',name:'Twin Barrel',description:'Fire an additional plasma bolt (maximum three).',apply:p=>{p.barrels=Math.min(3,p.barrels+1)}},
 {id:'repair',icon:'✚',name:'Emergency Repair',description:'Fully restore integrity and recharge abilities.',apply:p=>{p.hp=p.maxHp;p.pulse=0;p.dash=0}},
];
const LEVELS=[
 {name:'Derelict Hangar',boss:'Hangar Warden',kind:'warden',hp:26,radius:27,threat:'A twin cannon sweeps the hangar.',color:'#ffb978'},
 {name:'Crystal Foundry',boss:'Prism Weaver',kind:'prism',hp:37,radius:29,threat:'Spinning spreads and crystalline rings.',color:'#c8c2ff'},
 {name:'Biohazard Lab',boss:'Volt Hound',kind:'hound',hp:48,radius:30,threat:'Watch the charged lunge warning.',color:'#78f3a8'},
 {name:'Reactor Core',boss:'Reactor Titan',kind:'titan',hp:64,radius:34,threat:'Evade red blast zones before impact.',color:'#ff9f83'},
 {name:'The Nexus',boss:'Rift Sovereign',kind:'sovereign',hp:87,radius:37,threat:'Three phases, plasma storms and sweeping beams.',color:'#e6a7ff'}
];
function bossArena(sector){return{grid:Array.from({length:ROWS},(_,r)=>Array.from({length:COLS},(_,c)=>+(r===0||c===0||r===ROWS-1||c===COLS-1))),start:{x:180,y:H/2},portal:null,shards:[],enemies:[],sector,boss:true}}
function pointSegment(p,x,y,x2,y2){let dx=x2-x,dy=y2-y,t=clamp(((p.x-x)*dx+(p.y-y)*dy)/(dx*dx+dy*dy||1),0,1);return len(p.x-(x+dx*t),p.y-(y+dy*t))}
class Run{
 constructor(seed=Date.now()|0,difficulty='arcade',practiceLevel=null){this.seed=seed;this.practice=Number.isInteger(practiceLevel)&&practiceLevel>=1&&practiceLevel<=5;this.difficulty=difficulty==='casual'?'casual':'arcade';this.enemyScale=this.difficulty==='casual'?.82:1;this.rng=random(seed);this.sector=this.practice?practiceLevel:1;this.score=0;this.elapsed=0;this.collected=0;this.combo=1;this.comboTimer=0;this.events=[];this.state='playing';this.upgradeIds=[];this.bossesDefeated=0;
 this.player={x:0,y:0,radius:12,hp:3,maxHp:3,speed:218,collectRadius:29,dirX:1,dirY:0,dashMax:1.7,pulseMax:5.0,pulseRadius:146,dash:0,pulse:0,dashTime:0,invuln:0,fire:0,fireMax:.205,damage:1,barrels:1,aim:0};if(this.difficulty==='casual'){this.player.hp=this.player.maxHp=4;this.player.pulseMax=4.2;this.player.dashMax=1.4}this.loadSector()}
 loadSector(){const a=makeArena(this.seed,this.sector);Object.assign(this,{arena:a,phase:'explore',boss:null,sectorTime:0,bossTime:0,projectiles:[],playerShots:[],hazards:[],pickups:[],collected:0,requiredShards:a.shards.length,combo:1,comboTimer:0,flowTime:0,field:null});Object.assign(this.player,{x:a.start.x,y:a.start.y,dirX:1,dirY:0,dash:0,pulse:0,fire:0,dashTime:0,invuln:1.4});this.emit('sector',{sector:this.sector,name:LEVELS[this.sector-1].name});this.state='playing'}
 emit(type,data={}){this.events.push({type,...data})}
 takeEvents(){return this.events.splice(0)}
 dash(){let p=this.player;if(this.state!=='playing'||p.dash>0)return false;p.dash=p.dashMax;p.dashTime=.22;p.invuln=Math.max(p.invuln,.32);this.emit('dash',{x:p.x,y:p.y});return true}
 hurtEnemy(e,damage){if(e.hp<=0)return;e.hp-=damage;e.flash=.13;this.emit('enemyHit',{x:e.x,y:e.y});if(e.hp<=0){this.score+=100;this.emit('enemyDead',{x:e.x,y:e.y,color:e.type==='sentry'?'#ffb36a':'#fa78c3'});if(this.rng()<.16&&this.player.hp<this.player.maxHp)this.pickups.push({x:e.x,y:e.y,type:'repair',ttl:12})}}
 hurtBoss(damage){const b=this.boss;if(!b||b.hp<=0||b.shield>0)return;b.hp=Math.max(0,b.hp-damage);b.flash=.12;this.emit('bossHit',{x:b.x,y:b.y,damage});if(b.hp<=0){this.score+=900+this.sector*350;this.bossesDefeated++;this.emit('bossDead',{x:b.x,y:b.y,name:b.name,sector:this.sector});this.finishSector()}}
 pulse(){let p=this.player;if(this.state!=='playing'||p.pulse>0)return false;p.pulse=p.pulseMax;for(const e of this.arena.enemies){if(e.hp<=0)continue;let d=distance(e,p);if(d<=p.pulseRadius&&visible(this.arena.grid,p,e)){e.stun=2.1;e.chargeTime=0;e.flash=.3;let a=Math.atan2(e.y-p.y,e.x-p.x);move(this.arena.grid,e,Math.cos(a)*50,Math.sin(a)*50);this.hurtEnemy(e,2)}}
 if(this.boss&&this.boss.hp>0&&distance(this.boss,p)<=p.pulseRadius+this.boss.radius){this.boss.stun=.42;this.hurtBoss(5)}
 this.arena.enemies=this.arena.enemies.filter(e=>e.hp>0);let before=this.projectiles.length;this.projectiles=this.projectiles.filter(b=>distance(b,p)>p.pulseRadius);this.emit('pulse',{x:p.x,y:p.y,radius:p.pulseRadius,count:before-this.projectiles.length});return true}
 harm(x,y){const p=this.player;if(p.invuln>0||this.state!=='playing')return false;p.hp--;p.invuln=1.25;this.combo=1;this.comboTimer=0;let a=Math.atan2(p.y-y,p.x-x);move(this.arena.grid,p,Math.cos(a)*30,Math.sin(a)*30);this.emit('hit',{x:p.x,y:p.y,hp:p.hp});if(p.hp<=0){this.state='lost';this.emit('lost')}return true}
 fire(input){let p=this.player;if(!input.fire||p.fire>0)return;let target=null,aim;
 if(Number.isFinite(input.aimX)&&Number.isFinite(input.aimY)){aim=Math.atan2(input.aimY-p.y,input.aimX-p.x)}
 else{const targets=this.boss&&this.boss.hp>0?[this.boss]:this.arena.enemies.filter(e=>e.hp>0);target=targets.filter(e=>distance(e,p)<650&&visible(this.arena.grid,p,e)).sort((a,b)=>distance(a,p)-distance(b,p))[0];if(!target)return;aim=Math.atan2(target.y-p.y,target.x-p.x)}
 p.aim=aim;p.fire=p.fireMax;for(let j=0;j<p.barrels;j++){let a=aim+(j-(p.barrels-1)/2)*.12;this.playerShots.push({x:p.x+Math.cos(a)*17,y:p.y+Math.sin(a)*17,vx:Math.cos(a)*620,vy:Math.sin(a)*620,ttl:1.5,damage:p.damage,angle:a})}this.emit('playerFire',{x:p.x,y:p.y,angle:aim})
 }
 updatePlayerShots(dt){const a=this.arena;for(const q of this.playerShots){const pieces=Math.max(1,Math.ceil(len(q.vx,q.vy)*dt/7));for(let k=0;k<pieces&&q.ttl>0;k++){q.x+=q.vx*dt/pieces;q.y+=q.vy*dt/pieces;if(solid(a.grid,q.x,q.y,3)){q.ttl=0;break}if(this.boss&&this.boss.hp>0&&distance(q,this.boss)<this.boss.radius+4){q.ttl=0;this.hurtBoss(q.damage);break}const e=a.enemies.find(e=>e.hp>0&&distance(q,e)<e.radius+4);if(e){q.ttl=0;this.hurtEnemy(e,q.damage);break}}q.ttl-=dt;if(this.state!=='playing')break}this.playerShots=this.playerShots.filter(q=>q.ttl>0);a.enemies=a.enemies.filter(e=>e.hp>0)}
 beginBoss(){const info=LEVELS[this.sector-1],p=this.player,a=bossArena(this.sector),maxHp=Math.ceil(info.hp*(this.difficulty==='casual'?.78:1));this.phase='boss';this.bossTime=0;this.arena=a;this.projectiles=[];this.playerShots=[];this.hazards=[];this.pickups=[];this.boss={...info,levelName:info.name,name:info.boss,x:W*.72,y:H*.5,maxHp,hp:maxHp,phase:1,attack:1.5,attackCount:0,angle:Math.PI,stun:0,flash:0,shield:0,charge:0,chargeAngle:0};Object.assign(p,{x:a.start.x,y:a.start.y,hp:Math.min(p.maxHp,p.hp+1),invuln:1.6,dash:0,pulse:0,fire:0,dashTime:0});this.emit('bossIntro',{name:info.boss,threat:info.threat,sector:this.sector})}
 finishSector(){if(this.state!=='playing')return;this.phase='cleared';this.projectiles=[];this.playerShots=[];this.hazards=[];this.score+=Math.max(250,Math.round(1200-this.sectorTime*10))+this.player.hp*100;this.emit('clear',{sector:this.sector});if(this.sector===5||this.practice){this.state='won';this.emit('won')}else{this.state='upgrade';this.choices=shuffle(UPGRADES.filter(u=>!(u.id==='armor'&&this.player.maxHp>=6)&&!(u.id==='split'&&this.player.barrels>=3)),this.rng).slice(0,3)}}
 enemyShot(x,y,angle,speed=180,radius=5,ttl=6){this.projectiles.push({x,y,vx:Math.cos(angle)*speed*this.enemyScale,vy:Math.sin(angle)*speed*this.enemyScale,ttl,radius})}
 fan(b,aim,count,spread,speed){for(let j=0;j<count;j++)this.enemyShot(b.x,b.y,aim+(j-(count-1)/2)*spread,speed,5)}
 ring(b,count,speed,offset=0){for(let j=0;j<count;j++)this.enemyShot(b.x,b.y,offset+j*Math.PI*2/count,speed,5)}
 zone(x,y,radius,delay=.85){this.hazards.push({type:'zone',x:clamp(x,73,W-73),y:clamp(y,73,H-73),radius,delay,initial:delay,ttl:.36,active:false})}
 beam(b,ang){const x2=b.x+Math.cos(ang)*1500,y2=b.y+Math.sin(ang)*1500;this.hazards.push({type:'beam',x:b.x,y:b.y,x2,y2,radius:17,delay:.85,initial:.85,ttl:.38,active:false})}
 updateBoss(dt){const b=this.boss,p=this.player,a=this.arena;if(!b||b.hp<=0)return;b.stun=Math.max(0,b.stun-dt);b.flash=Math.max(0,b.flash-dt);b.shield=Math.max(0,b.shield-dt);this.bossTime+=dt;
 const phase=b.kind==='sovereign'?(b.hp/b.maxHp<=.33?3:b.hp/b.maxHp<=.66?2:1):(b.hp/b.maxHp<=.5?2:1);if(phase!==b.phase){b.phase=phase;b.shield=.56;b.attack=Math.min(b.attack,.65);this.emit('bossPhase',{name:b.name,phase})}
 let aim=Math.atan2(p.y-b.y,p.x-b.x),d=distance(p,b);b.angle=aim;
 if(b.charge>0){let prev=b.charge;b.charge-=dt;if(b.charge<.45){move(a.grid,b,Math.cos(b.chargeAngle)*420*this.enemyScale*dt,Math.sin(b.chargeAngle)*420*this.enemyScale*dt,b.radius);b.angle=b.chargeAngle}if(prev>0&&b.charge<=0)this.ring(b,8+phase*2,150,b.chargeAngle)}
 else if(b.stun<=0){let tx,ty;if(b.kind==='hound'||b.kind==='warden'){tx=p.x;ty=p.y}else{tx=W/2+Math.cos(this.bossTime*.42+(b.kind==='prism'?1:0))*216;ty=H/2+Math.sin(this.bossTime*.65)*137}let aa=Math.atan2(ty-b.y,tx-b.x),speed=(b.kind==='hound'?94:b.kind==='warden'?57:b.kind==='titan'?44:75)*this.enemyScale;if((b.kind==='hound'||b.kind==='warden')&&d<145)speed*=.23;move(a.grid,b,Math.cos(aa)*speed*dt,Math.sin(aa)*speed*dt,b.radius)}
 b.attack-=dt;if(b.attack<=0&&b.stun<=0&&b.charge<=0){b.attackCount++;let n=b.attackCount,interval=(b.kind==='titan'?1.95:b.kind==='sovereign'?1.48:1.72)*(phase>1?.85:1)*(this.difficulty==='casual'?1.17:1);
 if(b.kind==='warden'){if(n%3===0)this.ring(b,7+phase,145,aim);else this.fan(b,aim,3,.27,185)}
 if(b.kind==='prism'){if(n%2)this.fan(b,aim,5,.24,180);else this.ring(b,10+(phase-1)*3,155,n*.4)}
 if(b.kind==='hound'){if(n%2){b.charge=.92;b.chargeAngle=aim;this.emit('bossWarning',{text:'CHARGE INCOMING'})}else this.fan(b,aim,5,.22,195)}
 if(b.kind==='titan'){if(n%2){this.zone(p.x,p.y,55+phase*5,.9);this.zone(p.x+78,p.y-65,43,.99);if(phase>1)this.zone(p.x-78,p.y+65,42,1.08)}else this.ring(b,12+phase,165,n*.3)}
 if(b.kind==='sovereign'){if(n%3===1){this.beam(b,aim);this.emit('bossWarning',{text:'LASER STRIKE — MOVE!'})}else if(n%3===2)this.ring(b,10+phase*3,165+phase*12,n*.5);else{this.fan(b,aim,3+phase*2,.18,215);if(phase===3)this.zone(p.x,p.y,66,.8)}}
 b.attack=interval;this.emit('shoot',{x:b.x,y:b.y,boss:true})}
 if(distance(p,b)<p.radius+b.radius-1)this.harm(b.x,b.y)
 }
 updateHazards(dt){const p=this.player;for(let h of this.hazards){if(h.delay>0){h.delay-=dt;if(h.delay<=0){h.active=true;this.emit('hazardBurst',{x:h.x,y:h.y})}}else{h.ttl-=dt;if(h.type==='zone'&&distance(p,h)<h.radius+p.radius)this.harm(h.x,h.y);if(h.type==='beam'&&pointSegment(p,h.x,h.y,h.x2,h.y2)<h.radius+p.radius)this.harm(h.x,h.y)}}this.hazards=this.hazards.filter(h=>h.ttl>0)}
 updateEnemyShots(dt){const a=this.arena,p=this.player;for(const b of this.projectiles){const pieces=Math.max(1,Math.ceil(len(b.vx,b.vy)*dt/7));for(let k=0;k<pieces&&b.ttl>0;k++){b.x+=b.vx*dt/pieces;b.y+=b.vy*dt/pieces;if(solid(a.grid,b.x,b.y,b.radius||4))b.ttl=0;else if(distance(b,p)<p.radius+(b.radius||4)){b.ttl=0;this.harm(b.x,b.y)}}b.ttl-=dt;if(this.state!=='playing')break}this.projectiles=this.projectiles.filter(b=>b.ttl>0)}
 updateDrones(dt){const p=this.player,a=this.arena;this.flowTime-=dt;if(!this.field||this.flowTime<=0){this.field=flowField(a.grid,cell(p.x,p.y));this.flowTime=.13}
 for(const e of a.enemies){if(e.hp<=0)continue;e.stun=Math.max(0,e.stun-dt);e.flash=Math.max(0,e.flash-dt);if(e.stun>0)continue;
 let target=targetFor(a.grid,this.field,e,p),vx=target.x-e.x,vy=target.y-e.y,vlen=len(vx,vy),speed=((e.type==='charger'?104:e.type==='sentry'?83:115)+this.sector*7)*this.enemyScale;if(vlen>1)e.angle=Math.atan2(vy,vx);
 if(e.type==='sentry'){e.fire-=dt;let d=distance(e,p);if(e.fire<=0&&d<390&&visible(a.grid,e,p)){this.enemyShot(e.x,e.y,Math.atan2(p.y-e.y,p.x-e.x),245,4,2.4);e.fire=2.1+this.rng()*.6;this.emit('shoot',{x:e.x,y:e.y})}if(d<155&&visible(a.grid,e,p)){vx=0;vy=0;vlen=0}}
 else if(e.type==='charger'){e.chargeCooldown-=dt;if(e.chargeTime>0){e.chargeTime-=dt;if(e.chargeTime<.40){vx=Math.cos(e.chargeAngle);vy=Math.sin(e.chargeAngle);vlen=1;speed=390*this.enemyScale;e.angle=e.chargeAngle}else vlen=0;if(e.chargeTime<=0)e.chargeCooldown=2.6+this.rng()*1.3}else if(e.chargeCooldown<=0&&distance(e,p)<240&&visible(a.grid,e,p,e.radius)){e.chargeTime=.85;e.chargeAngle=Math.atan2(p.y-e.y,p.x-e.x);vlen=0;this.emit('warning',{x:e.x,y:e.y})}}
 if(vlen>1e-5){let mx=vx/vlen,my=vy/vlen;for(const other of a.enemies){if(other===e)continue;let dd=distance(e,other);if(dd>0&&dd<29){mx+=(e.x-other.x)/dd*.12;my+=(e.y-other.y)/dd*.12}}move(a.grid,e,mx*speed*dt,my*speed*dt)}
 if(distance(e,p)<e.radius+p.radius-1){this.harm(e.x,e.y);if(this.state!=='playing')return}}
 }
 step(dt,input={}){if(this.state!=='playing')return;dt=clamp(dt,0,.05);let p=this.player,a=this.arena;this.elapsed+=dt;this.sectorTime+=dt;p.dash=Math.max(0,p.dash-dt);p.pulse=Math.max(0,p.pulse-dt);p.fire=Math.max(0,p.fire-dt);p.invuln=Math.max(0,p.invuln-dt);p.dashTime=Math.max(0,p.dashTime-dt);this.comboTimer=Math.max(0,this.comboTimer-dt);if(this.comboTimer===0)this.combo=1;
 let dx=input.x||0,dy=input.y||0,d=len(dx,dy);if(d>1){dx/=d;dy/=d}if(d>.05&&p.dashTime<=0){p.dirX=dx/(len(dx,dy)||1);p.dirY=dy/(len(dx,dy)||1)}if(input.dash)this.dash();if(input.pulse)this.pulse();if(this.state!=='playing')return;
 let speed=p.speed;if(p.dashTime>0){dx=p.dirX;dy=p.dirY;speed=790}move(a.grid,p,dx*speed*dt,dy*speed*dt);this.fire(input);this.updatePlayerShots(dt);if(this.state!=='playing')return;
 for(const power of this.pickups){power.ttl-=dt;if(distance(power,p)<25){p.hp=Math.min(p.maxHp,p.hp+1);power.ttl=0;this.emit('repair',{x:power.x,y:power.y})}}this.pickups=this.pickups.filter(x=>x.ttl>0)
 if(this.phase==='explore'){for(const sh of a.shards){if(!sh.collected&&distance(sh,p)<=p.collectRadius&&visible(a.grid,p,sh)){sh.collected=true;this.collected++;this.combo=this.comboTimer>0?Math.min(5,this.combo+1):1;this.comboTimer=5;this.score+=120*this.combo;this.emit('shard',{x:sh.x,y:sh.y,value:120*this.combo,combo:this.combo});if(this.collected===this.requiredShards)this.emit('portal',{x:a.portal.x,y:a.portal.y})}}
 if(this.collected===this.requiredShards&&distance(p,a.portal)<29){this.beginBoss();return}this.updateDrones(dt)}
 else if(this.phase==='boss'){this.updateBoss(dt);this.updateHazards(dt)}if(this.state==='playing')this.updateEnemyShots(dt)
 }
 upgrade(id){if(this.state!=='upgrade')return false;let u=this.choices.find(x=>x.id===id);if(!u)return false;u.apply(this.player);this.upgradeIds.push(id);this.sector++;this.player.hp=Math.min(this.player.maxHp,this.player.hp+1);this.loadSector();return true}
}
root.RiftEngine={Run,makeArena,bossArena,flowField,solid,move,visible,targetFor,random,center,cell,distance,W,H,TILE,COLS,ROWS,UPGRADES,LEVELS,pointSegment};
})(typeof window!=='undefined'?window:globalThis);
