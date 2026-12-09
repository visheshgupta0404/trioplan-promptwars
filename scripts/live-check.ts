import {writeFile,mkdir} from 'node:fs/promises';
import {sampleBrief} from '../src/sample';
import {scenario} from '../src/domain';
const [origin='http://localhost:4173',kind='normal',output]=process.argv.slice(2);
const base={...sampleBrief,date:'2026-12-20'};
const brief=kind==='guests'?scenario(base,'guests'):kind==='budget'?scenario(base,'budget'):kind==='tight'?{...base,budgetPaise:200000,guests:150,constraints:'150 guests need refreshments and a practical AI workshop. Do not assume a free venue or donated food. Explain realistic trade-offs if the budget cannot support this.'}:base;
const response=await fetch(`${origin}/api/plan`,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(brief),signal:AbortSignal.timeout(300000)});
if(!response.ok){const error=await response.json();console.log(JSON.stringify({ok:false,status:response.status,error:error.error}));process.exitCode=1;}
else{
  if(!response.body)throw new Error('Missing response stream.');
  const reader=response.body.getReader(),decoder=new TextDecoder();let buffer='',result:unknown;
  function consume(line:string){if(!line.trim())return;const event=JSON.parse(line);if(event.type==='progress')console.log(JSON.stringify({stage:event.stage,state:event.state,message:event.message}));if(event.type==='error'){console.log(JSON.stringify({ok:false,error:event.error}));process.exitCode=1;}if(event.type==='result'){result=event.result;const r=event.result;console.log(JSON.stringify({ok:true,kind,mode:r.mode,metrics:r.metrics,codeChecksPassed:r.validation.checks.filter((x:{passed:boolean})=>x.passed).length,codeChecksTotal:r.validation.checks.length,remainingCodeFindings:r.validation.findings,reviewFindings:r.review.findings.length,repairAttempted:r.repairAttempted,repairError:r.repairError??null,totalPaise:r.validation.totalPaise,budgetPaise:r.brief.budgetPaise,guests:r.brief.guests}));}}
  while(true){const {done,value}=await reader.read();if(done)break;buffer+=decoder.decode(value,{stream:true});let end;while((end=buffer.indexOf('\n'))>=0){consume(buffer.slice(0,end));buffer=buffer.slice(end+1);}}buffer+=decoder.decode();if(buffer.trim())consume(buffer);
  if(!result)process.exitCode=1;
  if(output&&result){await writeFile(output,JSON.stringify(result,null,2));console.log('Saved live test result.');}
}
