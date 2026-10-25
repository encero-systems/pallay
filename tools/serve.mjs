// Development file server only. Pallay publications require no Node runtime when hosted.
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {resolve,extname} from 'node:path';
const root=fileURLToPath(new URL('../examples/',import.meta.url));
const mime={'.html':'text/html; charset=utf-8','.mjs':'text/javascript; charset=utf-8','.json':'application/json; charset=utf-8','.css':'text/css; charset=utf-8'};
const server=createServer(async(req,res)=>{
  try{
    const parts=new URL(req.url,'http://localhost').pathname.split('/').filter(Boolean);
    if(parts.length===0){res.writeHead(200,{'Content-Type':'text/html'});res.end('<!doctype html><title>Pallay consumers</title><h1>Pallay package consumers</h1><p><a href="/course/">Course</a></p><p><a href="/koheesio/">Koheesio</a></p>');return;}
    const [consumer,file='index.html']=parts;
    if(!['course','koheesio'].includes(consumer)||parts.length>2||!['index.html','style.css','app.mjs','runtime.mjs','plan.json','reference.json','receipt.json'].includes(file)){res.writeHead(404).end();return;}
    const data=await readFile(resolve(root,consumer,'dist',file));
    res.writeHead(200,{'Content-Type':mime[extname(file)],'Cache-Control':'no-store'});res.end(data);
  }catch{res.writeHead(404).end();}
});
server.listen(Number(process.env.PORT||4182),'127.0.0.1',()=>console.log(`Pallay consumers: http://127.0.0.1:${server.address().port}/`));
