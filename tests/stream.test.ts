import {test} from 'node:test';
import assert from 'node:assert/strict';
import worker from '../src/worker';
import {sampleResult,sampleBrief} from '../src/sample';
test('stream endpoint emits actual role stages and a complete mock-backed result',async()=>{
  const previous=globalThis.fetch;const r=sampleResult();let call=0;
  const outputs=[r.master,r.plan,{summary:'Confirm sample estimates.',findings:r.review.findings}];
  try{
    globalThis.fetch=async()=>Response.json({candidates:[{content:{parts:[{text:JSON.stringify(outputs[call++])}]}}],usageMetadata:{totalTokenCount:100}});
    const response=await worker.fetch(new Request('https://trioplan.test/api/plan',{method:'POST',headers:{'content-type':'application/json','cf-connecting-ip':'test-stream-success'},body:JSON.stringify(sampleBrief)}),{GEMINI_API_KEY:'test-placeholder'});
    assert.equal(response.status,200);
    const events=(await response.text()).trim().split('\n').map(x=>JSON.parse(x));
    assert.equal(events.filter(x=>x.type==='progress'&&x.state==='running').length,4);
    const result=events.find(x=>x.type==='result').result;
    assert.equal(result.metrics.calls,3);assert.equal(result.metrics.tokens,300);assert.equal(result.validation.findings.length,0);assert.equal(result.repairAttempted,false);
  }finally{globalThis.fetch=previous;}
});
test('provider failure is streamed honestly with no fabricated result',async()=>{
  const previous=globalThis.fetch;
  try{globalThis.fetch=async()=>new Response('',{status:403});const response=await worker.fetch(new Request('https://trioplan.test/api/plan',{method:'POST',headers:{'content-type':'application/json','cf-connecting-ip':'test-stream-failure'},body:JSON.stringify(sampleBrief)}),{GEMINI_API_KEY:'test-placeholder'});const events=(await response.text()).trim().split('\n').map(x=>JSON.parse(x));assert.ok(events.some(x=>x.type==='error'&&/key was rejected/.test(x.error)));assert.equal(events.some(x=>x.type==='result'),false);}finally{globalThis.fetch=previous;}
});
