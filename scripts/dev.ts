import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {pathToFileURL} from 'node:url';
import {execFileSync} from 'node:child_process';
execFileSync(process.execPath,['scripts/build.mjs'],{stdio:'inherit'});
const worker=(await import(pathToFileURL(process.cwd()+'/dist/server/index.js').href)).default;
const server=createServer(async(req,res)=>{
  try{
    const chunks:Buffer[]=[];let size=0;for await(const chunk of req){size+=chunk.length;if(size>12000){res.writeHead(413);res.end('Request too large');return;}chunks.push(chunk);}
    const controller=new AbortController();res.on('close',()=>{if(!res.writableEnded)controller.abort();});
    const request=new Request(`http://localhost:4173${req.url}`,{method:req.method,headers:req.headers as Record<string,string>,signal:controller.signal,...(req.method==='POST'?{body:Buffer.concat(chunks)}:{})});
    const response=await worker.fetch(request,process.env);res.writeHead(response.status,Object.fromEntries(response.headers));
    if(response.body){const reader=response.body.getReader();while(true){const {done,value}=await reader.read();if(done)break;res.write(value);}}res.end();
  }catch{res.writeHead(500);res.end('Local server error');}
});
server.listen(4173,'127.0.0.1',()=>console.log('TrioPlan: http://localhost:4173'));
