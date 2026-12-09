import {MasterSchema,PlanSchema,ReviewSchema,RepairSchema,validatePlan,reviewReferences,reserveFor,type Brief,type Progress,type Result} from './domain';
import {PROMPTS} from './prompts';
import type {Generate} from './provider';
export async function runPlanning(brief:Brief,generate:Generate,progress:(p:Progress)=>void=()=>{}):Promise<Omit<Result,'metrics'|'mode'|'generatedAt'>>{
  const context={brief,reservePaise:reserveFor(brief),timezone:'Asia/Kolkata',today:new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Kolkata',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date())};
  progress({stage:'mastermind',state:'running',message:'Defining constraints and assigning planning tasks.'});
  const master=await generate(PROMPTS.mastermind,context,MasterSchema);
  if(new Set(master.tasks.map(x=>x.id)).size!==master.tasks.length)throw new Error('Mastermind returned duplicate task IDs. Please retry.');
  progress({stage:'mastermind',state:'done',message:`Assigned ${master.tasks.length} tasks with acceptance checks.`});
  progress({stage:'workhorse',state:'running',message:'Building schedule, itemised budget and checklist.'});
  const initialPlan=await generate(PROMPTS.workhorse,{...context,master},PlanSchema);
  const initialValidation=validatePlan(initialPlan,brief);
  progress({stage:'workhorse',state:'done',message:'Initial plan created; code checks completed.'});
  progress({stage:'critic',state:'running',message:'Reviewing assumptions, risks and validation findings.'});
  const review=await generate(PROMPTS.critic,{...context,master,plan:initialPlan,codeFindings:initialValidation.findings},ReviewSchema);
  if(!reviewReferences(review,initialPlan)||new Set(review.findings.map(f=>f.id)).size!==review.findings.length)throw new Error('The critic returned invalid finding references. Please retry.');
  progress({stage:'critic',state:'done',message:`Review returned ${review.findings.length} findings.`});
  const actionable=review.findings.filter(f=>!f.requiresConfirmation);
  let plan=initialPlan,changes:string[]=[],repairAttempted=false,repairError:string|undefined;
  if(actionable.length||initialValidation.findings.length){
    repairAttempted=true;progress({stage:'repair',state:'running',message:'Workhorse is addressing actionable findings.'});
    try{
      const repaired=await generate(PROMPTS.repair,{...context,master,plan:initialPlan,findings:actionable,codeFindings:initialValidation.findings},RepairSchema);
      const findingIds=new Set([...actionable,...initialValidation.findings].map(f=>f.id));
      if([...repaired.addressedFindingIds,...repaired.unresolvedFindingIds].some(id=>!findingIds.has(id)))throw new Error('Repair referenced an unknown finding.');
      plan=repaired.plan;changes=repaired.changes;
      progress({stage:'repair',state:'done',message:'Revision returned. Independently checking the revised plan.'});
    }catch{repairError='Repair could not be completed. The original plan is preserved with its findings; retry generation to try again.';progress({stage:'repair',state:'done',message:'Repair failed; original plan and warnings preserved.'});}
  }else progress({stage:'repair',state:'skipped',message:'No actionable repair requested. Confirmation items remain visible.'});
  progress({stage:'validate',state:'running',message:'Rechecking budget arithmetic, timings and references.'});
  const validation=validatePlan(plan,brief);
  progress({stage:'validate',state:'done',message:validation.findings.length?`${validation.findings.length} code findings remain.`:'All represented code checks passed. Confirm the listed assumptions.'});
  return {brief,master,initialPlan,plan,initialValidation,validation,review,changes,repairAttempted,...(repairError?{repairError}:{}),reviewDisposition:review.findings.map(f=>({id:f.id,status:f.requiresConfirmation?'confirmation':repairAttempted&&!repairError?'unverified_after_repair':'open'}))};
}
