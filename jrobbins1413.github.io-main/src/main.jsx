import React,{useState,useEffect} from 'react';
import {createRoot} from 'react-dom/client';
import {icons} from 'lucide';
import {api} from './api.js';
import './index.css';
const TEAL='#2F7D4A', AMBER='#5B8C5A', BLUE='#3F9460';

/* ---------- Starting data: edit these to customize ---------- */
const SEED={
 courses:[
  {name:'Pre-Calculus',credits:4,when:'MWF 9:00–10:10',format:'In person',grade:'A-'},
  {name:'Intro to Computing',credits:3,when:'Tue/Thu 11:00–12:15',format:'Hybrid',grade:'A'},
  {name:'US History',credits:3,when:'Tue/Thu 2:00–3:15',format:'Online',grade:'B+'},
  {name:'Microeconomics',credits:3,when:'Mon/Wed 1:00–2:15',format:'In person',grade:'B'}],
 tasks:[
  {id:1,title:'Unit circle problem set',course:'Pre-Calculus',due:'2027-01-22',status:'To Do'},
  {id:2,title:'Python lab 1: variables',course:'Intro to Computing',due:'2027-01-25',status:'In Progress'},
  {id:3,title:'Supply and demand quiz',course:'Microeconomics',due:'2027-01-28',status:'To Do'},
  {id:4,title:'Reconstruction reading response',course:'US History',due:'2027-02-01',status:'To Do'}],
 projects:[
  {id:1,name:'LED and breadboard basics',needs:['LED','Resistor','Breadboard','Jumper wire','Battery','Push button'],col:'In Progress',priority:'High',tags:'Circuits',steps:[['Gather parts',true],['Light one LED with a resistor',true],['Series and parallel circuits',false],['Add a push button',false]]},
  {id:2,name:'Grade and unit converter CLI',needs:['Computer'],col:'Idea',priority:'Medium',tags:'Python, Math',steps:[['Plan menu',false],['Convert units',false],['Weighted grades',false]]},
  {id:3,name:'Trig and unit circle visualizer',needs:['Computer'],col:'Idea',priority:'Medium',tags:'Math, Python',steps:[['Draw circle',false],['Animate angle',false],['Plot sine wave',false]]}],
 goals:[
  {id:1,name:'Finish spring with a 3.5 GPA',type:'Academic',pct:0,auto:'gpa',target:3.5},
  {id:2,name:'Run a 5K without stopping',type:'Fitness',pct:55},
  {id:3,name:'Build three circuit projects',type:'Project',pct:0,auto:'projects',target:3,tag:'Circuits'}],
 journal:[true,true,false,false,false,false,false],
 info:{name:'EE Student',start:'2027-01-11',end:'2027-05-07',week:'',earned:18,total:128,studied:11,studyGoal:18,gpa:3.4,weight:'',height:'',brightspace:'https://www.d2l.com',notebook:'https://notebooklm.google.com'},
 chat:[],
 notes:[],
 memoryOn:true,
 supplies:[],
 denied:[],
 completed:[]
};
const IDEAS=[
 ['Voltage divider explorer','Circuits, Math',['Calculate the ratio','Build it','Compare meter readings'],['Resistor','Breadboard','Battery','Multimeter']],
 ['Resistor color code decoder','Python, Circuits',['Map colors','Parse bands','Test with real resistors'],['Computer','Resistor']],
 ['Arduino night light','Circuits, C++',['Wire a photoresistor','Read the analog value','Switch the LED'],['Arduino','Photoresistor','LED','Resistor']],
 ['555 timer blinker','Circuits',['Read the datasheet','Wire astable mode','Change the blink rate'],['555 timer','LED','Resistor','Capacitor','Breadboard']]];

/* ---------- Helpers and shared components ---------- */
const KEY='ee-command-center-v1';
const load=()=>{try{const x={...SEED,...JSON.parse(localStorage.getItem(KEY))};return {...x,info:{...SEED.info,...x.info},projects:x.projects.map(p=>({needs:SEED.projects.find(s=>s.name===p.name)?.needs,difficulty:'Medium',...p})),goals:x.goals.map(g=>({...SEED.goals.find(s=>s.id===g.id&&s.name===g.name),...g}))}}catch{return SEED}};
const goalPct=(g,d)=>{let v=g.pct;
 if(g.auto==='gpa')v=100*d.info.gpa/(g.target||4);
 if(g.auto==='credits')v=100*d.info.earned/(g.target||d.info.total);
 if(g.auto==='projects'){const n=g.target||1;v=d.projects.filter(p=>!g.tag||p.tags.includes(g.tag)).map(p=>p.col==='Completed'?100:done(p)).sort((a,b)=>b-a).slice(0,n).reduce((a,b)=>a+b,0)/n}
 return Math.max(0,Math.min(100,Math.round(v)||0))};
const Icon=({n,s=18})=>{const d=icons[n]||[];const kids=d[0]==='svg'?d[2]:d;
 return <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{kids.map(([T,a],i)=><T key={i} {...a}/>)}</svg>};
const Card=({title,right,children,className=''})=><section className={'bg-[#141414] rounded-lg p-5 '+className}>
 {title&&<div className="flex justify-between items-center mb-4 gap-2"><h2 className="font-semibold">{title}</h2>{right}</div>}{children}</section>;
const Btn=({children,...p})=><button {...p} className="bg-[#222] rounded px-3 py-1.5 text-sm text-neutral-200 hover:bg-[#2C2C2C] disabled:opacity-50">{children}</button>;
const Bar=({v,c=TEAL})=><div className="h-2 bg-[#262626] rounded-sm overflow-hidden"><div style={{width:Math.min(100,v)+'%',background:c,height:'100%'}}/></div>;
const Ring=({v,label,sub,c=TEAL,zone})=><div className="flex flex-col items-center text-center min-w-0">
 <svg viewBox="0 0 100 100" className="w-full max-w-[8rem]"><circle cx="50" cy="50" r="43" fill="none" stroke="#262626" strokeWidth="8"/>
 <circle cx="50" cy="50" r="43" fill="none" stroke={c} strokeWidth="8" pathLength="100" strokeDasharray={`${Math.min(100,v)} 100`} transform="rotate(-90 50 50)"/>
 {zone&&<circle cx="50" cy="50" r="48.5" fill="none" stroke="#fff" strokeWidth="2.5" pathLength="100" strokeDasharray={`${zone[1]-zone[0]} 100`} strokeDashoffset={-zone[0]} transform="rotate(-90 50 50)"/>}
 <text x="50" y="57" textAnchor="middle" fill="#fff" fontSize="21" fontWeight="600">{Math.round(v)}%</text></svg>
 <div className="mt-2 text-sm">{label}</div><div className="text-xs text-neutral-400">{sub}</div></div>;
const light=(v,low,high)=>v<low?'#C2453D':v<high?'#D6A833':'#2F9E57';
const strainTarget=r=>r<34?[20,40]:r<67?[40,60]:[60,80];
const done=p=>p.steps.length?100*p.steps.filter(s=>s[1]).length/p.steps.length:0;
const edit=(list,id,patch)=>list.map(x=>x.id===id?{...x,...patch}:x);
const COURSES=d=>d.courses.map(c=>c.name);
const memoryOf=d=>d.memoryOn===false?[]:(d.notes||[]);

/* ---------- Overview ---------- */
function Overview({d,set,go}){
 const i=d.info, p=d.projects.find(x=>x.col==='In Progress');
 const due=[...d.tasks].sort((a,b)=>a.due.localeCompare(b.due)).slice(0,6);
 return <>
  <Card><div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
   <Ring v={semesterPct(i)} label="Semester progress" sub={i.start+' to '+i.end} c={BLUE}/>
   <Ring v={100*i.earned/i.total} label="EE degree credits" sub={`${i.earned} of ${i.total}`}/>
   <Ring v={100*i.studied/i.studyGoal} label="Weekly study goal" sub={`${i.studied} of ${i.studyGoal} hours`} c={AMBER}/>
   <Ring v={72} label="Recovery" sub="Placeholder" c={light(72,34,67)}/></div></Card>
  <div className="grid md:grid-cols-2 gap-4">
   <Card title="Upcoming deadlines">{due.map(t=><label key={t.id} className="flex gap-3 py-2 border-b border-[#262626] text-sm">
     <input type="checkbox" checked={t.status==='Done'} onChange={e=>set('tasks',edit(d.tasks,t.id,{status:e.target.checked?'Done':'To Do'}))}/>
     <span className={'flex-1 '+(t.status==='Done'?'line-through text-neutral-500':'')}>{t.title}<span className="block text-xs text-neutral-300">{t.course}</span></span>
     <span className="text-neutral-400">{t.due.slice(5)}</span></label>)}</Card>
   <Card title="Active EE project" right={<Btn onClick={()=>go('Projects')}>Open board</Btn>}>
    {p?<><p className="mb-1">{p.name}</p><p className="text-sm text-neutral-400 mb-3">Next: {p.steps.find(s=>!s[1])?.[0]||'All milestones done'}</p><Bar v={done(p)}/></>:<p className="text-sm text-neutral-400">Move a project to In Progress to see it here.</p>}</Card>
  </div>
  <Card title="Weekly check-in"><div className="grid grid-cols-7 gap-2">{['Mon','Tue','Wed','Thu','Fri','Sat','Sun'].map((day,k)=>
   <button key={day} aria-pressed={d.journal[k]} onClick={()=>set('journal',d.journal.map((v,j)=>j===k?!v:v))} className="flex flex-col items-center gap-2 text-xs text-neutral-400">
    <span className={'w-9 h-9 rounded-full border flex items-center justify-center '+(d.journal[k]?'bg-[#2F7D4A] border-[#2F7D4A] text-white':'border-[#262626]')}>{d.journal[k]&&<Icon n="Check"/>}</span>{day}</button>)}</div></Card>
 </>;
}

const weekKey=()=>{const n=new Date();n.setDate(n.getDate()-(n.getDay()+6)%7);return n.getFullYear()+'-'+(n.getMonth()+1)+'-'+n.getDate()};
// New Monday: clear the check-in dots and study hours.
const newWeek=x=>{const week=weekKey();if(x.info.week===week)return x;return {...x,journal:x.info.week?x.journal.map(()=>false):x.journal,info:{...x.info,week,studied:x.info.week?0:x.info.studied}}};
const semesterPct=i=>{const a=Date.parse(i.start+'T00:00'),b=Date.parse(i.end+'T23:59');return b>a?Math.max(0,Math.min(100,100*(Date.now()-a)/(b-a))):0};
/* ---------- Class boxes ---------- */
const shrink=file=>new Promise((ok,no)=>{const r=new FileReader(),img=new Image();
 r.onload=()=>{img.src=r.result};r.onerror=img.onerror=no;
 img.onload=()=>{const k=Math.min(1,800/img.width),c=document.createElement('canvas');c.width=img.width*k;c.height=img.height*k;c.getContext('2d').drawImage(img,0,0,c.width,c.height);ok(c.toDataURL('image/jpeg',.72))};
 r.readAsDataURL(file)});
function ClassBox({c,d,setD,onAdd}){
 const [bad,setBad]=useState(''),[sure,setSure]=useState(false),[menu,setMenu]=useState(false);
 const up=patch=>setD(x=>({...x,courses:x.courses.map(o=>o.name===c.name?{...o,...patch}:o)}));
 const rename=e=>{const name=e.target.value.trim();if(!name||d.courses.some(o=>o.name===name)){e.target.value=c.name;return}
  setD(x=>({...x,courses:x.courses.map(o=>o.name===c.name?{...o,name}:o),tasks:x.tasks.map(t=>t.course===c.name?{...t,course:name}:t)}))};
 const pick=async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;try{up({img:await shrink(f)});setBad('');setMenu(false)}catch{setBad('That image could not be read. Try a JPG or PNG.')}};
 const mine=d.tasks.filter(t=>t.course===c.name),todo=mine.filter(t=>t.status!=='Done'),fin=mine.filter(t=>t.status==='Done');
 const row=t=><label key={t.id} className="flex gap-2 text-sm py-1"><input type="checkbox" checked={t.status==='Done'} onChange={e=>setD(x=>({...x,tasks:edit(x.tasks,t.id,{status:e.target.checked?'Done':'To Do'})}))}/><span className={'flex-1 '+(t.status==='Done'?'line-through text-neutral-500':'')}>{t.title}</span><span className="text-neutral-500">{t.due.slice(5)}</span></label>;
 const field=(k,label)=><label className="text-xs text-neutral-500 flex flex-col gap-1">{label}<input value={c[k]||''} onChange={e=>up({[k]:e.target.value})}/></label>;
 return <section className="bg-[#141414] rounded-lg overflow-hidden flex flex-col">
  <div className="relative h-40 bg-cover bg-center" style={{backgroundImage:c.img?`url(${c.img})`:'linear-gradient(135deg,#1E3A2A,#141414)'}}>
   <button aria-label="Edit class image" aria-expanded={menu} onClick={()=>setMenu(!menu)} className="absolute top-2 right-2 p-1 text-white" style={{filter:'drop-shadow(0 1px 2px rgba(0,0,0,.9))'}}><Icon n="Pencil" s={16}/></button>
   {menu&&<div className="absolute top-9 right-2 bg-[#141414] rounded p-1 text-xs flex flex-col shadow-lg"><label className="px-2 py-1 rounded cursor-pointer hover:bg-[#222]">{c.img?'Change image':'Add image'}<input type="file" accept="image/*" className="sr-only" onChange={pick}/></label>{c.img&&<button className="px-2 py-1 rounded text-left hover:bg-[#222]" onClick={()=>{up({img:''});setMenu(false)}}>Remove image</button>}</div>}</div>
  <div className="p-4 space-y-3"><input key={c.name} aria-label="Class name" defaultValue={c.name} onBlur={rename} className="text-lg font-semibold w-full"/>{bad&&<p className="text-xs text-neutral-300">{bad}</p>}
   <div className="grid grid-cols-3 gap-2">{field('grade','Grade')}{field('credits','Credits')}{field('format','Format')}</div>
   {field('when','Schedule')}{field('room','Room')}
   <label className="text-xs text-neutral-500 flex flex-col gap-1">Notes<textarea rows="2" value={c.notes||''} onChange={e=>up({notes:e.target.value})}/></label>
   <Bar v={mine.length?100*fin.length/mine.length:0}/>
   <div><h3 className="text-sm font-semibold">To do ({todo.length})</h3>{todo.map(row)}</div>
   <details><summary className="text-sm cursor-pointer">Done ({fin.length})</summary>{fin.map(row)}</details>
   <div className="flex flex-wrap gap-3 items-center text-sm"><Btn onClick={onAdd}>+ Assignment</Btn><a className="underline" href={d.info.notebook} target="_blank" rel="noreferrer">Notebook</a><a className="underline" href={d.info.brightspace} target="_blank" rel="noreferrer">Brightspace</a>
    <button className="ml-auto text-neutral-500" onClick={()=>sure?setD(x=>({...x,courses:x.courses.filter(o=>o.name!==c.name)})):setSure(true)}>{sure?'Click again to remove':'Remove class'}</button></div></div></section>;
}

/* ---------- Schoolwork ---------- */
function School({d,set,setD}){
 const [filter,setFilter]=useState('All'),[form,setForm]=useState(null);
 const save=()=>{if(!form.title.trim()||!form.due)return;set('tasks',[...d.tasks,{...form,id:Date.now()}]);setForm(null)};
 const F=(k)=>({value:form[k],onChange:e=>setForm({...form,[k]:e.target.value})});
 return <>
  <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-4 items-start">{d.courses.map(c=><ClassBox key={c.name} c={c} d={d} setD={setD} onAdd={()=>setForm({title:'',course:c.name,due:'',status:'To Do'})}/>)}</div>
  <div><Btn onClick={()=>setD(x=>{let n=1;while(x.courses.some(c=>c.name==='New class '+n))n++;return {...x,courses:[...x.courses,{name:'New class '+n,credits:3,when:'',format:'',grade:''}]}})}>+ Add class</Btn></div>
  <a className="underline text-sm self-start" href="https://calendar.google.com" target="_blank" rel="noreferrer">Open Google Calendar</a>
  <Card title="Tasks and deadlines" right={<Btn onClick={()=>setForm({title:'',course:COURSES(d)[0],due:'',status:'To Do'})}>+ Add Assignment</Btn>}>
   <div className="flex gap-2 mb-3 flex-wrap">{['All','To Do','In Progress','Done'].map(f=><button key={f} onClick={()=>setFilter(f)} className={'px-3 py-1 rounded text-sm '+(filter===f?'bg-[#262626]':'text-neutral-400')}>{f}</button>)}</div>
   {d.tasks.filter(t=>filter==='All'||t.status===filter).map(t=><div key={t.id} className="flex gap-3 items-center py-2 border-t border-[#262626] text-sm">
    <span className="flex-1">{t.title}<span className="block text-xs text-neutral-400">{t.course}, due {t.due}</span></span>
    {t.due&&<a className="underline text-neutral-300" target="_blank" rel="noreferrer" href={'https://calendar.google.com/calendar/render?action=TEMPLATE&text='+encodeURIComponent(t.title+' ('+t.course+')')+'&dates='+t.due.replace(/-/g,'')+'/'+new Date(Date.parse(t.due)+864e5).toISOString().slice(0,10).replace(/-/g,'')}>Add to calendar</a>}
    <select value={t.status} onChange={e=>set('tasks',edit(d.tasks,t.id,{status:e.target.value}))}>{['To Do','In Progress','Done'].map(s=><option key={s}>{s}</option>)}</select>
    <button aria-label="Delete task" onClick={()=>set('tasks',d.tasks.filter(x=>x.id!==t.id))} className="text-neutral-500"><Icon n="Trash2"/></button></div>)}
  </Card>
  {form&&<div className="fixed inset-0 bg-black/70 flex items-center justify-center p-4 z-20"><Card title="New assignment" className="w-96">
   <div className="flex flex-col gap-3"><input autoFocus placeholder="Assignment name" {...F('title')}/><select {...F('course')}>{COURSES(d).map(c=><option key={c}>{c}</option>)}</select><input type="date" aria-label="Due date" {...F('due')}/>
   <div className="flex gap-2 justify-end"><Btn onClick={()=>setForm(null)}>Cancel</Btn><Btn onClick={save}>Add assignment</Btn></div></div></Card></div>}
 </>;
}

/* ---------- Projects ---------- */
const have=(d,n)=>{const k=n.toLowerCase().replace(/s$/,'');return d.supplies.some(s=>{const m=s.name.toLowerCase().replace(/s$/,'');return s.qty>0&&(m.includes(k)||k.includes(m))})};
const sameName=(a,b)=>String(a).trim().toLowerCase()===String(b).trim().toLowerCase();
const SHAPE='{"name":"","tags":"comma, separated","difficulty":"Easy|Medium|Hard","priority":"Low|Medium|High","needs":["short part name"],"steps":[""]}';
const remember=(list=[],name)=>list.some(x=>sameName(x,name))?list:[...list,name].slice(-50);
const forget=(list=[],name)=>list.filter(x=>!sameName(x,name));
const fromIdea=([name,tags,steps,needs])=>({name,tags,steps,needs});
function Projects({d,set,setD}){
 const finished=[...new Set([...(d.completed||[]),...d.projects.filter(p=>p.col==='Completed').map(p=>p.name)])],mem=memoryOf(d);
 const blocked=name=>[...(d.denied||[]),...d.projects.map(p=>p.name)].some(x=>sameName(x,name));
 const [idea,setIdea]=useState(()=>fromIdea(IDEAS.find(i=>!blocked(i[0]))||IDEAS[0]));
 const [seen,setSeen]=useState([]),[name,setName]=useState(''),[busy,setBusy]=useState(null),[err,setErr]=useState('');
 const added=d.projects.some(p=>sameName(p.name,idea.name)), isDenied=(d.denied||[]).some(x=>sameName(x,idea.name));
 const up=(id,patch)=>setD(x=>({...x,projects:edit(x.projects,id,patch)}));
 const add=(name,tags,steps,needs=[])=>setD(x=>({...x,denied:forget(x.denied,name),projects:[...x.projects,{id:Date.now(),name,tags,col:'Idea',priority:'Medium',difficulty:'Medium',needs,steps:steps.map(s=>[s,false])}]}));
 const deny=name=>setD(x=>({...x,denied:remember(x.denied,name)}));
 const context=()=>`Student courses: ${COURSES(d).join(', ')}. Supplies owned: ${d.supplies.map(s=>s.qty+' x '+s.name).join(', ')||'none listed'}. Current projects: ${d.projects.map(p=>p.name+' ('+p.col+')').join(', ')||'none'}. Completed projects: ${finished.join(', ')||'none yet'}. Projects the student rejected: ${(d.denied||[]).join(', ')||'none'}.${mem.length?' Lasting facts the student asked the AI chat to remember: '+mem.join('; ')+'.':''}`;
 const rules=`Never suggest anything already listed above, or anything nearly identical to it. Avoid the themes of rejected projects. Build on the skills from completed projects so the next one is a step harder and moves the student forward. Prefer parts the student already owns.`;
 const run=async(id,fn)=>{setBusy(id);setErr('');try{await fn()}catch(e){setErr(e.message||'The AI request failed. Try again.')}setBusy(null)};
 const select=p=>run(p.id,async()=>{const r=await askAI(`${context()} The student selected the project "${p.name}". Milestones: ${p.steps.map(s=>s[0]).join('; ')}. Explain it in under 120 words and decide its priority for this student. Reply with JSON only: {"explanation":"","priority":"Low|Medium|High","difficulty":"Easy|Medium|Hard","needs":["short part name"]}`);
  up(p.id,{col:'In Progress',info:r.explanation,priority:r.priority||p.priority,difficulty:r.difficulty||p.difficulty,...(!p.needs?.length&&{needs:r.needs||[]})})});
 const regen=p=>run(p.id,async()=>{const r=await askAI(`${context()} The student rejected "${p.name}". Suggest one new electrical engineering project to replace it. ${rules} Reply with JSON only: ${SHAPE}`);
  if(!r.name)throw new Error('The AI did not suggest a project. Try again.');
  setD(x=>({...x,denied:remember(x.denied,p.name),projects:edit(x.projects,p.id,{name:r.name,tags:r.tags||'Circuits',difficulty:r.difficulty,priority:r.priority,needs:r.needs||[],steps:(r.steps||[]).map(s=>[s,false]),info:''})}))});
 const another=()=>run('suggest',async()=>{const skipped=[...seen,idea.name];setSeen(skipped);
  try{const r=await askAI(`${context()} Already shown this session and skipped: ${skipped.join(', ')}. Recommend the single best next electrical engineering project for this student. ${rules} Reply with JSON only: ${SHAPE}`);
   if(!r.name||blocked(r.name)||skipped.some(x=>sameName(x,r.name)))throw new Error('The AI repeated a project. Try again.');
   setIdea({name:r.name,tags:r.tags||'Circuits',steps:r.steps?.length?r.steps:['Plan','Build','Test'],needs:r.needs||[]});
  }catch(e){const next=IDEAS.find(i=>!blocked(i[0])&&!skipped.some(x=>sameName(x,i[0])));if(next){setIdea(fromIdea(next));setErr((e.message||'The AI request failed.')+' Showing a built-in idea instead.');return}throw e}});
 const toggle=(p,k)=>{const steps=p.steps.map((s,j)=>j===k?[s[0],!s[1]]:s),complete=steps.every(s=>s[1]);
  setD(x=>({...x,completed:complete?remember(x.completed,p.name):forget(x.completed,p.name),projects:edit(x.projects,p.id,{steps,col:complete?'Completed':'In Progress'})}))};
 const remove=p=>setD(x=>({...x,projects:x.projects.filter(o=>o.id!==p.id),...(p.col==='Idea'&&{denied:remember(x.denied,p.name)}),...(p.col==='Completed'&&{completed:remember(x.completed,p.name)})}));
 return <>
  <Card title="Recommend next project" right={<Btn disabled={busy!==null} onClick={another}>{busy==='suggest'?'Thinking…':'Suggest another'}</Btn>}>
   <div className="flex justify-between items-center gap-4 flex-wrap"><div>{idea.name}<div className="text-sm text-neutral-400">{idea.tags}. Parts: {idea.needs.filter(x=>have(d,x)).length}/{idea.needs.length}</div></div>
   <div className="flex gap-2"><Btn disabled={added} onClick={()=>add(idea.name,idea.tags,idea.steps,idea.needs)}>{added?'On your board':'Add to board'}</Btn>
   {!added&&<Btn disabled={isDenied||busy!==null} onClick={()=>{deny(idea.name);another()}}>Not interested</Btn>}</div></div>
   {(finished.length>0||(d.denied||[]).length>0||mem.length>0)&&<p className="text-xs text-neutral-500 mt-3">Suggestions use {finished.length} completed and {(d.denied||[]).length} rejected projects{mem.length>0&&<> and {mem.length} AI memory {mem.length===1?'note':'notes'}</>}.{(d.denied||[]).length>0&&<> <button className="underline" onClick={()=>set('denied',[])}>Clear rejected list</button></>}</p>}</Card>
  <div className="flex gap-2"><input className="w-72" placeholder="Your own project name" value={name} onChange={e=>setName(e.target.value)}/><Btn onClick={()=>{if(name.trim()){add(name.trim(),'Circuits',['Plan','Build','Test']);setName('')}}}>Add project</Btn></div>
  {err&&<p className="text-sm text-neutral-300">{err}</p>}
  <div className="grid md:grid-cols-3 gap-4 items-start">{['Idea','In Progress','Completed','Saved'].map(col=><div key={col} className="space-y-3"><h2 className="font-semibold">{col==='Saved'?'Saved for later':col}</h2>
   {d.projects.filter(p=>p.col===col).map(p=><Card key={p.id}><p className="font-medium">{p.name}</p>
    <div className="flex gap-2 flex-wrap my-2 text-xs">{p.tags.split(', ').map(t=><span key={t} className="bg-[#222] rounded px-2 py-0.5">{t}</span>)}</div>
    <p className="text-xs text-neutral-400 mb-2">{p.priority} priority · {p.difficulty||'Medium'} difficulty · Supplies {(p.needs||[]).filter(x=>have(d,x)).length}/{(p.needs||[]).length}</p>
    {!!p.needs?.length&&<p className="text-xs text-neutral-500 mb-2">{p.needs.map(x=>(have(d,x)?'✓ ':'○ ')+x).join(', ')}</p>}
    <Bar v={done(p)}/>{p.info&&<p className="text-sm text-neutral-300 mt-2">{p.info}</p>}
    <div className="my-3 space-y-1">{p.steps.map(([s,v],k)=><label key={k} className="flex gap-2 text-sm"><input type="checkbox" checked={v} onChange={()=>toggle(p,k)}/>{s}</label>)}</div>
    <div className="flex gap-2 flex-wrap items-center">{(col==='Idea'||col==='Saved')&&<><Btn disabled={busy!==null} onClick={()=>select(p)}>{busy===p.id?'Thinking…':'Select'}</Btn><Btn disabled={busy!==null} onClick={()=>regen(p)}>Regenerate</Btn>{col==='Idea'&&<Btn onClick={()=>up(p.id,{col:'Saved'})}>Save for later</Btn>}</>}
     <button className="ml-auto text-sm text-neutral-500" onClick={()=>remove(p)}>{col==='Idea'?'Deny':'Delete'}</button></div></Card>)}</div>)}</div>
 </>;
}

const askAI=prompt=>api('/api/supplies',{prompt},true);
/* ---------- Supplies: inventory and project ideas ---------- */
const STORES=[['Google Shopping','https://www.google.com/search?tbm=shop&q='],['Amazon','https://www.amazon.com/s?k='],['DigiKey','https://www.digikey.com/en/products/result?keywords=']];
function Supplies({d,set}){
 const [name,setName]=useState(''),[qty,setQty]=useState(1),[budget,setBudget]=useState(20),[busy,setBusy]=useState(false),[ideas,setIdeas]=useState([]),[msg,setMsg]=useState('');
 const add=()=>{if(!name.trim())return;set('supplies',[...d.supplies,{id:Date.now(),name:name.trim(),qty}]);setName('');setQty(1)};
 const suggest=async max=>{setBusy(true);setMsg('');setIdeas([]);
  try{const out=await askAI(`Suggest 3 beginner to intermediate electrical engineering projects for a student.
Supplies owned: ${JSON.stringify(d.supplies.map(s=>s.qty+' x '+s.name))}
Courses: ${COURSES(d).join(', ')}
${max?`The student can spend up to $${max} total per project on new parts.`:'Use ONLY the supplies owned. "buy" must be empty. Return fewer projects, or none, if the supplies are not enough.'}
Reply with JSON only: {"projects":[{"name":"","why":"","difficulty":"Easy|Medium|Hard","priority":"Low|Medium|High","needs":["every part required, owned or not"],"steps":[""],"buy":[{"part":"specific part name","price":0}]}]}. price is your rough US dollar estimate.`);
   const found=(out.projects||[]).filter(p=>!max||(p.buy||[]).reduce((a,b)=>a+(+b.price||0),0)<=max);
   setIdeas(found);if(!found.length)setMsg('No project fits yet. Add supplies or raise the budget.');
  }catch(e){setMsg(e.message||'Could not get ideas. Try again.')}
  setBusy(false)};
 return <>
  <Card title="My supplies"><div className="flex gap-2 mb-3"><input className="flex-1" placeholder="Part, e.g. 220 ohm resistor" value={name} onChange={e=>setName(e.target.value)} onKeyDown={e=>e.key==='Enter'&&add()}/><input type="number" min="1" aria-label="Quantity" className="w-20" value={qty} onChange={e=>setQty(+e.target.value)}/><Btn onClick={add}>Add supply</Btn></div>
   {!d.supplies.length&&<p className="text-sm text-neutral-400">Nothing listed yet. Add what you have, or tell the AI chat.</p>}
   {d.supplies.map(s=><div key={s.id} className="flex gap-3 items-center py-2 text-sm"><span className="flex-1">{s.name}</span><input type="number" min="0" aria-label={s.name+' quantity'} className="w-20" value={s.qty} onChange={e=>set('supplies',edit(d.supplies,s.id,{qty:+e.target.value}))}/><button aria-label={'Delete '+s.name} className="text-neutral-500" onClick={()=>set('supplies',d.supplies.filter(x=>x.id!==s.id))}><Icon n="Trash2"/></button></div>)}</Card>
  <Card title="Find a project"><div className="flex gap-2 flex-wrap items-center"><Btn disabled={busy||!d.supplies.length} onClick={()=>suggest(0)}>Use what I have</Btn><span className="text-sm text-neutral-400 ml-3">Budget $</span><input type="number" min="1" aria-label="Budget in dollars" className="w-24" value={budget} onChange={e=>setBudget(+e.target.value)}/><Btn disabled={busy||budget<=0} onClick={()=>suggest(budget)}>Include new parts</Btn></div>
   <p className="mt-3 text-sm text-neutral-400">{busy?'Thinking…':msg}</p></Card>
  {ideas.map(p=><Card key={p.name} title={p.name} right={<Btn disabled={d.projects.some(x=>x.name===p.name)} onClick={()=>set('projects',[...d.projects,{id:Date.now(),name:p.name,tags:'Circuits',col:'Idea',priority:p.priority||'Medium',difficulty:p.difficulty,needs:p.needs||[],steps:(p.steps||[]).map(s=>[s,false])}])}>{d.projects.some(x=>x.name===p.name)?'On your board':'Add to board'}</Btn>}>
   <p className="text-sm text-neutral-400">{p.why}</p>
   {p.buy?.map(b=><div key={b.part} className="flex flex-wrap gap-3 mt-2 text-sm"><span className="flex-1">{b.part}, about ${b.price}</span>{STORES.map(([n,u])=><a key={n} className="underline text-neutral-300" href={u+encodeURIComponent(b.part)} target="_blank" rel="noreferrer">{n}</a>)}</div>)}</Card>)}
 </>;
}

/* ---------- AI chat: Claude reads the dashboard and updates it with these tools ---------- */
const S={type:'string'}, N={type:'number'};
const obj=(properties,required)=>({type:'object',properties,required});
const same=(a,b)=>a.toLowerCase()===String(b).toLowerCase();
const clamp=v=>Math.max(0,Math.min(100,v));
function makeTools(start,setD,log){
 let cur=start;
 const apply=(fn,label)=>{cur=fn(cur);setD(fn);log.push(label);return 'Proposed; waiting for the student to approve'};
 const find=(k,f,v)=>{const x=cur[k].find(i=>same(i[f],v));if(!x)throw new Error('No match for '+v);return x};
 const tool=(name,description,props,req,execute)=>({name,description,inputSchema:obj(props,req),execute});
 return [
  tool('save_goal','Add a goal, or update the one with this exact name. Set auto to gpa, credits or projects (with target) when progress can be computed from the dashboard. Otherwise set auto to none and estimate pct 0-100 from what the student reports.',{name:S,type:{type:'string',enum:['Academic','Fitness','Project']},pct:N,auto:{type:'string',enum:['none','gpa','credits','projects']},target:N},['name'],({name,type,pct,auto,target})=>
   apply(x=>{const g=x.goals.find(g=>same(g.name,name)),patch={...(type&&{type}),...(pct!=null&&{pct:clamp(pct)}),...(auto&&{auto}),...(target!=null&&{target})};
    return {...x,goals:g?edit(x.goals,g.id,patch):[...x.goals,{id:Date.now()+Math.random(),name,type:'Academic',pct:0,...patch}]}},'Goal: '+name+(pct!=null?' at '+clamp(pct)+'%':''))),
  tool('save_task','Add an assignment, or update the one with this exact title. due is YYYY-MM-DD.',{title:S,course:S,due:S,status:{type:'string',enum:['To Do','In Progress','Done']}},['title'],({title,...p})=>
   apply(x=>{const t=x.tasks.find(t=>same(t.title,title));
    return {...x,tasks:t?edit(x.tasks,t.id,p):[...x.tasks,{id:Date.now()+Math.random(),title,course:'General',due:'',status:'To Do',...p}]}},'Task: '+title)),
  tool('set_numbers','Set totals: studied (hours this week), gpa, earned (credits), studyGoal.',{studied:N,gpa:N,earned:N,studyGoal:N},[],p=>
   apply(x=>({...x,info:{...x.info,...p}}),'Updated '+Object.keys(p).join(', '))),
  tool('complete_step','Tick a milestone on a project.',{project:S,step:S},['project','step'],({project,step})=>{const p=find('projects','name',project);
   if(!p.steps.some(s=>same(s[0],step)))throw new Error('No such step');
   return apply(x=>({...x,projects:x.projects.map(q=>q.id===p.id?{...q,col:q.col==='Idea'?'In Progress':q.col,steps:q.steps.map(s=>same(s[0],step)?[s[0],true]:s)}:q)}),'Completed: '+step)}),
  tool('add_project','Add a new project idea with milestones.',{name:S,tags:S,steps:{type:'array',items:S}},['name','steps'],({name,tags='Circuits',steps})=>
   apply(x=>({...x,projects:[...x.projects,{id:Date.now(),name,tags,col:'Idea',priority:'Medium',steps:steps.map(s=>[s,false])}]}),'Project: '+name)),
  tool('save_supply','Set how many of a part the student owns. qty 0 removes it.',{name:S,qty:N},['name','qty'],({name,qty})=>
   apply(x=>{const rest=x.supplies.filter(s=>!same(s.name,name));return {...x,supplies:qty>0?[...rest,{id:Date.now()+Math.random(),name,qty}]:rest}},'Supply: '+qty+' x '+name)),
  tool('save_course','Add a course or update it by name.',{name:S,credits:N,when:S,format:S,grade:S},['name'],({name,...p})=>
   apply(x=>{const has=x.courses.some(c=>same(c.name,name));return {...x,courses:has?x.courses.map(c=>same(c.name,name)?{...c,...p}:c):[...x.courses,{name,credits:3,when:'',format:'',grade:'',...p}]}},'Course: '+name+' '+JSON.stringify(p))),
  tool('set_body','Set the student weight or height, as text with units.',{weight:S,height:S},[],p=>apply(x=>({...x,info:{...x.info,...p}}),'Body: '+Object.values(p).join(', '))),
  tool('delete_item','Delete one item by its exact name or title.',{list:{type:'string',enum:['courses','tasks','goals','projects','supplies']},name:S},['list','name'],({list,name})=>{const f=list==='tasks'?'title':'name';find(list,f,name);
   return apply(x=>({...x,[list]:x[list].filter(i=>!same(i[f],name))}),'Delete from '+list+': '+name)}),
  tool('remember','Save a lasting fact about the student for later chats.',{fact:S},['fact'],({fact})=>apply(x=>({...x,notes:[...x.notes,fact].slice(-30)}),'Noted: '+fact))];
}
function Chat({d,set,setD}){
 const [q,setQ]=useState(''),[ask,setAsk]=useState(null),[busy,setBusy]=useState(false);
 const push=m=>setD(x=>({...x,chat:[...x.chat,m].slice(-60)}));
 const send=async text=>{if(!text.trim()||busy)return;setBusy(true);setQ('');push({me:true,text});const log=[],pending=[];setAsk(null);
  try{const {chat,memoryOn,...data}={...d,notes:memoryOf(d),courses:d.courses.map(({img,...c})=>c),goals:d.goals.map(g=>({...g,pct:goalPct(g,d)}))};
   const tools=makeTools(d,f=>pending.push(f),log).filter(t=>memoryOn!==false||t.name!=='remember');
   const res=await api('/api/chat',{message:text,data,history:chat.slice(-10),tools:tools.map(({execute,...t})=>t)},true);
   for(const a of res.actions||[]){try{tools.find(t=>t.name===a.name)?.execute(a.args||{})}catch(e){log.push('Could not save: '+e.message)}}
   push({me:false,text:String(res.reply||'Done.')});
  }catch(e){push({me:false,text:e.message})}
  if(pending.length)setAsk({fns:pending,log});setBusy(false)};
 const msgs=d.chat.filter(m=>!m.text.startsWith('Hi! Ask me about classes'));
 return <Card title="AI chat" right={<Btn onClick={()=>set('chat',[])}>Clear chat</Btn>} className="max-w-3xl w-full mx-auto">
  <div className="h-[55vh] overflow-y-auto flex flex-col-reverse"><div className="space-y-4">
   <p className="text-sm text-neutral-400">Tell me what you did or what’s coming up, and I’ll update your dashboard. For example: “I studied 2 hours of Pre-Calc.” What I remember about you is managed in Settings.</p>
   {msgs.map((m,i)=><div key={i} className={'max-w-[80%] text-sm '+(m.me?'ml-auto w-fit bg-[#222] rounded-lg p-3':'')}><p className="whitespace-pre-line">{m.text}</p>{m.log?.map((l,j)=><p key={j} className="text-xs text-neutral-500 mt-1">✓ {l}</p>)}</div>)}
   {busy&&<p className="text-sm whitespace-pre-line text-neutral-400">Thinking…</p>}</div></div>
  {ask&&<div className="bg-[#1C1C1C] rounded p-3 mt-3 text-sm"><p>Apply these changes?</p>{ask.log.map((l,i)=><p key={i} className="text-neutral-400">{l}</p>)}<div className="flex gap-2 mt-2"><Btn onClick={()=>{ask.fns.forEach(f=>setD(f));push({me:false,text:'Saved.',log:ask.log});setAsk(null)}}>Apply</Btn><Btn onClick={()=>setAsk(null)}>Cancel</Btn></div></div>}
  <div className="flex gap-2 flex-wrap my-3">{['Break down my week','Suggest a weekend EE project','Quiz me on Pre-Calculus'].map(c=><Btn key={c} disabled={busy} onClick={()=>send(c)}>{c}</Btn>)}</div>
  <div className="flex gap-2"><input className="flex-1" placeholder="What did you get done?" value={q} onChange={e=>setQ(e.target.value)} onKeyDown={e=>e.key==='Enter'&&send(q)}/><Btn disabled={busy} onClick={()=>send(q)}>Send</Btn></div></Card>;
}

/* ---------- Dot body figure ---------- */
// Capsules [x1,y1,x2,y2,radius] define the outline; dots fill whatever falls inside.
const PARTS=[[100,30,100,36,20],[100,55,100,70,8],[100,90,100,120,31],[100,125,100,170,23],[68,82,48,145,10],[48,145,38,205,8],[132,82,152,145,10],[152,145,162,205,8],[88,180,80,260,13],[80,260,76,345,9],[112,180,120,260,13],[120,260,124,345,9]];
// Each capsule is treated as a rounded 3D limb, lit from the upper left.
const shade=(x,y)=>{let best=null;for(const [a,b,c,e,r] of PARTS){const dx=c-a,dy=e-b,t=Math.max(0,Math.min(1,((x-a)*dx+(y-b)*dy)/(dx*dx+dy*dy))),ox=x-a-t*dx,oy=y-b-t*dy,z2=r*r-ox*ox-oy*oy;
 if(z2>=0&&(!best||z2>best.z2))best={z2,l:Math.max(0,(-.55*ox-.35*oy+.76*Math.sqrt(z2))/r)}}return best&&Math.min(1,best.l)};
const DOTS=[];for(let y=8;y<358;y+=4.6)for(let x=26;x<176;x+=4.6){const l=shade(x,y);if(l!==null)DOTS.push([x,y,l])}
function Body({d,v}){
 const m={sleepTime:'7h 12m',hrv:62,restingHr:58,steps:8430,strain:48,...v};
 const spots=[['Head',100,30,[['Sleep',m.sleepTime]]],['Heart',109,95,[['Resting HR',m.restingHr+' bpm'],['HRV',m.hrv+' ms']]],['Core',100,145,[['Weight',d.info.weight||'Not added'],['Height',d.info.height||'Not added']]],['Arm',150,140,[['Strain',m.strain+'%']]],['Legs',82,255,[['Steps',m.steps.toLocaleString()]]]];
 const [on,setOn]=useState(1);
 return <Card title="Body view"><div className="flex flex-wrap justify-center items-center gap-10">
  <svg viewBox="0 0 200 365" className="w-64 max-w-full"><ellipse cx="100" cy="355" rx="55" ry="7" fill="none" stroke="#fff" opacity=".15"/>
   {DOTS.map(([x,y,l])=><circle key={x+'-'+y} cx={x} cy={y} r={.5+l*1.1} fill="#fff" opacity={.1+l*.8}/>)}
   {spots.map(([n,x,y],i)=><circle key={n} cx={x} cy={y} r={on===i?4.5:3.2} fill="#fff" stroke="transparent" strokeWidth="12" tabIndex="0" role="button" aria-label={n} onMouseEnter={()=>setOn(i)} onFocus={()=>setOn(i)} onClick={()=>setOn(i)} className="cursor-pointer"/>)}</svg>
  <div className="w-48"><h3 className="text-neutral-400 text-sm mb-2">{spots[on][0]}</h3>{spots[on][3].map(([a,b])=><div key={a} className="mb-3"><div className="text-2xl font-semibold">{b}</div><div className="text-xs text-neutral-400">{a}</div></div>)}<p className="text-xs text-neutral-500">Hover or tap a large dot. Add weight and height in Settings.</p></div></div></Card>;
}

/* ---------- Health (sample data) ---------- */
function Health({d}){
 const [g,setG]=useState(null);
 useEffect(()=>{api('/api/garmin').then(setG).catch(()=>{})},[]);
 const v={sleep:84,recovery:72,strain:48,hrv:62,restingHr:58,steps:8430,sleepTime:'7h 12m',...g?.data};
 return <>
  <div className="flex justify-end"><span className="text-xs bg-[#1A1A1A] text-neutral-400 rounded px-2 py-1">{g?.connected?'Garmin key accepted, sample data shown':'Garmin not connected, sample data shown'}</span></div>
  <Card><div className="grid grid-cols-3 gap-4"><Ring v={v.sleep} label="Sleep" sub={v.sleepTime} c={light(v.sleep,60,80)}/><Ring v={v.recovery} label="Recovery" sub="Red under 34, green from 67" c={light(v.recovery,34,67)}/><Ring v={v.strain} label="Strain" sub={'Target '+strainTarget(v.recovery).join('–')+'%'} zone={strainTarget(v.recovery)}/></div></Card>
  <div className="grid md:grid-cols-2 gap-4">
   <Card title="Today's activities">{[['Easy run','7:10 AM, 28 min'],['Strength session','5:30 PM, 40 min'],['Walk to campus','8:40 AM, 15 min']].map(([a,b])=><div key={a} className="flex justify-between py-2 border-b border-[#262626] text-sm"><span>{a}</span><span className="text-neutral-400">{b}</span></div>)}</Card>
   <Card title="Health metrics"><div className="grid grid-cols-2 gap-4">{[['HRV',v.hrv+' ms'],['Resting HR',v.restingHr+' bpm'],['Steps',v.steps.toLocaleString()],['Sleep duration',v.sleepTime]].map(([a,b])=><div key={a}><div className="text-2xl font-semibold">{b}</div><div className="text-xs text-neutral-400">{a}</div></div>)}</div></Card></div>
  <Body d={d} v={v}/>
  <Card title="Where Garmin data will plug in"><p className="text-sm text-neutral-400">Garmin Connect → your small backend (keeps the key secret) → JSON summary → <code className="text-neutral-300">{'{ sleep, recovery, strain, hrv, restingHr, steps }'}</code> → the gauges above. Replace the sample values in the Health component with that response.</p></Card>
 </>;
}

/* ---------- Progress and goals ---------- */
function Goals({d,set}){
 const i=d.info;
 return <>
  <Card title="Semester GPA"><p className="text-sm mb-2">{i.gpa} of 4.0</p><Bar v={25*i.gpa} c={BLUE}/></Card>
  <Card title="Engineering Broad Field degree credits"><p className="text-sm mb-2">{i.earned} of {i.total}</p><Bar v={100*i.earned/i.total}/></Card>
  <Card title="Long-term goals" right={<Btn onClick={()=>set('goals',[...d.goals,{id:Date.now(),name:'New goal',type:'Academic',pct:0}])}>Add goal</Btn>}>
   {d.goals.map(g=><div key={g.id} className="py-3 border-t border-[#262626]"><div className="flex gap-2 mb-2 items-center">
    <input aria-label="Goal" className="flex-1" value={g.name} onChange={e=>set('goals',edit(d.goals,g.id,{name:e.target.value}))}/>
    <select value={g.type} onChange={e=>set('goals',edit(d.goals,g.id,{type:e.target.value}))}>{['Academic','Fitness','Project'].map(t=><option key={t}>{t}</option>)}</select>
    <button aria-label="Delete goal" className="text-neutral-500" onClick={()=>set('goals',d.goals.filter(x=>x.id!==g.id))}><Icon n="Trash2"/></button></div>
    <Bar v={goalPct(g,d)}/><p className="mt-2 text-xs text-neutral-400">{goalPct(g,d)}%, {g.auto==='gpa'?'from your GPA':g.auto==='credits'?'from your credits':g.auto==='projects'?'from your project milestones':'updated when you report progress in AI chat'}</p></div>)}</Card>
 </>;
}

/* ---------- Settings ---------- */
function Settings({d,set,replace,compact,setCompact}){
 const [json,setJson]=useState(''),[msg,setMsg]=useState(''),[note,setNote]=useState(''),[clear,setClear]=useState(false),notes=d.notes||[];
 const addNote=()=>{const t=note.trim();if(t&&!notes.some(n=>n.toLowerCase()===t.toLowerCase()))set('notes',[...notes,t].slice(-30));setNote('')};
  const labels={name:'Name',start:'Semester starts',end:'Semester ends',earned:'Credits earned',total:'Credits required',studied:'Hours studied this week',studyGoal:'Weekly study goal (hours)',gpa:'Semester GPA',brightspace:'Brightspace link',notebook:'Notebook link',weight:'Weight',height:'Height'};
 const doExport=()=>{const t=JSON.stringify(d,null,2);setJson(t);navigator.clipboard?.writeText(t).then(()=>setMsg('Copied. Paste into a .json file to keep it.'),()=>setMsg('Select the text below and copy it.'))};
 const doImport=()=>{try{const x=JSON.parse(json);if(!['tasks','projects','goals','courses','journal','chat'].every(k=>Array.isArray(x[k]))||!x.info)throw 0;replace(x);setMsg('Backup imported.')}catch{setMsg('That is not a dashboard backup. Paste the full exported text.')}};
 return <>
  <Card title="Profile and numbers"><div className="grid md:grid-cols-2 gap-3">{Object.entries(labels).map(([k,l])=><label key={k} className="text-xs text-neutral-400 flex flex-col gap-1">{l}
   <input className="text-sm text-neutral-100" type={k==='start'||k==='end'?'date':typeof SEED.info[k]==='number'?'number':'text'} value={d.info[k]} onChange={e=>set('info',{...d.info,[k]:typeof SEED.info[k]==='number'?+e.target.value:e.target.value})}/></label>)}</div>
   <label className="flex gap-2 mt-4 text-sm"><input type="checkbox" checked={compact} onChange={e=>setCompact(e.target.checked)}/>Collapse the sidebar</label></Card>
  <Card title="AI memory" right={<Btn disabled={!notes.length} onBlur={()=>setClear(false)} onClick={()=>{if(clear){set('notes',[]);setClear(false)}else setClear(true)}}>{clear?'Click again to clear all':'Clear all'}</Btn>}>
   <label className="flex gap-2 text-sm"><input type="checkbox" checked={d.memoryOn!==false} onChange={e=>set('memoryOn',e.target.checked)}/>Let the AI remember things about me</label>
   <p className="text-xs text-neutral-500 mt-1 mb-4">When on, AI chat can save lasting facts you tell it, and both AI chat and Projects suggestions read them. When off, saved notes are not sent to the AI and chat cannot save new ones. Notes stay here until you delete them.</p>
   <div className="flex gap-2 mb-3"><input className="flex-1" aria-label="New memory note" placeholder="Something the AI should know, like: I prefer hands-on projects" value={note} onChange={e=>setNote(e.target.value)} onKeyDown={e=>e.key==='Enter'&&!e.nativeEvent.isComposing&&addNote()}/><Btn onClick={addNote}>Add</Btn></div>
   {notes.map((n,i)=><div key={n+i} className="flex gap-2 items-center py-2 border-t border-[#262626] text-sm"><span className="flex-1">{n}</span><button aria-label={'Delete memory: '+n} className="text-neutral-500" onClick={()=>set('notes',notes.filter((_,j)=>j!==i))}><Icon n="Trash2"/></button></div>)}
   {!notes.length&&<p className="text-sm text-neutral-400">Nothing saved yet. Tell AI chat something like “remember that I like Arduino projects,” or add a note above.</p>}</Card>
  <Card title="API connections"><p className="text-sm text-neutral-400">Gemini and Garmin keys live in Vercel under Settings, Environment Variables, never in this page.</p></Card>
  <Card title="Backup"><div className="flex gap-2 mb-3"><Btn onClick={doExport}>Export JSON</Btn><Btn onClick={doImport}>Import JSON</Btn></div>
   <textarea aria-label="Backup JSON" className="w-full h-40 text-xs" placeholder="Paste a backup here, then choose Import JSON" value={json} onChange={e=>setJson(e.target.value)}/><p className="text-sm text-neutral-300">{msg}</p></Card>
 </>;
}

/* ---------- App shell ---------- */
const TABS=[['Overview','LayoutDashboard',Overview],['Schoolwork','GraduationCap',School],['Projects','Cpu',Projects],['Supplies','Package',Supplies],['AI Chat','MessageSquare',Chat],['Health & Fitness','HeartPulse',Health],['Progress & Goals','Target',Goals],['Settings','Settings',Settings]];
function App(){
 const [d,setD]=useState(()=>newWeek(load())),[full,setFull]=useState(false),[tab,setTab]=useState('Overview'),[compact,setCompact]=useState(()=>window.innerWidth<800);
 useEffect(()=>{try{localStorage.setItem(KEY,JSON.stringify(d));setFull(false)}catch{setFull(true)}},[d]);
 useEffect(()=>{const t=setInterval(()=>setD(newWeek),60000);return()=>clearInterval(t)},[]);
 const set=(k,v)=>setD(x=>({...x,[k]:v}));
 const Page=TABS.find(t=>t[0]===tab)[2];
 return <div className="flex min-h-screen">
  <nav className={'shrink-0 sticky top-0 h-screen bg-[#0F0F0F] p-2 '+(compact?'w-14':'w-56')}>
   <button aria-label="Toggle sidebar" onClick={()=>setCompact(!compact)} className="p-2 mb-3 text-neutral-400"><Icon n="PanelLeft"/></button>
   {TABS.map(([name,icon])=><button key={name} title={name} onClick={()=>setTab(name)} className={'flex w-full gap-3 items-center p-2 rounded text-sm mb-1 '+(tab===name?'bg-[#202020] text-white':'text-neutral-400 hover:bg-[#171717]')}><Icon n={icon}/>{!compact&&name}</button>)}</nav>
  <main className="flex-1 min-w-0 p-4 lg:p-8"><div className="max-w-6xl mx-auto flex flex-col gap-4"><h1 className="text-2xl font-semibold">{tab}</h1>
   {full&&<p className="text-sm bg-[#3A1D1D] rounded p-3">Your latest changes could not be saved. Remove a class image or export a backup.</p>}
   <Page d={d} set={set} setD={setD} go={setTab} replace={x=>setD({...SEED,...x})} compact={compact} setCompact={setCompact}/></div></main></div>;
}
createRoot(document.getElementById('root')).render(<App/>);
