const $=id=>document.getElementById(id);
let S={name:'',lang:'hi-IN',voice:'',speak:true,url:'',tasks:[]};
try{Object.assign(S,JSON.parse(localStorage.getItem('jarvis')||'{}'))}catch(e){}
const toast=t=>{$('toast').textContent=t;$('toast').style.display='block';clearTimeout(toast.i);toast.i=setTimeout(()=>$('toast').style.display='none',5000)};
const save=()=>{try{localStorage.setItem('jarvis',JSON.stringify(S))}catch(e){toast('Data save nahi ho pa raha. Incognito mode band karein.')}};

function show(v){document.querySelectorAll('section').forEach(s=>s.classList.toggle('on',s.id===v));
document.querySelectorAll('nav button').forEach(b=>b.classList.toggle('on',b.dataset.v===v));$('bar').classList.toggle('on',v==='chat')}
document.querySelectorAll('nav button').forEach(b=>b.onclick=()=>show(b.dataset.v));

function bubble(text,who){const d=document.createElement('div');d.className='m '+who;d.textContent=text;$('chat').append(d);d.scrollIntoView()}

function render(){$('list').textContent='';S.tasks.forEach((t,i)=>{const li=document.createElement('li');li.className=t.done?'done':'';
const c=document.createElement('button');c.textContent=t.done?'✅':'⬜';c.setAttribute('aria-label','Complete');c.onclick=()=>{t.done=!t.done;save();render()};
const s=document.createElement('span');s.textContent=t.text;
const x=document.createElement('button');x.textContent='🗑';x.setAttribute('aria-label','Delete');x.onclick=()=>{S.tasks.splice(i,1);save();render()};
li.append(c,s,x);$('list').append(li)});
if(!S.tasks.length)$('list').textContent='Koi task nahi. Upar likh kar Add dabayein.'}
function addTask(text){S.tasks.push({text,done:false});save();render()}
$('tf').onsubmit=e=>{e.preventDefault();const v=$('ti').value.trim();if(v){addTask(v);$('ti').value=''}};

function reply(q){const l=q.toLowerCase(),n=S.name?' '+S.name+' ji':' ji';let m;
const en=/^(hi|hello|what|who|how|thank|good)\b/.test(l)&&!/(kya|hai|kaise)/.test(l);
if(m=q.match(/^(?:add task|task add|टास्क जोड़ो)\s*:?\s*(.+)/i)){addTask(m[1]);return 'Task jod diya: '+m[1]}
if(/(my tasks|task list|tasks? dikha|mere task|मेरे टास्क)/.test(l)){const p=S.tasks.filter(t=>!t.done);return p.length?'Baaki tasks:\n'+p.map(t=>'• '+t.text).join('\n'):'Koi task baaki nahi hai.'}
if(/\btime\b|samay|baje|समय|बजे/.test(l))return 'Abhi time hai '+new Date().toLocaleTimeString('en-IN',{hour:'numeric',minute:'2-digit'});
if(/\bdate\b|tareekh|तारीख/.test(l))return 'Aaj hai '+new Date().toLocaleDateString('en-IN',{dateStyle:'full'});
if(/^(hi|hello|hey|namaste)\b|नमस्ते/.test(l))return en?`Hello${S.name?' '+S.name:''}! How may I help you?`:`Namaste${n}! Main aapki kya madad karun?`;
if(/who are you|kaun ho|कौन हो/.test(l))return 'Main JARVIS SUPER AI hoon, aapka assistant. Abhi main Demo Mode mein hoon.';
if(/how are you|kaise ho|कैसे हो/.test(l))return en?'I am doing well, thank you.':'Main badhiya hoon, shukriya. Aap kaise hain?';
if(/thank|dhanyavad|shukriya|धन्यवाद/.test(l))return en?'You are welcome.':'Aapka swagat hai.';
if(/help|madad|मदद/.test(l))return 'Aap pooch sakte hain: time, date, "task add ...", "mere tasks".';
return 'Maaf kijiye, Demo Mode mein main yeh nahi samajh sakta. "help" likh kar dekhein.'}

const tts='speechSynthesis' in window;
function voices(){if(!tts)return[];return speechSynthesis.getVoices().filter(v=>/^(hi|en)/i.test(v.lang))}
function pick(){const v=voices(),f=/female|swara|heera|kalpana|neerja|zira|samantha/i;
return v.find(x=>x.name===S.voice)||v.find(x=>/^hi/i.test(x.lang)&&f.test(x.name))||v.find(x=>f.test(x.name))||v.find(x=>/^hi/i.test(x.lang))||v[0]}
function fill(){const s=$('voice');s.textContent='';s.add(new Option('Auto',''));voices().forEach(v=>s.add(new Option(v.name+' ('+v.lang+')',v.name)));s.value=S.voice;if(s.selectedIndex<0)s.value=''}
function say(t){if(!tts)return toast('Is browser mein bolne ki suvidha nahi hai. Chrome use karein.');
speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(t),v=pick();if(v){u.voice=v;u.lang=v.lang}
u.onerror=e=>{if(!['canceled','interrupted'].includes(e.error))toast('Awaaz nahi chali. Phone ki Text-to-speech settings check karein.')};speechSynthesis.speak(u)}
if(tts){speechSynthesis.onvoiceschanged=fill}fill();

const hist=[];
const lab=document.createElement('label');lab.textContent='AI server link (Cloudflare Worker URL)';
const url=document.createElement('input');url.type='url';url.placeholder='https://....workers.dev';url.value=S.url;lab.append(url);$('settings').prepend(lab);
const note=$('settings').querySelector('p');
function mode(on){$('status').textContent=on?'AI Connected':S.url?'AI not verified':'Demo Mode';note.textContent=S.url?'Jawab Gemini AI se aate hain. Private baatein na likhein.':'Demo Mode: AI server link daalein.'}
async function ask(list){const r=await fetch(S.url,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({messages:list}),signal:AbortSignal.timeout(30000)});
const d=await r.json();if(!r.ok||!d.text)throw Error(d.error||'Server error');return d.text}
url.onchange=async()=>{S.url=url.value.trim();save();mode(false);if(!S.url)return;
try{await ask([{role:'user',text:'hi'}]);mode(true);toast('AI connect ho gaya')}catch(e){toast('Connect nahi hua: '+e.message)}};
mode(false);
const local=/^(add task|task add|टास्क जोड़ो)|my tasks|task list|tasks? dikha|mere task|मेरे टास्क|^(time|date)\b|time kya|kitne baje|aaj (ki )?(date|tareekh)/i;
const SITES=[['YouTube',/youtube|यूट्यूब/i,'https://www.youtube.com/'],['WhatsApp',/whats ?app|व्हाट्सएप|वॉट्सऐप/i,'https://wa.me/'],['Google',/google|गूगल/i,'https://www.google.com/'],['Instagram',/insta(gram)?|इंस्टा/i,'https://www.instagram.com/'],['Facebook',/facebook|फेसबुक/i,'https://www.facebook.com/'],['Maps',/\bmaps?\b|मैप/i,'https://maps.google.com/'],['Gmail',/gmail|जीमेल/i,'https://mail.google.com/']];
function opener(q){if(!/(\bopen\b|\bkholo\b|\bkhol do\b|\bchalu karo\b|खोलो|खोल दो|ओपन)/i.test(q))return false;
const s=SITES.find(x=>x[1].test(q));if(!s)return false;
bubble(s[0]+' khol raha hoon. Na khule to button dabaiye.','bot');
const a=document.createElement('a');a.href=s[2];a.target='_blank';a.rel='noopener';a.textContent='▶ '+s[0]+' kholein';a.className='m bot';a.style.cssText='display:block;color:var(--c);font-weight:700';$('chat').append(a);a.scrollIntoView();
window.open(s[2],'_blank','noopener');if(S.speak)say(s[0]+' khol raha hoon');return true}
async function send(q){show('chat');bubble(q,'me');if(opener(q))return;let a;
if(!S.url||local.test(q))a=reply(q);
else{bubble('Soch raha hoon…','bot');const w=$('chat').lastChild;
try{a=await ask([...hist,{role:'user',text:q}]);hist.push({role:'user',text:q},{role:'model',text:a});hist.splice(0,hist.length-8);mode(true)}
catch(e){mode(false);a='AI se jawab nahi mila: '+e.message}w.remove()}
bubble(a,'bot');if(S.speak)say(a)}
$('bar').onsubmit=e=>{e.preventDefault();const v=$('msg').value.trim();if(v){$('msg').value='';send(v)}};

const SR=window.SpeechRecognition||window.webkitSpeechRecognition;let rec=null;
function listen(){if(!SR)return toast('Is browser mein mic typing support nahi hai. Chrome use karein ya likh kar bhejein.');
if(rec)return rec.stop();if(tts)speechSynthesis.cancel();rec=new SR();rec.lang=S.lang;
const on=x=>{$('orb').classList.toggle('listen',x);$('mic').textContent=x?'⏹':'🎙';$('hint').textContent=x?'Sun raha hoon…':'Button dabaiye aur boliye'};
rec.onresult=e=>send(e.results[0][0].transcript);
rec.onerror=e=>toast({'not-allowed':'Mic ki permission band hai. Address bar ke paas site settings mein Allow karein.','no-speech':'Kuch sunai nahi diya. Dobara boliye.',network:'Mic ko internet chahiye. Connection check karein.'}[e.error]||'Mic nahi chala. Dobara koshish karein.');
rec.onend=()=>{rec=null;on(false)};try{rec.start();on(true)}catch(e){rec=null;toast('Mic shuru nahi hua. Dobara dabayein.')}}
$('orb').onclick=$('mic').onclick=listen;

for(const k of ['name','lang','voice','speak']){const el=$(k),p=k==='speak'?'checked':'value';el[p]=S[k];el.onchange=()=>{S[k]=el[p];save()}}
$('test').onclick=()=>say('Namaste, main JARVIS hoon.');
$('wipe').onclick=e=>{if(e.target.dataset.sure){try{localStorage.removeItem('jarvis')}catch(x){}location.reload()}else{e.target.dataset.sure=1;e.target.textContent='Pakka? Dobara dabayein'}};
render();bubble('Namaste! Main JARVIS hoon. Kaise madad karun?','bot');
if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{});
