/* ---------- WHAT WOULD YOU DO? (Decide tab) ----------
   run-up -> freeze and countdown -> choice -> the pitch plays the result. Results stay on this phone. */
const ROUND=5,VERDICT=['Not this time','That can work','Best choice!'];
let D=null; // running round: {list,i,phase:'lead'|'ask'|'done',s,left,ms,limit,res}
const BY_ID=Object.fromEntries(SITUATIONS.map(q=>[q.id,q]));
let decided=ls.get(my('decide'),[]),bests={}; // {id,type,q,ms,at}; q: 2 best, 1 can work, 0 not, and ms is missing after a time-out
const el=(tag,text,cls)=>{const e=document.createElement(tag);if(text!=null)e.textContent=text;if(cls)e.className=cls;return e};
const btn=(text,fn,cls)=>{const b=el('button',text,cls);b.onclick=fn;return b};
const secs=ms=>(ms/1000).toFixed(1)+' s';

// How well each type goes, from the last 12 answers of that type.
function decideStats(){
  return Object.entries(TYPES).map(([k,t])=>{const a=decided.filter(d=>d.type==k).slice(-12),m=a.filter(d=>d.ms!=null);
    return{k,t,n:a.length,best:a.filter(d=>d.q==2).length,score:a.length?a.reduce((s,d)=>s+d.q,0)/a.length/2:null,ms:m.length?m.reduce((s,d)=>s+d.ms,0)/m.length:null}});
}
// A bar that shows how many of all are good, and one mark for each answer of a round.
const bar=(a,n)=>{const o=el('span',null,'bar'),i=el('i');i.style.width=(n?a/n*100:0)+'%';o.append(i);return o},marks=res=>{const m=el('div',null,'marks');for(const r of res)m.append(el('span',['✕','OK','✓'][r.q],'m'+r.q));m.setAttribute('aria-hidden','true');return m};
// The type to work on: at least 3 answers and not yet good. null if there is none.
const weakest=()=>decideStats().filter(s=>s.n>=3&&s.score<.8).sort((a,b)=>a.score-b.score)[0]||null;
function showHelp(t){loadScene(t.drill?DRILLS[t.drill]:LESSONS.find(l=>l.title==t.lesson));$('panes').scrollTop=0}

function useDecide(){decided=ls.get(my('decide'),[]);bests=firstBests();if(tab=='decide')decideHome()} // another player was chosen
// The best result in each situation: {id:{p,q,ms,at}}. Answers from before the points count too.
function firstBests(){const o=ls.get(my('best'),null);if(o&&typeof o=='object')return o;const b={};for(const d of decided){const q=BY_ID[d.id];if(q)POINTS.add(b,q,{...d,slow:true},d.at||0)}return b}
const todayDone=()=>decided.filter(d=>d.at>=new Date().setHours(0,0,0,0)).length>=ROUND;
const leaveRound=()=>{D=null;pic=false;layout();decideHome()};
// The points, the rank and the days of this week.
function scoreBox(){
  const n=POINTS.sum(bests),r=POINTS.rank(n),b=box('box score',el('b',String(n),'big'),el('span',n==1?'point':'points')),days=POINTS.days(decided,Date.now()),w=el('div',null,'week7'),did=days.filter(Boolean).length;
  b.append(el('p',r.name,'plan'));if(r.next)b.append(bar(n-r.from,r.next.at-r.from),el('p',`${r.next.left} more to “${r.next.name}”`,'mute'));
  days.forEach((d,i)=>{const s=el('span','MTWTFSS'[i],d?'on':'');w.append(s)});w.setAttribute('role','img');w.setAttribute('aria-label',`You decided on ${did} ${did==1?'day':'days'} this week`);b.append(w,el('p',did>=3?'Three days or more this week. Very good.':'Three days a week keep your eyes sharp.','mute'));return b;
}
// A line with how many of a list are solved, as a button.
function listBtn(name,sub,l,go){const all=l,open=l.filter(q=>TIER.open('situation',q)),ok=open.filter(q=>bests[q.id]?.q==2).length,b=btn(null,()=>open.length?go(open):upgrade(`“${name}” opens with ${tierName(Math.min(...all.map(TIER.need.situation)))}.`),'item'+(open.length?'':' shut'));b.append(el('b',name));if(sub)b.append(sub);if(open.length)b.append(bar(ok,open.length));b.append(el('span',open.length?`${ok} of ${open.length} solved${open.length<all.length?`, ${all.length-open.length} more with a plan`:''}`:`${all.length} situations`,'mute'));if(!open.length)b.append(lockTag(Math.min(...all.map(TIER.need.situation))));return b}
let decidePage='home'; // home or results
function decideHome(){
  D=null;decidePage='home';const p=$('p-decide'),lv=el('div'),open=TIER.situations(),fin=allDone(open),out=[el('h2','What would you do?')];
  if(fin&&TIER.now<2)out.push(allPlayed(open));else out.push(el('p','The match freezes. You are the player marked YOU. Choose before the time runs out.','mute'));
  if(decided.length)out.push(scoreBox());
  const again=()=>playToday();out.push(btn(todayDone()?'Five more':'Today’s five',again,'go wide'),el('p',decided.length?'The app brings back what you got wrong, and what you could forget.':'Five situations. The app starts with easy ones.','mute'));
  LEVELS.forEach((l,i)=>{if(!l)return;const b=listBtn(l.name,`${l.sec} seconds for each choice`,SITUATIONS.filter(s=>s.level==i),()=>startRound(i));b.dataset.level=i;lv.append(b)});out.push(el('h3','Choose a level'),lv);
  const top=el('details',null,'set'),tl=el('div');for(const[k,t]of Object.entries(TYPES)){const l=SITUATIONS.filter(s=>s.type==k),b=listBtn(t.name,'',l,o=>startType(k));b.dataset.type=k;tl.append(b)}top.append(el('summary','Choose a topic'),tl);out.push(top);
  const lab=el('label',null,'row'),ch=el('input');ch.type='checkbox';ch.id='d-slow';ch.checked=ls.get('slow',false);ch.style.cssText='width:22px;min-height:22px';ch.onchange=()=>ls.set('slow',ch.checked);lab.style.minHeight='44px';lab.append(ch,' No time limit');out.push(lab);
  if(decided.length)out.push(btn('See your results',decideResults,'wide'));
  out.push(el('p','The best choice brings 10, 20 or 30 points, and half as many more when you are fast. Only your best result in each situation counts. A qualified coach has not checked these answers yet.','mute'));p.replaceChildren(...out);
}
const allDone=open=>POINTS.done(open,bests)==open.length;
// All situations of this plan are played: what now?
function allPlayed(open){
  const next=TIER.now+1,more=TIER.situations(next).length,b=box('box v2',el('h3',`You have played all ${open.length} situations`),el('p',`${POINTS.sum(bests)} points. ${tierName(next)} has ${more} situations${next==1?', also for defending, goalkeeping, corners and moving without the ball':', with many more at the highest level'}. Upgrade to go on learning.`));b.id='d-done';
  if(kid())b.append(el('p','Show this to your parent, your guardian or your coach.','mute'));b.append(box('row acts',btn('Upgrade',()=>upgrade(`You have played all ${open.length} situations of ${tierName(TIER.now)}.`),'go'),btn('See your results',decideResults)),el('p','You can also play them again and get more points.','mute'));return b;
}
// The page with everything: points for each topic, and the mistakes to work on.
function decideResults(){
  D=null;decidePage='results';const p=$('p-decide'),open=TIER.situations(),out=[el('h2','Your results'),scoreBox(),el('p',`${POINTS.sum(bests,open)} of ${POINTS.most(open)} possible points. ${POINTS.done(open,bests)} of ${open.length} situations played.`)],by=box('box',el('h3','By topic'));
  for(const[k,t]of Object.entries(TYPES)){const l=open.filter(q=>q.type==k);if(!l.length)continue;const d=el('div',null,'dstat');d.append(el('b',t.name),el('span',`${POINTS.sum(bests,l)} of ${POINTS.most(l)}`),bar(POINTS.sum(bests,l),POINTS.most(l)));by.append(d)}out.push(by);
  const bad=open.filter(q=>bests[q.id]&&bests[q.id].q<2),good=open.filter(q=>bests[q.id]?.q==2);
  if(bad.length){out.push(el('h3','Mistakes to work on'));for(const q of bad){const b=btn(null,()=>play1(q),'item');b.dataset.q=q.id;b.append(el('b',q.title),el('span',q.miss),el('span',`${bests[q.id].p} points. Try again for ${q.level*10} or more.`,'mute'));out.push(b)}}
  if(good.length){const d=el('details',null,'set');d.append(el('summary',`Solved (${good.length})`));for(const q of good){const b=btn(null,()=>play1(q),'item');b.append(el('b',q.title),el('span',`${bests[q.id].p} of ${q.level*15} points${bests[q.id].ms!=null?', '+secs(bests[q.id].ms):''}`,'mute'));d.append(b)}out.push(d)}
  if(decided.length)out.push(statsBox());if(TIER.now<2&&!allDone(open))out.push(el('p',`${tierName(TIER.now+1)} has ${TIER.situations(TIER.now+1).length} situations.`,'mute'),btn('See the plans',()=>upgrade()));
  out.push(btn('Back',decideHome,'wide'));p.replaceChildren(...out);$('panes').scrollTop=0;
}
const helpWith=w=>[el('p',`Work on next: ${w.t.name.toLowerCase()}.`),btn('Show me how',()=>showHelp(w.t))];
function statsBox(){
  const b=el('div',null,'box'),w=weakest();b.append(el('h3','Your last decisions'));
  for(const s of decideStats())if(s.n){const l=el('div',null,'dstat');l.append(el('b',s.t.name),el('span',`${s.best} of ${s.n} best${s.ms!=null?', '+secs(s.ms):''}`),bar(s.best,s.n));b.append(l)}
  if(w)b.append(...helpWith(w));return b;
}
// Situations not seen for the longest time come first, in a new order each time.
function longest(l){const seen=id=>decided.findLastIndex(d=>d.id==id);return l.map(s=>[seen(s.id),R(),s]).sort((a,b)=>a[0]-b[0]||a[1]-b[1]).slice(0,ROUND).map(a=>a[2])}
function playList(list,again,team=false){D={list,again,team,i:-1,res:[],won:0,before:allDone(TIER.situations())};nextSituation()}
const startRound=level=>playList(longest(TIER.situations().filter(s=>s.level==level)),()=>startRound(level)),startType=k=>playList(longest(TIER.situations().filter(s=>s.type==k)),()=>startType(k)),play1=q=>playList([q],()=>play1(q)),playToday=()=>playList(POINTS.today(TIER.situations(),decided,Date.now(),R),playToday);
// For a whole team at one phone: situations about the theme of the training, no clock, and nobody’s points change.
const THEME={dribble:['duel'],passing:['combine','runs'],touch:['pressure'],shoot:['finish'],defend:['press','change'],speed:['runs','change'],brain:['space','restart']};
function decideTogether(f){const l=TIER.situations().filter(q=>THEME[f]?.includes(q.type));teamSeen=teamSeen.filter(id=>l.some(q=>q.id==id)).length>l.length-ROUND?[]:teamSeen;const list=l.filter(q=>!teamSeen.includes(q.id)).map(q=>[R(),q]).sort((a,b)=>a[0]-b[0]).slice(0,ROUND).map(a=>a[1]);teamSeen.push(...list.map(q=>q.id));show('decide');playList(list,()=>decideTogether(f),true)}
let teamSeen=[];
const sceneOf=(q,choice)=>({title:`Situation ${D.i+1} of ${D.list.length}`,me:q.me,you:q.you,them:q.them,ball:q.ball,freeze:!choice,steps:[q.lead,...(choice?q[choice].steps:[])]});
function nextSituation(){
  D.i++;if(D.i>=D.list.length)return endRound();
  const q=D.list[D.i];D.phase='lead';D.s=sceneOf(q);loadScene(D.s);
  const keys=q.opts==CHOICES?CHOICES:q.opts.map(k=>[R(),k]).sort((a,b)=>a[0]-b[0]).map(a=>a[1]),p=$('p-decide'),grid=el('div',null,'grid'),bar=el('div',null,'time'),fill=el('i');fill.id='d-bar';bar.append(fill);
  for(const k of keys){const b=btn(labelOf(q,k),()=>answer(k),'choice');b.dataset.c=k;b.disabled=true;grid.append(b)}
  p.replaceChildren(...(D.team?[el('p','For the whole team: everybody points at an answer, then you tap it.','mute')]:[]),el('h3','Watch…'),bar,grid,btn('Stop',leaveRound));$('panes').scrollTop=0;
}
// The pitch calls this when the run-up is over.
function freeze(){
  if(!D||scene.s!=D.s)return;speak('What do you do?','ask');for(const c of D.list[D.i].opts)ahead(D.list[D.i][c].steps[0].say);
  D.phase='ask';D.ms=0;D.slow=D.team||ls.get('slow',false);D.limit=D.slow?0:LEVELS[D.list[D.i].level].sec*1000;
  $('p-decide').querySelector('h3').textContent='What do you do?';document.querySelectorAll('.choice').forEach(b=>b.disabled=false);draw();text();
}
const decideCaption=()=>D?.phase=='ask'?`You are number ${D.s.me.slice(1)}. What do you do?`:scene.frames[0].say;
function tickDecide(dt){
  if(!D)return;
  if(mode!='lesson'||scene.s!=D.s)return decideHome(); // another lesson or a match was started
  if(D.phase!='ask'||tab!='decide')return;
  D.ms+=dt*1000;const b=$('d-bar');if(!D.limit)return;
  b.style.transform=`scaleX(${Math.max(0,1-D.ms/D.limit)})`;if(D.ms>=D.limit)answer(null);
}
function answer(k){
  if(D?.phase!='ask')return;
  const q=D.list[D.i],best=q.opts.find(c=>q[c].q==2),r={id:q.id,type:q.type,q:k?q[k].q:0,at:Date.now()},name=c=>labelOf(q,c),told=c=>VERDICT[q[c].q].replace('!','').toLowerCase();if(k)r.ms=Math.round(D.ms);if(D.slow)r.slow=1;let pts=null;
  if(!D.team){decided.push(r);decided=decided.slice(-600);ls.set(my('decide'),decided);pts=POINTS.add(bests,q,r,r.at);D.won+=pts.up;ls.set(my('best'),bests)}D.res.push(r);D.phase='done';
  playChoice(q,k||best,k?`${VERDICT[r.q]}${r.q==2?'':'.'}`:`Time is up. The best choice: ${name(best)}.`);
  const p=$('p-decide'),others=el('div',null,'row'),say=el('div',null,'box v'+r.q);
  say.append(el('h3',k?VERDICT[r.q]:'Time is up'),el('p',k?`${name(k)}: ${q[k].steps.map(s=>s.say).join(' ')}`:`Here is the best choice. ${name(best)}: ${q[best].steps.map(s=>s.say).join(' ')}`));say.setAttribute('role','status');
  if(k&&!D.team)say.append(el('p',`You decided in ${secs(r.ms)}.`,'mute'));
  const won=pts&&el('p',`${pts.old==null?`+${pts.p} points`:pts.up?`Better than before: ${pts.old} → ${pts.p} points`:`Your best here stays ${pts.old} points`}. You have ${POINTS.sum(bests)}.`,'won');
  for(const c of q.opts)if(c!=(k||best)){const b=btn(name(c)+(c==best?' (best)':''),()=>{playChoice(q,c,`${name(c)}: ${told(c)}.`);say.replaceChildren(el('h3',`${name(c)}: ${told(c)}`),el('p',q[c].steps.map(s=>s.say).join(' ')))});b.dataset.see=c;others.append(b)}
  p.replaceChildren(el('h3',q.title),say,...(won?[won]:[]),el('p','The common mistake: '+q.miss[0].toLowerCase()+q.miss.slice(1),'mute'),btn(D.i+1<D.list.length?'Next situation':'See my result',nextSituation,'go wide'),el('p','See the other choices:','mute'),others);$('panes').scrollTop=0;
}
// first: what the voice says before the first words of the picture.
function playChoice(q,k,first){D.s=sceneOf(q,k);loadScene(D.s);voiceFirst=first;scene.k=1;place(0);ui()}
function endRound(){
  const{res,won,again,team:together,before}=D,n=res.filter(r=>r.q==2).length,m=res.filter(r=>r.ms!=null),p=$('p-decide'),b=el('div',null,'box'),open=TIER.situations(),fin=TIER.now<2&&!together&&allDone(open);
  b.append(marks(res),el('p',`Best choice in ${n} of ${res.length} ${res.length==1?'situation':'situations'}${m.length&&!together?', '+secs(m.reduce((a,r)=>a+r.ms,0)/m.length)+' on average':''}.`));
  if(together)b.append(el('p','Ask the players: why was it the best choice? Then try it on the pitch.'));else b.append(el('p',won?`+${won} points in this round.`:'No new points this time. Your best results stay.','won'),el('p',n==res.length?'Excellent. Try to see it even faster, or go one level up.':n>=res.length/2?'Good eye. Play it again and look before you decide.':'Every player learns this step by step. Watch the lesson, then try again.'));
  const weak=!together&&weakest(),acts=el('div',null,'row acts');acts.append(btn(res.length==1?'Play it again':'Play again',again,fin&&!before?'':'go'),together?btn('Back to the training',()=>show('team')):btn('Back to Decide',leaveRound));
  D=null;pic=false;layout();decidePage='results';p.replaceChildren(el('h2',together?'Your team decided':'Your result'),b,...(fin?[allPlayed(open)]:[]),acts,...(together?[]:[scoreBox(),...(weak?[box('box',...helpWith(weak))]:[]),btn('See your results',decideResults,'wide')]));$('panes').scrollTop=0;if(!together&&AI.account)syncAccount();
}
bests=firstBests();
