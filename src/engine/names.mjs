// Wallpaper labels only. Never modify official titles used for selection or printing.
const aliases = Object.freeze({CS1002:'PF',CL1002:'PF Lab',CS1004:'OOP',CL1004:'OOP Lab',CS1005:'DM',CS2001:'DS',CL2001:'DS Lab',CS3004:'SDA',MT1004:'LA',EE1005:'DLD',EL1005:'DLD Lab'});
const stop = new Set(['and','of','the','to','for','in','on','a','an','with']);
function initials(title){
 const lab=/\blab\b/i.test(title);
 const words=title.replace(/\blab\b/gi,'').match(/[\p{L}\p{N}]+/gu)||[];
 const significant=words.filter(w=>!stop.has(w.toLowerCase()));
 if(significant.length<=1)return (significant[0]||title).trim()+(lab?' Lab':'');
 return significant.map(w=>/^(?:[IVX]+|\d+)$/u.test(w)?w:w[0].toUpperCase()).join('')+(lab?' Lab':'');
}
export function abbreviatedName(exam){
 const title=exam.title;
 // Source alternatives are preserved; never guess the student's religion/registration.
 if(/holy quran/i.test(title)){
  const q=title.match(/holy quran\s+([IVX]+)\b/i)?.[1]||'';
  const m=title.match(/world religions\s+([IVX]+)\b/i)?.[1]||'';
  return 'UHQ'+(q?' '+q:'')+(/world religions/i.test(title)?' / MWR'+(m?' '+m:''):'');
 }
 if(/major world religions/i.test(title))return 'MWR'+(title.match(/world religions\s+([IVX]+)\b/i)?.[1]?' '+title.match(/world religions\s+([IVX]+)\b/i)[1]:'');
 if(exam.flags?.includes('manual_entry'))return initials(title);
 return aliases[exam.code]||initials(title);
}
export function displayName(exam,style='compact'){
 if(style==='full')return exam.title;
 if(style==='short')return abbreviatedName(exam);
 if(style==='compact')return exam.shortTitle||exam.title;
 throw new RangeError('Invalid subject name style');
}
