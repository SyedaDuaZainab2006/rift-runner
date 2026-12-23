(function(root){
'use strict';
const E=root.RiftEngine,{W,H,TILE}=E;
const TAU=Math.PI*2;
const palette=[
 ['#101f38','#152e45','#296181','#56d9ec','#8dffff'],
 ['#191d3b','#292e50','#525286','#a596fb','#c6a9ff'],
 ['#142e32','#1d4142','#386e66','#77e5b7','#b2ffbd'],
 ['#302039','#462d4c','#824e78','#ee94d4','#ffb2e5'],
 ['#2b2234','#4b3041','#925d72','#ffac9f','#ffd6ab']
];
function line(ctx,x1,y1,x2,y2,color,width=1){ctx.strokeStyle=color;ctx.lineWidth=width;ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.stroke()}
function poly(ctx,x,y,n,r,ang=0){ctx.beginPath();for(let i=0;i<n;i++){const a=ang+i*TAU/n,xx=x+Math.cos(a)*r,yy=y+Math.sin(a)*r;i?ctx.lineTo(xx,yy):ctx.moveTo(xx,yy)}ctx.closePath()}
function rounded(ctx,x,y,w,h,r){ctx.beginPath();ctx.roundRect(x,y,w,h,r)}
function glow(ctx,color,blur,fn){ctx.save();ctx.shadowColor=color;ctx.shadowBlur=blur;fn();ctx.restore()}
function drawGrid(ctx,arena,time,sector,texture){
 const [floor,wall,edge,accent]=palette[sector-1];let base=ctx.createLinearGradient(0,0,W,H);base.addColorStop(0,'#26303b');base.addColorStop(.5,floor);base.addColorStop(1,'#0a1522');ctx.fillStyle=base;ctx.fillRect(0,0,W,H);
 for(let r=1;r<E.ROWS-1;r++)for(let c=1;c<E.COLS-1;c++){let x=c*TILE,y=r*TILE;ctx.fillStyle=(r+c)%2?'#738aa009':'#06101b18';ctx.fillRect(x,y,TILE,TILE);ctx.strokeStyle='#7591a41a';ctx.strokeRect(x+.5,y+.5,TILE-1,TILE-1);if((c*31+r*19)%17===0){ctx.fillStyle='#253b50';ctx.fillRect(x+9,y+9,2,2);ctx.fillRect(x+29,y+29,2,2)}}
 if(texture?.complete&&texture.naturalWidth){ctx.save();ctx.globalAlpha=.42;ctx.globalCompositeOperation='soft-light';let pattern=ctx.createPattern(texture,'repeat');if(pattern){if(pattern.setTransform&&typeof DOMMatrix!=='undefined')pattern.setTransform(new DOMMatrix().scale(.44));ctx.fillStyle=pattern;ctx.fillRect(0,0,W,H)}ctx.restore()}
 // Floor markings and contact shadows add a sense of physical depth.
 if(arena.boss){ctx.save();ctx.translate(W/2,H/2);ctx.strokeStyle=accent+'30';ctx.lineWidth=3;for(let r of [115,170,232]){ctx.beginPath();ctx.arc(0,0,r,0,TAU);ctx.stroke()}ctx.setLineDash([14,14]);ctx.strokeStyle='#b3bbbe24';ctx.beginPath();ctx.arc(0,0,208,0,TAU);ctx.stroke();ctx.setLineDash([]);ctx.restore();ctx.font='800 26px monospace';ctx.textAlign='center';ctx.fillStyle='#90a4b020';ctx.fillText('QUARANTINE ZONE',W/2,H/2+9)}
 for(let r=0;r<E.ROWS;r++)for(let c=0;c<E.COLS;c++)if(arena.grid[r][c]){let x=c*TILE,y=r*TILE;ctx.save();ctx.shadowColor='#000c';ctx.shadowBlur=11;ctx.shadowOffsetX=5;ctx.shadowOffsetY=7;ctx.fillStyle='#05090e';ctx.fillRect(x+1,y+1,TILE-2,TILE-2);ctx.restore()}
 // Beveled steel bulkheads with specular highlights, inset panels, and warning LEDs.
 for(let r=0;r<E.ROWS;r++)for(let c=0;c<E.COLS;c++)if(arena.grid[r][c]){
  let x=c*TILE,y=r*TILE,border=r===0||r===E.ROWS-1||c===0||c===E.COLS-1;
  ctx.fillStyle='#070d1c';ctx.fillRect(x,y,TILE,TILE);
  const g=ctx.createLinearGradient(x,y,x+TILE*.5,y+TILE);g.addColorStop(0,'#95a4ad');g.addColorStop(.05,edge);g.addColorStop(.35,'#455664');g.addColorStop(.64,wall);g.addColorStop(1,'#101923');ctx.fillStyle=g;ctx.fillRect(x+1,y+1,TILE-2,TILE-2);
  ctx.fillStyle='#0b121a';ctx.fillRect(x+5,y+6,TILE-10,TILE-12);const inset=ctx.createLinearGradient(x+6,y+7,x+TILE,y+TILE-6);inset.addColorStop(0,'#42535d');inset.addColorStop(.5,wall);inset.addColorStop(1,'#1c2631');ctx.fillStyle=inset;ctx.fillRect(x+6,y+7,TILE-12,TILE-14);ctx.strokeStyle='#94adbb70';ctx.lineWidth=1;ctx.strokeRect(x+6.5,y+7.5,TILE-13,TILE-15);
  if(texture?.complete&&texture.naturalWidth){ctx.save();ctx.globalAlpha=.21;ctx.globalCompositeOperation='overlay';ctx.drawImage(texture,(c*67)%Math.max(1,texture.naturalWidth-80),(r*59)%Math.max(1,texture.naturalHeight-80),80,80,x+6,y+7,TILE-12,TILE-14);ctx.restore()}
  line(ctx,x+3,y+3,x+TILE-4,y+3,'#c4d4dbb2',1.3);line(ctx,x+3,y+4,x+3,y+TILE-4,'#91afc15e',1.2);line(ctx,x+3,y+TILE-3,x+TILE-4,y+TILE-3,'#050b12',3);line(ctx,x+TILE-3,y+4,x+TILE-3,y+TILE-3,'#080d13',3);
  for(let [dx,dy] of [[7,8],[33,8],[7,32],[33,32]]){ctx.fillStyle='#060c13';ctx.beginPath();ctx.arc(x+dx,y+dy,2,0,TAU);ctx.fill();ctx.fillStyle='#8496a0';ctx.fillRect(x+dx-1,y+dy-1,2,1)}
  if(!border&&(r+c)%3===0){ctx.fillStyle=edge;for(let z=0;z<4;z++)ctx.fillRect(x+8,y+13+z*4,20,1.5);ctx.fillStyle=accent+'9a';ctx.fillRect(x+9,y+29,8,2)}
  else if(border&&(r+c)%4===0){ctx.fillStyle=edge+'bc';ctx.fillRect(x+14,y+15,12,4)}
  if(!border&&(c+r)%5===0){ctx.fillStyle='#151f28';ctx.fillRect(x+12,y+12,19,16);for(let k=0;k<4;k++)line(ctx,x+14,y+14+k*4,x+28,y+14+k*4,'#57656d',1);ctx.fillStyle=accent;ctx.fillRect(x+28,y+30,4,2)}
 }
 // Dim circuit lines run across the chamber.
 const vignette=ctx.createRadialGradient(W/2,H/2,120,W/2,H/2,570);vignette.addColorStop(0,'#00000000');vignette.addColorStop(1,'#04091899');ctx.fillStyle=vignette;ctx.fillRect(0,0,W,H);
}
function drawShard(ctx,s,t){let pulse=Math.sin(t*4+s.phase),x=s.x,y=s.y+pulse*3;ctx.save();ctx.translate(x,y);ctx.rotate(.22*Math.sin(t*2+s.phase));ctx.globalAlpha=.6;ctx.fillStyle='#5afff2';ctx.beginPath();ctx.ellipse(0,15,13+pulse*2,4,0,0,TAU);ctx.fill();ctx.globalAlpha=1;glow(ctx,'#51fff0',17,()=>{ctx.fillStyle='#53f2f3';ctx.beginPath();ctx.moveTo(0,-13);ctx.lineTo(10,0);ctx.lineTo(0,13);ctx.lineTo(-10,0);ctx.closePath();ctx.fill();ctx.fillStyle='#e0fffc';ctx.beginPath();ctx.moveTo(0,-13);ctx.lineTo(0,0);ctx.lineTo(-10,0);ctx.closePath();ctx.fill();ctx.fillStyle='#158eaf';ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(10,0);ctx.lineTo(0,13);ctx.closePath();ctx.fill()});ctx.restore()}
function drawPortal(ctx,p,t,ready){
 let {x,y}=p,col=ready?'#b8ff79':'#64809d';ctx.save();ctx.translate(x,y);
 if(ready){ctx.fillStyle='#aaff5520';ctx.beginPath();ctx.arc(0,0,44+Math.sin(t*4)*4,0,TAU);ctx.fill()}
 ctx.strokeStyle=ready?'#b5ff78a0':'#4b647b';ctx.lineWidth=2;poly(ctx,0,0,6,25,t*.2);ctx.stroke();poly(ctx,0,0,6,20,-t*.3);ctx.stroke();
 for(let j=0;j<4;j++){ctx.save();ctx.rotate(j*Math.PI/2+t*.8);ctx.strokeStyle=col;ctx.lineWidth=4;ctx.beginPath();ctx.arc(0,0,30,0,.36);ctx.stroke();ctx.restore()}
 glow(ctx,col,ready?18:0,()=>{ctx.strokeStyle=col;ctx.lineWidth=3;poly(ctx,0,0,4,13,0);ctx.stroke();ctx.fillStyle=ready?'#9cff75':'#354458';poly(ctx,0,0,4,8,0);ctx.fill()});
 ctx.font='700 10px ui-monospace, monospace';ctx.textAlign='center';ctx.fillStyle=col;ctx.fillText(ready?'BOSS GATE':'LOCKED',0,46);ctx.restore();
}
function metal(ctx,x,y,r,light='#dde8ee',dark='#172333'){let g=ctx.createRadialGradient(x-r*.42,y-r*.55,1,x,y,r*1.3);g.addColorStop(0,light);g.addColorStop(.28,'#8196a2');g.addColorStop(.55,'#35485a');g.addColorStop(1,dark);return g}
function shade(ctx,x,y,r,color){let g=ctx.createRadialGradient(x,y,1,x,y,r);g.addColorStop(0,color+'60');g.addColorStop(.45,color+'18');g.addColorStop(1,color+'00');ctx.fillStyle=g;ctx.fillRect(x-r,y-r,r*2,r*2)}
function drawPlayer(ctx,p,t){ctx.save();ctx.translate(p.x,p.y);let angle=Math.atan2(p.dirY,p.dirX);ctx.fillStyle='#0009';ctx.beginPath();ctx.ellipse(5,7,22,13,0,0,TAU);ctx.fill();if(p.invuln>0&&p.dashTime<=0&&Math.floor(t*18)%2===0)ctx.globalAlpha=.65;ctx.rotate(angle);
 if(p.dashTime>0)glow(ctx,'#56fff9',16,()=>{let g=ctx.createLinearGradient(-78,0,14,0);g.addColorStop(0,'#56fff900');g.addColorStop(.65,'#55f7ee7a');g.addColorStop(1,'#e1ffffa6');ctx.fillStyle=g;ctx.beginPath();ctx.moveTo(-78,-7);ctx.lineTo(14,-11);ctx.lineTo(14,11);ctx.lineTo(-78,7);ctx.closePath();ctx.fill()});
 ctx.strokeStyle='#111b25';ctx.lineWidth=2.2;ctx.fillStyle=metal(ctx,0,0,18,'#f3f6f6','#263642');ctx.beginPath();ctx.moveTo(18,0);ctx.lineTo(8,-6);ctx.lineTo(-7,-14);ctx.lineTo(-16,-13);ctx.lineTo(-11,-4);ctx.lineTo(-16,0);ctx.lineTo(-11,4);ctx.lineTo(-16,13);ctx.lineTo(-7,14);ctx.lineTo(8,6);ctx.closePath();ctx.fill();ctx.stroke();
 ctx.fillStyle='#293a45';ctx.beginPath();ctx.moveTo(11,-2);ctx.lineTo(-9,-4);ctx.lineTo(-9,4);ctx.lineTo(11,2);ctx.closePath();ctx.fill();
 glow(ctx,'#64f4ff',8,()=>{ctx.fillStyle='#9af8fc';ctx.beginPath();ctx.ellipse(3,0,6,3.8,0,0,TAU);ctx.fill();ctx.fillStyle='#d9ffff';ctx.fillRect(0,-1,6,1.3)});
 for(let sign of [-1,1]){ctx.fillStyle='#0a1523';ctx.fillRect(-12,sign*8-2.5,9,5);ctx.fillStyle='#d8e6eb';ctx.fillRect(-11,sign*11,6,1);glow(ctx,'#62dffb',11,()=>{let trail=ctx.createLinearGradient(-30,0,-10,0);trail.addColorStop(0,'#3ac4ff00');trail.addColorStop(1,'#d3ffff');ctx.fillStyle=trail;ctx.fillRect(-28-Math.sin(t*23)*3,sign*8-2,17+Math.sin(t*23)*3,4)})}
 ctx.rotate((p.aim??angle)-angle);ctx.fillStyle=metal(ctx,0,0,8,'#c9e9ec','#152a39');ctx.beginPath();ctx.arc(0,0,6,0,TAU);ctx.fill();ctx.fillStyle='#beced3';ctx.fillRect(2,-2.2,16,4.4);ctx.fillStyle='#173744';ctx.fillRect(5,-1.4,12,2.8);ctx.fillStyle='#74fff6';ctx.fillRect(15,-1.7,3,3.4);ctx.restore();
 if(p.invuln>0){ctx.strokeStyle='#a8ffff94';ctx.lineWidth=1.4;ctx.beginPath();ctx.arc(p.x,p.y,22,0,TAU);ctx.stroke()}}
function drawEnemy(ctx,e,t){const{x,y}=e,c=e.stun>0?'#a9b7ff':e.type==='sentry'?'#ffc373':e.type==='charger'?'#ff8a86':'#ff79b7';ctx.save();ctx.translate(x,y);ctx.fillStyle='#0009';ctx.beginPath();ctx.ellipse(5,6,19,12,0,0,TAU);ctx.fill();ctx.rotate(e.angle||0);
 if(e.chargeTime>.4){ctx.setLineDash([7,5]);line(ctx,16,0,105,0,'#ff7b80c0',2);ctx.setLineDash([])}
 ctx.strokeStyle='#0c1018';ctx.lineWidth=2;ctx.fillStyle=metal(ctx,0,0,18,e.flash>0?'#fff':'#af9fa8','#392a38');poly(ctx,0,0,e.type==='sentry'?6:e.type==='charger'?4:5,e.radius+2,Math.PI/4);ctx.fill();ctx.stroke();
 for(let sign of [-1,1]){ctx.fillStyle='#26323a';ctx.fillRect(-7,sign*10-3,13,6);ctx.fillStyle='#73858d';ctx.fillRect(-6,sign*10-2,10,2);glow(ctx,c,6,()=>{ctx.fillStyle=c;ctx.fillRect(5,sign*10-1,3,2)})}
 ctx.fillStyle='#0b1220';ctx.beginPath();ctx.arc(0,0,9,0,TAU);ctx.fill();glow(ctx,c,10,()=>{ctx.fillStyle=c;ctx.beginPath();ctx.ellipse(2,0,5,4,0,0,TAU);ctx.fill();ctx.fillStyle='#fffbff';ctx.fillRect(2,-1,3,2)});
 if(e.type==='sentry'){ctx.fillStyle='#a8aab0';ctx.fillRect(7,-3,13,6);ctx.fillStyle=c;ctx.fillRect(20,-2,3,4)}ctx.restore();
 if(e.hp<e.maxHp){ctx.fillStyle='#0b101a';ctx.fillRect(x-13,y-22,26,3);ctx.fillStyle=c;ctx.fillRect(x-13,y-22,26*e.hp/e.maxHp,3)}
 if(e.stun>0){ctx.strokeStyle='#d6c4fcbd';ctx.lineWidth=1;ctx.beginPath();ctx.arc(x,y,21+Math.sin(t*9)*2,0,TAU);ctx.stroke()}}
function drawBoss(ctx,b,t){if(!b||b.hp<=0)return;ctx.save();ctx.translate(b.x,b.y);let r=b.radius,col=b.color;ctx.fillStyle='#000b';ctx.beginPath();ctx.ellipse(11,12,r*1.24,r*.8,0,0,TAU);ctx.fill();ctx.rotate(b.angle);
 if(b.charge>.45){ctx.strokeStyle='#ff6a739d';ctx.lineWidth=4;ctx.setLineDash([12,10]);line(ctx,r,0,180,0,'#ff6a73c0',3);ctx.setLineDash([])}
 // Distinct machines: articulated limbs, angular armor, nested mechanical chassis.
 let n=b.kind==='prism'?6:b.kind==='titan'?4:b.kind==='sovereign'?8:b.kind==='hound'?3:4;
 for(let i=0;i<n;i++){ctx.save();ctx.rotate(i*TAU/n+(b.kind==='prism'?t*.4:0));ctx.fillStyle='#242c36';ctx.strokeStyle='#091019';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(r*.3,-r*.25);ctx.lineTo(r*1.06,-r*.26);ctx.lineTo(r*1.28,-r*.1);ctx.lineTo(r*1.28,r*.1);ctx.lineTo(r*1.04,r*.26);ctx.lineTo(r*.3,r*.25);ctx.closePath();ctx.fill();ctx.stroke();ctx.fillStyle=metal(ctx,r*.9,0,r*.6,'#b9c7cd','#283741');ctx.fillRect(r*.65,-r*.18,r*.5,r*.36);ctx.fillStyle='#101923';ctx.fillRect(r*.82,-r*.11,r*.27,r*.22);glow(ctx,col,8,()=>{ctx.fillStyle=col;ctx.fillRect(r*1.09,-r*.085,r*.12,r*.17)});ctx.restore()}
 ctx.fillStyle=metal(ctx,0,0,r,b.flash>0?'#ffffff':'#d1d6d6','#1d2331');ctx.strokeStyle='#060e18';ctx.lineWidth=3;poly(ctx,0,0,b.kind==='titan'?4:b.kind==='hound'?5:8,r*.82,Math.PI/8);ctx.fill();ctx.stroke();
 ctx.strokeStyle='#c7d7dc6b';ctx.lineWidth=1.5;poly(ctx,0,0,8,r*.68,Math.PI/8);ctx.stroke();for(let i=0;i<8;i++){let a=i*TAU/8;ctx.fillStyle='#202b35';ctx.beginPath();ctx.arc(Math.cos(a)*r*.66,Math.sin(a)*r*.66,2.4,0,TAU);ctx.fill()}
 ctx.fillStyle='#07111e';ctx.beginPath();ctx.arc(0,0,r*.41,0,TAU);ctx.fill();ctx.strokeStyle='#6f8b9a';ctx.lineWidth=2;ctx.stroke();
 glow(ctx,col,22,()=>{ctx.fillStyle=col;poly(ctx,0,0,b.kind==='prism'?6:4,r*(.27+Math.sin(t*5)*.025),t*.4);ctx.fill();ctx.fillStyle='#fffdf5';poly(ctx,0,0,4,r*.11,t*.4);ctx.fill()});
 if(b.kind==='warden'||b.kind==='hound'){for(let a of [-1,1]){ctx.fillStyle='#526270';ctx.fillRect(r*.34,a*r*.29-3,r*.75,6);ctx.fillStyle='#131d26';ctx.fillRect(r*.83,a*r*.29-2,r*.25,4);ctx.fillStyle=col;ctx.fillRect(r*1.03,a*r*.29-2,3,4)}}
 ctx.restore();ctx.strokeStyle=col+'a4';ctx.lineWidth=1.5;ctx.beginPath();ctx.arc(b.x,b.y,r+9,0,TAU);ctx.stroke();
 if(b.shield>0||b.stun>0){ctx.strokeStyle=b.shield>0?'#ffe9a7':'#c8fff5';ctx.lineWidth=2;ctx.beginPath();ctx.arc(b.x,b.y,r+14,0,TAU);ctx.stroke()}}
function drawHazard(ctx,h,t){ctx.save();let alpha=h.active?Math.max(.25,h.ttl/.38):.45+.25*Math.sin(t*15);
 if(h.type==='zone'){ctx.globalAlpha=alpha;ctx.fillStyle=h.active?'#ff8a98':'#f9395d3a';ctx.strokeStyle=h.active?'#ffefda':'#ff7d87';ctx.lineWidth=h.active?4:2;ctx.beginPath();ctx.arc(h.x,h.y,h.radius,0,TAU);ctx.fill();ctx.stroke();if(!h.active){ctx.beginPath();ctx.arc(h.x,h.y,h.radius*(1-Math.max(0,h.delay)/h.initial),0,TAU);ctx.stroke()}}
 else{ctx.globalAlpha=alpha;if(h.active){glow(ctx,'#ff4266',25,()=>{line(ctx,h.x,h.y,h.x2,h.y2,'#ff5b80b5',h.radius*2);line(ctx,h.x,h.y,h.x2,h.y2,'#ffe5d5',7)})}else{ctx.setLineDash([12,8]);line(ctx,h.x,h.y,h.x2,h.y2,'#ff88a7',3);ctx.setLineDash([])}}ctx.restore()}
function drawRepair(ctx,q,t){ctx.save();ctx.translate(q.x,q.y);ctx.rotate(t*.7);ctx.fillStyle='#22463f';ctx.strokeStyle='#72f8b8';ctx.lineWidth=1.5;poly(ctx,0,0,4,13,0);ctx.fill();ctx.stroke();ctx.rotate(-t*.7);glow(ctx,'#6effb9',12,()=>{ctx.fillStyle='#afffcb';ctx.fillRect(-2,-8,4,16);ctx.fillRect(-8,-2,16,4)});ctx.restore()}
class Renderer{
 constructor(canvas){this.canvas=canvas;this.ctx=canvas.getContext('2d');this.particles=[];this.rings=[];this.texts=[];this.shake=0;this.lastTime=0;this.cachedArena=null;this.background=document.createElement('canvas');this.background.width=W;this.background.height=H;this.cover=new Image();this.cover.src=root.RIFT_ASSETS?.cover||'rift-cover.webp';this.texture=new Image();this.texture.onload=()=>{this.cachedArena=null};this.texture.src=root.RIFT_ASSETS?.floor||'rift-floor.webp';this.stars=[];let rng=E.random(24391);for(let i=0;i<140;i++)this.stars.push({x:rng()*W,y:rng()*H,r:rng()*1.7+.3,a:rng()*.7+.1,phase:rng()*TAU})}
 reset(){this.particles=[];this.rings=[];this.texts=[];this.shake=0}
 burst(x,y,color,count=15,force=105){for(let i=0;i<count;i++){let a=Math.random()*TAU,s=force*(.35+Math.random()*.7),life=.35+Math.random()*.5;this.particles.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,size:1.5+Math.random()*3,life,max:life,color})}}
 event(e){if(e.type==='shard'){this.burst(e.x,e.y,'#58fff2',22,135);this.texts.push({x:e.x,y:e.y-12,text:'+'+e.value,life:1.1,color:e.combo>1?'#c8ff7f':'#b5fff7'})}
 else if(e.type==='dash'){this.burst(e.x,e.y,'#67fff4',16,90)}
 else if(e.type==='pulse'){this.rings.push({x:e.x,y:e.y,r:4,end:e.radius,life:.5,max:.5,color:'#ec8dff'});this.burst(e.x,e.y,'#e2a2ff',22,125)}
 else if(e.type==='portal'){this.rings.push({x:e.x,y:e.y,r:4,end:80,life:.8,max:.8,color:'#b1ff73'});this.burst(e.x,e.y,'#b1ff73',30,150)}
 else if(e.type==='bossIntro'){this.shake=9;this.rings=[];this.particles=[];this.texts=[]}
 else if(e.type==='enemyHit'||e.type==='bossHit'){this.burst(e.x,e.y,'#ffd8a3',6,65)}
 else if(e.type==='enemyDead'){this.burst(e.x,e.y,e.color||'#ff99ae',26,150);this.texts.push({x:e.x,y:e.y-14,text:'+100',life:.8,color:'#ffe6ac'})}
 else if(e.type==='bossDead'){this.shake=21;this.burst(e.x,e.y,'#fff0ac',75,260);this.rings.push({x:e.x,y:e.y,r:8,end:160,life:.9,max:.9,color:'#ffd09d'})}
 else if(e.type==='repair'){this.burst(e.x,e.y,'#79ffb1',15,100);this.texts.push({x:e.x,y:e.y-14,text:'+1 INTEGRITY',life:.9,color:'#8dffb1'})}
 else if(e.type==='hazardBurst'){this.shake=5;this.burst(e.x,e.y,'#ff9a7a',22,130)}
 else if(e.type==='playerFire'){this.particles.push({x:e.x+Math.cos(e.angle)*19,y:e.y+Math.sin(e.angle)*19,vx:Math.cos(e.angle)*60,vy:Math.sin(e.angle)*60,life:.12,max:.12,size:3,color:'#d9ffff'})}
 else if(e.type==='hit'){this.shake=13;this.burst(e.x,e.y,'#ff639c',30,150);this.texts.push({x:e.x,y:e.y-18,text:'−1 INTEGRITY',life:.9,color:'#ff9abb'})}
 }
 update(dt){this.shake=Math.max(0,this.shake-dt*55);for(const p of this.particles){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vx*=Math.pow(.15,dt);p.vy*=Math.pow(.15,dt);p.life-=dt}this.particles=this.particles.filter(p=>p.life>0);for(const r of this.rings){r.life-=dt;r.r=r.end*(1-r.life/r.max)}this.rings=this.rings.filter(r=>r.life>0);for(const t of this.texts){t.y-=dt*30;t.life-=dt}this.texts=this.texts.filter(t=>t.life>0)}
 game(run,t,dt){let ctx=this.ctx,p=run.player,a=run.arena;this.update(dt);ctx.save();if(this.shake>0)ctx.translate((Math.random()-.5)*this.shake,(Math.random()-.5)*this.shake);if(this.cachedArena!==a){drawGrid(this.background.getContext('2d'),a,t,run.sector,this.texture);this.cachedArena=a}ctx.drawImage(this.background,0,0);shade(ctx,p.x,p.y,102,'#65cae6');if(a.portal){shade(ctx,a.portal.x,a.portal.y,80,run.collected===run.requiredShards?'#8dff65':'#516780');drawPortal(ctx,a.portal,t,run.collected===run.requiredShards)}for(const s of a.shards)if(!s.collected){shade(ctx,s.x,s.y,47,'#57f6e9');drawShard(ctx,s,t)}for(const h of run.hazards)drawHazard(ctx,h,t);for(const e of a.enemies)drawEnemy(ctx,e,t);if(run.boss?.hp>0){shade(ctx,run.boss.x,run.boss.y,122,run.boss.color);drawBoss(ctx,run.boss,t)}for(const q of run.pickups)drawRepair(ctx,q,t);for(const b of run.playerShots){glow(ctx,'#80fff2',8,()=>{line(ctx,b.x,b.y,b.x-b.vx*.027,b.y-b.vy*.027,'#5fffea',3);line(ctx,b.x,b.y,b.x-b.vx*.012,b.y-b.vy*.012,'#f2fffc',2)})}for(const b of run.projectiles){glow(ctx,'#ff9a8b',12,()=>{ctx.fillStyle='#ffb08d';ctx.beginPath();ctx.arc(b.x,b.y,b.radius||4.3,0,TAU);ctx.fill()});line(ctx,b.x,b.y,b.x-b.vx*.045,b.y-b.vy*.045,'#ff8d7770',3)}
 if(p.dashTime>0&&Math.random()<.8)this.particles.push({x:p.x,y:p.y,vx:-p.dirX*75+(Math.random()-.5)*40,vy:-p.dirY*75+(Math.random()-.5)*40,life:.3,max:.3,color:'#64fff6',size:5});
 drawPlayer(ctx,p,t);for(const r of this.rings){ctx.globalAlpha=r.life/r.max;glow(ctx,r.color,17,()=>{ctx.strokeStyle=r.color;ctx.lineWidth=3;ctx.beginPath();ctx.arc(r.x,r.y,r.r,0,TAU);ctx.stroke()})}
 for(const q of this.particles){ctx.globalAlpha=Math.min(1,q.life/q.max);ctx.fillStyle=q.color;ctx.fillRect(q.x-q.size/2,q.y-q.size/2,q.size,q.size)}
 for(const q of this.texts){ctx.globalAlpha=Math.min(1,q.life*2);ctx.fillStyle=q.color;ctx.font='900 14px ui-monospace, monospace';ctx.textAlign='center';ctx.fillText(q.text,q.x,q.y)}
 ctx.globalAlpha=1;ctx.restore();this.scanlines(ctx)}
 scanlines(ctx){ctx.save();ctx.globalAlpha=.06;ctx.fillStyle='#020713';for(let y=0;y<H;y+=4)ctx.fillRect(0,y,W,1);ctx.restore()}
 attract(t){let ctx=this.ctx;if(this.cover.complete&&this.cover.naturalWidth){const img=this.cover,sc=Math.max(W/img.naturalWidth,H/img.naturalHeight),w=img.naturalWidth*sc,h=img.naturalHeight*sc;ctx.drawImage(img,(W-w)*.5,(H-h)*.5,w,h);for(let i=0;i<34;i++){let s=this.stars[i];ctx.fillStyle='#aaeef8';ctx.globalAlpha=.1+.6*Math.max(0,Math.sin(t*1.5+s.phase));ctx.beginPath();ctx.arc(500+s.x*.45,(s.y+t*8)%H,s.r*.75,0,TAU);ctx.fill()}ctx.globalAlpha=1;return}ctx.fillStyle='#081224';ctx.fillRect(0,0,W,H);const sky=ctx.createRadialGradient(720,240,30,720,240,420);sky.addColorStop(0,'#254867');sky.addColorStop(.45,'#142b4e');sky.addColorStop(1,'#080f22');ctx.fillStyle=sky;ctx.fillRect(0,0,W,H);
 for(const s of this.stars){ctx.globalAlpha=s.a*(.65+.35*Math.sin(t*1.2+s.phase));ctx.fillStyle='#b8f8ff';ctx.beginPath();ctx.arc(s.x,s.y,s.r,0,TAU);ctx.fill()}ctx.globalAlpha=1;
 // Perspective landing platform beneath the rift.
 const horizon=335;let ground=ctx.createLinearGradient(0,horizon,0,H);ground.addColorStop(0,'#142c43');ground.addColorStop(1,'#0d1d33');ctx.fillStyle=ground;ctx.fillRect(0,horizon,W,H-horizon);
 for(let i=-12;i<=12;i++)line(ctx,680+i*29,horizon,680+i*170,H,'#4b9ab33e',1);
 for(let j=0;j<11;j++){let y=horizon+Math.pow(j/10,2.2)*(H-horizon);line(ctx,0,y,W,y,'#5299b540',1)}
 // Architectural details: silhouetted columns and rim lighting.
 for(let i=0;i<7;i++){let x=500+i*76,y=135+(i%3)*30;ctx.fillStyle='#102035';ctx.fillRect(x,y,22,horizon-y);ctx.fillStyle='#305576';ctx.fillRect(x,y,4,horizon-y);ctx.fillStyle='#67d7d6a0';ctx.fillRect(x+6,horizon-22,11,3)}
 // The animated rift is the hero visual.
 let x=742,y=264;ctx.save();ctx.translate(x,y);let halo=ctx.createRadialGradient(0,0,30,0,0,227);halo.addColorStop(0,'#9ffff744');halo.addColorStop(.45,'#54dedb33');halo.addColorStop(1,'#50cbf000');ctx.fillStyle=halo;ctx.fillRect(-230,-230,460,460);
 const core=ctx.createRadialGradient(0,0,0,0,0,93);core.addColorStop(0,'#091d3c');core.addColorStop(.54,'#245f76');core.addColorStop(.85,'#a4ffeb');core.addColorStop(1,'#48ddeb');ctx.fillStyle=core;ctx.beginPath();ctx.ellipse(0,0,76,109,.2,0,TAU);ctx.fill();
 for(let i=0;i<6;i++){ctx.save();ctx.rotate(t*.12*(i%2?1:-1)+i*.48);ctx.scale(1,1.24);glow(ctx,i%2?'#7b73fc':'#68fff2',15,()=>{ctx.strokeStyle=i%2?'#a3a1e1a0':'#6cf3ec';ctx.lineWidth=i%2?2:4;poly(ctx,0,0,i%2?8:6,101+i*12,Math.PI/6);ctx.stroke()});ctx.restore()}
 for(let i=0;i<54;i++){let a=i*2.399+t*.8,s=60+((i*29)%115)+Math.sin(t+i)*10;ctx.fillStyle=i%3?'#78fff0':'#ebaffb';ctx.globalAlpha=.7;ctx.fillRect(Math.cos(a)*s,Math.sin(a)*s*1.02,2+i%3,2+i%3)}
 ctx.restore();ctx.globalAlpha=1;
 ctx.save();ctx.translate(0,0);let p={x:487,y:437,dirX:.9,dirY:-.4,invuln:0,dashTime:0};for(let i=0;i<22;i++){let f=1-i/22;ctx.fillStyle='rgba(88,243,239,'+(f*.35)+')';ctx.fillRect(p.x-i*6,p.y+i*2,9*f,6*f)}ctx.translate(p.x,p.y);ctx.scale(2.9,2.9);drawPlayer(ctx,{...p,x:0,y:0},t);ctx.restore();
 for(const [xx,yy,phase] of [[633,424,1],[820,414,2],[908,290,3]]){ctx.save();ctx.translate(xx,yy);ctx.scale(1.6,1.6);drawShard(ctx,{x:0,y:0,phase},t);ctx.restore()}
 this.scanlines(ctx)
 }
}
root.RiftRenderer=Renderer;
})(window);
