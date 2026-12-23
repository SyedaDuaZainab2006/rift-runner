'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const fn=()=>{},gradient={addColorStop:fn},pattern={setTransform:fn};
const drawingContext=new Proxy({createLinearGradient:()=>gradient,createRadialGradient:()=>gradient,createPattern:()=>pattern},{get:(t,p)=>p in t?t[p]:fn,set:(t,p,v)=>(t[p]=v,true)});
class Element{constructor(){this.innerHTML='';this.textContent='';this.style={};this.hidden=false;this.classList={toggle:fn};this.children=[]}setAttribute(){}addEventListener(){}append(e){this.children.push(e)}getContext(){return drawingContext}focus(){}getBoundingClientRect(){return{left:0,top:0,width:960,height:600}}setPointerCapture(){}}
const el=new Map(),doc={getElementById:id=>{if(!el.has(id))el.set(id,new Element());return el.get(id)},createElement:()=>new Element(),querySelectorAll:()=>[],addEventListener:fn,hidden:false};
const storage=new Map(),ctx={console,document:doc,Image:class{constructor(){this.complete=true;this.naturalWidth=1200;this.naturalHeight=900}},performance:{now:()=>0},requestAnimationFrame:fn,setTimeout:()=>0,clearTimeout:fn,addEventListener:fn,localStorage:{getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v)},DOMMatrix:class{scale(){return this}}};ctx.window=ctx;vm.createContext(ctx);
for(let file of ['engine.js','render.js','app.js'])vm.runInContext(fs.readFileSync(require('node:path').join(__dirname,file),'utf8'),ctx,{filename:file});
const run=s=>vm.runInContext(s,ctx);
assert.match(doc.getElementById('overlay').innerHTML,/Start campaign/);run('renderer.attract(2);levelScreen()');assert.match(doc.getElementById('overlay').innerHTML,/Rift Sovereign/);run('startGame(5);frame(16)');assert.equal(run('run.sector'),5);assert.match(doc.getElementById('level-name').textContent,/Nexus/);
run('run.beginBoss();handleEvents();updateHUD(true);renderer.game(run,3,.016)');assert.equal(doc.getElementById('boss-status').hidden,false);assert.match(doc.getElementById('boss-name').textContent,/Rift Sovereign/);
run('run.boss.attack=0;run.updateBoss(.016);renderer.game(run,3.1,.016)');assert(run('run.hazards.length')>0);
run('run.hurtBoss(run.boss.hp);handleEvents();updateHUD(true);renderer.game(run,3.2,.016)');assert.match(doc.getElementById('overlay').innerHTML,/Boss defeated!/);
run('startGame();frame(32);pauseGame()');assert.match(doc.getElementById('overlay').innerHTML,/Paused/);run('resumeGame();run.beginBoss();handleEvents();run.hurtBoss(run.boss.hp);handleEvents()');assert.match(doc.getElementById('overlay').innerHTML,/Upgrade your runner/);
run('chooseUpgrade(run.choices[0].id);frame(48)');assert.equal(run('run.sector'),2);assert.match(doc.getElementById('level-name').textContent,/Crystal Foundry/);
console.log('PASS interface runtime smoke test (mocked DOM/Canvas): title, level selection, combat, boss HUD, practice result, pause, upgrade, next level.');
