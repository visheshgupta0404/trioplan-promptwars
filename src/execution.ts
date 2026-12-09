import {z} from 'zod';
import {reserveFor,type Brief,type Plan} from './domain';

const amount=z.number().int().min(0).max(100_000_000_000);
export const ExecutionSchema=z.object({
  costs:z.record(z.string(),z.object({unitCostPaise:amount,actualPaise:amount.optional(),quoteConfirmed:z.boolean()})),
  owners:z.record(z.string(),z.string().trim().min(1).max(100)),
  confirmedAssumptions:z.array(z.string()).max(30)
});
export type Execution=z.infer<typeof ExecutionSchema>;
export function emptyExecution():Execution{return {costs:{},owners:{},confirmedAssumptions:[]};}
export function executionBudget(plan:Plan,brief:Brief,execution:Execution){
  const lines=plan.budget.map(item=>{
    const override=execution.costs[item.id];
    return {...item,unitCostPaise:override?.unitCostPaise??item.unitCostPaise,estimatedPaise:item.quantity*(override?.unitCostPaise??item.unitCostPaise),actualPaise:override?.actualPaise,quoteConfirmed:override?.quoteConfirmed??false};
  });
  const estimatedPaise=lines.reduce((a,x)=>a+x.estimatedPaise,0);
  const actualRecordedPaise=lines.reduce((a,x)=>a+(x.actualPaise??0),0);
  // Replace each known estimate with its recorded actual; keep unknown expenses forecast.
  const forecastPaise=lines.reduce((a,x)=>a+(x.actualPaise??x.estimatedPaise),0);
  const reservePaise=reserveFor(brief);
  return {lines,estimatedPaise,actualRecordedPaise,forecastPaise,reservePaise,remainingPaise:brief.budgetPaise-forecastPaise-reservePaise,unrecorded:lines.filter(x=>x.actualPaise===undefined).length,quoteCount:lines.filter(x=>x.quoteConfirmed).length};
}
export function reconcileExecution(previous:Plan,next:Plan,state:Execution):Execution{
  const costs:Execution['costs']={},owners:Execution['owners']={};
  for(const item of next.budget){const old=previous.budget.find(x=>x.id===item.id);if(old&&JSON.stringify(old)===JSON.stringify(item)&&state.costs[item.id])costs[item.id]=state.costs[item.id];}
  for(const item of next.checklist){const old=previous.checklist.find(x=>x.id===item.id);if(old&&JSON.stringify(old)===JSON.stringify(item)&&state.owners[item.id])owners[item.id]=state.owners[item.id];}
  return {costs,owners,confirmedAssumptions:state.confirmedAssumptions.filter(x=>next.assumptions.includes(x)&&previous.assumptions.includes(x))};
}
export function taskStatus(dueDate:string,completed:boolean,today:string){return completed?'done':dueDate<today?'overdue':dueDate===today?'today':'upcoming';}
