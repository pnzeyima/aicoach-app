/* ---------- MY TEAM (in the Training tab): the players, what each works on, and one training for all of them ----------
   The rules are in js/team-rules.js. The list is the one of “Real match day” (`team` in js/matchday.js): only on this phone, never to the server or the AI.
   Only fixed choices are kept beside the name, so that nobody writes private things about a child. team.log: [{f,how,at}], team.train: the fields. */
const tm={edit:null,open:null,made:null};
const teamSet=()=>({age:10,min:60,f:'',each:true,...team.train}),teamLog=()=>Array.isArray(team.log)?team.log:[];
const skillsOf=p=>(p.work||[]).filter(f=>FOCUS[f]).map(f=>FOCUS[f][0].toLowerCase()).join(', ');
function teamChanged(){keepTeam();day.draft=null;renderTeam()}
function playerRow(p){
  const on=tm.edit==p.id,d=el('div',null,'tp'),b=btn(null,()=>{tm.edit=on?null:p.id;renderTeam()},'item'),what=[p.pos&&p.pos!='Any'&&p.pos,skillsOf(p)&&'works on '+skillsOf(p)].filter(Boolean).join(', ');b.append(el('b',p.name),el('span',what||'Tap to add position and skills'));b.setAttribute('aria-expanded',on);d.append(b);if(!on)return d;
  const max=el('p','Choose one or two skills.','mute'),row=box('row chipsd',...Object.entries(FOCUS).map(([f,v])=>{const has=!!p.work?.includes(f);return presses(btn((has?'✓ ':'')+v[0],()=>{p.work=has?p.work.filter(x=>x!=f):[...(p.work||[]),f].slice(-2);teamChanged()}),has)}));
  const busy=team.live&&team.live.phase!='done'&&DAY.here(team.live).concat(team.live.out).includes(p.id),out=sure('Remove '+p.name,'Tap again to remove',()=>{tm.edit=null;dropPlayer(p);teamChanged()});out.disabled=!!busy;
  d.append(box('box',pickList('Position','tp-pos',[...$('t-pos').options].map(o=>[o.value,o.value]),p.pos||'Any',v=>{p.pos=v;teamChanged()}),el('h3','What to work on'),max,row,box('row acts',btn('Done',()=>{tm.edit=null;renderTeam()},'go'),out)));if(busy)d.lastChild.append(el('p','This player is in the match that is running, so you can remove them after it.','mute'));return d;
}
// The training as words, for the screen and for js/share.js. name: how a player is written.
function teamParts(t,name){
  const T=t.times,s=teamSet(),kid=s.age<18,ex=id=>`${DRILLS[id].title}: ${EX[id].n[0].toLowerCase()+EX[id].n.slice(1)}.`,both=(id,n)=>[ex(id),TEAM.how(id,n,s.each)].filter(Boolean).join(' '),keep=t.keepers.map(name).join(', ');
  const harder=t.lv>0?' Make it harder: less space, or weaker foot only.':t.lv<0?' Make it easier: more space, and slow down first.':'';
  return[{h:'Warm-up',min:T.warm,p:s.age<=13?'All together. Use the FIFA 11+ Kids style: balance, hopping, short runs and falling safely.':'All together. Easy running, dynamic movements, balance and landing work, as in the FIFA 11+.'},
    {h:'Ball time',min:T.ball,p:both(t.ball,t.n),d:t.ball},{h:FOCUS[t.f][0]+', together',min:T.main,p:both(t.main,t.n)+harder,d:t.main},
    ...(t.groups.length?[{h:'In groups',min:T.groups,p:t.groups.length>1?'Each group works on its own skill. Walk from group to group.':'',groups:t.groups.map(g=>({h:FOCUS[g.f][0],who:g.ids.map(name).join(', '),p:both(g.ex,g.ids.length),d:g.ex}))}]:[]),
    {h:'Small game',min:T.game,p:`${TEAM.game(t.n,s.age)} Extra point for good ${FOCUS[t.f][0].toLowerCase()}.${keep?` In goal: ${keep}.${kid&&s.age<=12?' Let others try it too.':''}`:''}`},{h:'Finish',min:T.end,p:'Slow walk, gentle stretching, water. Ask: what went well, and what is next?'}];
}
const teamSafe=()=>{const a=teamSet().age;return['Stop if there is pain. See a health professional if it continues.',...(a<18?[`Organised sport: no more than about ${a} hours a week for each player, with rest days.`]:[]),...(a<=11?['No heading practice at this age.']:a<=16?['Keep heading practice rare and light.']:[])]};
function teamSheet(named){
  const L=letters(),t=tm.made,s=teamSet();return{title:'Team training',sub:`${FOCUS[t.f][0]}, ${t.min} minutes, age ${s.age}, ${t.n} players`,file:'team-training',end:teamSafe(),
    parts:teamParts(t,id=>named?nameOf(id):L[id]).flatMap(p=>[{h:p.h,t:p.min+' min',p:p.p,scene:DRILLS[p.d]},...(p.groups||[]).map(g=>({h:'Group: '+g.h.toLowerCase(),p:`${g.who}. ${g.p}`,scene:DRILLS[g.d]}))])};
}
function teamPlan(here){
  const s=teamSet(),t=tm.made=TEAM.make({...s,players:here,log:teamLog(),now:Date.now()}),out=[],see=id=>btn('Show me on the pitch',()=>loadScene(DRILLS[id])),why=!t.auto?'':t.many?`${t.many} of ${t.n} players ${t.many==1?'works':'work'} on this.`:'The app takes the skills in turn. Choose below what each player works on, and the training follows.';
  out.push(el('h3','Today: '+FOCUS[t.f][0].toLowerCase()));if(why)out.push(el('p',why,'mute'));if(t.cut)out.push(el('p',`${t.min} minutes is enough at this age.`,'mute'));
  for(const p of teamParts(t,nameOf)){const d=el('div',null,'drill');d.append(el('span',p.min+' min','t'),el('h3',p.h));if(p.p)d.append(el('p',p.p));if(p.d)d.append(see(p.d));for(const g of p.groups||[])d.append(box('box',el('h3',g.h),el('p',g.who,'plan'),el('p',g.p),see(g.d)));out.push(d)}
  const L=letters(),log=teamLog(),done=el('p',log.length?`${log.length} team training${log.length==1?'':'s'} saved on this phone.`:'','mute');done.setAttribute('role','status');
  out.push(btn('Share or print',()=>SHEET.open(teamSheet,here.some(p=>L[p.id]!=p.name)?here.filter(p=>L[p.id]!=p.name).map(p=>[L[p.id],p.name]):null),'wide'));
  out.push(box('box',el('h3','Decide together'),el('p','Five situations about today’s theme, without a clock. Everybody points at an answer first, then you tap it. It does not change anybody’s points.'),btn('Start with the team',()=>decideTogether(t.f),'wide')));
  const how=el('div',null,'drill'),save=k=>()=>{team.log=[...log,{f:t.f,how:k,at:Date.now()}].slice(-200);keepTeam();for(const b of how.querySelectorAll('button'))b.disabled=true;done.textContent='Saved. Next time the training changes.'};
  how.append(el('h3','How did it go?'),box('row acts',btn('Too easy',save('easy')),btn('Just right',save('right')),btn('Too hard',save('hard'))),done);
  out.push(how,box('box',el('h3','Keep the players safe'),...teamSafe().map(x=>el('p',x))));return out;
}
function renderTeam(){
  if(!TIER.open('tool','team')){$('p-team').replaceChildren(el('h2','My team'),lockBox('My team','Add your players and what each of them works on. The app makes one training for the whole team, with groups, small games and every exercise on the pitch.',1),...(team.players.length?[el('p','Your list of players is still on this phone.','mute')]:[]),box('box',el('h3','Free for every coach'),box('row acts',btn('Match day helper',()=>openDay(true)),btn('Half-time help',()=>show('half')))));return}
  const p=$('p-team'),top=$('panes').scrollTop,s=teamSet(),set=(k,v)=>{team.train={...s,[k]:v};teamChanged()},here=team.players.filter(x=>!team.away.includes(x.id)),some=team.players.length,out=[el('h2','My team')];
  const list=[...addPlayers('tm-name',teamChanged)];if(some)list.push(...team.players.map(playerRow));list.push(el('p',onlyHere,'mute'));
  if(!some)out.push(el('p','Add your players, and the app makes one training for all of them, with every exercise on the pitch.'),box('box',el('h3','Your players'),...list,el('p','You can type several names with commas between them.','mute')));
  else{
    const num=(label,id,k,lo,hi,by)=>{const l=el('label',label),i=el('input');Object.assign(i,{id,type:'number',min:lo,max:hi,value:s[k]});i.onchange=()=>set(k,cl(Math.round(+i.value)||s[k],lo,hi));l.append(i);stepper(i,by);return l};
    out.push(box('box',el('h3','Who is here today?'),hereChips(teamChanged),el('p',`${here.length} of ${some} here. Tap a player who is not here.`,'mute')),
      box('box',el('h3','The training'),box('grid',num('Age of the youngest','tm-age','age',4,60,1),num('Minutes','tm-min','min',15,120,5),pickList('Work on','tm-f',[['','Choose for me'],...TEAM.skills(s.age).map(f=>[f,FOCUS[f][0]])],TEAM.skills(s.age).includes(s.f)?s.f:'',v=>set('f',v)),pickList('Balls','tm-balls',[['1','One each'],['','Fewer balls']],s.each?'1':'',v=>set('each',!!v)))));
    const who=el('details',null,'set');who.open=tm.open??!team.players.some(x=>x.work?.length);who.ontoggle=()=>{tm.open=who.open};who.append(el('summary',`Players: position and what to work on (${some})`),...list);out.push(who);
    if(here.length<2)tm.made=null,out.push(box('box',el('p','A team training needs two players or more. For one player, use “Today”.'),btn('Open “Today”',()=>show('train'))));else out.push(...teamPlan(here));
    out.push(btn('Real match day',()=>openDay(true),'wide'),dropTeam(()=>{Object.assign(tm,{edit:null,open:null,made:null});renderTeam()}));
  }
  p.replaceChildren(...out);$('panes').scrollTop=top;
}
/* ---------- ALL EXERCISES (in the Learn tab) ---------- */
const exSet={f:'',eq:'all'};
function renderExercises(){
  const need={ball:'You need one ball',wall:'You need a ball and a wall'},l=EXERCISES.filter(e=>(!exSet.f||e.f==exSet.f)&&HAVE[exSet.eq].includes(e.need)),again=k=>v=>{exSet[k]=v;const t=document.activeElement?.id;renderExercises();$(t)?.focus()};
  const out=[el('h2','All exercises'),el('p','Tap an exercise to see it on the pitch.','mute'),box('grid',pickList('Skill','x-f',[['','All skills'],...Object.entries(FOCUS).map(([k,v])=>[k,v[0]])],exSet.f,again('f')),pickList('You have','x-eq',[['all','Everything'],['wall','Ball and a wall'],['ball','Only a ball']],exSet.eq,again('eq'))),el('p',`${l.length} exercises${TIER.now?'':`, ${l.filter(e=>TIER.open('exercise',e.id)).length} of them free`}`,'mute')];
  for(const f in FOCUS){const m=l.filter(e=>e.f==f);if(!m.length)continue;out.push(el('h3',FOCUS[f][0]));for(const e of m){const shut=!TIER.open('exercise',e.id),b=btn(null,()=>shut?upgrade(`“${DRILLS[e.id].title}” opens with ${tierName(1)}. ${FREE.exercises.length} exercises are free.`):loadScene(DRILLS[e.id]),'item'+(shut?' shut':''));b.dataset.x=e.id;b.append(el('b',DRILLS[e.id].title),el('span',`From age ${e.from}. ${e.need=='all'?`For ${TEAM.need(e.id)} players`:need[e.need]}. ${e.n}.`));if(shut)b.append(lockTag(1));out.push(b)}}
  $('p-exercises').replaceChildren(...out);
}
