/* ---------- ACCOUNT: sign in, players, own data ---------- */
// Test version of the privacy text. A lawyer must check it before the app is sold. Change TERMS after every change.
const TERMS='test-1',PRIVACY=[
  'An account belongs to an adult. A child has no account: a parent or guardian adds the child as a player.',
  'We save your email address, and for each player a nickname, birth year, position and how each training went. We also save the notes of the coach, and how many questions you asked and what they cost. We do not save your conversations.',
  'Do not write a child’s full name, address, school or health details to the coach.',
  'When you ask the coach, your question goes to the AI company Anthropic, together with the player’s age, position, recent trainings and the coach’s notes, but not the nickname or your email. Anthropic can keep questions for 30 days, or longer when needed for safety or by law.',
  'Our data is stored by the company Supabase. We show no advertising and do not sell your data.',
  'You can download or delete everything at any time on this page.'];
const SAY={offline:'No connection. Check your internet and try again.',sign_in:'Please sign in again.',invalid_credentials:'The email or the password is not correct.',user_already_exists:'This email already has an account. Choose “Sign in”.',email_exists:'This email already has an account. Choose “Sign in”.',weak_password:'Choose a stronger password: longer, with letters and numbers.',email_address_invalid:'This email address does not work. Check it.',validation_failed:'Check the email address and the password.',email_not_confirmed:'First open the link in the email we sent you.',signup_disabled:'New accounts are closed at the moment.',guardian_needed:'A parent or guardian must agree first.',too_young:'The app is for players from 4 years.',too_many:'That is the most we can save.',over_request_rate_limit:'Too many tries. Wait a few minutes.',over_email_send_rate_limit:'Too many tries. Wait an hour.'};
const say=e=>SAY[e?.code]||'That did not work. Try again in a moment.';
const tick=(id,text)=>{const l=el('label',null,'tick'),i=el('input');i.type='checkbox';i.id=id;l.append(i,el('span',text));return l};
const field=(id,label,type,more={})=>{const l=el('label',label),i=el('input');Object.assign(i,{id,type,required:true},more);l.append(i);return l};
const privacy=()=>{const d=el('details'),u=el('ul');for(const t of PRIVACY)u.append(el('li',t));d.append(el('summary','What we save, and why'),u);return d};
// A form that shows its own problems, and cannot be sent twice.
function form(button,fn,...parts){
  const f=el('form'),m=el('p',null,'bad'),b=el('button',button,'go wide');m.setAttribute('role','alert');f.append(...parts,m,b);
  f.onsubmit=async e=>{e.preventDefault();if(b.disabled)return;b.disabled=true;m.textContent='';try{const t=await fn();if(t)m.textContent=t}catch(e){m.textContent=say(e)}b.disabled=false};return f;
}
let joining=true;
function renderAccount(view){
  const p=$('p-account'),head=(t,...a)=>p.replaceChildren(...(OWN.preview?[el('div','Preview with a pretend server. Do not use a real password. Nothing is sent, and closing this tab forgets everything.','box v1')]:[]),el('h2',t),...a);
  $('me').setAttribute('aria-label',OWN.user?'Account, signed in':'Account, sign in');$('me').classList.toggle('in',!!OWN.user);
  if(!OWN.user){
    const pick=el('div',null,'row two');for(const[v,t]of[[true,'New account'],[false,'Sign in']]){const b=btn(t,()=>{joining=v;renderAccount()});b.setAttribute('aria-pressed',joining==v);pick.append(b)}
    const mail=field('a-mail','Email','email',{autocomplete:'email',maxLength:200}),pass=field('a-pass',joining?'Password, at least 8 characters':'Password','password',{autocomplete:joining?'new-password':'current-password',minLength:joining?8:1,maxLength:72}),see=tick('a-see','Show the password');
    see.firstChild.onchange=e=>pass.lastChild.type=e.target.checked?'text':'password';const val=()=>[mail.lastChild.value.trim().toLowerCase(),pass.lastChild.value];
    if(!joining)return head('Your account',pick,form('Sign in',async()=>{await OWN.signIn(...val());await entered()},mail,pass,see),el('p','Forgot the password? We cannot send a new one by email yet. Ask the person who invited you.','mute'));
    const adult=tick('a-adult','I am 18 or older'),ok=tick('a-ok','I have read what is saved, and I agree');adult.firstChild.required=ok.firstChild.required=true;
    return head('Your account',el('p','You need an account only for the coach and for more than one player. Lessons, matches and training also work without one.'),pick,form('Create account',async()=>{if(!await OWN.signUp(...val(),TERMS)){joining=false;setTimeout(()=>{$('p-account').querySelector('.bad').textContent='We sent you an email. Open the link in it, then sign in here.'});return renderAccount()}await entered()},mail,pass,see,adult,privacy(),ok));
  }
  const note=el('p',null,'bad'),out=btn('Sign out',async()=>{
    out.disabled=true;await syncing;await syncAccount();out.disabled=false;const n=OWN.players.reduce((s,q)=>s+unsent(q),0);
    if(n&&!out.sure){out.sure=true;note.textContent=`${n==1?'1 training is':n+' trainings are'} not saved on the server yet, because there is no connection. Tap “Sign out” again to lose ${n==1?'it':'them'}.`;return}
    await OWN.signOut();await entered();
  });note.setAttribute('role','alert');
  if(!OWN.open){const adult=tick('a-adult','I am 18 or older'),ok=tick('a-ok','I have read what is saved, and I agree');adult.firstChild.required=ok.firstChild.required=true;return head('One more step',form('Continue',async()=>{await OWN.openAccount(TERMS);await entered()},adult,privacy(),ok),out)}
  if(view=='add'||!OWN.players.length){
    const y=new Date().getFullYear(),nick=field('a-nick','Nickname, not the full name','text',{maxLength:20,autocomplete:'off'}),born=field('a-born','Birth year','number',{min:y-100,max:y-4,inputMode:'numeric'}),pos=el('label','Position'),s=$('t-pos').cloneNode(true),yes=tick('a-guard','I am the parent or guardian of this child, or have their permission, and I agree that this is saved');
    s.id='a-pos';s.value='Any';pos.append(s);yes.hidden=true;born.lastChild.oninput=()=>{const c=y-born.lastChild.value<=18;yes.hidden=!c;yes.firstChild.required=c};
    return head('Add a player',el('p','This can be you or a child.'),form('Save player',async()=>{if(!nick.lastChild.value.trim())return'Write a nickname.';await OWN.addPlayer({nick:nick.lastChild.value.trim(),birth_year:+born.lastChild.value,position:s.value,guardian:!yes.hidden&&yes.firstChild.checked});await entered()},nick,born,pos,yes),OWN.players.length?btn('Back',()=>renderAccount()):out);
  }
  if(view=='delete'){const yes=tick('a-sure','Yes, delete everything');yes.firstChild.required=true;return head('Delete your account?',el('p','This removes your login, all players, their trainings and all notes, here and on our server. It cannot be undone.'),form('Delete for ever',async()=>{await OWN.deleteAccount();await entered()},yes),btn('Keep my account',()=>renderAccount()))}
  if(view?.id){const yes=tick('a-sure',`Yes, delete ${view.nick}`);yes.firstChild.required=true;return head(`Delete ${view.nick}?`,el('p','This removes the player and all their trainings. It cannot be undone.'),form('Delete player',async()=>{await OWN.removePlayer(view.id);await entered()},yes),btn('Keep the player',()=>renderAccount()))}
  const list=el('div'),msg=el('p',null,'mute');msg.setAttribute('role','status');
  for(const q of OWN.players){const on=q==OWN.player,r=el('div',null,'row who'),b=btn('',async()=>{OWN.choose(q.id);await entered()},'item');b.append(el('b',q.nick),`Born ${q.birth_year}, ${q.position=='Any'?'any position':q.position.toLowerCase()}`);b.setAttribute('aria-pressed',on);const x=btn('Delete',()=>renderAccount(q));x.setAttribute('aria-label','Delete '+q.nick);r.append(b,x);list.append(r)}
  const save=btn('Download my data',async()=>{save.disabled=true;msg.textContent='';try{const d=await OWN.exportData(),a=el('a');d.email=OWN.user.email;d.decide_on_this_phone=OWN.players.map(q=>({player:q.id,answers:ls.get('decide-'+q.id,[]),lessons:ls.get('seen-'+q.id,[])}));a.href=URL.createObjectURL(new Blob([JSON.stringify(d,null,1)],{type:'application/json'}));a.download='supertrainaz-my-data.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),9000);msg.textContent='Saved in your downloads.'}catch(e){msg.textContent=say(e)}save.disabled=false});
  head('Who is training?',list,OWN.players.length<8?btn('Add a player',()=>renderAccount('add')):'',el('h3','Your account'),el('p',OWN.user.email),box('row',out,save,btn('Delete account',()=>renderAccount('delete'))),note,msg,el('p','Your answers in Decide and the lessons you opened are kept only on this phone, and go away when you sign out.','mute'),privacy());
}
// After signing in or out, or choosing another player: everything on the screen belongs to that player.
async function entered(){
  usePlayer(OWN.player);useDecide();renderLessons();if(tab=='home')renderHome();notes=OWN.user?[]:ls.get('notes',[]);renderNotes();newChat();renderAccount();if(!$('p-account').hidden)$('panes').scrollTop=0;await syncing;await syncAccount();
}
// Sends and gets what changed. Without internet the phone keeps everything until the next time.
let syncing=null;const unsent=q=>ls.get('log-'+q.id,[]).filter(l=>!l.up).length;
function syncAccount(){return syncing??=(async()=>{
  if(!OWN.user||!OWN.open)return;
  try{const p=OWN.player;for(const q of OWN.players)if(q!=p&&unsent(q)){const l=await OWN.syncSessions(q.id,ls.get('log-'+q.id,[]));ls.set('log-'+q.id,l)}
    if(p){const got=await OWN.syncSessions(p.id,ls.get(my('log'),[]));if(whose!=p.id)return;const have=new Set(got.map(l=>l.at)),new2=log.filter(l=>!l.up&&!have.has(l.at));log=[...got,...new2].sort((a,b)=>a.at-b.at).slice(-60);ls.set(my('log'),log);plan()}
    const n=await OWN.notes();if(OWN.user){notes=n;renderNotes()}}catch(e){if(e.code=='sign_in')setTimeout(entered)}
})().finally(()=>syncing=null)}
// When the app opens: first what the phone knows, then the news from the server.
async function startAccount(){
  if(!AI.account)return;usePlayer(OWN.player);useDecide();renderLessons();if(tab=='home')renderHome();renderAccount();if(!OWN.user)return;
  const was=OWN.player?.id,had=OWN.open;try{await OWN.load()}catch(e){if(e.code!='sign_in')return}
  if(was!=OWN.player?.id||had!=OWN.open||!OWN.user)return entered();
  renderAccount();await syncAccount();
}
addEventListener('online',()=>{if(AI.account)syncAccount()});
$('me').hidden=!OWN.on||!!window.claude;$('me').onclick=()=>{playing=false;ui();renderAccount();show('account')};
