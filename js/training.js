/* ---------- TRAINING ---------- */
$('t-foc').innerHTML=opt(Object.entries(FOCUS).map(([k,v])=>[k,v[0]]),'dribble');
const TF=['t-age','t-min','t-foc','t-pos','t-eq'];
const START=Object.fromEntries(TF.map(k=>[k,$(k).value]));let log=[],today=null; // today: the session on the screen, as words for js/share.js
// p: a player of the account, or null for this phone without an account.
function usePlayer(p){
  whose=p?.id||'';const y=p?new Date().getFullYear()-p.birth_year:0,a=$('t-age'),prof=ls.get(my('prof'),p?{'t-pos':p.position}:{});
  a.min=p?cl(y-1,4,60):4;a.max=p?cl(y,4,60):60; // we know only the year of birth, so two ages are possible; we start with the younger one, which is safer
  if(p)prof['t-age']=cl(+prof['t-age']||0,+a.min,+a.max);for(const k of TF)$(k).value=prof[k]||START[k];
  log=ls.get(my('log'),[]);$('t-set').open=!log.length;$('t-who').textContent=p?`Today's session for ${p.nick}`:"Today's session";plan();
}
{const prof=ls.get('prof',{});for(const k of TF)if(prof[k])$(k).value=prof[k];log=ls.get('log',[]);$('t-set').open=!log.length} // after the first training the fields are folded away, so the plan comes first
function plan(){
  const A=$('t-age');if(whose)A.value=cl(+A.value||0,+A.min,+A.max);const age=cl(+A.value||10,4,60),min=cl(+$('t-min').value||45,15,120),f=$('t-foc').value,eq=$('t-eq').value,solo=SOLO[eq]?.[f],F=solo?[FOCUS[f][0],...solo]:FOCUS[f],[main,warm]=WEEK.pick(f,age,eq,WEEK.turn(f,log,Date.now())),ex=id=>`${DRILLS[id].title}: ${EX[id].n[0].toLowerCase()+EX[id].n.slice(1)}.`,S=STAGES.find(s=>age<=s[0]),r=log.filter(l=>l.f==f).slice(-3),lv=cl(r.reduce((a,l)=>a+({easy:1,hard:-1}[l.how]||0),0),-2,2);
  $('t-sum').textContent=`Age ${age}, ${min} minutes, ${FOCUS[f][0].toLowerCase()}`;
  const parts=[.2,.2,.25,.3].map(x=>Math.round(min*x));parts.push(min-parts.reduce((a,b)=>a+b));
  const harder=lv>0?' Make it harder: less space, or weaker foot only.':lv<0?' Make it easier: more space, and slow down first.':'';
  const D=[['Warm-up',age<=13?'Use the FIFA 11+ Kids style: balance, hopping, short runs and falling safely.':'Easy running, dynamic movements, balance and landing work, as in the FIFA 11+.'],[eq=='none'?'Movement':'Ball time',warm?ex(warm):F[2]+'.',warm||''],[F[0],(main?ex(main):F[1]+'.')+harder,main||''],solo?['Your own challenge',`Repeat your best exercise and count: how many good ones in one minute? Try to beat your own number.${eq=='wall'?' Choose a wall away from roads and windows.':''}`]:['Small game',age<=9?'2 v 2 or 3 v 3 with small goals. Let them play and do not stop it.':`3 v 3 to 5 v 5. Extra point for good ${F[0].toLowerCase()}.`],['Finish','Slow walk, gentle stretching, water. Ask: what went well, and what is next?']];
  const el1=$('t-eq');today={age,min,focus:FOCUS[f][0],need:el1.options[el1.selectedIndex].text,parts:D.map((d,i)=>({h:d[0],p:d[1],d:d[2],min:parts[i]})),safe:['Stop if there is pain. See a health professional if it continues.',...(age<18?[`Organised sport: no more than about ${age} hours a week, with rest days.`]:[]),...(age<=11?['No heading practice at this age.']:age<=16?['Keep heading practice rare and light.']:[])]};
  const html=[`<div class="box"><h3>${S[1]}</h3><p>${S[2]}</p></div>`,...D.map((d,i)=>`<div class="drill"><span class="t">${parts[i]} min</span><h3>${d[0]}</h3><p>${d[1]}</p>${d[2]?`<button data-d="${d[2]}">Show me on the pitch</button>`:''}</div>`),
  `<div class="drill"><h3>How did it go?</h3><p class="mute">Your answer changes the next session.${log.length?` ${log.length} session${log.length>1?'s':''} logged.`:''}</p><div class="row acts"><button data-h="easy">Too easy</button><button data-h="right">Just right</button><button data-h="hard">Too hard</button></div></div>`,
  (age<18?`<div class="box"><h3>Keep the player safe</h3><p>Limit organised sport to about ${age} hours a week, <a href="https://www.acefitness.org/resources/everyone/blog/6808/sports-training-for-youth-athletes-how-much-is-too-much/?pageID=494">no more hours than the child's age</a>, with rest days and other sports.</p>${age<=11?'<p>No heading practice at this age, following <a href="https://thefa.com/-/media/cfa/northumberlandfa/fa-youth-heading-guidance-21-22.ashx?la=en">English FA guidance</a>.</p>':age<=16?'<p>Keep heading practice rare and light, following <a href="https://www.thefa.com/bootroom/about/news/the-fa-announce-updated-heading-guidance">English FA guidance</a>.</p>':''}<p>Stop if there is pain. See a health professional if it continues.</p></div>`:'')];
  // Only parts that changed are drawn again, so that a tap on a button is not lost.
  const P=$('plan');while(P.children.length<html.length)P.append(document.createElement('div'));html.forEach((h,i)=>{const d=P.children[i];if(d.was!=h)d.innerHTML=d.was=h});
  ls.set(my('prof'),Object.fromEntries(TF.map(k=>[k,$(k).value])));
}
for(const k of TF)$(k).onchange=plan;$('t-all').onclick=()=>show('exercises');
$('plan').onclick=e=>{const d=e.target.dataset;if(d.d)loadScene(DRILLS[d.d]);if(d.h){const l={f:$('t-foc').value,how:d.h,at:Date.now()};log.push(l);log=log.slice(-300);ls.set(my('log'),log);AI.saveSession(l);plan();const m=document.createElement('p');m.textContent='Saved. The next session on this skill will adapt.';e.target.parentNode.after(m)}};
