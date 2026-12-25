/* ---------- THE COACH SPEAKS ----------
   Reads the words under the pitch with the voice of the phone: free, nothing is sent by us, and it works for everything that is shown there.
   Also shows the notes of js/talk.js in a match, and stops the match at a mistake to explain it. */
const canSpeak=typeof speechSynthesis=='object'&&typeof SpeechSynthesisUtterance=='function';
let voiceOn=canSpeak&&ls.get('voice',false),talking=null,voiceFirst='',mute=0; // talking: {kind,until,started}; mute: how often the phone did not answer
// Words that a voice reads badly.
const aloud=t=>String(t).replace(/\b\d(?:-\d){2,}\b/g,f=>f.replace(/-/g,' ')).replace(/(\d+)\s*v\s*(\d+)/g,'$1 against $2').replace(/(\d+)\s*[–-]\s*(\d+)/g,'$1 to $2').replace(/(\d)\s*m\b/g,'$1 metres').replace(/https?:\S+/g,'').replace(/[*#_`“”]/g,'').replace(/′/g,' minutes').replace(/\s+/g,' ').trim();
// Short parts: some phones stop in the middle of a long text.
const parts=t=>(aloud(t).match(/[^.!?:\n]+[.!?:]*|[.!?:]+/g)||[]).reduce((a,s)=>{if(a.length&&(a.at(-1)+s).length<150)a[a.length-1]+=s;else a.push(s.trim());return a},[]).filter(s=>/[\p{L}\p{N}]/u.test(s));
function bestVoice(){
  const own=(navigator.language||'').replace('_','-'),v=speechSynthesis.getVoices().filter(v=>/^en/i.test(v.lang)),score=v=>(v.localService?4:0)+(/natural|enhanced|premium/i.test(v.name)?3:0)+(v.lang.replace('_','-')==own?2:0)+(/en.GB/i.test(v.lang)?1:0)-(/compact|espeak|novelty/i.test(v.name)?5:0);
  return v.sort((a,b)=>score(b)-score(a))[0]||null;
}
const hush=()=>{if(!talking)return;talking=null;clearTimeout(speak.wait);speechSynthesis.cancel()};
// Is the voice busy with this kind of text? Never waits for ever: some phones do not tell when they have finished.
const saying=kind=>{if(talking&&performance.now()>talking.until){if(!talking.started&&!document.hidden)noVoice();hush()}return!!talking&&(!kind||talking.kind==kind)};
function noVoice(){if(++mute<2)return;note4('The voice of this phone does not answer. Open the settings of the phone and search for “text-to-speech”.');voiceOn=false;ls.set('voice',false);ear()}
// kind: pitch (words of the picture), ask, read (an answer of the coach). always: also when the voice is off.
function speak(text,kind='pitch',always=false){
  if(!canSpeak||!voiceOn&&!always)return;const list=parts(text);if(!list.length)return;hush();
  const me=talking={kind,started:false,until:performance.now()+4500};
  speak.wait=setTimeout(()=>{if(talking!=me)return;const v=bestVoice();speak.keep=list.map((s,i)=>{ // kept, or Chrome forgets them before they are finished
    const u=new SpeechSynthesisUtterance(s);if(v)u.voice=v;u.lang=v?.lang||'en-GB';u.rate=.96;
    u.onstart=()=>{if(talking!=me)return;me.started=true;mute=0;me.until=performance.now()+3000+list.slice(i).join(' ').length*110};
    u.onend=()=>{if(talking==me&&i==list.length-1)talking=null};u.onerror=e=>{if(talking!=me||e.error=='interrupted'||e.error=='canceled')return;talking=null;if(e.error!='not-allowed')noVoice()};return u});
    speechSynthesis.resume();for(const u of speak.keep)speechSynthesis.speak(u)},60);
}
const note4=t=>{$('note4').textContent=t;$('note4').hidden=false;clearTimeout(note4.t);note4.t=setTimeout(()=>$('note4').hidden=true,9000)};
function ear(){const b=$('ear');b.hidden=!canSpeak;b.setAttribute('aria-pressed',voiceOn);b.setAttribute('aria-label',voiceOn?'Switch the voice off':'Listen: the coach reads the words aloud')}
$('ear').onclick=()=>{voiceOn=!voiceOn;ls.set('voice',voiceOn);ear();$('note4').hidden=true;if(!voiceOn)return hush();N.s=null;if(mode=='match'){if(halt)speak(halt.n.say);else speak('I watch the match with you.','ask')}else if(!playing)speak(scene?.frames[scene.k].say||'','ask')};
if(canSpeak)speechSynthesis.getVoices();ear();
document.addEventListener('visibilitychange',()=>{if(document.hidden){if(saying('pitch'))N.cut=true;hush()}});addEventListener('pagehide',()=>hush());

/* ----- lessons, exercises, Decide and pictures of the coach ----- */
const N={s:null,k:0,t:0,cut:false};
function narrate(){
  if(!voiceOn||mode!='lesson'||!scene)return;
  if(!playing){if(saying('pitch')){hush();N.cut=true}return} // paused: the same words again when it goes on
  if(N.s!=scene||N.k!=scene.k||scene.t<N.t-.3||N.cut){const first=N.s==scene?'':voiceFirst;Object.assign(N,{s:scene,k:scene.k,cut:false});speak((first?first+' ':'')+scene.frames[scene.k].say);voiceFirst=''}
  N.t=scene.t;
}

/* ----- the match ----- */
let halt=null,said=null; // halt: the match stands still, {n: note, left, in3}; said: the note under the pitch, {say,left}
const T4={G:null,i:0,done:false};
$('m-teach').checked=ls.get('teach',true);$('m-teach').onchange=()=>{ls.set('teach',$('m-teach').checked);if(halt)goOn()};
const coachSays=()=>halt?(halt.in3?'':'Look again. ')+halt.n.say:said?.say;
const readTime=t=>cl(t.length*.065,4,14);
function goOn(){halt=null;said=null;if(saying('pitch'))hush();ui();text()}
// Called for every picture. True: the match stands still.
function coachMatch(dt){
  if(mode!='match'||!G){if(halt||said){halt=said=null;ui()}T4.G=null;return false}
  if(T4.G!=G){Object.assign(T4,{G,i:0,done:false});said=null;$('learned').hidden=true;if(halt){halt=null;ui()}if(saying())hush()}
  const in3=on3();
  if(halt){if(halt.in3!=in3){goOn();return false}if((halt.left-=dt)>0||saying('pitch'))return true;goOn();return false}
  if(!playing){if(G.done&&!T4.done){T4.done=true;said=null;learned();text()}else if(saying('pitch'))hush();return false}
  if(said&&(said.left-=dt)<=0&&!saying('pitch'))said=null;
  const c=in3?V3.says()?.clock??-1:G.clock,list=G.notes||[];
  for(let i=T4.i;i<list.length;i++){
    const n=list[i],stop=n.stop&&!n.used&&speed<=1&&$('m-teach').checked;
    if(stop&&(in3?c>=n.from-.25&&c<Math.min(n.at,n.from+.5):c>=n.at&&c<n.at+3&&!G.done)){n.used=true;halt={n,left:readTime(n.say),in3};said=null;speak((in3?'Look. ':'Look again. ')+n.say);ui();text();return true} // 3D is a little behind the match, so it stops before the mistake; the drawing goes back to that moment
    if(c<n.at)break;T4.i=i+1;if(n.used)continue;
    if(n.goal||!saying('pitch')){said={say:n.say,left:readTime(n.say)};if(speed<=2||n.goal)speak(n.say)}
  }
  return false;
}
// After the match: what to learn from it.
function learned(){
  const l=TALK.learn(),b=$('learned'),[a,z]=G.sc;b.replaceChildren(el('h3','What to learn from this match'));
  if(l.length){const u=el('ul');for(const q of l){const i=el('li');i.append(el('b',`${q.what}: ${q.n} times.`),' '+q.tip);u.append(i)}b.append(u)}else b.append(el('p','No mistake came again and again. Play a stronger team, or another plan.'));
  b.append(el('p','The players on the pitch are simulated. A qualified coach has not checked these tips yet.','mute'));b.hidden=false;if(tab=='match')$('panes').scrollTop=0;
  speak(`Full time. Yellow ${a}, Blue ${z}. `+(l.length?`What to learn: ${l[0].what.toLowerCase()}, ${l[0].n} times. ${l[0].tip}`:''),'end');
}
