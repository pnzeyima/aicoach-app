/* ---------- MATCH DAY (in the Match tab): line-up, changes and fair minutes for a real match ----------
   The counting is in js/matchday-rules.js. Works without internet and without AI. Everything stays on this phone, under `team`:
   it belongs to the coach and not to a chosen player, so it is not kept under my(...). */
const DAYMIN={5:15,7:20,9:30,11:35},PARTS={1:['The match'],2:['1st half','2nd half'],3:['Part 1','Part 2','Part 3'],4:['1st quarter','2nd quarter','3rd quarter','4th quarter']};
let team=ls.get('team',null),day={open:false,pick:null,remove:false,draft:null,undo:[],told:'',lock:null,beat:[]};
if(!team||!Array.isArray(team.players)||!team.set||!FORMS[team.set.size])team={n:0,players:[],away:[],set:{size:7,f:'2-3-1',parts:2,min:20,when:'auto',goal:[]},last:{},live:null}; // players: [{id,name}], and for My team also pos and work: skills of FOCUS
const keepTeam=()=>ls.set('team',team),nameOf=id=>team.players.find(p=>p.id==id)?.name||'?',names=l=>l.map(nameOf).join(', '),mins=ms=>Math.round(ms/DAY.MIN),mmss=ms=>{const s=Math.max(0,Math.floor(ms/1000));return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')};
const partName=(m,p)=>PARTS[m.parts][p],minuteOf=(m,c)=>mins(c.part*m.len+c.at)+'′';
// The field for new names, and the names to tap for who is here: also on the page My team.
function addPlayers(id,after){
  const note=el('p',null,'bad'),inp=el('input');note.setAttribute('role','status');inp.id=id;inp.maxLength=200;inp.placeholder='Nickname or number';inp.autocomplete='off';inp.setAttribute('aria-label','Nickname or number of a player');
  const f=el('form',null,'row add'),add=el('button','Add');f.append(inp,add);
  f.onsubmit=e=>{e.preventDefault();let twice='';for(const t of inp.value.split(/[,;\n]/)){const n=t.trim().replace(/\s+/g,' ').slice(0,16);if(!n)continue;if(team.players.length>=30){twice='30 players is the most.';break}if(team.players.some(p=>p.name.toLowerCase()==n.toLowerCase())){twice=`${n} is already in the list.`;continue}team.players.push({id:'p'+ ++team.n,name:n})}after();$(id).focus();$(id).form.nextSibling.textContent=twice};return[f,note];
}
function dropPlayer(p){team.players=team.players.filter(x=>x!=p);team.away=team.away.filter(x=>x!=p.id);delete team.last[p.id]}
function hereChips(after,drop){const h=hereNow();return box('row chipsd',...team.players.map(p=>{const on=h.includes(p.id);return presses(btn((drop?'× ':on?'✓ ':'')+p.name,()=>{if(drop){dropPlayer(p);if(!team.players.length)day.remove=false}else team.away=on?[...team.away,p.id]:team.away.filter(x=>x!=p.id);after()},on?'':'off'),on&&!drop)}))}
const onlyHere='Use nicknames or shirt numbers. This list stays on this phone. It is not sent to us or to the AI.';
const dropTeam=after=>sure('Delete my team from this phone','Tap again to delete',()=>{ls.drop('team');team={n:0,players:[],away:[],last:{},live:null,set:{...team.set,goal:[]}};day.draft=null;day.remove=false;after()});
const pickList=(label,id,o,v,fn)=>{const l=el('label',label),s=el('select');s.id=id;for(const[k,n]of o){const e=el('option',n);e.value=k;s.append(e)}s.value=v;s.onchange=()=>fn(s.value);l.append(s);return l};
// A button that must be tapped twice, for what cannot be taken back.
const sure=(text,again,fn)=>{const b=btn(text,()=>{if(b.dataset.sure)return fn();b.dataset.sure=1;b.textContent=again;setTimeout(()=>{delete b.dataset.sure;b.textContent=text},4000)});return b};
const presses=(b,on)=>{b.setAttribute('aria-pressed',!!on);return b};

function openDay(on){day.open=on;day.pick=null;show('match')}
$('d-sim').onclick=()=>openDay(false);$('d-day').onclick=()=>openDay(true);
function renderDay(){
  presses($('d-sim'),!day.open);presses($('d-day'),day.open);$('p-sim').hidden=day.open;$('p-day').hidden=!day.open;$('d-day').textContent=team.live&&team.live.phase!='done'?'Real match (running)':'Real match day';
  if(!day.open)return;const top=$('panes').scrollTop;day.beat=[];
  $('p-day').replaceChildren(...(!team.live?setup():team.live.phase=='done'?finished():running()));$('panes').scrollTop=top;beatDay();
}

/* ----- the pitch: our goal below, tap two players to swap them ----- */
function dayPitch(m,label){
  const f=m.f.split('-').map(Number),out=el('div',null,'dp'),rows=[[0]];let i=1;for(const n of f){rows.push(Array.from({length:n},()=>i++))}
  const chip=(id,i)=>{const b=presses(btn(null,()=>tapDay(m,id||i),'pl'+(id?'':' none')+(i===0?' gk':'')),day.pick!=null&&day.pick===(id||i)),sub=el('small',id?label(id):'');b.append(el('span',id?nameOf(id):'empty'),sub);if(id)day.beat.push(()=>{const t=label(id);if(sub.textContent!=t)sub.textContent=t});if(i===0)b.setAttribute('aria-label',(id?nameOf(id):'empty')+', in goal');return b};
  const pit=el('div',null,'pit');for(const r of rows.reverse())pit.append(box('ln',...r.map(i=>chip(m.slot[i],i))));out.append(pit,el('h3','On the bench'));
  const bench=box('row bn',...m.bench.map(id=>chip(id)));out.append(m.bench.length?bench:el('p','Nobody.','mute'));return out;
}
function tapDay(m,x){
  const a=day.pick;if(a===x)day.pick=null;else if(a==null)day.pick=x;
  else if(m.bench.includes(a)&&m.bench.includes(x)||typeof a=='number'&&typeof x=='number')day.pick=x;
  else{day.pick=null;if(m==team.live)act(m=>DAY.swap(m,a,x,Date.now()));else{DAY.swap(m,a,x,0);team.set.goal=[...m.goal]}}
  keepTeam();renderDay();
}

/* ----- before the match ----- */
const hereNow=()=>team.players.filter(p=>!team.away.includes(p.id)).map(p=>p.id);
function goals(){const h=hereNow(),g=team.set.goal,first=h.includes(g[0])?g[0]:h[0];return Array.from({length:team.set.parts},(_,i)=>h.includes(g[i])?g[i]:first)}
function newDraft(){const s=team.set,h=hereNow();day.pick=null;day.draft=h.length>=Math.ceil(s.size*.6)?DAY.make({size:s.size,f:s.f,parts:s.parts,len:s.min*DAY.MIN,goal:goals(),players:h,last:team.last,breaks:s.when=='breaks'}):null}
function changed(){keepTeam();newDraft();renderDay()}
function setup(){
  const s=team.set,h=hereNow();if(!day.draft)newDraft();const m=day.draft,set=(k,v)=>{s[k]=v;changed()};
  const who=box('box',el('h3','Your players'),...addPlayers('d-name',changed));if(team.players.length)who.append(hereChips(changed,day.remove),el('p',day.remove?'Tap a player to remove them from the list.':`${h.length} here today. Tap a player who is not here.`,'mute'),presses(btn(day.remove?'Finished removing':'Remove players',()=>{day.remove=!day.remove;renderDay()}),day.remove));else who.append(el('p','Add everyone in your team. You can type several names with commas between them.','mute'));
  who.append(el('p',onlyHere,'mute'));if(team.players.length)who.append(btn('Positions and team training',()=>show('team')));
  const G=goals(),g=box('grid',
    pickList('Players','d-size',[[5,'5 v 5'],[7,'7 v 7'],[9,'9 v 9'],[11,'11 v 11']],s.size,v=>{s.size=+v;s.f=FORMS[v][0];s.min=DAYMIN[v];changed()}),
    pickList('Formation','d-f',FORMS[s.size].map(x=>[x,x]),s.f,v=>set('f',v)),
    pickList('Parts','d-parts',[[2,'2 halves'],[4,'4 quarters'],[3,'3 parts'],[1,'1 part']],s.parts,v=>set('parts',+v)));
  const l=el('label','Minutes in each part'),n=el('input');Object.assign(n,{id:'d-min',type:'number',min:1,max:60,value:s.min});n.onchange=()=>set('min',cl(Math.round(+n.value)||20,1,60));l.append(n);stepper(n,5);g.append(l,
    pickList('When to change','d-when',[['auto','During play, fair'],['breaks','Only in the breaks']],s.when,v=>set('when',v)));
  if(h.length)for(let p=0;p<s.parts;p++)g.append(pickList(s.parts==1?'In goal':'In goal, '+PARTS[s.parts][p],'d-g'+p,h.map(id=>[id,nameOf(id)]),G[p],v=>{const old=G[p],a=[...G];for(let q=p;q<a.length;q++)if(!p||q==p||a[q]==old&&p)a[q]=v;s.goal=a;changed()}));
  const out=[el('h2','Match day'),el('p','Your line-up, the changes, and fair minutes for everyone. Works without internet.','mute'),who];
  if(!team.players.length)return out;
  out.push(box('box',el('h3','The match'),g));
  if(!m)return[...out,box('box',el('p',`${h.length} ${h.length==1?'player is':'players are'} here. That is not enough for ${s.size} v ${s.size}. Add players, or choose a smaller match.`))];
  const F=DAY.future(m,0),[a,b]=DAY.range(m,F.ms).map(mins),all=m.goal.every(x=>x==m.goal[0]),plan=box('box',el('h3','The fair plan')),empty=m.slot.filter(x=>!x).length;
  if(empty)plan.append(el('p',`You are ${empty} short, so you start with an empty place.`));
  const lone=all&&s.size<h.length;plan.append(el('p',`Everyone ${lone?'else ':''}plays ${a==b?a:`between ${a} and ${b}`} minutes.`,'plan'));
  if(lone)plan.prepend(plan.firstChild,el('p',`${nameOf(m.goal[0])} is in goal for the whole match: ${s.parts*s.min} minutes. You can choose more than one keeper above.`));
  if(!a)plan.append(el('p','Somebody would not play at all. Choose more parts, or “During play, fair”.'));
  if(F.list.length)plan.append(planList(m,F.list));
  out.push(plan,box('box',el('h3','Who starts'),el('p',day.pick==null?(Object.keys(team.last).length?'Who played less last time starts. ':'')+'Tap two players to swap them.':'Now tap the player to swap with.','mute'),dayPitch(m,id=>mins(F.ms[id]||0)+' min')),
    btn('Start the match',()=>{team.live=day.draft;day.draft=null;day.undo=[];DAY.start(team.live,Date.now());keepTeam();renderDay();$('panes').scrollTop=0},'go wide'),el('p','Check the rules of your league: how long you play, and if a player who went off may come on again. This plan needs that.','mute'),
    btn('Share or print this plan',()=>shareDay(m),'wide'),dropTeam(renderDay));
  return out;
}
const says=(m,c)=>[c.goal&&`In goal: ${nameOf(c.goal)}`,c.off.length&&`Off: ${names(c.off)}`,c.on.length&&`On: ${names(c.on)}`].filter(Boolean).join('. ')+'.';
function planList(m,list){const d=el('details'),u=el('ul');for(const c of list)u.append(el('li',`${c.i?minuteOf(m,c):'Before the '+partName(m,c.part)}  ${says(m,c)}`));d.append(el('summary',`See the ${list.length==1?'change':list.length+' changes'}`),u);return d}

/* ----- during the match ----- */
function act(fn){const m=team.live;day.undo.push(JSON.stringify(m));day.undo=day.undo.slice(-15);fn(m);day.pick=null;keepTeam()}
const doDay=fn=>()=>{act(fn);renderDay()};
function running(){
  const m=team.live,T=Date.now,F=DAY.future(m,T()),c=F.list[0],mine=c&&c.part==m.part?c:null,pause=m.phase=='break',head=box('dclock'),time=el('b'),info=el('span');
  head.append(time,info);day.beat.push(()=>{const t=DAY.clock(m,T()),over=t-m.len;time.textContent=pause?'Break':mmss(t);info.textContent=pause?partName(m,m.part)+' is next':over>=0?`${partName(m,m.part)}: time is up`:m.from==null?`${partName(m,m.part)}: clock stopped`:`${partName(m,m.part)}, ${m.len/DAY.MIN} minutes`});
  const next=box('box next'),title=el('h3');next.append(title);
  if(mine){ // the box always has the same size, so that no button moves under a finger when it is time
    if(c.goal)next.append(el('p','In goal: '+nameOf(c.goal),'plan'));for(const[k,l]of[['Off',c.off],['On',c.on]])if(l.length)next.append(el('p',`${k}: ${names(l)}`,'plan'));
    day.beat.push(()=>{const left=c.at-DAY.clock(m,T()),due=!pause&&left<=0;title.textContent=pause?'Change before you start':due?'Change now':'Next change in '+mmss(left+999);next.classList.toggle('due',due||pause);if(due&&m.from!=null&&day.told!=m.part+':'+c.i){day.told=m.part+':'+c.i;navigator.vibrate?.([300,150,300])}});
    // the change is worked out again at the moment of the tap, from the real minutes
    next.append(box('row acts',btn(pause?'Make this change':'Changed',doDay(m=>{const n=Date.now(),k=DAY.future(m,n).list[0];DAY.change(m,k&&k.i==c.i&&k.part==c.part?k:c,n)}),'go'),btn('Skip this one',doDay(m=>DAY.skip(m,c)))));
  }else title.textContent=pause?'No change needed':`No more changes in this ${m.parts==2?'half':'part'}`;
  if(!pause&&F.list.length>1)next.append(planList(m,F.list.slice(mine?1:0)));
  const ctl=box('row');
  if(pause)ctl.append(btn('Start the '+partName(m,m.part),doDay(m=>DAY.start(m,Date.now())),mine?'':'go'));
  else ctl.append(btn(m.from==null?'Start the clock':'Stop the clock',doDay(m=>m.from==null?DAY.resume(m,Date.now()):DAY.pause(m,Date.now()))),btn('End '+(m.parts==1?'match':partName(m,m.part)),doDay(endPart)));
  const u=btn('Undo',()=>{const o=day.undo.pop();if(o){team.live=JSON.parse(o);day.pick=null;keepTeam();renderDay()}});u.disabled=!day.undo.length;ctl.append(u);
  const p=day.pick,onP=typeof p=='string'&&(m.slot.includes(p)||m.bench.includes(p)),act1=box('dpick',el('p',p==null?'Tap two players to swap them. The minutes count by themselves.':onP?`${nameOf(p)}: tap another player to swap, or`:'Empty place: tap the player who comes on.','mute'));
  if(onP)act1.append(btn('Cannot play on',doDay(m=>DAY.leave(m,p,Date.now()))));
  const more=el('details');more.append(el('summary','Late players, clock, end'));
  const late=team.players.filter(q=>!DAY.here(m).includes(q.id));if(late.length)more.append(el('p','Tap a player who came, or who can play again:','mute'),box('row',...late.map(q=>btn(q.name,doDay(m=>DAY.join(m,q.id,Date.now()))))),el('p','After a hit to the head, a player must not come back today. Pain means stop, and see a professional.','mute'));
  if(!pause){const plus=btn('I started late: add 1 minute',doDay(m=>{m.acc+=DAY.MIN}));more.append(box('row',plus))}
  more.append(box('row',sure('End the whole match','Tap again to end it',doDay(m=>{while(m.phase!='done')endPart(m)}))));
  const label=id=>mins(DAY.played(m,id,T()))+' min';
  return[box('clockbox',head,ctl),next,box('box',act1,dayPitch(m,label)),...(m.out.length?[el('p',`Cannot play on: ${names(m.out)}`,'mute')]:[]),more,el('p','Keep this page open: the phone buzzes when it is time to change. If you close the app, the clock goes on.','mute')];
}
function endPart(m){DAY.end(m,Date.now());if(m.phase=='done'){const t=m.parts*m.len;team.last=Object.fromEntries(Object.entries(m.ms).map(([k,v])=>[k,v/t]))}}

/* ----- after the match ----- */
function finished(){
  const m=team.live,most=Math.max(1,...Object.values(m.ms)),b=box('box',el('h3','Minutes played'));
  for(const p of team.players)if(m.ms[p.id]!=null||DAY.here(m).includes(p.id)){const v=m.ms[p.id]||0,g=mins(m.gms[p.id]||0),bar=el('div',null,'wdl'),i=el('i',null,'w');i.style.flex=`0 0 ${v/most*100}%`;bar.append(i);b.append(el('p',`${p.name}: ${mins(v)} min${g?`, ${g} in goal`:''}`),bar)} // in the order of the team list, not a ranking
  const u=btn('Undo the end',()=>{const o=day.undo.pop();if(o){team.live=JSON.parse(o);keepTeam();renderDay()}});u.hidden=!day.undo.length;
  return[el('h2','The match is over'),b,el('p','Next time, the players with fewer minutes start.','mute'),box('row',btn('Plan the next match',()=>{team.live=null;day.undo=[];day.draft=null;keepTeam();renderDay();$('panes').scrollTop=0},'go'),u)];
}

/* ----- every second ----- */
function beatDay(){
  const m=team.live,run=m?.phase=='play';for(const f of day.beat)f();
  if(run&&m.from!=null&&day.open&&!document.hidden&&!day.lock&&navigator.wakeLock){day.lock='wait';navigator.wakeLock.request('screen').then(l=>{day.lock=l;l.onrelease=()=>day.lock=null},()=>{day.lock='no'})} // the screen stays on during the match
  else if(day.lock?.release&&!(run&&m.from!=null&&day.open))day.lock.release();
}
setInterval(()=>{
  const m=team.live;if(!m||m.phase=='done')return;
  if(day.open&&tab=='match'){const c=DAY.future(m,Date.now()).list[0],sig=c?JSON.stringify([c.part,c.i,c.on,c.off,c.goal]):'';if(day.sig!=null&&day.sig!=sig&&day.for==m)renderDay();day.sig=sig;day.for=m}
  beatDay();
},1000);
function startDay(){if(team.live&&team.live.phase!='done')openDay(true)}
