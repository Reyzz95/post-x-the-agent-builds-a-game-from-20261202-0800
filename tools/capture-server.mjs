// A local-only file server and canvas recording receiver for STARFALL.
import http from 'node:http';
import {createReadStream,createWriteStream} from 'node:fs';
import {mkdir,stat} from 'node:fs/promises';
import {resolve,extname,sep} from 'node:path';
import {pipeline} from 'node:stream/promises';
const root=resolve(import.meta.dirname,'..');
const types={'.html':'text/html','.js':'text/javascript','.mjs':'text/javascript','.png':'image/png','.webm':'video/webm'};
http.createServer(async(req,res)=>{console.log(req.method,req.url);try{
if(req.method==='POST'&&req.url==='/upload'){await mkdir(resolve(root,'video'),{recursive:true});await pipeline(req,createWriteStream(resolve(root,'video/gameplay.webm')));res.writeHead(201);res.end('STARFALL recording saved');return}
const path=resolve(root,'.'+decodeURIComponent(new URL(req.url,'http://localhost').pathname));
if(!path.startsWith(root+sep)){res.writeHead(403);res.end();return}const info=await stat(path);if(!info.isFile())throw Error('Not a file');res.writeHead(200,{'Content-Type':types[extname(path)]||'application/octet-stream'});createReadStream(path).pipe(res);
}catch(e){res.writeHead(404);res.end('File not found')}}).listen(8900,'127.0.0.1',()=>console.log('STARFALL capture server: http://localhost:8900'));
