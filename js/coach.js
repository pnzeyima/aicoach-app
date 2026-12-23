/* ---------- STUDY ---------- */
let notes=ls.get('notes',[]);
const TOPICS=['Latest tactical trends in professional football this season','How top academies develop players aged 6 to 12','Set-piece ideas used by successful teams recently','How teams beat a high press','Recent research on scanning and decision making in football','Youth football injury prevention, latest evidence','Goalkeeper training methods in modern football','Small-sided games and what each one teaches','How elite teams defend the counter-attack','Football development and academies in East Africa'];
const nextTopic=()=>TOPICS.find(t=>!notes.some(n=>n.topic==t))||TOPICS[Math.floor(Date.now()/864e5)%TOPICS.length];
function renderNotes(){
  const n=$('notes');n.replaceChildren();if(!$('s-topic').value)$('s-topic').value=nextTopic();
  if(!notes.length){const p=document.createElement('div');p.className='box';p.textContent='No notes yet. Tap “Study this now” and the coach will do its first piece of research.';n.append(p);return}
  [...notes].reverse().forEach(o=>{const d=document.createElement('div');d.className='drill';const h=document.createElement('h3');h.textContent=o.topic;const m=document.createElement('p');m.className='mute';m.textContent=new Date(o.at).toLocaleDateString();const t=document.createElement('p');t.style.whiteSpace='pre-wrap';t.textContent=o.text;d.append(h,m,t);
    (o.sources||[]).forEach(s=>{if(!/^https?:\/\//.test(s.url))return;const a=document.createElement('a');a.href=s.url;a.textContent=s.title||s.url;a.style.cssText='display:block;font-size:14px;padding:4px 0;overflow-wrap:anywhere';d.append(a)});
    const b=document.createElement('button');b.textContent='Forget this note';b.onclick=async()=>{if(AI.canSave&&o.id){try{await AI.removeNote(o.id)}catch{$('s-msg').textContent='Could not remove that note.'}}else{notes=notes.filter(x=>x!==o);ls.set('notes',notes);renderNotes()}};d.append(b);n.append(d)});
}
const why=e=>e?.code=='rate_limited'?'The coach needs a rest: the usage limit was reached. Try again later.':e?.code=='not_granted'?'Allow this page to use Claude, then try again.':'That did not work. Check your connection and try again.';
let studying=false;
async function study(topic){
  if(studying)return;if(!AI.canAsk){$('s-msg').textContent='Studying works when this page is open in Claude while you are signed in.';return}
  studying=true;$('s-go').disabled=true;$('s-msg').textContent='Searching and reading. This can take a minute…';
  try{const r=await AI.research(topic);
    const o={topic,text:r.text.trim().slice(0,2500),sources:(r.sources||[]).slice(0,5).map(s=>({url:String(s.url),title:String(s.title||s.url).slice(0,140)})),at:Date.now()};
    const saved=await AI.saveNote(o);
    if(!saved){notes.push(o);ls.set('notes',notes.slice(-30))}else if(!notes.some(n=>n.at==o.at))notes.push({id:'n'+o.at,...o});
    $('s-topic').value='';renderNotes();$('s-msg').textContent='Learned. The coach will use this note from now on.';
  }catch(e){$('s-msg').textContent=why(e)}
  studying=false;$('s-go').disabled=false;
}
$('s-go').onclick=()=>study($('s-topic').value.trim()||nextTopic());
$('s-auto').checked=ls.get('auto',false);$('s-auto').onchange=e=>{ls.set('auto',e.target.checked);if(e.target.checked)auto()};
function auto(){const d=new Date().toDateString();if(AI.canAsk&&ls.get('auto',false)&&ls.get('day','')!=d){ls.set('day',d);setTimeout(()=>study(nextTopic()),4000)}}

/* ---------- COACH ---------- */
// What is known about the player, the match and the notes; the rules of the coach are in js/brain.js.
const facts=()=>coachFacts({age:$('t-age').value,position:$('t-pos').value,focus:FOCUS[$('t-foc').value][0],minutes:$('t-min').value,has:$('t-eq').selectedOptions[0].text,sessions:log.slice(-6).map(l=>FOCUS[l.f]?.[0]+' '+l.how).join('; '),match:matchText(),notes:notes.slice(-8).map(n=>`[${n.topic}] ${n.text.slice(0,600)}`).join('\n')});
let chat=[],busy=null;
function bubble(m){const d=document.createElement('div');d.className='msg'+(m.role=='user'?' me':'');d.textContent=m.show??m.content;$('chat').append(d);if(m.scene)addPlay(d,m.scene);$('panes').scrollTop=1e6;return d}
function addPlay(d,s){const b=document.createElement('button');b.textContent='Show “'+s.title+'” again';b.onclick=()=>loadScene(s);d.append(b)}
let greeted=false;
function hello(){if(greeted)return;greeted=true;if(!chat.length)bubble({role:'assistant',content:AI.canAsk?'Welcome. Tell me what you want to improve, and I will show you on the pitch above. How old is the player, and what is the biggest problem right now?':'Lessons, matches and training work here. To talk with the coach, open this page in Claude while signed in.'});
  const c=['Show me how to beat a high press','My 8-year-old loses the ball when dribbling','Build a 7 v 7 match against a stronger team'];$('chips').replaceChildren(...(AI.canAsk&&!chat.length?c.map(t=>{const b=document.createElement('button');b.textContent=t;b.onclick=()=>ask(t);return b}):[]))}
async function ask(q){
  if(busy){return}if(!AI.canAsk){bubble({role:'assistant',content:AI.ready?'I can only answer when this page is open in Claude while you are signed in.':'One moment, I am still getting ready.'});return}
  $('chips').replaceChildren();chat.push({role:'user',content:q});bubble(chat.at(-1));const d=bubble({role:'assistant',content:'Thinking…'}),cut=t=>t.split(/```/)[0].trim();
  busy=new AbortController();$('send').textContent='Stop';
  try{
    const h=chat.slice(-12);while(h[0].role!='user')h.shift();h[0]={role:'user',content:coachRules(FORMS,STYLES)+'\n\n'+facts()+'\n\nThe conversation starts here.\n'+h[0].content};
    const r=await AI.askCoach(h.map(({role,content})=>({role,content})),{signal:busy.signal,onText:({text})=>{d.textContent=cut(text)+(text.includes('```')?'\n\nDrawing it on the pitch…':'');$('panes').scrollTop=1e6}});
    const m={role:'assistant',content:r.text,show:cut(r.text)||'Watch the pitch.'},k=r.text.match(/```(scene|match)\s*([\s\S]*?)```/);d.textContent=m.show;
    if(k)try{const o=JSON.parse(k[2]);if(k[1]=='match')doMatch(o);else{m.scene=clean(o);loadScene(m.scene);addPlay(d,m.scene)}}catch{d.textContent+='\n\nI could not draw that one. Ask me to show it again.'}
    chat.push(m);
  }catch(e){chat.pop();d.textContent=e?.code=='aborted'||busy.signal.aborted?'Stopped.':why(e);if(!$('q').value)$('q').value=q}
  busy=null;$('send').textContent='Ask';$('panes').scrollTop=1e6;
}
$('askf').onsubmit=e=>{e.preventDefault();if(busy){busy.abort();return}const q=$('q').value.trim();if(q){$('q').value='';ask(q)}};
$('q').onkeydown=e=>{if(e.key=='Enter'&&!e.shiftKey&&matchMedia('(pointer:fine)').matches){e.preventDefault();$('askf').requestSubmit()}};

/* ---------- CONNECT ---------- */
function boot(){return AI.connect({
  ready(){hello();if(AI.canAsk)auto()},
  notes(n){notes=n;renderNotes()},
  sessions(old){const m=new Map(log.map(l=>[l.at,l]));old.forEach(l=>{if(l.how)m.set(l.at,l)});log=[...m.values()].sort((a,b)=>a.at-b.at).slice(-60);plan()}
})}
