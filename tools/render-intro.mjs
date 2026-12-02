// Render the authored hook and terminal montage; this is only the intro asset.
import {spawnSync} from 'node:child_process';
import {mkdirSync,writeFileSync} from 'node:fs';
mkdirSync('video',{recursive:true});
const sans='/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf';
const mono='/usr/share/fonts/truetype/dejavu/DejaVuSansMono-Bold.ttf';
const filters=['drawbox=x=160:y=170:w=7:h=660:color=0x64eaff:t=fill'];
function line(text,x,y,size,color,enable,font=sans){const escaped=text.replaceAll('\\','\\\\').replaceAll(':','\\:').replaceAll("'","’");filters.push(`drawtext=fontfile=${font}:text='${escaped}':fontsize=${size}:fontcolor=${color}:x=${x}:y=${y}:enable='${enable}'`)}
line('ONE PROMPT.',220,280,116,'white','lt(t,3.5)');
line('Build me a tiny browser game:',220,475,48,'0x64eaff','between(t,0.9,3.5)');
line('dodge the meteors, collect the coins.',220,550,48,'white','between(t,1.6,3.5)');
line('BUILDING STARFALL',220,220,38,'0x64eaff','gte(t,3.5)');
[['reading prompt…',3.5],['writing game code…',4.6],['testing…',5.8],['it runs!',7.4]].forEach(([message,t],i)=>line('agent: '+message,220,335+i*85,40,i===3?'0x64eaff':'white',`gte(t,${t})`,mono));
filters.push("drawbox=x=220:y=710:w=1370:h=14:color=0x26394c:t=fill:enable='gte(t,3.5)'");
for(let i=0;i<40;i++)filters.push(`drawbox=x=${220+i*34.25}:y=710:w=35:h=14:color=0x64eaff:t=fill:enable='gte(t,${(3.5+i*.13).toFixed(2)})'`);
writeFileSync('video/intro-filter.txt',filters.join(',\n')+'\n');
const args=['-hide_banner','-y','-f','lavfi','-i','color=c=0x060b19:s=1920x1080:r=30:d=9','-filter_script:v','video/intro-filter.txt','-c:v','libx264','-preset','fast','-crf','18','-pix_fmt','yuv420p','-an','-movflags','+faststart','video/intro.mp4'];
console.log('ffmpeg arguments:',JSON.stringify(args));const r=spawnSync('ffmpeg',args,{encoding:'utf8'});writeFileSync('video/intro-render.log',r.stderr||'');if(r.status!==0)throw Error(r.stderr||String(r.error));console.log('Rendered video/intro.mp4 (intro only).');
