const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];

/* ---------- التنقل ---------- */
function go(name){
  $$('.view').forEach(v=>v.classList.toggle('active',v.id==='view-'+name));
  $$('.nav-btn').forEach(b=>b.classList.toggle('active',b.dataset.go===name));
  if(name==='chat') $('#chatBox').scrollTop=1e9;
  history.replaceState(null,'','#'+name);
}
$$('[data-go]').forEach(b=>b.addEventListener('click',()=>go(b.dataset.go)));
if(location.hash) go(location.hash.slice(1));

/* ---------- المهام (تتحفظ على الجهاز) ---------- */
const KEY='negm-tasks-v1';
let tasks;
try{ tasks=JSON.parse(localStorage.getItem(KEY)); }catch(e){}
if(!Array.isArray(tasks)){
  tasks=[
    {t:'إنهاء شيتات إكسل المساحة وإرسالها للدكتور',done:false},
    {t:'متابعة مهمة الرسم الهندسي مع الدكتور',done:false},
    {t:'تجربة تطبيق NEGM وتثبيته على الشاشة الرئيسية',done:false}
  ];
}
const save=()=>localStorage.setItem(KEY,JSON.stringify(tasks));
function renderTasks(){
  const list=$('#taskList'); list.innerHTML='';
  tasks.forEach((task,i)=>{
    const li=document.createElement('li'); if(task.done)li.className='done';
    li.innerHTML=`<input type="checkbox" ${task.done?'checked':''} aria-label="خلصت"><label></label><button class="del" aria-label="امسح">✕</button>`;
    li.querySelector('label').textContent=task.t;
    li.querySelector('input').addEventListener('change',e=>{task.done=e.target.checked;save();renderTasks();});
    li.querySelector('.del').addEventListener('click',()=>{tasks.splice(i,1);save();renderTasks();});
    list.appendChild(li);
  });
  const open=tasks.filter(t=>!t.done).length;
  $('#taskSummary').textContent=tasks.length?`عندك ${open} مهمة لسه مفتوحة من ${tasks.length}.`:'مفيش مهام — ضيف أول مهمة.';
  $('#homeTasks').innerHTML=tasks.slice(0,4).map(t=>`<li class="${t.done?'done':''}">${t.done?'✅':'✦'} ${t.t.replace(/</g,'&lt;')}</li>`).join('')||'<li>مفيش مهام دلوقتي ✦</li>';
}
function addTask(text){
  text=(text||'').trim(); if(!text)return false;
  tasks.unshift({t:text,done:false}); save(); renderTasks(); return true;
}
$('#taskForm').addEventListener('submit',e=>{e.preventDefault();if(addTask($('#taskInput').value))$('#taskInput').value='';});
renderTasks();

/* ---------- الشات ---------- */
const chatBox=$('#chatBox');
function say(text,who='bot'){
  const d=document.createElement('div'); d.className='msg '+who;
  if(who==='bot') d.innerHTML='<small>نجم ✦</small>';
  d.appendChild(document.createTextNode(text));
  chatBox.appendChild(d); chatBox.scrollTop=1e9; return text;
}
function speak(text){
  try{
    const u=new SpeechSynthesisUtterance(text.replace(/[✦✅🎤]/g,''));
    u.lang='ar-EG'; u.rate=1;
    const v=speechSynthesis.getVoices().find(v=>v.lang&&v.lang.startsWith('ar'));
    if(v)u.voice=v;
    speechSynthesis.cancel(); speechSynthesis.speak(u);
  }catch(e){}
}
function reply(q){
  const s=q.trim();
  const add=s.match(/^(?:ضيف|زود|أضف)\s+(?:مهمة\s*)?[:：]?\s*(.+)$/);
  if(add && addTask(add[1])) return `تمام يا باشمهندس ✅ ضفتها لمهامك: «${add[1]}»`;
  if(/شيتات|إكسل|اكسل/.test(s)){
    const t=tasks.find(t=>/إكسل|اكسل|شيتات/.test(t.t));
    return t&&!t.done
      ? 'لسه يا نجم — شيتات الإكسل لسه مفتوحة في مهامك. أول ما تخلصها علّم عليها ✅ في صفحة المهام.'
      : 'شيتات الإكسل متعلم عليها إنها خلصت ✅ عاش يا باشمهندس.';
  }
  if(/مهام|النهاردة|اليوم/.test(s)){
    const open=tasks.filter(t=>!t.done);
    return open.length?`مهامك المفتوحة (${open.length}):\n`+open.map((t,i)=>`${i+1}. ${t.t}`).join('\n'):'مفيش مهام مفتوحة يا نجم، كله خلصان ✦';
  }
  if(/مين بعت|رسايل|واتساب|تليجرام/.test(s))
    return 'بصراحة يا نجم: النسخة الأولى دي لسه مش مربوطة بواتساب ولا تليجرام، فمش شايف رسايلك. الربط ده خطوة جاية ببوت تليجرام مساعد أو واتساب بيزنس رسمي — وأنا أجمعهالك هنا.';
  if(/رتب أفكار|أفكار|مشروع/.test(s))
    return 'يلا بينا ✦ قولي فكرتك في جملة واحدة، وأنا أرتبها: الهدف، أول خطوة، وإيه اللي ناقص. أو اكتب «ضيف مهمة …» وأنا أحفظها على طول.';
  if(/موقع|بوت|قناة/.test(s))
    return 'منظومتك كلها في الرئيسية تحت «منظومة NEGM»: موقعك الشخصي، بوت الكلية، قناة الإعلانات، وموقع القسم التجريبي.';
  if(/سلام|ازيك|عامل/.test(s)) return 'أهلاً يا باشمهندس ✦ معاك نجم. تحب نبدأ بإيه: مهامك، ولا نرتب فكرة؟';
  return 'سمعتك يا نجم ✦ دي نسخة أولى، فأقدر دلوقتي أدير مهامك وأرتب أفكارك. جرّب: «إيه مهامي؟» أو «ضيف مهمة …»';
}
function ask(q,voice=false){
  if(!q.trim())return;
  say(q,'me');
  const r=reply(q);
  setTimeout(()=>{ say(r); if(voice)speak(r); },350);
}
say('معاك يا باشمهندس ✦ أنا نجم، مساعدك الشخصي. اسألني عن مهامك، أو قول «ضيف مهمة …» وأنا أحفظها.');
$('#chatForm').addEventListener('submit',e=>{
  e.preventDefault(); const v=$('#chatInput').value; $('#chatInput').value=''; ask(v);
});
$$('.chip').forEach(c=>c.addEventListener('click',()=>{ go('chat'); ask(c.dataset.ask,true); }));

/* ---------- الصوت ---------- */
const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
let rec=null,listening=false;
function listen(){
  if(listening&&rec){rec.stop();return;}
  if(!SR){ $('#voiceState').textContent='المتصفح ده مش بيدعم الإدخال الصوتي — جرّب Chrome على الموبايل، أو اكتب في الشات.'; go('chat'); return; }
  rec=new SR(); listening=true; rec.lang='ar-EG'; rec.interimResults=true;
  const mic=$('#micBtn'); mic.classList.add('listening');
  $('#voiceState').textContent='سامعك… دوس تاني عشان توقف 🎤';
  let final='';
  rec.onresult=e=>{
    let interim='';
    for(const r of e.results){ if(r.isFinal)final+=r[0].transcript; else interim+=r[0].transcript; }
    /* voice only, no transcript shown */
  };
  rec.onend=()=>{ listening=false;
    mic.classList.remove('listening');
    $('#voiceState').textContent='دوس واتكلم… أنا سامعك';
    const text=final.replace(/^(يا\s*)?(نجم|تيدي)[،,]?\s*/,'').trim();
    if(text){ const r=reply(text); $('#voiceState').textContent='معاك يا باشمهندس ✦'; speak(r); }
  };
  rec.onerror=()=>{ listening=false; mic.classList.remove('listening'); $('#voiceState').textContent='ما سمعتش كويس — دوس وحاول تاني، واسمح بالمايك.'; };
  rec.start();
}
$('#micBtn').addEventListener('click',()=>listen());
$('#chatMic').addEventListener('click',()=>listen());

/* ---------- التثبيت PWA ---------- */
let deferredPrompt=null;
window.addEventListener('beforeinstallprompt',e=>{
  e.preventDefault(); deferredPrompt=e; $('#installBtn').hidden=false;
});
$('#installBtn').addEventListener('click',async()=>{
  if(!deferredPrompt){ go('profile'); return; }
  deferredPrompt.prompt(); await deferredPrompt.userChoice; deferredPrompt=null; $('#installBtn').hidden=true;
});
if('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(()=>{});

['contextmenu','selectstart'].forEach(e=>document.addEventListener(e,ev=>{if(ev.target.closest('#micBtn,#chatMic'))ev.preventDefault();}));
