import {z} from 'zod';

const text=z.string().trim().min(1).max(1200);
const id=z.string().regex(/^[a-zA-Z0-9_-]{1,50}$/);
const money=z.number().int().min(0).max(100_000_000_000);
const date=z.string().regex(/^\d{4}-\d{2}-\d{2}$/).refine(v=>!Number.isNaN(Date.parse(v))&&new Date(v).toISOString().slice(0,10)===v,'Use a real calendar date');
export const StoredBriefSchema=z.object({
  eventType:z.string().trim().min(2).max(100),date,
  budgetPaise:money.min(100),guests:z.number().int().min(1).max(10000),
  startTime:z.string().regex(/^(?:[01]\d|2[0-3]):[0-5]\d$/),
  durationMinutes:z.number().int().min(60).max(960),
  reservePercent:z.number().int().min(0).max(30),
  venue:z.string().trim().max(300),constraints:z.string().trim().max(2000)
}).refine(v=>minutes(v.startTime)+v.durationMinutes<=1440,'Event must end on the same day; shorten the duration or start earlier');
export const BriefSchema=StoredBriefSchema.refine(v=>v.date>=todayIST(),{path:['date'],message:'Choose today or a future event date (India Standard Time).'});
export type Brief=z.infer<typeof BriefSchema>;
export const MasterSchema=z.object({summary:text,constraints:z.array(text).min(1).max(12),assumptions:z.array(text).max(12),tasks:z.array(z.object({id,title:text,assignedTo:z.literal('Workhorse'),acceptanceCheck:text})).min(3).max(8)});
export const PlanSchema=z.object({
  title:text,summary:text,currency:z.literal('INR'),
  schedule:z.array(z.object({id,title:text,startMinute:z.number().int().min(0).max(1439),endMinute:z.number().int().min(1).max(1440),resource:text,owner:text,dependsOn:z.array(id).max(10)})).min(3).max(18),
  budget:z.array(z.object({id,category:text,label:text,basis:z.enum(['fixed','per_guest']),quantity:z.number().int().min(1).max(10000),unitCostPaise:money,lineTotalPaise:money,essential:z.boolean()})).min(1).max(16),
  reservePaise:money,totalPaise:money,
  checklist:z.array(z.object({id,task:text,owner:text,dueDate:date,priority:z.enum(['high','medium','low'])})).min(3).max(24),
  assumptions:z.array(text).min(1).max(15),tradeoffs:z.array(text).max(10)
});
export type Plan=z.infer<typeof PlanSchema>;
export const FindingSchema=z.object({id,severity:z.enum(['error','warning']),category:z.enum(['budget','schedule','checklist','feasibility','structure']),itemIds:z.array(id).max(15),problem:text,correction:text,requiresConfirmation:z.boolean()});
export type Finding=z.infer<typeof FindingSchema>;
export const ReviewSchema=z.object({summary:text,findings:z.array(FindingSchema).max(12)});
export const RepairSchema=z.object({plan:PlanSchema,changes:z.array(text).min(1).max(12),addressedFindingIds:z.array(id).max(24),unresolvedFindingIds:z.array(id).max(24)});
export type Master=z.infer<typeof MasterSchema>;
export type Review=z.infer<typeof ReviewSchema>;
export type Stage='mastermind'|'workhorse'|'critic'|'repair'|'validate';
export interface Progress {stage:Stage;state:'running'|'done'|'skipped';message:string}
export interface Check {id:string;label:string;passed:boolean;details:string}
export interface Validation {checks:Check[];findings:Finding[];spendPaise:number;reservePaise:number;totalPaise:number;remainingPaise:number}
export interface Result {brief:Brief;master:Master;initialPlan:Plan;plan:Plan;initialValidation:Validation;validation:Validation;review:Review;changes:string[];reviewDisposition:{id:string;status:'confirmation'|'unverified_after_repair'|'open'}[];repairAttempted:boolean;repairError?:string;metrics:{calls:number;elapsedMs:number;tokens?:number};mode:'live'|'sample';generatedAt:string}
export function minutes(v:string){const [h,m]=v.split(':').map(Number);return h*60+m;}
export function time(v:number){return `${String(Math.floor(v/60)).padStart(2,'0')}:${String(v%60).padStart(2,'0')}`;}
export function inr(paise:number){return new Intl.NumberFormat('en-IN',{style:'currency',currency:'INR',maximumFractionDigits:paise%100?2:0}).format(paise/100);}
export function reserveFor(b:Brief){return Math.round(b.budgetPaise*b.reservePercent/100);}
export function scenario(b:Brief,kind:'guests'|'budget'):Brief{return BriefSchema.parse({...b,...(kind==='guests'?{guests:Math.ceil(b.guests*1.25)}:{budgetPaise:Math.round(b.budgetPaise*.8)})});}
export function validatePlan(plan:Plan,b:Brief):Validation {
  const findings:Finding[]=[];const checks:Check[]=[];
  function check(name:string,label:string,problems:{items:string[];message:string;correction:string}[],category:Finding['category']){
    checks.push({id:name,label,passed:problems.length===0,details:problems.length?problems.map(x=>x.message).join(' '):'Passed for the stated inputs and represented resources.'});
    for(const [i,p] of problems.entries())findings.push({id:`code_${name}_${i}`,severity:'error',category,itemIds:p.items,problem:p.message,correction:p.correction,requiresConfirmation:false});
  }
  const all=[...plan.schedule,...plan.budget,...plan.checklist];
  const duplicate=all.filter((x,i)=>all.findIndex(y=>y.id===x.id)!==i);
  check('ids','Unique item IDs',duplicate.map(x=>({items:[x.id],message:`Duplicate ID ${x.id}.`,correction:'Assign unique IDs across all sections.'})),'structure');
  check('lines','Budget line arithmetic',plan.budget.filter(x=>x.quantity*x.unitCostPaise!==x.lineTotalPaise).map(x=>({items:[x.id],message:`${x.label}: quantity × unit cost does not equal line total.`,correction:'Recalculate line total from quantity and unit cost.'})),'budget');
  check('quantities','Guest and fixed quantities',plan.budget.filter(x=>x.basis==='per_guest'?x.quantity!==b.guests:x.quantity!==1).map(x=>({items:[x.id],message:`${x.label}: quantity does not match its ${x.basis} basis.`,correction:x.basis==='per_guest'?`Use quantity ${b.guests}.`:'Use quantity 1; include the full fixed cost as unit cost.'})),'budget');
  const spend=plan.budget.reduce((a,x)=>a+x.quantity*x.unitCostPaise,0),reserve=reserveFor(b),total=spend+reserve;
  const reserveProblems=[];
  if(plan.reservePaise!==reserve)reserveProblems.push({items:[],message:`Reserve should be ${inr(reserve)} at ${b.reservePercent}%.`,correction:'Use the configured reserve exactly once outside expense lines.'});
  if(plan.budget.some(x=>/contingency|reserve|emergency fund/i.test(`${x.category} ${x.label}`)))reserveProblems.push({items:plan.budget.filter(x=>/contingency|reserve|emergency fund/i.test(`${x.category} ${x.label}`)).map(x=>x.id),message:'Reserve appears inside expense lines as well as the separate reserve field.',correction:'Remove the reserve expense line; retain the separate reserve.'});
  check('reserve','Reserve counted once',reserveProblems,'budget');
  check('total','Declared total matches calculation',plan.totalPaise===total?[]:[{items:[],message:`Declared total differs from calculated ${inr(total)}.`,correction:'Set totalPaise to calculated expenses plus configured reserve.'}],'budget');
  check('limit','Expenses and reserve fit budget',total<=b.budgetPaise?[]:[{items:[],message:`Estimated plan exceeds budget by ${inr(total-b.budgetPaise)}.`,correction:'Reduce optional spending or propose explicit trade-offs without changing guest count.'}],'budget');
  const start=minutes(b.startTime),end=start+b.durationMinutes;
  check('window','Valid schedule intervals and event window',plan.schedule.filter(x=>x.startMinute>=x.endMinute||x.startMinute<start||x.endMinute>end).map(x=>({items:[x.id],message:`${x.title} is outside the event window or has an invalid interval.`,correction:`Schedule between ${time(start)} and ${time(end)} with start before end.`})),'schedule');
  const clashes=[];
  for(let i=0;i<plan.schedule.length;i++)for(let j=i+1;j<plan.schedule.length;j++){const a=plan.schedule[i],c=plan.schedule[j];if(a.resource.trim().toLowerCase()===c.resource.trim().toLowerCase()&&a.startMinute<c.endMinute&&c.startMinute<a.endMinute)clashes.push({items:[a.id,c.id],message:`${a.title} and ${c.title} overlap on ${a.resource}.`,correction:'Separate times or assign distinct available resources.'});}
  check('resources','Exclusive resources do not overlap',clashes,'schedule');
  const deps=[];for(const item of plan.schedule)for(const dependency of item.dependsOn){const p=plan.schedule.find(x=>x.id===dependency);if(!p||p.endMinute>item.startMinute||p.id===item.id)deps.push({items:[item.id],message:`${item.title} has an absent or unfinished dependency ${dependency}.`,correction:'Use an existing predecessor that finishes before this activity starts.'});}
  check('dependencies','Schedule dependencies are satisfied',deps,'schedule');
  return {checks,findings,spendPaise:spend,reservePaise:reserve,totalPaise:total,remainingPaise:b.budgetPaise-total};
}
export function reviewReferences(review:Review,plan:Plan){const ids=new Set([...plan.schedule,...plan.budget,...plan.checklist].map(x=>x.id));return review.findings.every(f=>f.itemIds.every(i=>ids.has(i)));}
export function todayIST(now:Date=new Date()){return new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Kolkata',year:'numeric',month:'2-digit',day:'2-digit'}).format(now);}
