import {test} from 'node:test';
import assert from 'node:assert/strict';
import {BriefSchema,StoredBriefSchema,todayIST} from '../src/domain';
import {sampleResult,sampleBrief} from '../src/sample';
import {emptyExecution,executionBudget,reconcileExecution,taskStatus} from '../src/execution';
import {calendarExport} from '../src/calendar';
import worker from '../src/worker';

test('past event dates rejected, today accepted and archived plans remain viewable',()=>{
  assert.equal(BriefSchema.safeParse({...sampleBrief,date:'2000-01-01'}).success,false);
  assert.equal(BriefSchema.safeParse({...sampleBrief,date:todayIST()}).success,true);
  assert.equal(StoredBriefSchema.safeParse({...sampleBrief,date:'2000-01-01'}).success,true);
});
test('date boundary uses India time rather than UTC day',()=>{
  assert.equal(todayIST(new Date('2026-12-09T19:00:00Z')),'2026-12-10');
  assert.equal(todayIST(new Date('2026-12-09T18:29:59Z')),'2026-12-09');
});
test('direct API cannot bypass past-date restriction even when AI is configured',async()=>{
  const response=await worker.fetch(new Request('https://trioplan.test/api/plan',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({...sampleBrief,date:'2000-01-01'})}),{GEMINI_API_KEY:'test-placeholder'});
  assert.equal(response.status,400);assert.match((await response.json()).error,/today or a future/);
});
test('cost overrides and partial actual spending calculate a transparent forecast',()=>{
  const r=sampleResult(),execution=emptyExecution();
  execution.costs.b_1={unitCostPaise:12000,actualPaise:700000,quoteConfirmed:true};
  const b=executionBudget(r.plan,r.brief,execution);
  assert.equal(b.estimatedPaise,1810000);assert.equal(b.actualRecordedPaise,700000);
  assert.equal(b.forecastPaise,1550000);assert.equal(b.remainingPaise,250000);
  assert.equal(b.unrecorded,4);assert.equal(b.quoteCount,1);
  assert.equal(r.plan.budget[0].unitCostPaise,10000,'AI evidence is not mutated');
});
test('zero actual cost is recorded rather than treated as missing; overruns surface',()=>{
  const r=sampleResult(),e=emptyExecution();e.costs.b_1={unitCostPaise:10000,actualPaise:0,quoteConfirmed:false};
  assert.equal(executionBudget(r.plan,r.brief,e).forecastPaise,850000);
  e.costs.b_1.actualPaise=3000000;assert.ok(executionBudget(r.plan,r.brief,e).remainingPaise<0);
});
test('scenario changes invalidate stale quote confirmations and changed owner assignments',()=>{
  const r=sampleResult(),next=structuredClone(r.plan),e=emptyExecution();
  e.costs.b_1={unitCostPaise:10000,quoteConfirmed:true};e.costs.b_2={unitCostPaise:300000,quoteConfirmed:true};e.owners.c_0='Event coordinator';
  next.budget[0].quantity=100;next.checklist[0].task='Changed requirements';
  const reconciled=reconcileExecution(r.plan,next,e);assert.equal(reconciled.costs.b_1,undefined);assert.ok(reconciled.costs.b_2);assert.equal(reconciled.owners.c_0,undefined);
});
test('task statuses separate overdue, due today, upcoming and completed',()=>{
  assert.equal(taskStatus('2026-12-08',false,'2026-12-09'),'overdue');assert.equal(taskStatus('2026-12-09',false,'2026-12-09'),'today');assert.equal(taskStatus('2026-12-10',false,'2026-12-09'),'upcoming');assert.equal(taskStatus('2026-12-08',true,'2026-12-09'),'done');
});
test('calendar exports IST sessions as correct UTC and all-day task deadlines',()=>{
  const r=sampleResult();const c=calendarExport(r.plan,r.brief,{today:'2026-12-09',now:new Date('2026-12-09T06:00:00Z')});
  assert.match(c.content,/DTSTART:20261220T043000Z/);assert.match(c.content,/DTEND:20261220T045500Z/);
  assert.match(c.content,/DTSTART;VALUE=DATE:20261213/);assert.match(c.content,/DTEND;VALUE=DATE:20261214/);
  assert.equal(c.events,r.plan.schedule.length+r.plan.checklist.length);
  assert.equal(c.content.split('BEGIN:VEVENT').length-1,c.content.split('END:VEVENT').length-1);
});
test('calendar excludes completed and overdue tasks and escapes injected control lines',()=>{
  const r=sampleResult();r.plan.schedule[0].title='Hello, world; \\ Test\nBEGIN:VEVENT';
  const c=calendarExport(r.plan,r.brief,{today:'2026-12-15',completed:new Set(['c_2']),now:new Date('2026-12-09T06:00:00Z')});
  assert.equal(c.skippedTasks,3);assert.ok(!c.content.includes('SUMMARY:[Task due] Confirm speaker'));
  assert.ok(c.content.includes('Hello\\, world\\; \\\\ Test\\nBEGIN:VEVENT'));
  assert.equal(c.content.split('\r\nBEGIN:VEVENT\r\n').length-1,c.events);
});
test('calendar folds Unicode at 75 octets and supports an event ending at midnight',()=>{
  const r=sampleResult();r.plan.schedule[0].title='कार्यशाला '.repeat(30);r.plan.schedule[0].endMinute=1440;
  const c=calendarExport(r.plan,r.brief,{today:'2026-12-09',now:new Date('2026-12-09T06:00:00Z')});
  for(const line of c.content.split('\r\n'))assert.ok(new TextEncoder().encode(line).length<=75);
  assert.match(c.content,/DTEND:20261220T183000Z/);
});
