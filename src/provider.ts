import {z} from 'zod';
export interface Env {GEMINI_API_KEY?:string;GEMINI_MODEL?:string;AI_API_KEY?:string;AI_BASE_URL?:string;AI_MODEL?:string}
export type Generate=<T>(prompt:string,context:unknown,schema:z.ZodType<T>)=>Promise<T>;
export class AppError extends Error {constructor(message:string,public status=500){super(message);}}
export function configured(env:Env){return !!env.GEMINI_API_KEY||!!(env.AI_API_KEY&&env.AI_BASE_URL&&env.AI_MODEL);}
export function generationSchema(schema:z.ZodType):Record<string,unknown>{
  // Keep the model grammar compact; enforce all detailed constraints with Zod after generation.
  const omit=new Set(['$schema','minimum','maximum','exclusiveMinimum','exclusiveMaximum','minLength','maxLength','minItems','maxItems','pattern','format','multipleOf']);
  const visit=(value:unknown):unknown=>Array.isArray(value)?value.map(visit):value&&typeof value==='object'?Object.fromEntries(Object.entries(value).filter(([key])=>!omit.has(key)).map(([key,v])=>key==='const'?['enum',[v]]:[key,visit(v)])):value;
  return visit(z.toJSONSchema(schema,{target:'draft-7'})) as Record<string,unknown>;
}
export function makeProvider(env:Env,signal?:AbortSignal){
  const metrics:{calls:number;tokens?:number}={calls:0};
  const generate:Generate=async(prompt,context,schema)=>{
    if(!configured(env))throw new AppError('Live AI is not configured. The host needs GEMINI_API_KEY or an explicitly configured compatible provider. Sample mode remains available.',503);
    const jsonSchema=generationSchema(schema);
    const content=JSON.stringify(context);
    let response:Response|undefined;
    for(let attempt=0;attempt<2;attempt++){
      metrics.calls++;
      const timeout=AbortSignal.timeout(55000);const requestSignal=signal?AbortSignal.any([signal,timeout]):timeout;
      try{
        if(env.GEMINI_API_KEY){
          const model=env.GEMINI_MODEL||'gemini-3.5-flash-lite';
          if(!/^[\w.-]+$/.test(model))throw new AppError('Invalid server model configuration.',503);
          response=await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,{method:'POST',signal:requestSignal,headers:{'content-type':'application/json','x-goog-api-key':env.GEMINI_API_KEY},body:JSON.stringify({systemInstruction:{parts:[{text:prompt}]},contents:[{role:'user',parts:[{text:content}]}],generationConfig:{temperature:.25,maxOutputTokens:10000,responseMimeType:'application/json',responseJsonSchema:jsonSchema}})});
        }else{
          const base=new URL(env.AI_BASE_URL!);if(base.protocol!=='https:')throw new AppError('Compatible AI endpoint must use HTTPS.',503);
          response=await fetch(`${base.toString().replace(/\/$/,'')}/chat/completions`,{method:'POST',signal:requestSignal,headers:{'content-type':'application/json',authorization:`Bearer ${env.AI_API_KEY}`},body:JSON.stringify({model:env.AI_MODEL,messages:[{role:'system',content:prompt},{role:'user',content}],temperature:.25,max_tokens:7000,response_format:{type:'json_schema',json_schema:{name:'trioplan_response',strict:false,schema:jsonSchema}}})});
        }
      }catch(e){if(signal?.aborted)throw new AppError('Planning was cancelled.',499);if(e instanceof AppError)throw e;throw new AppError('The AI service timed out or could not be reached. Please retry; your inputs are preserved.',504);}
      if(response.ok||![429,500,502,503,504].includes(response.status)||attempt===1)break;
      await new Promise(r=>setTimeout(r,750));
    }
    if(!response?.ok){const status=response?.status;throw new AppError(status===429?'AI quota or rate limit reached. Wait and retry, or check the host model quota.':status===401||status===403?'The host AI key was rejected. Check its permissions.':`AI provider request failed (${status??'network'}). Check the host model configuration.`,status===429?429:502);}
    const data=await response.json() as {candidates?:{content?:{parts?:{text?:string;thought?:boolean}[]}}[];usageMetadata?:{totalTokenCount?:number};choices?:{message?:{content?:string}}[];usage?:{total_tokens?:number}};
    const tokens=data.usageMetadata?.totalTokenCount??data.usage?.total_tokens;if(typeof tokens==='number')metrics.tokens=(metrics.tokens??0)+tokens;
    const raw=env.GEMINI_API_KEY?data.candidates?.[0]?.content?.parts?.filter(p=>!p.thought).map(p=>p.text??'').join(''):data.choices?.[0]?.message?.content;
    if(!raw)throw new AppError('The AI returned no usable plan. Retry or check model output limits.',502);
    try{return schema.parse(JSON.parse(raw.trim().replace(/^```(?:json)?\s*/,'').replace(/\s*```$/,'')));}catch{throw new AppError('The AI response did not match the required structure. No invalid result was accepted. Please retry.',502);}
  };
  return {generate,metrics};
}
