/* ---------- ACCOUNT: sign in, players, own data ---------- */
// Test version of the privacy text. A lawyer must check it before the app is sold. Change TERMS after every change.
const TERMS='test-5',PRIVACY=[
  'An account belongs to an adult. A child has no account: a parent or guardian adds the child as a player.',
  'We save your email address, and for each player a nickname, birth year, position, how each training went, the results of small tests and the best result in each situation of Decide. We also save your plan, which plan you would like, older study notes if you made them, and how many questions you asked and what they cost. We do not save your conversations.',
  'Do not write a child’s full name, address, school or health details to the coach.',
  'When you ask the coach, your question goes to the AI company Anthropic, together with the player’s age, position, plan, recent trainings, and test results, but not the nickname or your email. Anthropic can keep questions for 30 days, or longer when needed for safety or by law.',
  'When the coach reads an answer aloud, the words of that answer can go to the voice company DeepInfra, without your name or email.',
  'When you search for an opponent, the name of the team, its country and its league go to Anthropic, which searches the internet. The app is only for adult teams there: do not search for children or for private people. What was found stays on your phone.',
  'Our data is stored by the company Supabase. We show no advertising and do not sell your data.',
  'You can download or delete everything at any time on this page.'];
const SAY={offline:'No connection. Check your internet and try again.',sign_in:'Please sign in again.',invalid_credentials:'The email or the password is not correct.',user_already_exists:'This email already has an account. Choose “Sign in”.',email_exists:'This email already has an account. Choose “Sign in”.',weak_password:'Choose a stronger password: longer, with letters and numbers.',email_address_invalid:'This email address does not work. Check it.',validation_failed:'Check the email address and the password.',email_not_confirmed:'First open the link in the email we sent you.',signup_disabled:'New accounts are closed at the moment.',guardian_needed:'A parent or guardian must agree first.',too_young:'The app is for players from 4 years.',too_many:'That is the most we can save.',otp_expired:'This code is not correct, or it is too old. Check it, or ask for a new one.',email_address_not_authorized:'We cannot send emails to this address yet.',over_request_rate_limit:'Too many tries. Wait a few minutes.',over_email_send_rate_limit:'We just sent an email. Wait a few minutes, then try again.'};
const say=e=>SAY[e?.code]||'That did not work. Try again in a moment.';
const tick=(id,text)=>{const l=el('label',null,'tick'),i=el('input');i.type='checkbox';i.id=id;l.append(i,el('span',text));return l};
const field=(id,label,type,more={})=>{const l=el('label',label),i=el('input');Object.assign(i,{id,type,required:true},more);l.append(i);return l};
const privacy=()=>{const d=el('details'),u=el('ul');for(const t of PRIVACY)u.append(el('li',t));d.append(el('summary','What we save, and why'),u);return d};
// A form that shows its own problems, and cannot be sent twice.
function form(button,fn,...parts){
  const f=el('form'),m=el('p',null,'bad'),b=el('button',button,'go wide');m.setAttribute('role','alert');f.append(...parts,m,b);
  f.onsubmit=async e=>{e.preventDefault();if(b.disabled)return;b.disabled=true;m.textContent='';try{const t=await fn();if(t)m.textContent=t}catch(e){m.textContent=say(e)}b.disabled=false};return f;
}
// Asked for a new password: remembered for an hour, because people leave the app to read the email.
const CODE=(OWN.preview?'preview-':'')+'reset';let toldAt=ls.get(CODE,null);const waiting=()=>{if(toldAt&&!(Date.now()-toldAt.at<36e5&&Date.now()>=toldAt.at))stopReset();return toldAt},stopReset=()=>{toldAt=null;ls.drop(CODE)};
let joining=!ls.get('joined',false); // a phone that was signed in before starts with “Sign in”
let typed='';const face=$('me').innerHTML,first=n=>[...n][0].toUpperCase(),badge=n=>{const s=el('span',first(n),'face');s.setAttribute('aria-hidden','true');return s};
// The two ticks that every account needs, with the text they are about.
const agree=()=>{const a=[tick('a-adult','I am 18 or older'),tick('a-ok','I have read what is saved, and I agree')];for(const t of a)t.firstChild.required=true;return[privacy(),...a]};
function renderAccount(view){
  const p=$('p-account'),head=(t,...a)=>p.replaceChildren(...(OWN.preview?[el('div','Preview with a pretend server. Do not use a real password. Nothing is sent, and closing this tab forgets everything.','box v1')]:[]),el('h2',t),...a);
  const who=OWN.user&&OWN.player;if(!OWN.user&&waiting())view='code';p.dataset.sub=view&&(OWN.players.length||!OWN.user)?1:'';$('me').setAttribute('aria-label',who?`Account, ${who.nick} is training`:OWN.user?'Account, signed in':'Account, sign in');$('me').classList.toggle('in',!!OWN.user);if(who)$('me').replaceChildren(badge(who.nick));else $('me').innerHTML=face;
  if(!OWN.user){
    const secretOf=(label,min,auto)=>{const f=field('a-pass',label,'password',{autocomplete:auto,minLength:min,maxLength:72}),key=f.lastChild,see=btn('Show',()=>{const on=key.type=='password';key.type=on?'text':'password';see.textContent=on?'Hide':'Show';see.setAttribute('aria-label',(on?'Hide':'Show')+' the password')},'see'),d=el('div',null,'secret');see.type='button';see.setAttribute('aria-label','Show the password');d.append(f,see);return[d,key]};
    const ask=async email=>{await OWN.sendCode(email);toldAt={email,at:Date.now()};ls.set(CODE,toldAt)},back=btn('Back to sign in',()=>{stopReset();joining=false;renderAccount()});
    if(view=='forgot'){const m=field('a-mail','Email','email',{autocomplete:'email',maxLength:200,value:typed});return head('Get a new password',el('p','We send a code to your email. With it you choose a new password.'),form('Send me a code',async()=>{await ask(m.lastChild.value.trim().toLowerCase());renderAccount();deeper()},m),back)}
    if(view=='code'){
      const email=toldAt.email,c=field('a-code','Code from the email','text',{autocomplete:'one-time-code',inputMode:'numeric',maxLength:14}),[d,key]=secretOf('New password, at least 8 characters',8,'new-password'),note=el('p',null,'mute'),again=btn('Send a new code',async()=>{again.disabled=true;note.textContent='';try{await ask(email);note.textContent='A new code is on its way. The old one does not work any more.'}catch(e){note.textContent=say(e)}setTimeout(()=>again.disabled=false,6e4)});note.setAttribute('role','status');
      if(Date.now()-toldAt.at<6e4){again.disabled=true;setTimeout(()=>again.disabled=false,6e4-(Date.now()-toldAt.at))}
      return head('Choose a new password',el('p',`If ${email} has an account, a code is on its way. It works for one hour. Look in the spam folder too.`),...(OWN.preview?[el('p','Preview: no email is sent. The code is 123456.','mute')]:[]),form('Save the new password',async()=>{const n=c.lastChild.value.replace(/\D/g,'');if(n.length<6)return'Write the whole code from the email.';await OWN.newPassword(email,n,key.value);stopReset();await entered()},c,d),again,note,back);
    }
    const pick=el('div',null,'row two');for(const[v,t]of[[true,'New account'],[false,'Sign in']]){const b=btn(t,()=>{joining=v;renderAccount()});b.setAttribute('aria-pressed',joining==v);pick.append(b)}
    const mail=field('a-mail','Email','email',{autocomplete:'email',maxLength:200}),[secret,key]=joining?secretOf('Password, at least 8 characters',8,'new-password'):secretOf('Password',1,'current-password'),val=()=>[mail.lastChild.value.trim().toLowerCase(),key.value];
    if(!joining)return head('Sign in',pick,form('Sign in',async()=>{await OWN.signIn(...val());await entered()},mail,secret),OWN.mail?btn('Forgot the password?',()=>{typed=mail.lastChild.value.trim();renderAccount('forgot');deeper()}):el('p','Forgot the password? We cannot send a new one by email yet. Ask the person who invited you.','mute'));
    return head('Create an account',el('p','For asking the coach, and for more than one player. Everything else works without an account.'),pick,form('Create account',async()=>{if(!await OWN.signUp(...val(),TERMS)){joining=false;setTimeout(()=>{$('p-account').querySelector('.bad').textContent='We sent you an email. Open the link in it, then sign in here.'});return renderAccount()}await entered()},mail,secret,...agree()));
  }
  const note=el('p',null,'bad'),out=btn('Sign out',async()=>{
    out.disabled=true;await syncing;await syncAccount();out.disabled=false;const n=OWN.players.reduce((s,q)=>s+unsent(q),0);
    if(n&&!out.sure){out.sure=true;note.textContent=`${n==1?'1 training or test is':n+' trainings or tests are'} not saved on the server yet, because there is no connection. Tap “Sign out” again to lose ${n==1?'it':'them'}.`;return}
    await OWN.signOut();joining=false;await entered();
  });note.setAttribute('role','alert');
  ls.set('joined',true);const old=OWN.open&&OWN.terms!=TERMS;if(!OWN.open||old)return head('One more step',old?el('p','The text about what we save has changed. New: a voice company can make the sound when the coach reads an answer aloud, and the page with study notes is gone. Please read it and agree.'):'',form('Continue',async()=>{await OWN.openAccount(TERMS);await entered()},...agree()),out);
  if(view=='add'||!OWN.players.length){
    const y=new Date().getFullYear(),nick=field('a-nick','Nickname, not the full name','text',{maxLength:20,autocomplete:'off'}),born=field('a-born','Birth year','number',{min:y-100,max:y-4,inputMode:'numeric'}),pos=el('label','Position'),s=$('t-pos').cloneNode(true),yes=tick('a-guard','I am the parent or guardian of this child, or have their permission, and I agree that this is saved');
    s.id='a-pos';s.value='Any';pos.append(s);yes.hidden=true;born.lastChild.oninput=()=>{const c=y-born.lastChild.value<=18;yes.hidden=!c;yes.firstChild.required=c};
    return head('Add a player',el('p',OWN.players.length?'This can be you or a child.':'Who will train? This can be you or a child. Then you are ready.'),form('Save player',async()=>{if(!nick.lastChild.value.trim())return'Write a nickname.';await OWN.addPlayer({nick:nick.lastChild.value.trim(),birth_year:+born.lastChild.value,position:s.value,guardian:!yes.hidden&&yes.firstChild.checked});await entered()},nick,born,pos,yes),OWN.players.length?btn('Back',()=>renderAccount()):out);
  }
  if(view=='delete'){const yes=tick('a-sure','Yes, delete everything');yes.firstChild.required=true;return head('Delete your account?',el('p','This removes your login, all players, their trainings and all notes, here and on our server. It cannot be undone.'),form('Delete for ever',async()=>{await syncing;await OWN.deleteAccount();ls.drop('joined');joining=true;await entered()},yes),btn('Keep my account',()=>renderAccount()))}
  if(view?.id){const yes=tick('a-sure',`Yes, delete ${view.nick}`);yes.firstChild.required=true;return head(`Delete ${view.nick}?`,el('p','This removes the player and all their trainings. It cannot be undone.'),form('Delete player',async()=>{await syncing;await OWN.removePlayer(view.id);await entered()},yes),btn('Keep the player',()=>renderAccount()))}
  const list=el('div'),gone=el('div',null,'row'),msg=el('p',null,'mute');msg.setAttribute('role','status');
  for(const q of OWN.players){const on=q==OWN.player,r=el('div',null,'row who'),b=btn('',async()=>{OWN.choose(q.id);await entered()},'item');const t=el('span');t.append(el('b',q.nick),`Born ${q.birth_year}, ${q.position=='Any'?'any position':q.position.toLowerCase()}`);b.append(badge(q.nick),t);if(on)b.append(el('span','✓ Training','now'));b.setAttribute('aria-pressed',on);r.append(b);list.append(r);const x=btn('Delete '+q.nick,()=>renderAccount(q));gone.append(x)}
  const save=btn('Download my data',async()=>{save.disabled=true;msg.textContent='';try{const d=await OWN.exportData(),a=el('a');d.email=OWN.user.email;d.decide_on_this_phone=OWN.players.map(q=>({player:q.id,answers:ls.get('decide-'+q.id,[]),lessons:ls.get('seen-'+q.id,[]),plan:ls.get('week-'+q.id,null)}));a.href=URL.createObjectURL(new Blob([JSON.stringify(d,null,1)],{type:'application/json'}));a.download='supertrainaz-my-data.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),9000);msg.textContent='Saved in your downloads.'}catch(e){msg.textContent=say(e)}save.disabled=false});
  const more=el('details',null,'set'),drop=btn('Delete account',()=>renderAccount('delete'));gone.append(drop);
  more.append(el('summary','Settings and my data'),el('p','The lessons you opened, your weekly plan and the list of your answers in Decide are kept only on this phone, and go away when you sign out. Your points are saved in your account.','mute'),box('row',save),msg,privacy(),el('h3','Delete'),gone);
  const mine=el('div',null,'row mine');mine.append(el('span',OWN.user.email),out);
  head('Who is training?',planLine(),list,OWN.players.length<8?btn('+ Add a player',()=>renderAccount('add'),'wide'):'',btn(`Go on as ${OWN.player.nick}`,()=>show('home'),'go wide'),mine,note,more);
}
// After signing in or out, or choosing another player: everything on the screen belongs to that player.
async function entered(){
  usePlan();usePlayer(OWN.player);useDecide();renderLessons();if(tab=='home')renderHome();newChat();renderAccount();if(!$('p-account').hidden)$('panes').scrollTop=0;const want=ls.get('want',null);if(want&&OWN.user&&OWN.open){ls.drop('want');try{await OWN.wishPlan(want);renderAccount()}catch{}}await syncing;await syncAccount();
}
// Sends and gets what changed. Without internet the phone keeps everything until the next time.
let syncing=null;const unsent=q=>ls.get('log-'+q.id,[]).filter(l=>!l.up).length+(OWN.terms==TERMS?ls.get('tests-'+q.id,[]).filter(l=>!l.up).length:0);
let onceMore=false; // something was saved while the last was still being sent
function syncAccount(){if(syncing)onceMore=true;return syncing??=(async()=>{
  if(!OWN.user||!OWN.open)return;
  try{const p=OWN.player;for(const q of OWN.players)if(q!=p&&ls.get('log-'+q.id,[]).some(l=>!l.up)){const l=await OWN.syncSessions(q.id,ls.get('log-'+q.id,[]));ls.set('log-'+q.id,l)}
    if(p){const got=await OWN.syncSessions(p.id,ls.get(my('log'),[]));if(whose!=p.id)return;const have=new Set(got.map(l=>l.at)),new2=log.filter(l=>!l.up&&!have.has(l.at));log=[...got,...new2].sort((a,b)=>a.at-b.at).slice(-300);ls.set(my('log'),log);plan()}
    if(OWN.terms==TERMS)for(const q of OWN.players){const mine=ls.get('tests-'+q.id,[]);if(q!=p&&!mine.some(l=>!l.up))continue;const got=await OWN.syncTests(q.id,mine),has=new Set(got.map(l=>l.at+l.k));ls.set('tests-'+q.id,[...got,...ls.get('tests-'+q.id,[]).filter(l=>!l.up&&!has.has(l.at+l.k))].sort((a,b)=>a.at-b.at).slice(-300))}
    if(OWN.terms==TERMS&&p&&whose==p.id){const all=await OWN.syncBest(p.id,bests,POINTS.merge);if(whose==p.id){bests=POINTS.merge(bests,all);ls.set(my('best'),bests);if(tab=='decide'&&!D&&!pic&&decidePage=='home')decideHome()}}}catch(e){if(e.code=='sign_in')setTimeout(entered)}
})().finally(()=>{syncing=null;if(onceMore){onceMore=false;return syncAccount()}})}
// When the app opens: first what the phone knows, then the news from the server.
async function startAccount(){
  if(!AI.account)return;usePlan();usePlayer(OWN.player);useDecide();renderLessons();if(tab=='home')renderHome();renderAccount();if(!OWN.user)return;
  const was=OWN.player?.id,had=OWN.open,tier=OWN.plan;try{await OWN.load()}catch(e){if(e.code!='sign_in')return}
  if(was!=OWN.player?.id||had!=OWN.open||!OWN.user||tier!=OWN.plan)return entered();
  renderAccount();await syncAccount();
}
addEventListener('online',()=>{if(AI.account)syncAccount()});
$('me').hidden=!OWN.on||!!window.claude;$('me').onclick=()=>{playing=false;ui();renderAccount();show('account')};
