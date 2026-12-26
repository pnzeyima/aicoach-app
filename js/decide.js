/* ---------- WHAT WOULD YOU DO? (Decide tab) ----------
   run-up -> freeze and countdown -> choice -> the pitch plays the result. Results stay on this phone. */
const ROUND=5,LABEL={pass:'Pass',dribble:'Dribble',shoot:'Shoot',hold:'Hold the ball'},VERDICT=['Not this time','That can work','Best choice!'];
let D=null; // running round: {list,i,phase:'lead'|'ask'|'done',s,left,ms,limit,res}
let decided=ls.get(my('decide'),[]); // {id,type,q,ms}; q: 2 best, 1 can work, 0 not, and ms is missing after a time-out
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

function useDecide(){decided=ls.get(my('decide'),[]);decideHome()} // another player was chosen
const leaveRound=()=>{decideHome();pic=false;layout()};
function decideHome(){
  D=null;const p=$('p-decide'),lv=el('div');
  p.replaceChildren(el('h2','What would you do?'),el('p','The match freezes. You are the player marked YOU. Choose before the time runs out.','mute'),lv);
  LEVELS.forEach((l,i)=>{if(!l)return;const n=SITUATIONS.filter(s=>s.level==i),ok=n.filter(s=>decided.some(d=>d.id==s.id&&d.q==2)).length,b=btn(null,()=>startRound(i),'item');b.dataset.level=i;b.append(el('b',l.name),`${l.sec} seconds for each choice`,bar(ok,n.length),el('span',`${ok} of ${n.length} solved`,'mute'));lv.append(b)});
  const lab=el('label',null,'row'),ch=el('input');ch.type='checkbox';ch.id='d-slow';ch.checked=ls.get('slow',false);ch.style.cssText='width:22px;min-height:22px';ch.onchange=()=>ls.set('slow',ch.checked);lab.style.minHeight='44px';lab.append(ch,' No time limit');p.append(lab);
  if(decided.length)p.append(statsBox());
  p.append(el('p','A qualified coach has not checked these answers yet.','mute'));
}
function statsBox(){
  const b=el('div',null,'box'),w=weakest();b.append(el('h3','Your decisions'));
  for(const s of decideStats())if(s.n){const l=el('div',null,'dstat');l.append(el('b',s.t.name),el('span',`${s.best} of ${s.n} best${s.ms!=null?', '+secs(s.ms):''}`),bar(s.best,s.n));b.append(l)}
  if(w)b.append(el('p',`Work on next: ${w.t.name.toLowerCase()}.`),btn('Show me how',()=>showHelp(w.t),'go'));
  return b;
}
// Situations not seen for the longest time come first, in a new order each time.
function startRound(level){
  const seen=id=>decided.findLastIndex(d=>d.id==id),list=SITUATIONS.filter(s=>s.level==level).map(s=>[seen(s.id),R(),s]).sort((a,b)=>a[0]-b[0]||a[1]-b[1]).slice(0,ROUND).map(a=>a[2]);
  D={list,level,i:-1,res:[]};nextSituation();
}
const sceneOf=(q,choice)=>({title:`Situation ${D.i+1} of ${D.list.length}`,me:q.me,you:q.you,them:q.them,ball:q.ball,freeze:!choice,steps:[q.lead,...(choice?q[choice].steps:[])]});
function nextSituation(){
  D.i++;if(D.i>=D.list.length)return endRound();
  const q=D.list[D.i];D.phase='lead';D.s=sceneOf(q);loadScene(D.s);
  const p=$('p-decide'),grid=el('div',null,'grid'),bar=el('div',null,'time'),fill=el('i');fill.id='d-bar';bar.append(fill);
  for(const k of CHOICES){const b=btn(LABEL[k],()=>answer(k),'choice');b.dataset.c=k;b.disabled=true;grid.append(b)}
  p.replaceChildren(el('h3','Watch…'),bar,grid,btn('Stop',leaveRound));$('panes').scrollTop=0;
}
// The pitch calls this when the run-up is over.
function freeze(){
  if(!D||scene.s!=D.s)return;speak('What do you do?','ask');for(const c of CHOICES)ahead(D.list[D.i][c].steps[0].say);
  D.phase='ask';D.ms=0;D.limit=ls.get('slow',false)?0:LEVELS[D.level].sec*1000;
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
  const q=D.list[D.i],best=CHOICES.find(c=>q[c].q==2),r={id:q.id,type:q.type,q:k?q[k].q:0};if(k)r.ms=Math.round(D.ms);
  decided.push(r);decided=decided.slice(-300);ls.set(my('decide'),decided);D.res.push(r);D.phase='done';
  playChoice(q,k||best,k?`${VERDICT[r.q]}${r.q==2?'':'.'}`:`Time is up. The best choice: ${LABEL[best]}.`);
  const p=$('p-decide'),others=el('div',null,'row'),say=el('div',null,'box v'+r.q);
  say.append(el('h3',k?VERDICT[r.q]:'Time is up'),el('p',k?`${LABEL[k]}: ${q[k].steps.map(s=>s.say).join(' ')}`:`Here is the best choice. ${LABEL[best]}: ${q[best].steps.map(s=>s.say).join(' ')}`));say.setAttribute('role','status');
  if(k)say.append(el('p',`You decided in ${secs(r.ms)}.`,'mute'));
  for(const c of CHOICES)if(c!=(k||best)){const b=btn(LABEL[c]+(c==best?' (best)':''),()=>{playChoice(q,c,`${LABEL[c]}: ${VERDICT[q[c].q].replace('!','').toLowerCase()}.`);say.replaceChildren(el('h3',`${LABEL[c]}: ${VERDICT[q[c].q].replace('!','').toLowerCase()}`),el('p',q[c].steps.map(s=>s.say).join(' ')))});b.dataset.see=c;others.append(b)}
  p.replaceChildren(el('h3',q.title),say,btn(D.i+1<D.list.length?'Next situation':'See my result',nextSituation,'go wide'),el('p','See the other choices:','mute'),others);$('panes').scrollTop=0;
}
// first: what the voice says before the first words of the picture.
function playChoice(q,k,first){D.s=sceneOf(q,k);loadScene(D.s);voiceFirst=first;scene.k=1;place(0);ui()}
function endRound(){
  const n=D.res.filter(r=>r.q==2).length,m=D.res.filter(r=>r.ms!=null),p=$('p-decide'),lv=D.level,b=el('div',null,'box');
  b.append(marks(D.res),el('p',`Best choice in ${n} of ${D.res.length} situations${m.length?', '+secs(m.reduce((a,r)=>a+r.ms,0)/m.length)+' on average':''}.`),el('p',n==D.res.length?'Excellent. Try to see it even faster, or go one level up.':n>=3?'Good eye. Play it again and look before you decide.':'Every player learns this step by step. Watch the lesson, then try again.'));
  const again=el('div',null,'row acts');again.append(btn('Play again',()=>startRound(lv),'go'),btn('Choose a level',leaveRound));
  D=null;pic=false;layout();p.replaceChildren(el('h2','Your result'),b,again,statsBox());$('panes').scrollTop=0;
}
decideHome();
