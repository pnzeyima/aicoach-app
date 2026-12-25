/* ---------- MY PLAN AND PROGRESS: two pages of the Training tab ----------
   Age, minutes, position and equipment are the fields of “Today”. Only the days, the goal and the start are kept here, under my('week'); test results under my('tests').
   Tests are only for the player: no points, no ranking, no comparing with others. */
const weekSet=()=>ls.get(my('week'),null),tests=()=>ls.get(my('tests'),[]);
const player=()=>({age:cl(+$('t-age').value||10,4,60),min:+$('t-min').value||45,pos:$('t-pos').value,eq:$('t-eq').value});
// What the week looks like now, or null when there is no plan yet.
function thisWeek(now=Date.now()){
  const s=weekSet();if(!s)return null;const p=player(),n=WEEK.number(s.from,now),w=WEEK.week({...p,...s},n),done=WEEK.done(w.list,log,now),next=done.indexOf(false),used={};
  const items=w.list.map((f,i)=>{const k=done[i]?0:used[f]=(used[f]??-1)+1,ids=WEEK.pick(f,p.age,p.eq,WEEK.turn(f,log,now)+k).filter(Boolean);return{f,done:done[i],what:ids.map(x=>DRILLS[x].title)}});
  return{...w,...p,n,items,next,did:done.filter(Boolean).length,min:Math.min(p.min,WEEK.most(p.age).min)};
}
// Opens today’s training for one skill.
function startDayOf(f,min){$('t-foc').value=f;$('t-min').value=min;plan();show('train')}
// A copy of a field of “Today” that changes the real one.
function twin(id,label,after){
  const o=$(id),l=el('label',label),c=o.cloneNode(true);c.id=id.replace('t-','w-');c.value=o.value;c.onchange=()=>{o.value=c.value;o.dispatchEvent(new Event('change'));c.value=o.value;after?.()};l.append(c);if(c.type=='number')stepper(c,id=='t-min'?5:1);return l;
}
function weekForm(s,after){
  const m=WEEK.most(player().age),days=el('div',null,'row two'),d={days:Math.min(s?.days||Math.min(3,m.days),m.days),goal:s?.goal??''},g=el('label','What do you want to improve most?','all'),sel=el('select');sel.id='w-goal';
  sel.add(new Option('Everything, in turn',''));for(const[k,v]of Object.entries(FOCUS))sel.add(new Option(v[0],k));sel.value=d.goal;sel.onchange=()=>{d.goal=sel.value};g.append(sel);
  const draw=()=>{const M=WEEK.most(player().age);d.days=Math.min(d.days,M.days);days.replaceChildren(...Array.from({length:M.days},(_,i)=>{const b=btn(String(i+1),()=>{d.days=i+1;draw()});b.type='button';b.setAttribute('aria-pressed',d.days==i+1);b.setAttribute('aria-label',`${i+1} ${i?'days':'day'} a week`);return b}))};draw();
  const f=el('form'),grid=el('div',null,'grid'),A=twin('t-age','Player’s age',draw),h=el('h3','Trainings a week');const P=twin('t-pos','Position'),E=twin('t-eq','What you have');P.className=E.className='all';grid.append(g,A,twin('t-min','Minutes each time'),E,P);
  f.append(grid,h,days,el('p','Trainings with a team come on top of this, so choose fewer days if you play in one.','mute'),el('button',s?'Save the changes':'Make my plan','go wide'));
  f.onsubmit=e=>{e.preventDefault();const M=WEEK.most(player().age);if(+$('t-min').value>M.min){$('t-min').value=M.min;plan()}ls.set(my('week'),{days:d.days,goal:d.goal,from:s?.from||Date.now()});after()};return f;
}
function renderWeek(){
  const p=$('p-week'),w=thisWeek();if(!w)return p.replaceChildren(el('h2','A plan for your week'),el('p','Tell the app what you want. It chooses the trainings and exercises, and changes them as you get better.'),weekForm(null,()=>{renderWeek();$('panes').scrollTop=0}));
  const out=[el('h2',w.easy?'This week: easier, and tests':'This week'),el('p',`Week ${w.block+1} of 4. ${w.did==w.list.length?'All trainings done. Well done, now rest.':w.did?`${w.did} of ${w.list.length} done.`:'Choose your days. Leave a day of rest between hard trainings.'}`)];
  w.items.forEach((q,i)=>{const d=el('div',null,'box wk'+(q.done?' ok':'')),t=el('div');t.append(el('h3',FOCUS[q.f][0]),el('p',q.done?'Done this week':`${w.min} minutes${q.what.length?'. '+q.what.join(', '):''}`,'mute'));d.append(el('span',q.done?'✓':String(i+1),'num'),t);if(!q.done)d.append(btn('Start',()=>startDayOf(q.f,w.min),i==w.next?'go':''));out.push(d)});
  if(w.tests)out.push(box('box',el('h3','Test yourself'),el('p',w.n?'Do the same small tests again and see what changed.':'Do a few small tests now. In four weeks you do them again and see what changed.'),btn('Open the tests',()=>{show('progress');$('tests-h').scrollIntoView()})));
  else out.push(el('p',`Tests again in ${3-w.block==1?'one week':3-w.block+' weeks'}.`,'mute'));
  if(w.age<18)out.push(el('p',`Under 18: with the team, no more than about ${w.age} hours of organised sport a week, and at least one or two days without any. If something hurts, stop and see a health professional.`,'mute'));
  const more=el('details',null,'set');more.append(el('summary','Change the plan'),weekForm(weekSet(),()=>{renderWeek();$('panes').scrollTop=0}));out.push(more);p.replaceChildren(...out);
}
const amount=(t,v)=>`${v} ${v==1&&t.unit=='touches'?'touch':v==1&&t.unit=='seconds'?'second':t.unit}`;
function testCard(t){
  const r=WEEK.result(t,tests()),d=el('div',null,'drill'),m=el('p',null,'mute');m.setAttribute('role','status');d.append(el('h3',t.t),el('p',t.how));
  if(r){const s=el('p',null,'plan');s.textContent=r.n==1?`Your first result: ${amount(t,r.first)}.`:`First ${r.first}, last ${r.last}, best ${amount(t,r.best)}.`;d.append(s);if(r.up>0)d.append(el('p',t.low?`${r.up} ${r.up==1?'second':'seconds'} faster than the first time.`:`${r.up} more than the first time.`))}
  const open=el('details'),l=el('label',`Your result (${t.unit})`),i=el('input');Object.assign(i,{type:'number',min:0,max:t.max,step:t.low?'0.1':'1',inputMode:t.low?'decimal':'numeric',required:true});l.append(i);
  const f=el('form'),row=el('div',null,'row'),b=el('button','Save','go');row.append(b);if(r)row.append(btn('Remove the last one',e=>{e.preventDefault();dropTest(r.list.at(-1),m,t)}));
  f.append(l,row,m);f.onsubmit=e=>{e.preventDefault();const v=Math.round(+i.value*10)/10;if(!(v>=0&&v<=t.max)||t.low&&!v)return;ls.set(my('tests'),[...tests(),{at:Date.now(),k:t.id,v}].slice(-300));if(AI.account)syncAccount();again(t)};
  if(t.show)d.append(btn('Show me on the pitch',()=>loadScene(DRILLS[t.show])));open.append(el('summary',r?'Write down a new result':'Write down my result'),f);d.append(open);d.dataset.test=t.id;return d;
}
const again=t=>{const o=document.querySelector(`[data-test="${t.id}"]`);if(o)o.replaceWith(testCard(t))};
async function dropTest(x,m,t){await syncing;x=tests().find(o=>o.at==x.at&&o.k==x.k)||x;if(x.up&&AI.account&&OWN.user)try{await OWN.removeTest(OWN.player.id,x)}catch(e){m.textContent=say(e);return}ls.set(my('tests'),tests().filter(o=>o.at!=x.at||o.k!=x.k));again(t)}
function renderProgress(){
  const p=$('p-progress'),q=player(),W=WEEK.weeks(log,Date.now()),w=thisWeek(),solved=SITUATIONS.filter(s=>decided.some(d=>d.id==s.id&&d.q==2)).length,out=[el('h2','Your progress'),el('p','Only for you. Nobody is compared with anybody.','mute')];
  const nums=el('div',null,'nums');for(const[n,t]of[[log.length,log.length==1?'training':'trainings'],[`${seen().filter(t=>LESSONS.some(l=>l.title==t)).length} of ${LESSONS.length}`,'lessons opened'],[`${solved} of ${SITUATIONS.length}`,'situations solved']]){const d=el('div');d.append(el('b',String(n)),el('span',t));nums.append(d)}out.push(nums);
  const dots=el('div',null,'weeks'),most=Math.max(1,...W);dots.setAttribute('role','img');dots.setAttribute('aria-label','Trainings in the last 8 weeks: '+W.join(', '));W.forEach((n,i)=>{const c=el('span');for(let k=0;k<Math.min(n,7);k++)c.append(el('i'));c.append(el('small',i==7?'Now':String(n)));dots.append(c)});
  if(log.length)out.push(el('h3','Trainings in the last 8 weeks'),dots);
  const by=Object.keys(FOCUS).map(f=>[f,log.filter(l=>l.f==f).length]).filter(x=>x[1]).sort((a,b)=>b[1]-a[1]);
  if(by.length){const u=el('ul');for(const[f,n]of by){const how=log.findLast(l=>l.f==f).how;u.append(el('li',`${FOCUS[f][0]}: ${n} ${n==1?'time':'times'}, last time ${{easy:'too easy',right:'just right',hard:'too hard'}[how]}`))}out.push(box('box',el('h3','What you trained'),u))}
  else out.push(box('box',el('p','After each training, say how it went. Then you see here what you did.'),btn(w?'Open my plan':'Make a plan',()=>show('week'),'go')));
  const h=el('h3','Small tests');h.id='tests-h';const fit=WEEK.fits(q.age,q.eq),old=SMALL.filter(t=>!fit.includes(t)&&tests().some(x=>x.k==t.id));
  out.push(h,el('p','Every four weeks is enough. Measure in the same way and place each time. There is no good or bad number: only yours, before and now.'),...[...fit,...old].map(testCard));p.replaceChildren(...out);
}
