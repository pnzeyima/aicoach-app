/* ---------- NEXT OPPONENT and HALF-TIME (in the Match tab) ----------
   The advice is in js/next-rules.js. Works without internet and without AI. What the coach writes about the opponent stays on this phone, under `next`. */
let nx=null;const hf={us:0,them:0,left:null,why:null,again:false};
const nextSet=()=>{if(!nx){const s=ls.get('next',null)||{},t=team.set,ok=(k,o,d)=>Object.hasOwn(o,s[k]??'')?s[k]:d,size=FORMS[s.size]?s.size:t.size,F=FORMS[size],few=k=>Object.keys(NEXT[k]).filter(x=>Array.isArray(s[k])&&s[k].includes(x)).slice(0,2);
  nx={name:String(s.name||'').slice(0,30),age:cl(+s.age||teamSet().age,4,60),size,f:F.includes(s.f)?s.f:F.includes(t.f)?t.f:F[0],s:ok('s',STYLES,'balanced'),them:F.includes(s.them)?s.them:'',level:ok('level',NEXT.level,'0'),ball:ok('ball',NEXT.ball,'unknown'),lost:ok('lost',NEXT.lost,'unknown'),strong:few('strong'),weak:few('weak')}}return nx};
const setNext=(k,v)=>{nextSet()[k]=v;if(k=='size'){nx.f=FORMS[v][0];nx.them=''}ls.set('next',nx);const id=document.activeElement?.id;renderNext();if(id)$(id)?.focus()};
const showTip=k=>loadScene(LESSONS.find(l=>l.title==k)||DRILLS[k]);
const nextForm=()=>nx.them||FORMS[nx.size][1]; // their formation is often not known before the match
// The practice match: they get the style that comes nearest to the description. Level 6 is an even match.
const nextMatch=sa=>({size:nx.size,fa:nx.f,sa,fb:nextForm(),sb:NEXT.style(nx.ball,nx.lost),la:6,lb:cl(6+ +nx.level,1,10),sit:'even'});
function playNext(c){formWas=null;setForm(c);prep=true;openDay(false);startMatch();$('panes').scrollTop=0}
function testNext(p){
  formWas=null;setForm(nextMatch(nx.s));$('m-more').open=!p.mine.same;$('pb-on').checked=!p.mine.same;$('pb-on').onchange();if(!p.mine.same){$('pb-f').value=nx.f;$('pb-s').value=p.mine.s}
  prep=true;openDay(false);$('m-test').click();
}
const words=l=>l.length>1?l.slice(0,-1).join(', ')+' and '+l.at(-1):l[0];
function nextWords(){const n=nx,low=t=>t[0].toLowerCase()+t.slice(1),l=[low(NEXT.level[n.level])];if(n.them)l.push('formation '+n.them);if(n.ball!='unknown')l.push('with the ball: '+low(NEXT.ball[n.ball][0]));if(n.lost!='unknown')l.push('without the ball: '+low(NEXT.lost[n.lost][0]));for(const k of['strong','weak'])if(n[k].length)l.push(`${k}: ${words(n[k].map(x=>low(NEXT[k][x])))}`);return l.join('; ')}
const nextTitle=()=>'Game plan'+(nx.name?' against '+nx.name:'');
function nextSheet(){
  const p=NEXT.plan(nx,nx.s);return{title:nextTitle(),sub:`${nx.size} v ${nx.size}, our formation ${nx.f}, age ${nx.age}`,file:'game-plan',end:['These are ideas to try, not a promise. Play fair and stay within the laws of the game.'],
    parts:[{h:'What we saw',p:`They are ${nextWords()}.`},...p.parts.map(q=>({h:q.h,p:'',list:q.tips.map((t,i)=>[i+1+'.',t.t])})),{h:'How we play',p:`${STYLES[p.mine.s][0]}. ${p.mine.why}`}]};
}
function renderNext(){
  const n=nextSet(),top=$('panes').scrollTop,p=NEXT.plan(n,n.s),out=[el('h2','The next opponent')],list=o=>Object.entries(o).map(([k,v])=>[k,Array.isArray(v)?v[0]:v]),F=FORMS[n.size].map(f=>[f,f]);
  const name=el('label','Name (you can leave it empty)'),inp=el('input');Object.assign(inp,{id:'n-name',maxLength:30,value:n.name,autocomplete:'off'});inp.onchange=()=>setNext('name',inp.value.trim());name.append(inp);name.className='all';
  const age=el('label','Age of our players'),ai=el('input');Object.assign(ai,{id:'n-age',type:'number',min:4,max:60,value:n.age});ai.onchange=()=>setNext('age',cl(Math.round(+ai.value)||n.age,4,60));age.append(ai);stepper(ai);
  const wide=(l)=>{l.className='all';return l},chips=k=>box('row chipsd',...Object.entries(NEXT[k]).map(([x,t])=>{const on=n[k].includes(x);return presses(btn((on?'✓ ':'')+t,()=>setNext(k,on?n[k].filter(y=>y!=x):[...n[k],x].slice(-2))),on)}));
  out.push(el('p','Tell the app what you know about them. You get a short game plan, and you can practise against a team like that.'),
    box('box',el('h3','Our team'),box('grid',pickList('Players','n-size',Object.keys(FORMS).reverse().map(k=>[k,`${k} v ${k}`]),n.size,v=>setNext('size',+v)),age,pickList('Our formation','n-f',F,n.f,v=>setNext('f',v)),pickList('Our usual style','n-s',list(STYLES),n.s,v=>setNext('s',v)))),
    box('box',el('h3','The opponent'),box('grid',name,wide(pickList('How strong are they?','n-level',['-2','0','2','3'].map(k=>[k,NEXT.level[k]]),n.level,v=>setNext('level',v))),wide(pickList('When they have the ball','n-ball',list(NEXT.ball),n.ball,v=>setNext('ball',v))),wide(pickList('When we have the ball','n-lost',list(NEXT.lost),n.lost,v=>setNext('lost',v))),wide(pickList('Their formation','n-them',[['','I do not know'],...F],n.them,v=>setNext('them',v)))),
      el('h3','They are good at'),chips('strong'),el('h3','They have problems with'),chips('weak'),el('p','Up to two of each. This stays on this phone. Do not write names of children.','mute')));
  out.push(el('h2',nextTitle()));
  for(const q of p.parts){const b=box('box',el('h3',q.h));for(const t of q.tips){const d=el('div',null,'tipline');const s=btn('Show me',()=>showTip(t.show));s.setAttribute('aria-label','Show me: '+t.t);d.append(el('p',t.t),s);b.append(d)}out.push(b)}
  const same=p.mine.same;out.push(box('box',el('h3','Practise it'),el('p',(same?`Play in your usual way: ${STYLES[n.s][0].toLowerCase()}. `:`Try this style: ${STYLES[p.mine.s][0].toLowerCase()}. `)+p.mine.why),
      box('row acts',btn('Play against them',()=>playNext(nextMatch(p.mine.s)),'go'),btn(same?'Test it in 200 matches':'Compare with our usual style',()=>testNext(p))),
      el('p',`On the pitch they play ${nextForm()}${n.them?'':' (our guess)'}, ${STYLES[p.theirs][0].toLowerCase()}. These are simulated players, not the real ones. The pitch cannot tell you who wins.`,'mute')),
    box('box',el('h3','The last training before the match'),el('p',`Work on ${FOCUS[p.train][0].toLowerCase()}. Keep it short and easy the day before.`),btn('Make the team training',()=>{team.train={...teamSet(),age:n.age,f:p.train};keepTeam();show('team')})),
    btn('Share or print',()=>SHEET.open(nextSheet,null),'wide'),btn('Ask the coach about them',()=>{show('ask');ask(`Help me with our next match. We play ${n.size} v ${n.size}, ${n.f}, age ${n.age}, usually ${STYLES[n.s][0].toLowerCase()}. The opponent: ${nextWords()}. What is the most important thing to do, and show it on the pitch.`)},'wide'),
    btn('Half-time help',()=>show('half'),'wide'),sure('Start again with a new opponent','Tap again to clear',()=>{const{age,size,f,s}=n;nx=null;ls.set('next',{age,size,f,s});renderNext();$('panes').scrollTop=0}),
    el('p','The advice comes from common coaching ideas. A qualified coach has not checked it yet. It cannot promise a result.','mute'));
  $('p-next').replaceChildren(...out);$('panes').scrollTop=top;
}
/* ----- half-time ----- */
function renderHalf(){
  const n=nextSet(),m=team.live,on=m&&m.phase!='done',top=$('panes').scrollTop,out=[el('h2','Half-time help')];hf.left??=on?Math.round((m.parts-m.part)*m.len/DAY.MIN):{5:15,7:20,9:30,11:45}[n.size];
  const num=(label,id,k,hi,by)=>{const l=el('label',label),i=el('input');Object.assign(i,{id,type:'number',min:0,max:hi,value:hf[k]});i.onchange=()=>{hf[k]=cl(Math.round(+i.value)||0,0,hi);renderHalf();$(id).focus({preventScroll:true})};l.append(i);stepper(i,by);return l};
  if(hf.why){
    const h=NEXT.help({...hf,age:n.age}),b=box('hero',el('p',NEXT.half[hf.why][0]),el('h2',h.one));b.tabIndex=-1;b.id='h-ans';
    out.push(b,box('box',el('h3','Tell the players'),el('p',h.say),el('p',h.score)),box('row acts',btn('Show me on the pitch',()=>showTip(h.show),'go'),btn(hf.again?'Hide the second idea':'It does not help',()=>{hf.again=!hf.again;renderHalf()})));
    if(hf.again)out.push(box('box',el('h3','Then try this'),el('p',h.then)));if(on)out.push(btn('Back to the real match',()=>openDay(true),'wide'));
  }else out.push(el('p','Enter the score and tap the biggest problem. You get one clear change.'));
  out.push(box('box',el('h3','The score'),box('grid',num('Our goals','h-us','us',30,1),num('Their goals','h-them','them',30,1),num('Minutes left','h-left','left',90,5))),el('h3',hf.why?'Another problem?':'What is the biggest problem?'),
    box('probs',...Object.entries(NEXT.half).map(([k,v])=>presses(btn(v[0],()=>{hf.why=k;hf.again=false;renderHalf();$('panes').scrollTop=0;$('h-ans').focus({preventScroll:true})},'item'),hf.why==k))),
    el('p',`Only ideas to try. A player with pain or a hit to the head stops, and does not come back today. ${n.age<18?'Be calm and kind: one message is enough.':''}`,'mute'));
  $('p-half').replaceChildren(...out);$('panes').scrollTop=top;
}
