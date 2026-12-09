import {BriefSchema,todayIST} from './domain';
import {sampleResult} from './sample';
import {configured,makeProvider,AppError,type Env} from './provider';
import {runPlanning} from './orchestrator';
declare const __HTML__:string;
const limits=new Map<string,{count:number;reset:number;active:boolean}>();
const headers={'x-content-type-options':'nosniff','referrer-policy':'strict-origin-when-cross-origin','cache-control':'no-store'};
function json(data:unknown,status=200){return Response.json(data,{status,headers});}
export default {async fetch(request:Request,env:Env):Promise<Response>{
  const url=new URL(request.url);
  if(url.pathname==='/api/health'&&request.method==='GET')return json({ok:true,configured:configured(env),provider:env.GEMINI_API_KEY?'Gemini':env.AI_API_KEY?'Compatible provider':null});
  if(url.pathname==='/api/sample'&&request.method==='GET')return json(sampleResult());
  if(url.pathname==='/api/plan'&&request.method==='POST'){
    if(request.headers.get('origin')&&request.headers.get('origin')!==url.origin)return json({error:'Cross-origin planning requests are not accepted.'},403);
    if(!request.headers.get('content-type')?.includes('application/json'))return json({error:'Send JSON input.'},415);
    if(Number(request.headers.get('content-length')??0)>12000)return json({error:'Event brief is too large.'},413);
    let raw:string;try{const reader=request.body?.getReader();if(!reader)return json({error:'Missing event brief.'},400);const chunks:Uint8Array[]=[];let size=0;while(true){const {done,value}=await reader.read();if(done)break;size+=value.byteLength;if(size>12000){await reader.cancel();return json({error:'Event brief is too large.'},413);}chunks.push(value);}const bytes=new Uint8Array(size);let offset=0;for(const chunk of chunks){bytes.set(chunk,offset);offset+=chunk.byteLength;}raw=new TextDecoder().decode(bytes);}catch{return json({error:'Could not read event brief.'},400);}
    let input:unknown;try{input=JSON.parse(raw);}catch{return json({error:'Invalid JSON input.'},400);}
    const brief=BriefSchema.safeParse(input);if(!brief.success)return json({error:brief.error.issues.map(x=>`${x.path.join('.')||'brief'}: ${x.message}`).join('; ')},400);
    if(!configured(env))return json({error:'Live AI is not configured yet. The host must add GEMINI_API_KEY. You can explore the clearly labelled sample meanwhile.'},503);
    const key=request.headers.get('cf-connecting-ip')??'local';const now=Date.now();
    for(const [k,v]of limits)if(v.reset<now&&!v.active)limits.delete(k);
    let limit=limits.get(key);if(!limit||limit.reset<now&&!limit.active){limit={count:0,reset:now+600000,active:false};limits.set(key,limit);}
    if(limit.active)return json({error:'A planning request is already running. Wait for it to finish.'},409);
    if(limit.count>=8||limits.size>2000)return json({error:'Planning limit reached. Please wait 10 minutes.'},429);
    limit.count++;limit.active=true;const started=Date.now();const provider=makeProvider(env,request.signal);
    const encoder=new TextEncoder();const stream=new ReadableStream<Uint8Array>({async start(controller){
      let open=true;function send(data:unknown){if(open)try{controller.enqueue(encoder.encode(JSON.stringify(data)+'\n'));}catch{open=false;}}
      try{const result=await runPlanning(brief.data,provider.generate,p=>send({type:'progress',...p}));send({type:'result',result:{...result,metrics:{...provider.metrics,elapsedMs:Date.now()-started},mode:'live',generatedAt:new Date().toISOString()}});}catch(e){send({type:'error',error:e instanceof AppError?e.message:'Planning could not complete. Your previous plan and inputs are preserved. Please retry.'});}finally{limit.active=false;if(open)try{controller.close();}catch{/* Client disconnected. */}}
    }});
    return new Response(stream,{headers:{...headers,'content-type':'application/x-ndjson; charset=utf-8','x-accel-buffering':'no'}});
  }
  if(request.method==='GET'&&(url.pathname==='/'||url.pathname==='/index.html'))return new Response(__HTML__.replace('name="date" type="date"',`name="date" type="date" min="${todayIST()}"`),{headers:{...headers,'content-type':'text/html; charset=utf-8','content-security-policy':"default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; connect-src 'self'; base-uri 'none'; object-src 'none'; frame-ancestors 'self' https://chatgpt.com https://chat.openai.com"}});
  return json({error:'Not found'},404);
}};
