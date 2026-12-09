import {type Brief,type Plan} from './domain';

function icsText(value:string){return value.replace(/\\/g,'\\\\').replace(/\r\n|\r|\n/g,'\\n').replace(/;/g,'\\;').replace(/,/g,'\\,');}
function stamp(date:Date){return date.toISOString().replace(/[-:]/g,'').replace(/\.\d{3}Z$/,'Z');}
function istStamp(date:string,minute:number){return stamp(new Date(Date.parse(date+'T00:00:00+05:30')+minute*60000));}
function nextDate(date:string){return new Date(Date.parse(date+'T00:00:00Z')+86400000).toISOString().slice(0,10).replaceAll('-','');}
function fold(line:string){const parts:string[]=[];let part='',size=0;for(const character of line){const bytes=new TextEncoder().encode(character).length;if(size+bytes>75){parts.push(part);part=' ';size=1;}part+=character;size+=bytes;}parts.push(part);return parts.join('\r\n');}
export function calendarExport(plan:Plan,brief:Brief,options:{completed?:Set<string>;owners?:Record<string,string>;today?:string;now?:Date}={}){
  const now=options.now??new Date(),today=options.today??new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Kolkata',year:'numeric',month:'2-digit',day:'2-digit'}).format(now);
  const lines=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//TrioPlan//Event Plan//EN','CALSCALE:GREGORIAN','METHOD:PUBLISH','X-WR-CALNAME:'+icsText(plan.title)];
  const eventKey=Array.from(brief.eventType+'|'+brief.date).reduce((a,c)=>((a*31+c.charCodeAt(0))>>>0),0).toString(16);
  let events=0,skippedTasks=0;
  for(const item of plan.schedule){if(brief.date<today)continue;lines.push('BEGIN:VEVENT',`UID:${eventKey}-${item.id}@trioplan`, `DTSTAMP:${stamp(now)}`,`DTSTART:${istStamp(brief.date,item.startMinute)}`,`DTEND:${istStamp(brief.date,item.endMinute)}`,'SUMMARY:'+icsText(item.title),'LOCATION:'+icsText(brief.venue||item.resource),'DESCRIPTION:'+icsText(`Owner role: ${item.owner}\nResource: ${item.resource}\nGenerated plan; confirm arrangements before use.`),'END:VEVENT');events++;}
  for(const task of plan.checklist){if(options.completed?.has(task.id)||task.dueDate<today){skippedTasks++;continue;}lines.push('BEGIN:VEVENT',`UID:${eventKey}-${task.id}@trioplan`,`DTSTAMP:${stamp(now)}`,`DTSTART;VALUE=DATE:${task.dueDate.replaceAll('-','')}`,`DTEND;VALUE=DATE:${nextDate(task.dueDate)}`,'SUMMARY:'+icsText('[Task due] '+task.task),'DESCRIPTION:'+icsText(`Owner: ${options.owners?.[task.id]??task.owner}\nPriority: ${task.priority}\nEvent: ${plan.title}\nTask deadline; no booking or invitation is sent.`),'TRANSP:TRANSPARENT','END:VEVENT');events++;}
  lines.push('END:VCALENDAR');return {content:lines.map(fold).join('\r\n')+'\r\n',events,skippedTasks};
}
