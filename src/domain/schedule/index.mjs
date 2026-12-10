/** Pure, browser-safe schedule utilities. Dates represent Islamabad calendar days, not instants. */
const DAY = 86400000;
export function dayNumber(date) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) throw new RangeError('Expected ISO calendar date');
  const ms = Date.parse(date+'T00:00:00Z');
  if (!Number.isFinite(ms) || new Date(ms).toISOString().slice(0,10)!==date) throw new RangeError('Invalid calendar date');
  return ms/DAY;
}
export function addDays(date,n) {
  if (!Number.isSafeInteger(n)) throw new RangeError('Expected integer days');
  return new Date((dayNumber(date)+n)*DAY).toISOString().slice(0,10);
}
export function minutes(time) {
  if (!/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(time)) throw new RangeError('Expected HH:mm');
  const [h,m]=time.split(':').map(Number); return h*60+m;
}
export const sortExams = exams => [...exams].sort((a,b)=>a.date.localeCompare(b.date)||a.start.localeCompare(b.start)||a.id.localeCompare(b.id));
export function validateExam(e) {
  if (!e || !e.id || !e.code || !e.title || !['theory','lab','unknown'].includes(e.kind)) throw new TypeError('Invalid exam identity');
  dayNumber(e.date); if (minutes(e.end)<=minutes(e.start)) throw new RangeError('End must follow start');
  if (!Array.isArray(e.cohorts)||!Array.isArray(e.flags)) throw new TypeError('Invalid eligibility or flags');
  return e;
}
export function cohortOptions(exams) {
  const map=new Map();
  for (const e of exams) for (const c of e.cohorts) {
    if (!c.batch || !c.section || c.program==='BA(AI)') continue;
    const key=JSON.stringify([c.program,c.batch,c.section]);
    if (!map.has(key)) map.set(key,{program:c.program,batch:c.batch,section:c.section,groups:[]});
    const item=map.get(key); if(c.group&&!item.groups.includes(c.group)) item.groups.push(c.group);
  }
  return [...map.values()].map(x=>({...x,groups:x.groups.sort()})).sort((a,b)=>a.program.localeCompare(b.program)||b.batch-a.batch||a.section.localeCompare(b.section));
}
/** Exact tuples only; ambiguous/missing eligibility must be confirmed. Never auto-select a lab subgroup. */
export function recommend(exams,student) {
  const recommended=[], confirm=[], other=[];
  for (const e of sortExams(exams)) {
    const matching=e.cohorts.filter(c=>c.program===student.program&&(c.batch===student.batch||c.batch==null)&&(c.section===student.section||c.section==null)&&(!c.group||!student.group||c.group===student.group));
    if (!matching.length) {other.push(e);continue;}
    const exact=matching.some(c=>c.batch===student.batch&&c.section===student.section&&(!c.group||c.group===student.group));
    const unresolved=e.flags.some(f=>['registration_confirmation','source_title_inconsistency','unparsed_eligibility','semester_label_confirmation','unrecognized_program','kind_confirmation','missing_title'].includes(f));
    (exact&&!unresolved?recommended:confirm).push(e);
  }
  return {recommended,confirm,other};
}
export function searchExams(exams,query) {
  const terms=query.toLowerCase().trim().split(/\s+/).filter(Boolean);
  return sortExams(exams.filter(e=>{const hay=[e.code,e.title,e.date,e.source?.school,...e.cohorts.map(c=>[c.program,c.batch,c.section,c.group].join(' '))].join(' ').toLowerCase();return terms.every(t=>hay.includes(t));}));
}
export function groupDays(exams,{fullWeeks=true}={}) {
  const sorted=sortExams(exams); if(!sorted.length)return [];
  const byDate=new Map(); for(const e of sorted){validateExam(e);if(!byDate.has(e.date))byDate.set(e.date,[]);byDate.get(e.date).push(e);}
  let first=sorted[0].date,last=sorted.at(-1).date;
  const weekday=d=>(new Date(dayNumber(d)*DAY).getUTCDay()+6)%7;
  if(fullWeeks){first=addDays(first,-weekday(first));last=addDays(last,6-weekday(last));}
  const span=dayNumber(last)-dayNumber(first)+1;if(span>366)throw new RangeError('Schedule spans over one year');
  return Array.from({length:span},(_,i)=>{const date=addDays(first,i);return {date,exams:byDate.get(date)||[],outsideExamRange:date<sorted[0].date||date>sorted.at(-1).date};});
}
export function conflicts(exams) {
  const sorted=sortExams(exams);const result=[];
  for(let i=0;i<sorted.length;i++){const a=validateExam(sorted[i]);for(let j=i+1;j<sorted.length;j++){const b=validateExam(sorted[j]);if(a.date!==b.date||b.start>=a.end)break;if(a.id!==b.id&&a.start<b.end)result.push({date:a.date,first:a.id,second:b.id});}}
  return result;
}
export function preparationGaps(exams) {
  const days=[...new Set(sortExams(exams).map(e=>e.date))];return days.slice(1).map((date,i)=>({after:days[i],before:date,freeDays:dayNumber(date)-dayNumber(days[i])-1}));
}
export function manualExam(input,id) {
  return validateExam({id:'manual-'+id,code:input.code?.trim()||'MANUAL',title:input.title.trim(),kind:input.kind||'unknown',date:input.date,start:input.start,end:input.end,cohorts:[],flags:['manual_entry'],source:{school:'Manual',timeSource:'user'}});
}
