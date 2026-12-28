let last=0,lt='';
function loop(t){
  const dt=Math.min((t-last)/1000||0,.05);last=t;if(!$('stage').offsetWidth){if(saying('pitch'))hush();return requestAnimationFrame(loop)} // the pitch is not on the screen: save the battery
  const held=coachMatch(dt);narrate();
  if(held){} // the coach has stopped the match and explains
  else if(playing&&mode=='match'&&G&&on3()){} // js/match3d.js runs the engine itself, a little ahead of the picture
  else if(playing&&mode=='match'&&G){play(dt*speed*1.4);if(G.done&&playing){playing=false;ui()}}
  else if(playing&&scene&&mode=='lesson'){scene.t+=dt*speed;const f=scene.frames[scene.k];const more=saying('pitch');/* the step waits until the voice has finished */if(scene.s.freeze&&scene.t>=f.sec){scene.t=f.sec;if(!more){playing=false;freeze()}}else if(scene.t>f.sec+1.6){if(more)scene.t=f.sec+1.6;else if(scene.k<scene.frames.length-1){scene.k++;scene.t=0}else{playing=false;ui()}}place(dt*speed)}
  tickDecide(dt);
  const in3=draw3(playing&&!held?dt*speed:0,dt);
  if(playing||t-(loop.p||0)>400){loop.p=t;if(!in3)draw();text()}
  requestAnimationFrame(loop);
}
function text(){
  let c,s;if(mode=='match'&&G){const m=on3()&&V3.says()||G;c=coachSays()||m.msg;s=`${m.sc[0]} – ${m.sc[1]}   ${Math.min(90,Math.floor(m.clock/G.len*90))}′`}else if(scene){c=scene.s.freeze?decideCaption():`${scene.k+1}/${scene.frames.length}  ${scene.frames[scene.k].say}`;s=scene.s.title}
  if(c!==lt){lt=c;const n=c.match(/^\d+\/\d+  /);$('cap').replaceChildren(...(n?[el('span',n[0],'count')]:[]),n?c.slice(n[0].length):c)}if($('score').textContent!==s)$('score').textContent=s;
  if(mode=='match'&&G&&!$('p-match').hidden&&(text.n=(text.n||0)+1)%20==1)stats();
}
function stats(){const s=G.st,row=(n,a,b,u='')=>`<div class="stat"><em>${n}</em><span>${a}${u}</span><i><u style="width:${a+b?a/(a+b)*100:50}%"></u></i><span>${b}${u}</span></div>`,p=Math.round(s.pos[0]/(s.pos[0]+s.pos[1])*100);
  $('stats').innerHTML=row('Possession',p,100-p,'%')+row('Shots',...s.shots)+row('Shots on target',...s.on)+row('Passes completed',...s.ok)+row('Ball won back',...s.win)}
function ui(){viewName();wideButton();$('play').textContent=halt?'Go on':playing?'Pause':(mode=='lesson'&&scene&&scene.k==scene.frames.length-1&&scene.t>=scene.frames[scene.k].sec)||(mode=='match'&&G?.done)?'Replay':'Play';$('back').hidden=$('next').hidden=mode=='match';for(const b of['play','back','next'])$(b).disabled=mode=='lesson'&&!!scene?.s.freeze;document.querySelectorAll('#lessons .item').forEach(b=>b.setAttribute('aria-pressed',mode=='lesson'&&scene?.s===LESSONS[b.dataset.l]))}
$('play').onclick=()=>{if(halt)return goOn();const r=$('play').textContent=='Replay';if(r){if(mode=='match')begin(G.c);else{scene.k=0;scene.t=0}}playing=r||!playing;ui();text();draw()};
const go=d=>{if(!scene)return;scene.k=cl(scene.k+d,0,scene.frames.length-1);scene.t=0;playing=true;ui()};$('back').onclick=()=>go(-1);$('next').onclick=()=>go(1);
$('speed').onclick=()=>{speed={1:2,2:4,4:.5,.5:1}[speed];$('speed').textContent=speed+'x'};

/* ---------- TABS ---------- */
let tab='home',pic=false; // pic: something is playing on the pitch for the open tab
const PART={learn:'learn',exercises:'learn',next:'match',half:'match',match:'match',team:'train',plans:'plans',decide:'learn',ask:'ask',train:'train',week:'train',progress:'train'},SUB={match:[['match','Practice'],['next','Next opponent'],['half','Half-time'],['day','Match day']],learn:[['learn','Lessons'],['exercises','Exercises'],['decide','Decide']],train:[['train','Today'],['week','My plan'],['progress','Progress'],['team','My team']]}; // parts of the menu that have more than one page
// On a phone the pitch is only there when it shows something. Otherwise the fields get the whole screen, and the loop above rests.
function layout(){
  $('app').classList.toggle('form',tab=='home'||tab=='account'||tab=='plans'||tab=='week'||tab=='progress'&&!pic||(tab=='match'?day.open||prep:!pic&&!(tab=='decide'&&D)));
  $('p-sim').classList.toggle('prep',prep);$('m-back').hidden=!G||G.done;$('shut').hidden=tab=='decide'&&!!D;$('sub').hidden=!PART[tab]||innerWidth<900&&!$('app').classList.contains('form');if(!$('stage').offsetWidth)$('score').textContent='';dressWide();
}
$('shut').onclick=()=>{if(tab=='match')prepare();else{pic=false;layout()}};
$('sub').onclick=e=>{const t=e.target.dataset.s;if(t=='day'||t=='match')openDay(t=='day');else if(t)show(t)};
// − and + beside a number, so that nobody has to type
function stepper(i,by=1){const w=document.createElement('span');w.className='step';i.replaceWith(w);w.append(i);for(const[t,d,n]of[['−',-by,'less'],['+',by,'more']]){const b=document.createElement('button');b.type='button';b.textContent=t;b.setAttribute('aria-label',n);b.onclick=e=>{e.preventDefault();i.value=cl((+i.value||0)+d,+i.min,+i.max);i.dispatchEvent(new Event('change'))};w.append(b)}return w}
stepper($('m-la'));stepper($('m-lb'));stepper($('t-age'));stepper($('t-min'),5);
function show(t){hush();pic=false;tab=t;if(t=='home')renderHome();else deeper();$('sub').replaceChildren(...(SUB[PART[t]]||[]).map(([k,n])=>{const b=document.createElement('button');b.textContent=n;b.dataset.s=k;b.setAttribute('aria-pressed',k==(t=='match'&&day.open?'day':t));return b}));document.querySelectorAll('#tabs button').forEach(b=>b.setAttribute('aria-selected',b.dataset.t==(PART[t]||t)));document.querySelectorAll('#panes>section').forEach(s=>s.hidden=s.id!='p-'+t);$('panes').scrollTop=t=='ask'?1e6:0;layout();if(t=='match')renderDay();if(t=='week')renderWeek();if(t=='progress')renderProgress();if(t=='team')renderTeam();if(t=='next')renderNext();if(t=='half')renderHalf();if(t=='exercises')renderExercises();if(t=='plans')renderPlans();if(t=='decide'&&!D)decideHome();if(t=='match'&&G&&!day.open){mode='match';stats();ui();text()};const now=$('sub').querySelector('[aria-pressed=true]');if(now)$('sub').scrollLeft=now.offsetLeft-$('sub').offsetLeft-60}
$('tabs').onclick=e=>{const b=e.target.closest('button');if(b)show(b.dataset.t)};
$('lessons').innerHTML=LESSONS.map((l,i)=>`<button class="item" data-l="${i}"><b>${esc(l.title)}</b>${esc(l.about)}</button>`).join('');
