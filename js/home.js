/* ---------- HOME: the first screen, with one clear next step ---------- */
const seen=()=>ls.get(my('seen'),[]); // titles of the lessons this player has opened; only on this phone
function openLesson(i){if(!TIER.open('lesson',i))return upgrade(`“${LESSONS[i].title}” opens with ${tierName(1)}. The first ${FREE.lessons} lessons are free.`);const s=LESSONS[i],l=seen();if(!l.includes(s.title))ls.set(my('seen'),[...l,s.title]);if(tab!='learn')show('learn');loadScene(s);renderLessons();document.querySelector(`[data-l="${i}"]`).scrollIntoView({block:'nearest'})}
function renderLessons(){const l=seen();document.querySelectorAll('#lessons .item').forEach((b,i)=>{b.classList.toggle('seen',l.includes(LESSONS[i].title));const shut=!TIER.open('lesson',i);b.classList.toggle('shut',shut);b.querySelector('.lock')?.remove();if(shut)b.append(lockTag(TIER.need.lesson(i)))})}
$('lessons').onclick=e=>{const b=e.target.closest('.item');if(b)openLesson(+b.dataset.l)};
const PICS={ // small line drawings for the menu and the cards
  home:'<path d="M3 11.500 12 4l9 7.500M5.500 10v10h13V10M10 20v-6h4v6"/>',learn:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m10 9 5 3-5 3z"/>',match:'<rect x="3" y="5" width="18" height="14" rx="1"/><path d="M12 5v14"/><circle cx="12" cy="12" r="2.800"/>',
  train:'<circle cx="12" cy="13.500" r="7.500"/><path d="M12 9.500v4l2.500 2M9.500 3h5"/>',ask:'<path d="M4 5h16v11h-8l-5 4v-4H4z"/>',decide:'<circle cx="12" cy="12" r="9"/><path d="M9.500 9.500a2.500 2.500 0 1 1 3.500 2.300c-.7.300-1 .8-1 1.700M12 16.600v.2"/>',
  team:'<circle cx="9" cy="8.500" r="3.200"/><path d="M3 19.500c0-3.500 2.500-5.500 6-5.500s6 2 6 5.500M15.500 5.600a3.200 3.200 0 0 1 0 5.800M17.500 14.300c2.200.7 3.500 2.500 3.500 5.200"/>',next:'<circle cx="10.500" cy="10.500" r="6.500"/><path d="m15.500 15.500 5 5"/>',half:'<circle cx="12" cy="12" r="9"/><path d="M10 9v6M14 9v6"/>',
  day:'<rect x="6" y="4.500" width="12" height="16" rx="2"/><path d="M9.500 4.500V3h5v1.500M9 10h6M9 13.500h6M9 17h3.500"/>',test:'<path d="M4 20V11M10 20V5M16 20v-7M21 20H3"/>'};
const picture=k=>{const s=el('span',null,'pic');s.innerHTML=`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.900" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${PICS[k]}</svg>`;return s};
document.querySelectorAll('#tabs button').forEach(b=>b.prepend(picture(b.dataset.t)));
function renderHome(){
  const l=seen(),i=LESSONS.findIndex((s,k)=>TIER.open('lesson',k)&&!l.includes(s.title)),new1=!l.length,hero=el('div',null,'hero'),nick=AI.account&&OWN.player?.nick;
  hero.append(el('h2',new1&&!weekSet()?'Learn football by watching it':nick?`Welcome back, ${nick}`:'Welcome back'));
  const w=thisWeek(),q=w&&w.items[w.next];
  if(q)hero.append(el('p',`This week: ${w.did} of ${w.list.length} trainings done. Next: ${FOCUS[q.f][0].toLowerCase()}, ${w.min} minutes.`),btn('Start training',()=>startDayOf(q.f,w.min),'go wide'),btn(i<0?'What would you do?':'Next lesson: '+LESSONS[i].title,()=>i<0?show('decide'):openLesson(i),'ghost wide'));
  else if(i<0)hero.append(el('p',`You have opened ${TIER.open('lesson',LESSONS.length-1)?'every lesson':`all ${FREE.lessons} free lessons`}. Now decide for yourself in a match.`),btn('What would you do?',()=>show('decide'),'go wide'));
  else hero.append(el('p',new1?'Players move on the pitch and show you what to do. No account needed.':`Your next lesson: ${LESSONS[i].title}. ${LESSONS[i].about}`),btn(new1?'Start your first lesson':'Start the next lesson',()=>openLesson(i),'go wide'));
  const cards=el('div',null,'cards'),card=(k,t,s,f)=>{const b=btn(null,f,'card');b.append(picture(k),el('b',t),el('span',s));cards.append(b)};
  card('decide','What would you do?',decided.length?`${POINTS.sum(bests)} points. ${todayDone()?'Five done today.':'Five situations wait for you today.'}`:'The match stops. You choose.',()=>show('decide'));
  card('match','Play a match','Pick a team and a plan.',()=>{day.open=false;show('match')});
  card('train','My training plan','A plan for your week, with exercises.',()=>show('week'));
  card('ask','Ask the coach','Get an answer on the pitch.',()=>show('ask'));
  const more=el('div',null,'slide'); // moves sideways, so that every name has room
  for(const[k,t,f]of[['team','My team',()=>show('team')],['next','Next opponent',()=>show('next')],['half','Half-time help',()=>show('half')],['day','Match day helper',()=>openDay(true)],['test','Test a match plan',()=>{prep=true;openDay(false)}]]){const b=btn(null,f,'tool');b.append(picture(k),el('span',t));more.append(b)}
  const plans=box('row coachrow',el('span',`Your plan: ${tierName(TIER.now)}`),btn('See the plans',()=>upgrade()));plans.id='h-plan';$('p-home').replaceChildren(hero,cards,el('h3','For team coaches'),more,...(TIER.now<2?[el('h3','Your plan'),plans]:[]));
}
/* The Back button of the phone goes one step back in the app, and leaves it only from Home. */
function deeper(){if(!window.claude&&!history.state?.deep)try{history.pushState({deep:1},'')}catch{}}
addEventListener('popstate',()=>{
  if(W5.on){leaveWide();return deeper()}
  if($('sheet')?.open){$('sheet').close();return deeper()}
  if(tab=='home'||history.state?.deep)return;
  if(tab=='account'&&$('p-account').dataset.sub){stopReset();renderAccount();return deeper()}
  if(innerWidth<900&&$('stage').offsetWidth){if(tab=='decide'&&D)leaveRound();else $('shut').onclick()}else if(tab=='plans'&&plansFrom&&!['home','plans','account'].includes(plansFrom))show(plansFrom);else if(PART[tab]&&PART[tab]!=tab)show(PART[tab]);else return show('home');
  deeper();
});
