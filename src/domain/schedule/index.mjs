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
  if(student.mode==='manual')return {recommended,confirm,other:sortExams(exams)};
  if(student.mode==='semester'){const matching=sortExams(exams).filter(e=>e.cohorts.some(c=>c.program===student.program&&c.semester===student.semester));const ids=new Set(matching.map(e=>e.id));const ambiguous=new Set(conflicts(matching).flatMap(c=>[c.first,c.second]));for(const e of sortExams(exams)){if(!ids.has(e.id))other.push(e);else if(ambiguous.has(e.id))confirm.push(e);else recommended.push(e);}return {recommended,confirm,other};}
  for (const e of sortExams(exams)) {
    const matching=e.cohorts.filter(c=>c.program===student.program&&(c.batch===student.batch||c.batch==null)&&(c.section===student.section||c.section==null)&&(!c.group||!student.group||c.group===student.group));
    if (!matching.length) {other.push(e);continue;}
    const exact=matching.some(c=>c.batch===student.batch&&c.section===student.section&&(!c.group||c.group===student.group));
    const unresolved=e.flags.some(f=>['registration_confirmation','source_title_inconsistency','unparsed_eligibility','semester_label_confirmation','unrecognized_program','kind_confirmation','missing_title','missing_batch','missing_section'].includes(f));
    (exact&&!unresolved?recommended:confirm).push(e);
  }
  return {recommended,confirm,other};
}
// Course titles and codes remain source-of-truth. Aliases only aid discovery.
const aliases={CS1004:'oop object oriented programming oops',CL1004:'oop oop lab oops',CS1005:'discrete dm discrete math discrete mathematics ds discrete structures',CS2012:'oop intro oop object oriented programming',CL2012:'oop oop lab',CS2001:'ds dsa data structures',CL2001:'ds dsa data structures lab',CS3004:'sda software design analysis',MT1004:'la linear algebra',EE1005:'dld digital logic design',EL1005:'dld dld lab'};
const norm=s=>String(s??'').toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,' ').trim();
const words=s=>norm(s).split(/ +/).filter(Boolean);
function distance(a,b){let row=Array.from({length:b.length+1},(_,i)=>i);for(let i=1;i<=a.length;i++){const next=[i];for(let j=1;j<=b.length;j++)next[j]=Math.min(row[j]+1,next[j-1]+1,row[j-1]+(a[i-1]!==b[j-1]));row=next;}return row[b.length];}
export function searchExamMatches(exams,query){
 const q=norm(query).slice(0,100),terms=words(q);if(!terms.length)return {matches:[],suggestions:[]};
 const ranked=[];for(const e of exams){const title=norm(e.title),code=norm(e.code).replaceAll(' ',''),ts=words(title),initials=ts.filter(w=>!['of','and','the','to','in','for'].includes(w)).map(w=>w[0]).join('');const extra=words(aliases[code.toUpperCase()]||'');const initialsNoLab=initials.endsWith('l')?initials.slice(0,-1):initials;const cohort=words(e.cohorts.map(c=>[c.program,c.batch,c.section,c.group].filter(Boolean).join(' ')).join(' '));let score=0,matched=true,fuzzy=0;if(q.replaceAll(' ','')===code){ranked.push({e,matched:true,score:250});continue;}
 for(const t of terms){if(code===t){score+=120;continue;}if(ts.includes(t)){score+=70;continue;}if(t===initials||t===initialsNoLab||extra.includes(t)){score+=65;continue;}if(t.length>=2&&ts.some(w=>w.startsWith(t))){score+=40;continue;}if(cohort.includes(t)){score+=10;continue;}matched=false;const candidates=[...ts,code,initials,initialsNoLab,...extra].filter(Boolean);const best=Math.min(...candidates.map(w=>distance(t,w)));const threshold=t.length>=7?2:t.length>=3?1:0;if(best<=threshold)fuzzy+=30-best*8;else if(t.length>=4&&candidates.some(w=>w.includes(t)||t.includes(w)&&w.length>=4))fuzzy+=8;else {fuzzy=-1000;break;}}
 if(matched||fuzzy>0)ranked.push({e,matched,score:score+fuzzy+(title===q?100:title.includes(q)?35:0)});
 }
 const ordered=ranked.sort((a,b)=>b.score-a.score||a.e.date.localeCompare(b.e.date)||a.e.start.localeCompare(b.e.start)||a.e.id.localeCompare(b.e.id));return {matches:ordered.filter(x=>x.matched).map(x=>x.e),suggestions:ordered.filter(x=>!x.matched).map(x=>x.e)};
}
export function searchExams(exams,query){return searchExamMatches(exams,query).matches;}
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
