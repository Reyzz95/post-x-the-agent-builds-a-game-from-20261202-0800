// Drive real Chromium through CDP without installing a browser library.
import {spawn} from 'node:child_process';
import {writeFile,stat} from 'node:fs/promises';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const server=spawn(process.execPath,['tools/capture-server.mjs'],{stdio:['ignore','pipe','pipe']});let serverLog='';server.stdout.on('data',d=>serverLog+=d);server.stderr.on('data',d=>serverLog+=d);
const chrome=spawn(process.env.HOME+'/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',['--headless=new','--no-sandbox','--disable-dev-shm-usage','--window-size=1280,720','--remote-debugging-port=9222','--user-data-dir='+process.cwd()+'/video/chrome-profile','about:blank'],{stdio:'ignore'});
let ws;const errors=[];let id=0;const pending=new Map();
try{
let pages;for(let i=0;i<60;i++){try{pages=await(await fetch('http://127.0.0.1:9222/json')).json();break}catch{await sleep(250)}}if(!pages)throw Error('Chromium CDP did not start');
ws=new WebSocket(pages.find(p=>p.type==='page').webSocketDebuggerUrl);await new Promise(r=>ws.addEventListener('open',r,{once:true}));
ws.addEventListener('message',e=>{const m=JSON.parse(e.data);if(m.id){const p=pending.get(m.id);pending.delete(m.id);m.error?p.reject(Error(JSON.stringify(m.error))):p.resolve(m.result)}if(m.method==='Runtime.exceptionThrown')errors.push(m.params.exceptionDetails);if(m.method==='Runtime.consoleAPICalled'&&m.params.type==='error')errors.push(m.params.args)});
function call(method,params={}){return new Promise((resolve,reject)=>{pending.set(++id,{resolve,reject});ws.send(JSON.stringify({id,method,params}))})}
async function evaluate(expression){return(await call('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true})).result.value}
async function screenshot(path){const r=await call('Page.captureScreenshot',{format:'png'});await writeFile(path,Buffer.from(r.data,'base64'))}
await call('Runtime.enable');await call('Page.enable');await call('Page.navigate',{url:'http://localhost:8900/game/index.html'});await sleep(750);await screenshot('video/check-start.png');
await call('Input.dispatchKeyEvent',{type:'keyDown',code:'Space',key:' '});await call('Input.dispatchKeyEvent',{type:'keyUp',code:'Space',key:' '});
const before=await evaluate('starfallState()');await call('Input.dispatchKeyEvent',{type:'keyDown',code:'ArrowRight',key:'ArrowRight'});await sleep(400);await call('Input.dispatchKeyEvent',{type:'keyUp',code:'ArrowRight',key:'ArrowRight'});const after=await evaluate('starfallState()');if(after.x<=before.x+50)throw Error('Human keyboard movement failed');
await call('Input.dispatchMouseEvent',{type:'mousePressed',x:350,y:540,button:'left',clickCount:1});await call('Input.dispatchMouseEvent',{type:'mouseMoved',x:220,y:540,button:'left',buttons:1});await sleep(800);await call('Input.dispatchMouseEvent',{type:'mouseReleased',x:220,y:540,button:'left',clickCount:1});await sleep(2200);const manual=await evaluate('starfallState()');await screenshot('video/check-manual.png');
await call('Page.navigate',{url:'http://localhost:8900/game/index.html?demo=1&record=1&seed=7'});await sleep(9000);await screenshot('video/check-demo.png');const mid=await evaluate('starfallState()');
for(let i=0;i<40;i++){await sleep(500);try{if((await stat('video/gameplay.webm')).size>100000)break}catch{}}
await sleep(1000);const recording=await stat('video/gameplay.webm');if(recording.size<100000)throw Error('Recording is unexpectedly small');
const report={keyboardBefore:before,keyboardAfter:after,manual,mid,consoleErrors:errors,recordingBytes:recording.size};await writeFile('video/browser-report.json',JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify(report,null,2));if(errors.length)throw Error('Browser console errors detected');
}finally{if(ws)ws.close();chrome.kill();server.kill();await writeFile('video/server.log',serverLog);console.log(serverLog)}
