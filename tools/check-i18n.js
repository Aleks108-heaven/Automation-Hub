// Usage: node tools/check-i18n.js  — checks every translation against the English structure; exits with 1 when something does not match
const {load}=require('./lib/sources');
const r=load(['TR','MODULES','GLOSSARY','FRAMEWORK_CHECKS','STUDY_PATH','EXAM_BANK','TRACKS','UI','LAB','PATH_LINKS'],{translations:true});
const PRE=/<pre class="code">[\s\S]*?<\/pre>/g,TOK=/⟦P(\d+)⟧/g;
const tags=h=>(h.replace(PRE,'').match(/<\/?(p|ul|ol|li|table|div|b|i|code|h3|a|span)\b/g)||[]).join(',');
let problems=0,pending=0;const todo=(l,m)=>{pending++;console.log(`[${l}] (English for now) ${m}`);};const warn=(l,m)=>{problems++;console.log(`[${l}] ${m}`);};
for(const lang of ['uk','pl','es']){
  const tr=r.TR[lang];if(!tr){warn(lang,'missing entirely');continue;}
  let secOk=0,secAll=0,qOk=0,qAll=0;
  for(const m of r.MODULES){
    const x=tr.modules&&tr.modules[m.id];
    secAll+=m.sections.length;qAll+=m.quiz.length;
    if(!x){todo(lang,`module not translated: ${m.id}`);continue;}
    if(!x.title||!x.sum)warn(lang,`${m.id}: title/sum missing`);
    if(!x.sections||x.sections.length>m.sections.length){warn(lang,`${m.id}: sections ${x.sections&&x.sections.length} vs ${m.sections.length}`);}
    else m.sections.forEach((s,i)=>{const y=x.sections[i];if(!y){todo(lang,`${m.id} S${i} "${s.h}" not translated`);return;}const pres=(s.body.match(PRE)||[]).length,toks=(y[1].match(TOK)||[]).length;
      if(pres!==toks)warn(lang,`${m.id} S${i} "${s.h}": code blocks ${toks} vs ${pres}`);
      else if(tags(s.body)!==tags(y[1]))warn(lang,`${m.id} S${i} "${s.h}": tag structure differs\n   en: ${tags(s.body)}\n   ${lang}: ${tags(y[1])}`);
      else secOk++;});
    if(!x.quiz||x.quiz.length!==m.quiz.length)warn(lang,`${m.id}: quiz ${x.quiz&&x.quiz.length} vs ${m.quiz.length}`);
    (x.quiz||[]).forEach((y,i)=>{const q=m.quiz[i];if(!q)return;if(y[1].length!==q.o.length)warn(lang,`${m.id} Q${i}: options ${y[1].length} vs ${q.o.length}`);else qOk++;});
  }
  const cmp=(name,a,b)=>{if(!a)warn(lang,`${name} missing`);else if(a.length>b.length)warn(lang,`${name}: ${a.length} vs ${b.length}`);else if(a.length<b.length)todo(lang,`${name}: ${b.length-a.length} new item(s)`);};
  cmp('glossary',tr.glossary,r.GLOSSARY);cmp('checks',tr.checks,r.FRAMEWORK_CHECKS);cmp('path',tr.path,r.STUDY_PATH);cmp('exam',tr.exam,r.EXAM_BANK);cmp('lab',tr.lab,r.LAB);
  (tr.lab||[]).forEach((y,i)=>{if(y.length!==3||!y.every(Boolean))warn(lang,`lab ${i}: needs title, context and explanation`);});
  (tr.exam||[]).forEach((y,i)=>{const q=r.EXAM_BANK[i];if(q&&y[1].length!==q.o.length)warn(lang,`exam E${i}: options ${y[1].length} vs ${q.o.length}`);});
  if(!tr.tracks||Object.keys(tr.tracks).length!==r.TRACKS.length)warn(lang,'tracks incomplete');
  const miss=Object.keys(r.UI.en).filter(k=>!(k in (r.UI[lang]||{})));if(miss.length)warn(lang,'UI keys missing: '+miss.join(','));
  console.log(`${lang}: sections ${secOk}/${secAll}, quiz ${qOk}/${qAll}, exam ${(tr.exam||[]).length}/${r.EXAM_BANK.length}, glossary ${(tr.glossary||[]).length}/${r.GLOSSARY.length}`);
}
if(pending)console.log(`${pending} item(s) not translated yet (shown in English)`);
/* the study path must lead to every module, and only to pages that exist */
const pages=['quiz','flashcards','picker','exams','checklist','path','resources','career','lab'],linked=new Set(r.PATH_LINKS.flat());
if(r.PATH_LINKS.length!==r.STUDY_PATH.length)warn('en',`study path: ${r.PATH_LINKS.length} link lists for ${r.STUDY_PATH.length} steps`);
r.MODULES.forEach(m=>{if(!linked.has(m.id))warn('en',`study path never reaches module ${m.id}`);});
linked.forEach(id=>{if(!pages.includes(id)&&!r.MODULES.some(m=>m.id===id))warn('en',`study path links to unknown page ${id}`);});
r.LAB.forEach((l,i)=>{const n=l.code.split('\n').length;if(!l.bug.length||l.bug.some(b=>b<0||b>=n))warn('en',`lab ${i}: bug line outside the code`);if(!r.MODULES.some(m=>m.id===l.m))warn('en',`lab ${i}: unknown module ${l.m}`);});
/* the right answer must not give itself away by length: in no language may it be much longer than every wrong option,
   and it may be the longest one in at most a quarter of the questions (what chance gives with four options) */
const len=h=>h.replace(/<[^>]+>/g,'').replace(/&\w+;/g,'x').length,NAMES=5;
for(const lang of ['en','uk','pl','es']){
  const tr=r.TR[lang];let n=0,longest=0;
  const look=(id,q,o)=>{if(Array.isArray(q.a)||!o||o.length!==q.o.length)return;const right=len(o[q.a]),rest=Math.max(...o.filter((_,i)=>i!==q.a).map(len));n++;if(right>rest)longest++;
    if(right>rest*1.3&&right-rest>NAMES)warn(lang,`${id}: the right answer has ${right} characters, the longest wrong one only ${rest}`);};
  r.MODULES.forEach(m=>m.quiz.forEach((q,i)=>look(`${m.id} Q${i}`,q,lang==='en'?q.o:tr&&tr.modules[m.id]&&tr.modules[m.id].quiz[i]&&tr.modules[m.id].quiz[i][1])));
  r.EXAM_BANK.forEach((q,i)=>look(`exam E${i}`,q,lang==='en'?q.o:tr&&tr.exam[i]&&tr.exam[i][1]));
  if(longest>n/4)warn(lang,`the right answer is the longest option in ${longest} of ${n} questions`);
  console.log(`${lang}: right answer is the longest option in ${longest} of ${n} questions`);
}
console.log(problems?`${problems} problem(s)`:'ALL OK');
process.exitCode=problems?1:0;
