const icons = (name) => '<svg aria-hidden="true"><use href="#' + name + '"/></svg>';
const pages = [
  ['dashboard','Dashboard','home'],['explore','Career explorer','map'],
  ['assessment','Skill assessment','sliders'],['roadmap','Learning roadmap','route'],
  ['resume','Resume analyzer','file'],['interview','Interview practice','mic'],['assistant','AI assistant','chat']
];
const skills = ['Python','SQL','Statistics','Machine Learning','Data Visualization'];
const careers = [
  {name:'Data Analyst',icon:'chart',tone:'blue',desc:'Turn data into clear insights and help teams make informed decisions.',skills:{SQL:5,'Data Visualization':4,Statistics:3,Python:2}},
  {name:'Data Scientist',icon:'spark',tone:'',desc:'Build statistical models and uncover patterns in complex datasets.',skills:{Python:5,Statistics:5,'Machine Learning':5,SQL:4}},
  {name:'AI/ML Engineer',icon:'code',tone:'peach',desc:'Create and improve applications powered by machine learning.',skills:{Python:5,'Machine Learning':5,Statistics:4}},
  {name:'Data Engineer',icon:'layers',tone:'blue',desc:'Build reliable pipelines that bring data to the people who need it.',skills:{SQL:5,Python:4,'Data Visualization':2}}
];
const lessons = {
  Python:'Write a small script that reads a CSV and summarizes its rows.',
  SQL:'Practice SELECT, JOIN and GROUP BY on a sample dataset.',
  Statistics:'Calculate and explain mean, median and variance for a dataset.',
  'Machine Learning':'Train a simple regression model and evaluate it on held out data.',
  'Data Visualization':'Create a chart and explain the insight it communicates.'
};
const interview = [
  ['How would you handle missing values in a dataset?','Consider why values are missing, how much is missing and whether removal or imputation fits the task.'],
  ['How do SQL joins work?','Explain how rows match across tables and compare INNER and LEFT joins.'],
  ['How would you evaluate a prediction model?','Describe a held out dataset, an appropriate metric and overfitting.'],
  ['Describe a project you worked on.','Explain the situation, task, actions and result.']
];
const defaults = {name:'Sample learner',ratings:{Python:3,SQL:4,Statistics:3,'Machine Learning':2,'Data Visualization':3},saved:[],done:[],practiced:[],target:'Data Analyst',custom:false};
let state;
try { state = Object.assign({},defaults,JSON.parse(localStorage.getItem('careercompass-v1') || '{}')); } catch (_) { state = defaults; }
function persist(){localStorage.setItem('careercompass-v1',JSON.stringify(state));}
let page = 'dashboard', filter = 'all', questionIndex = 0;
const backendBase = () => state.backend || (location.protocol === 'http:' || location.protocol === 'https:' ? location.origin : '');
const main = document.getElementById('main');
const modal = document.getElementById('modal');
const esc = s => String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const score = c => Math.round(100 * Object.entries(c.skills).reduce((sum,[s,n])=>sum+Math.min((state.ratings[s]||0)/n,1),0)/Object.keys(c.skills).length);
const ranked = () => [...careers].sort((a,b)=>score(b)-score(a));
const targetCareer = () => careers.find(c=>c.name===state.target) || careers[0];
const tasks = () => Object.entries(targetCareer().skills).filter(([s,n])=>(state.ratings[s]||0)<n).sort((a,b)=>(b[1]-(state.ratings[b[0]]||0))-(a[1]-(state.ratings[a[0]]||0))).map(([s])=>s);
const toast = msg => {const t=document.getElementById('toast');t.textContent=msg;t.classList.add('show');clearTimeout(toast.timer);toast.timer=setTimeout(()=>t.classList.remove('show'),2200);};
function nav(){
  const make = ([id,label,icon],mobile=false) => '<button class="nav-item '+(page===id?'active':'')+'" data-page="'+id+'" '+(page===id?'aria-current="page"':'')+'>'+icons(icon)+'<span>'+ (mobile?({dashboard:'Home',explore:'Explore',assessment:'Skills',roadmap:'Roadmap',assistant:'Guide'}[id]||label):label) +'</span></button>';
  document.getElementById('nav').innerHTML=pages.map(p=>make(p)).join('');
  document.getElementById('mobileNav').innerHTML=pages.filter(p=>['dashboard','explore','assessment','roadmap','assistant'].includes(p[0])).map(p=>make(p,true)).join('') + '<button class="nav-item" id="morePages">' + icons('layers') + '<span>More</span></button>';
  document.getElementById('crumb').textContent=pages.find(p=>p[0]===page)[1];
  for(const id of ['profileName','topName']) document.getElementById(id).textContent=state.name;
  for(const id of ['avatar','topAvatar']) document.getElementById(id).textContent=state.name.trim().charAt(0).toUpperCase()||'S';
}
function navigate(id){if(!pages.some(p=>p[0]===id))return;page=id;location.hash=id;render();window.scrollTo({top:0,behavior:'smooth'});}
function heading(title,desc,label){return '<div class="page-heading"><div><div class="eyebrow">'+esc(label||'Career workspace')+'</div><h1>'+esc(title)+'</h1><p class="sub">'+esc(desc)+'</p></div></div>';}
function art(){
  let ticks='';
  for(let i=0;i<72;i++){
    const a=i*Math.PI/36,r=91,inner=i%3===0?83:87;
    ticks+='<line x1="'+(150+Math.sin(a)*inner)+'" y1="'+(130-Math.cos(a)*inner)+'" x2="'+(150+Math.sin(a)*r)+'" y2="'+(130-Math.cos(a)*r)+'" stroke="#d4c5ff" stroke-width="'+(i%3===0?1.4:.7)+'" opacity=".7"/>';
  }
  return '<div class="hero-art" aria-hidden="true"><svg viewBox="0 0 300 260" xmlns="http://www.w3.org/2000/svg"><defs><radialGradient id="glow"><stop stop-color="#a38bff" stop-opacity=".45"/><stop offset="1" stop-color="#a38bff" stop-opacity="0"/></radialGradient><linearGradient id="metal" x2="1" y2="1"><stop stop-color="#eee7ff"/><stop offset=".45" stop-color="#a692f2"/><stop offset="1" stop-color="#6150ad"/></linearGradient><linearGradient id="dial" x2="1" y2="1"><stop stop-color="#554480"/><stop offset="1" stop-color="#2a2454"/></linearGradient><linearGradient id="needle" x2="1" y2="1"><stop stop-color="#fff"/><stop offset="1" stop-color="#a88fff"/></linearGradient></defs><circle cx="150" cy="130" r="130" fill="url(#glow)"/><g fill="none" stroke="#b5a2f6" opacity=".45"><ellipse cx="150" cy="130" rx="139" ry="45" transform="rotate(-22 150 130)"/><ellipse cx="150" cy="130" rx="118" ry="108" stroke-dasharray="3 5"/><circle cx="150" cy="130" r="103"/></g><g transform="rotate(-12 150 130)"><circle cx="150" cy="136" r="96" fill="#1d173c" opacity=".5"/><circle cx="150" cy="130" r="96" fill="url(#metal)"/><circle cx="150" cy="130" r="89" fill="url(#dial)"/><circle cx="150" cy="130" r="77" fill="none" stroke="#9887d2" stroke-width="1"/>'+ticks+'<g fill="#e5dcff" font-size="10" font-weight="700" font-family="system-ui" text-anchor="middle"><text x="150" y="58">N</text><text x="150" y="207">S</text><text x="222" y="134">E</text><text x="78" y="134">W</text></g><path d="M150 68 164 130 150 192 136 130Z" fill="#6754a5"/><path d="M91 130 150 116 209 130 150 144Z" fill="#7563b7"/><path d="M150 75 161 130 150 130Z" fill="#c5b5ff"/><path d="M150 75 139 130 150 130Z" fill="#8c77d6"/><path d="m150 130 11 0-11 55Z" fill="#a78ce9"/><path d="m150 130-11 0 11 55Z" fill="#504183"/><g transform="rotate(38 150 130)"><path d="M150 69 166 130 150 130Z" fill="#fff"/><path d="M150 69 134 130 150 130Z" fill="url(#needle)"/><path d="M150 130 166 130 150 187Z" fill="#7b60d4"/><path d="M150 130 134 130 150 187Z" fill="#bda8ff"/></g><circle cx="150" cy="130" r="7" fill="#3a2c6a" stroke="#e4d9ff" stroke-width="2"/><circle cx="150" cy="130" r="2" fill="white"/></g><g fill="#d5c4ff"><circle cx="30" cy="151" r="3"/><circle cx="258" cy="92" r="3"/><path d="m250 36 2 6 6 2-6 2-2 6-2-6-6-2 6-2z"/><path d="m42 65 1.5 4.5L48 71l-4.5 1.5L42 77l-1.5-4.5L36 71l4.5-1.5z"/></g></svg></div>';
}
function card(c){
  const saved=state.saved.includes(c.name);
  return '<article class="career-card"><div class="card-top"><span class="role-icon '+c.tone+'">'+icons(c.icon)+'</span><span class="score">'+score(c)+'% match</span></div><h3>'+esc(c.name)+'</h3><p>'+esc(c.desc)+'</p><div class="tags">'+Object.keys(c.skills).slice(0,3).map(s=>'<span class="tag">'+esc(s)+'</span>').join('')+'</div><div class="card-footer"><button class="link-btn" data-career="'+esc(c.name)+'">View role '+icons('arrow')+'</button><button class="star-btn '+(saved?'saved':'')+'" data-save="'+esc(c.name)+'" aria-label="'+(saved?'Remove saved career':'Save career')+'" aria-pressed="'+saved+'">'+icons('star')+'</button></div></article>';
}
function taskList(list){
  if(!list.length)return '<p class="muted">Your ratings meet the listed targets for this role.</p>';
  return list.map(s=>'<label class="task-row '+(state.done.includes(state.target+':'+s)?'done':'')+'"><input type="checkbox" data-task="'+esc(s)+'" '+(state.done.includes(state.target+':'+s)?'checked':'')+'><span>'+esc(s)+'</span></label>').join('');
}
function progress(){
  const list=tasks(), n=list.filter(s=>state.done.includes(state.target+':'+s)).length;
  return {list,n,percent:list.length?Math.round(n/list.length*100):100};
}
function roadmapPanel(){
  const p=progress();
  return '<section class="panel"><div class="panel-head"><h2>Learning roadmap</h2><span class="pill">'+p.percent+'% done</span></div><p class="muted">'+esc(state.target)+' · '+p.n+' of '+p.list.length+' topics completed</p><div class="progress-track"><div class="progress-fill" style="width:'+p.percent+'%"></div></div>'+taskList(p.list.slice(0,3))+'<button class="link-btn" data-page="roadmap">Open roadmap '+icons('arrow')+'</button></section>';
}
function dashboard(){
  const first=state.name==='Sample learner'?'Your workspace':state.name+"'s workspace";
  return heading('Career dashboard','Your skills, career matches and learning progress in one place.',first)
  +'<section class="hero"><div class="hero-copy"><div class="hero-kicker">'+icons('spark')+' Career discovery</div><h2>Find your direction.</h2><p>Explore careers that align with your skills and build a plan for your next step.</p><button class="primary" data-page="explore">Explore careers '+icons('arrow')+'</button></div>'+art()+'</section>'
  +'<div class="section-head"><div><h2>Recommended careers</h2><p>Based on '+(state.custom?'your skill ratings':'example skill ratings')+'. Scores are approximate.</p></div><button class="link-btn" data-page="explore">View all '+icons('arrow')+'</button></div>'
  +'<div class="career-grid">'+ranked().slice(0,3).map(card).join('')+'</div>'
  +'<div class="lower-grid">'+roadmapPanel()+'<section class="panel"><span class="role-icon">'+icons('sliders')+'</span><h2 style="margin-top:13px">Review your skills</h2><p class="sub">Update your self ratings to personalize your career matches and learning roadmap.</p><button class="secondary" style="margin-top:15px" data-page="assessment">Open assessment '+icons('arrow')+'</button></section></div>';
}
function explore(){
  const list=filter==='saved'?ranked().filter(c=>state.saved.includes(c.name)):ranked();
  return heading('Career explorer','Compare roles and save the ones you want to revisit.')
  +'<div class="filter"><button data-filter="all" class="'+(filter==='all'?'selected':'')+'">All careers</button><button data-filter="saved" class="'+(filter==='saved'?'selected':'')+'">Saved careers</button></div>'
  +(list.length?'<div class="career-grid">'+list.map(card).join('')+'</div>':'<div class="panel empty">No saved careers yet. Use the star on a career card to save it.</div>');
}
function assessment(){
  return heading('Skill assessment','Rate your confidence from 1 (beginner) to 5 (advanced).')
  +'<section class="panel"><form id="assessmentForm" class="form-grid">'+skills.map(s=>'<label class="field"><span class="range-line">'+esc(s)+' <output id="out-'+skills.indexOf(s)+'">'+state.ratings[s]+' / 5</output></span><input type="range" name="'+esc(s)+'" min="1" max="5" value="'+state.ratings[s]+'" data-range="'+skills.indexOf(s)+'"></label>').join('')
  +'<div class="actions"><button class="primary" type="submit">Save ratings</button></div></form></section>';
}
function roadmap(){
  return heading('Learning roadmap','Focus on skills that need practice for your selected career.')
  +'<section class="panel"><label class="field">Target career<select id="targetSelect">'+careers.map(c=>'<option '+(c.name===state.target?'selected':'')+'>'+esc(c.name)+'</option>').join('')+'</select></label></section>'
  +'<div class="lower-grid"><section class="panel"><h2>Practice topics</h2>'+tasks().map(s=>'<div class="task-row"><input type="checkbox" data-task="'+esc(s)+'" '+(state.done.includes(state.target+':'+s)?'checked':'')+'><div><strong>'+esc(s)+'</strong><p class="muted">'+esc(lessons[s])+'</p></div></div>').join('')+(tasks().length?'':'<p class="muted">No gaps for this role.</p>')+'</section>'+roadmapPanel()+'</div>';
}
function resume(){
  return heading('Resume analyzer','Review skills and section headings found in a text PDF.')
  +'<section class="panel"><form class="form-grid" id="resumeForm"><label class="field">PDF resume, up to 5 MB<input name="pdf" type="file" accept="application/pdf" required></label><label class="task-row"><input type="checkbox" required> Send this PDF to the backend for analysis</label><button class="primary">Analyze resume</button><div id="resumeResult" aria-live="polite" class="muted"></div></form></section>';
}
function interviewView(){
  const item=interview[questionIndex];
  return heading('Interview practice','Write an answer, then compare it with suggested points.')
  +'<section class="panel"><div class="eyebrow">Question '+(questionIndex+1)+' of '+interview.length+'</div><h2 style="margin:12px 0">'+esc(item[0])+'</h2><form id="interviewForm" class="form-grid"><label class="field">Your answer<textarea name="answer" required maxlength="2000"></textarea></label><button class="primary">Show suggested points</button></form><div id="feedback"></div></section>';
}
function assistant(){
  return heading('Career assistant','Ask a career question using your configured backend.')
  +'<section class="panel"><form id="assistantForm" class="form-grid"><label class="field">Backend URL<input name="base" type="url" placeholder="https://your-backend.example" value="'+esc(backendBase())+'" required></label><label class="field">Your question<textarea name="question" maxlength="1000" required placeholder="What skills should I learn for data analysis?"></textarea></label><label class="task-row"><input type="checkbox" name="ai"> Send question to OpenAI through the backend</label><button class="primary">Ask assistant</button><div id="assistantResult" aria-live="polite"></div></form></section>';
}
function render(){
  nav();main.innerHTML=({dashboard,explore,assessment,roadmap,resume,interview:interviewView,assistant}[page])();
}
function showModal(html){document.getElementById('modalContent').innerHTML=html;modal.showModal();}
function closeModal(){modal.close();}
function detail(name){
  const c=careers.find(x=>x.name===name);if(!c)return;
  const gaps=Object.entries(c.skills).filter(([s,n])=>(state.ratings[s]||0)<n);
  showModal('<div class="card-top"><span class="role-icon '+c.tone+'">'+icons(c.icon)+'</span><button class="secondary" data-close>Close</button></div><h2>'+esc(c.name)+'</h2><p class="sub">'+esc(c.desc)+'</p><h3 style="margin-top:18px">Skill targets</h3>'+Object.entries(c.skills).map(([s,n])=>'<div class="task-row"><span>'+esc(s)+'</span><span class="muted" style="margin-left:auto">'+(state.ratings[s]||0)+' / '+n+'</span></div>').join('')+'<p class="muted" style="margin:12px 0">'+gaps.length+' skills below the example target.</p><button class="primary" data-target="'+esc(name)+'">Build learning roadmap</button>');
}
function profile(){
  showModal('<h2>Edit local profile</h2><p class="muted">Your profile is saved in this browser.</p><form id="profileForm" class="form-grid"><label class="field">Display name<input name="name" maxlength="40" value="'+esc(state.name)+'" required></label><div class="actions"><button class="primary">Save profile</button><button class="secondary" type="button" data-close>Cancel</button></div></form>');
}
async function request(base,path,body){
  const url=new URL(base.replace(/\/+$/,'')+'/api/v1/'+path);
  if(!['https:','http:'].includes(url.protocol))throw Error('Enter an HTTP or HTTPS backend URL.');
  const response=await fetch(url,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});
  if(!response.ok)throw Error('Backend returned HTTP '+response.status+'.');
  return response.json();
}
document.addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b)return;
  if(b.dataset.page){if(modal.open)closeModal();navigate(b.dataset.page);}
  if(b.id==='morePages')showModal('<h2>Workspace tools</h2><div class="stack">' + pages.map(([id,label,icon])=>'<button class="secondary" data-page="'+id+'">'+icons(icon)+' '+label+'</button>').join('') + '<button class="secondary" data-close>Close</button></div>');
  if(b.dataset.career)detail(b.dataset.career);
  if(b.dataset.save){const n=b.dataset.save;state.saved=state.saved.includes(n)?state.saved.filter(x=>x!==n):[...state.saved,n];persist();render();toast(state.saved.includes(n)?'Career saved':'Career removed');}
  if(b.dataset.filter){filter=b.dataset.filter;render();}
  if(b.dataset.target){state.target=b.dataset.target;persist();closeModal();navigate('roadmap');}
  if(b.hasAttribute('data-close'))closeModal();
  if(b.id==='profileButton'||b.id==='topProfile')profile();
  if(b.id==='nextInterview'){questionIndex=(questionIndex+1)%interview.length;render();}
});
document.addEventListener('input',e=>{
  if(e.target.dataset.range!==undefined)document.getElementById('out-'+e.target.dataset.range).textContent=e.target.value+' / 5';
});
document.addEventListener('change',e=>{
  const el=e.target;
  if(el.dataset.task){const id=state.target+':'+el.dataset.task;state.done=el.checked?[...new Set([...state.done,id])]:state.done.filter(x=>x!==id);persist();render();}
  if(el.id==='targetSelect'){state.target=el.value;persist();render();}
});
document.addEventListener('submit',async e=>{
  e.preventDefault();const form=e.target, data=new FormData(form);
  if(form.id==='assessmentForm'){skills.forEach(s=>state.ratings[s]=Number(data.get(s)));state.custom=true;persist();toast('Ratings saved');navigate('dashboard');}
  if(form.id==='profileForm'){state.name=String(data.get('name')).trim()||'Sample learner';persist();closeModal();render();toast('Profile saved');}
  if(form.id==='interviewForm'){
    state.practiced=[...new Set([...state.practiced,questionIndex])];persist();
    document.getElementById('feedback').innerHTML='<div class="answer" style="margin-top:15px">'+esc(interview[questionIndex][1])+'</div><p class="muted" style="margin:10px 0">Practiced '+state.practiced.length+' of '+interview.length+'</p><button class="secondary" id="nextInterview">Next question</button>';
  }
  if(form.id==='assistantForm'){
    const out=document.getElementById('assistantResult');out.textContent='Loading…';
    try{state.backend=String(data.get('base')).trim();persist();const r=await request(state.backend,'assistant/chat',{question:data.get('question'),use_ai:data.has('ai')});out.innerHTML='<div class="answer">'+esc(r.answer)+'</div><p class="muted">Source: '+esc(r.source)+'</p>';}catch(err){out.textContent=err.message+' Check the backend URL and availability.';}
  }
  if(form.id==='resumeForm'){
    const out=document.getElementById('resumeResult'),file=data.get('pdf');
    if(!backendBase()){out.textContent='Set your backend URL in AI assistant first.';return;}
    if(!file||file.size>5000000){out.textContent='Choose a PDF under 5 MB.';return;}
    out.textContent='Analyzing…';
    try{const encoded=await new Promise((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(String(reader.result).split(',')[1]);reader.onerror=reject;reader.readAsDataURL(file);});
      const r=await request(backendBase(),'resumes/analyze',{pdf_base64:encoded});
      out.innerHTML='<div class="answer"><strong>Detected skills</strong><p>'+esc(r.skills.join(', ')||'None')+'</p><strong>Sections not detected</strong><p>'+esc(r.sections_not_found.join(', ')||'None')+'</p></div>';
      for(const s of r.skills){const btn=document.createElement('button');btn.type='button';btn.className='secondary';btn.textContent='Confirm '+s;btn.onclick=()=>{state.ratings[s]=state.ratings[s]||1;state.custom=true;persist();btn.disabled=true;btn.textContent='Confirmed '+s;};out.appendChild(btn);}
    }catch(err){out.textContent=err.message;}
  }
});
function fromHash(){const id=location.hash.slice(1);page=pages.some(p=>p[0]===id)?id:'dashboard';render();}
window.addEventListener('hashchange',fromHash);
fromHash();