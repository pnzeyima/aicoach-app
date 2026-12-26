/* ---------- THE COACH SPEAKS ----------
   Reads the words under the pitch. Everything that the app itself says is recorded in voice/ (an AI voice, see tools/make-voice.py) and is fetched when it is
   needed; the phone keeps it (sw.js). Answers of the AI coach are read by the same man: our server makes the sound (AI.voice). When neither can be fetched, the voice of the phone reads.
   Also shows the notes of js/talk.js in a match, and stops the match at a mistake to explain it. */
const phoneVoice=typeof speechSynthesis=='object'&&typeof SpeechSynthesisUtterance=='function',canPlay=typeof AudioContext=='function',canSpeak=phoneVoice||canPlay;
let voiceOn=canSpeak&&ls.get('voice',false),talking=null,voiceFirst='',mute=0; // talking: {kind,until,started,sounds}; mute: how often the phone did not answer
let clipIds=null,loadIds=null,sound=null;const heard=new Map(); // the recordings that exist; the loudspeaker; sounds that are ready, by name
const clipList=()=>loadIds??=fetch('voice/list.txt').then(r=>r.ok?r.text():'').then(t=>{clipIds??=new Set(t.trim().split('\n'))}).catch(()=>{loadIds=null});
const clipsOf=t=>canPlay&&clipIds?CLIPS.cut(t,id=>clipIds.has(id)):null;
const keepSound=(id,get)=>{ // get: fetches the mp3
  let p=heard.get(id);if(!p){p=get().then(b=>sound.decodeAudioData(b)).then(b=>{ // mp3 adds a little silence at both ends
    const d=b.getChannelData(0);let a=0,z=d.length-1;while(a<z&&Math.abs(d[a])<.006)a++;while(z>a&&Math.abs(d[z])<.004)z--;return{b,a:a/b.sampleRate,l:(z-a)/b.sampleRate}});p.catch(()=>heard.delete(id));heard.set(id,p);if(heard.size>80)heard.delete(heard.keys().next().value)}
  return p;
};
const clip=id=>keepSound(id,()=>fetch(`voice/${id}.mp3`).then(r=>{if(!r.ok)throw Error(id);return r.arrayBuffer()}));
let noMan=0; // until when our server is not asked for the voice
const english=t=>{const w=t.toLowerCase().match(/\p{L}+/gu)||[];return w.filter(x=>/^(the|a|an|and|to|of|you|your|is|are|in|it|on|with|for|when|if|this|that|then|do|he|she|they)$/.test(x)).length>w.length*.12}; // the man speaks only English
const coachWords=(kind,t)=>english(t)&&AI.account&&AI.canAsk&&canPlay&&Date.now()>noMan&&(kind=='read'||mode=='lesson'&&!!scene?.s?.ai); // answers and drawings of the AI coach
const manSays=t=>{const w=CLIPS.aloud(t).trim().slice(0,1500);return keepSound('ai '+w,()=>AI.voice(w).catch(e=>{noMan=Date.now()+(e.code=='offline'?2e4:6e5);throw e}))};
const wake=()=>{sound??=new AudioContext();if(sound.state!='running')sound.resume().catch(()=>{})};
// Fetches what is said next, so that it can start at once.
function ahead(...l){if(voiceOn&&sound)for(const t of l)if(t){const c=clipsOf(t);if(c)for(const x of c)clip(x.id).catch(()=>{});else if(coachWords('pitch',t))manSays(t).catch(()=>{})}}
function bestVoice(){
  const own=(navigator.language||'').replace('_','-'),v=speechSynthesis.getVoices().filter(v=>/^en/i.test(v.lang)),score=v=>(v.localService?4:0)+(/natural|enhanced|premium/i.test(v.name)?3:0)+(v.lang.replace('_','-')==own?2:0)+(/en.GB/i.test(v.lang)?1:0)-(/compact|espeak|novelty/i.test(v.name)?5:0)+(/\b(male|daniel|arthur|george|ryan|guy|aaron|christopher|david|james)\b/i.test(v.name)?6:0); // a man when the phone tells us; Android does not
  return v.sort((a,b)=>score(b)-score(a))[0]||null;
}
const hush=()=>{const t=talking;if(!t)return;talking=null;clearTimeout(speak.wait);for(const s of t.sounds||[])try{s.stop()}catch{}if(phoneVoice)speechSynthesis.cancel()};
// Is the voice busy with this kind of text? Never waits for ever: some phones do not tell when they have finished.
const saying=kind=>{if(talking&&performance.now()>talking.until){if(!talking.started&&!talking.sounds&&!document.hidden)noVoice();hush()}return!!talking&&(!kind||talking.kind==kind)};
function noVoice(){if(++mute<2)return;note4('The voice of this phone does not answer. Open the settings of the phone and search for “text-to-speech”.');if(!clipIds?.size){voiceOn=false;ls.set('voice',false);ear()}}
// kind: pitch (words of the picture), ask, read (an answer of the coach). always: also when the voice is off.
function speak(text,kind='pitch',always=false){
  if(!canSpeak||!voiceOn&&!always)return;hush();const me=talking={kind,started:false,until:performance.now()+9000};
  (async()=>{
    if(canPlay){wake();if(!clipIds)await Promise.race([clipList(),new Promise(r=>setTimeout(r,2500))]);if(talking!=me)return;
      const l=clipsOf(text);if(l)try{const s=await Promise.race([Promise.all(l.map(c=>clip(c.id))),new Promise((_,no)=>setTimeout(()=>no(Error('slow')),4000))]);if(talking==me)play4(me,l,s);return}catch{}
      else if(coachWords(kind,text)){me.until=performance.now()+16000;me.sounds=[];try{const s=await Promise.race([manSays(text),new Promise((_,no)=>setTimeout(()=>no(Error('slow')),14000))]);if(talking==me)play4(me,[{t:text}],[s]);return}catch{}if(talking==me)me.sounds=null}}
    if(talking==me)phone(me,text);
  })();
}
// Plays the recordings one after the other, with the pauses of somebody who speaks.
async function play4(me,list,s){
  if(sound.state!='running')await Promise.race([sound.resume(),new Promise(r=>setTimeout(r,800))]);if(talking!=me)return;if(sound.state!='running'){talking=null;return} // the phone allows sound only after a tap
  let at=sound.currentTime+.04;me.started=true;me.sounds=s.map((c,i)=>{const n=sound.createBufferSource();n.buffer=c.b;n.connect(sound.destination);n.start(at,c.a,c.l);at+=c.l+CLIPS.pause(list[i].t);return n});
  me.until=performance.now()+(at-sound.currentTime)*1000+1500;me.sounds.at(-1).onended=()=>{if(talking==me)talking=null};
}
// Short parts: some phones stop in the middle of a long text.
const parts=t=>(CLIPS.aloud(t).match(/[^.!?:\n]+[.!?:]*|[.!?:]+/g)||[]).reduce((a,s)=>{if(a.length&&(a.at(-1)+s).length<150)a[a.length-1]+=s;else a.push(s.trim());return a},[]).filter(s=>/[\p{L}\p{N}]/u.test(s));
function phone(me,text){
  const list=phoneVoice?parts(text):[];if(!list.length){talking=null;return}me.until=performance.now()+4500;
  speak.wait=setTimeout(()=>{if(talking!=me)return;const v=bestVoice();speak.keep=list.map((s,i)=>{ // kept, or Chrome forgets them before they are finished
    const u=new SpeechSynthesisUtterance(s);if(v)u.voice=v;u.lang=v?.lang||'en-GB';u.rate=.96;
    u.onstart=()=>{if(talking!=me)return;me.started=true;mute=0;me.until=performance.now()+3000+list.slice(i).join(' ').length*110};
    u.onend=()=>{if(talking==me&&i==list.length-1)talking=null};u.onerror=e=>{if(talking!=me||e.error=='interrupted'||e.error=='canceled')return;talking=null;if(e.error!='not-allowed')noVoice()};return u});
    speechSynthesis.resume();for(const u of speak.keep)speechSynthesis.speak(u)},60);
}
const note4=t=>{$('note4').textContent=t;$('note4').hidden=false;clearTimeout(note4.t);note4.t=setTimeout(()=>$('note4').hidden=true,9000)};
function ear(){const b=$('ear');b.hidden=!canSpeak;b.setAttribute('aria-pressed',voiceOn);b.setAttribute('aria-label',voiceOn?'Switch the voice off':'Listen: the coach reads the words aloud')}
$('ear').onclick=()=>{voiceOn=!voiceOn;ls.set('voice',voiceOn);ear();$('note4').hidden=true;if(!voiceOn)return hush();if(canPlay)wake();if(!ls.get('aiVoice',false)){ls.set('aiVoice',true);note4('This voice is made by AI.')}N.s=null;if(mode=='match'){if(halt)speak(halt.n.say);else speak('I watch the match with you.','ask')}else if(!playing)speak(scene?.frames[scene.k].say||'','ask')};
if(phoneVoice)speechSynthesis.getVoices();ear();
addEventListener('pointerdown',()=>{if(voiceOn&&canPlay&&sound?.state!='running'){wake();if(!clipIds)clipList()}},{capture:true}); // sound is allowed only after a tap
document.addEventListener('visibilitychange',()=>{if(document.hidden){if(saying('pitch'))N.cut=true;hush()}});addEventListener('pagehide',()=>hush());

/* ----- lessons, exercises, Decide and pictures of the coach ----- */
const N={s:null,k:0,t:0,cut:false};
function narrate(){
  if(!voiceOn||mode!='lesson'||!scene)return;
  if(!playing){if(saying('pitch')){hush();N.cut=true}return} // paused: the same words again when it goes on
  if(N.s!=scene||N.k!=scene.k||scene.t<N.t-.3||N.cut){const first=N.s==scene?'':voiceFirst;Object.assign(N,{s:scene,k:scene.k,cut:false});speak((first?first+' ':'')+scene.frames[scene.k].say);voiceFirst='';ahead(scene.frames[scene.k+1]?.say)}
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
  const c=in3?V3.says()?.clock??-1:G.clock,list=G.notes||[];if(T4.n!=list.length){T4.n=list.length;ahead(list.at(-1)?.say)} // in 3D a note is known 3 seconds before it is said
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
  speak(`Full time. Yellow ${a}, Blue ${z}. `+(l.length?`What to learn: ${l[0].what[0].toLowerCase()+l[0].what.slice(1)}, ${l[0].n} times. ${l[0].tip}`:''),'end');
}
