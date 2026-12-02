// Logic-only checks: these do not stand in for rendering or browser gameplay.
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
const source=readFileSync('game/index.html','utf8').match(/<script>([\s\S]*)<\/script>/)[1];
function boot(query=''){
 const listeners={},canvasListeners={},store=new Map();
 const context=new Proxy({createLinearGradient:()=>({addColorStop(){}})},{get:(o,k)=>o[k]??(()=>{})});
 const canvas={getContext:()=>context,addEventListener:(n,f)=>canvasListeners[n]=f,setPointerCapture(){},getBoundingClientRect:()=>({left:0,top:0,width:960,height:540})};
 const sandbox={URLSearchParams,location:{search:query},devicePixelRatio:2,document:{querySelector:()=>canvas},localStorage:{getItem:k=>store.get(k),setItem:(k,v)=>store.set(k,v)},addEventListener:(n,f)=>listeners[n]=f,requestAnimationFrame(){},window:{},console};
 const c=vm.createContext(sandbox);vm.runInContext(source,c);
 return {run:s=>vm.runInContext(s,c),state:()=>sandbox.window.starfallState(),listeners,canvasListeners};
}
const g=boot();assert.equal(g.state().mode,'start');g.run('draw()');g.listeners.keydown({code:'Space',preventDefault(){}});assert.equal(g.state().mode,'play');
g.listeners.keydown({code:'ArrowRight',preventDefault(){}});g.run('update(.25)');assert.equal(g.state().x,587.5);g.listeners.keyup({code:'ArrowRight'});
g.canvasListeners.pointerdown({pointerId:1,clientX:180});g.run('update(.25)');assert.ok(g.state().x<587.5);g.canvasListeners.pointerup();
g.run("objects=[{kind:'coin',x,y:475,r:13,vy:0,spin:0}];update(0)");assert.equal(g.state().score,10);
g.run("objects=[{kind:'coin',x,y:475,r:13,vy:0,spin:0}];update(0)");assert.equal(g.state().score,30);
g.run("objects=[{kind:'rock',x,y:475,r:22,vy:0,spin:0}];update(0)");assert.equal(g.state().lives,2);
g.run("objects=[{kind:'rock',x,y:475,r:22,vy:0,spin:0}];update(0)");assert.equal(g.state().lives,2);
g.run('inv=0;update(0)');assert.equal(g.state().lives,1);
g.run("inv=0;objects=[{kind:'rock',x,y:475,r:22,vy:0,spin:0}];update(0);draw()");assert.equal(g.state().mode,'over');
g.listeners.keydown({code:'Space',preventDefault(){}});assert.equal(g.state().score,0);assert.equal(g.state().lives,3);
g.run('time=59.99;update(.02)');assert.equal(g.state().mode,'over');
function demo(){const d=boot('?demo=1&seed=7');for(let i=0;i<900;i++)d.run('update(1/60)');d.run('draw()');return JSON.stringify(d.state())}
const a=demo(),b=demo();assert.equal(a,b);console.log('PASS: start, keyboard, drag, coin combo, hit, invulnerability, game over, restart, round timer, seeded reproducibility.');console.log('15-second demo logic snapshot:',a);console.log('No browser rendering or console-error result is claimed by these logic checks.');
