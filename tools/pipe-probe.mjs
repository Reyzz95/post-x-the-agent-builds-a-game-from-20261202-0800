// Probe Chromium's CDP pipe when the sandbox prohibits TCP listeners.
import {spawn} from 'node:child_process';
const p=spawn(process.env.HOME+'/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',['--headless=new','--no-sandbox','--disable-dev-shm-usage','--disable-crash-reporter','--disable-breakpad','--no-zygote','--remote-debugging-pipe','--user-data-dir='+process.cwd()+'/video/pipe-profile','about:blank'],{stdio:['ignore','pipe','pipe','pipe','pipe']});
p.stderr.on('data',d=>process.stderr.write(d));p.stdio[4].on('data',d=>{console.log('CDP:',d.toString());p.kill()});p.on('exit',(code,signal)=>console.log({code,signal}));p.stdio[3].write(JSON.stringify({id:1,method:'Browser.getVersion'})+'\0');setTimeout(()=>p.kill(),5000);
