/* ---------- PLAN TESTER (in the Match tab) ---------- */
const TESTS=200;let test=null; // the running test: {workers}
const planName=c=>`${c.fa}, ${STYLES[c.sa][0].toLowerCase()}`;
$('pb-on').onchange=()=>{$('pb').hidden=!$('pb-on').checked};
$('pb-s').innerHTML=opt(so,'counter');
const box=(cls,...a)=>{const d=el('div',null,cls);d.append(...a);return d};
function stopTest(){if(test)for(const w of test.workers)w.terminate();test=null;$('m-test').disabled=false}
$('m-test').onclick=()=>{
  if(!TIER.open('tool','test'))return upgrade(`The plan tester plays your plan 200 times and shows what happens. It opens with ${tierName(1)}.`);
  stopTest();const c=cfg(),plans=[c];if($('pb-on').checked)plans.push({...c,fa:$('pb-f').value,sa:$('pb-s').value});
  const out=$('plan-out'),bar=el('div',null,'time'),fill=el('i'),say=el('p'),lists=plans.map(()=>[]),jobs=[],all=TESTS*plans.length;
  for(let i=0;i<TESTS;i+=10)plans.forEach((c,plan)=>jobs.push({plan,c,from:i+1,n:Math.min(10,TESTS-i)}));
  fill.style.transform='scaleX(0)';bar.append(fill);const count=()=>{const n=lists.reduce((a,l)=>a+l.length,0);fill.style.transform=`scaleX(${n/all})`;say.textContent=`Playing ${n} of ${all} matches…`;return n};count();
  out.replaceChildren(box('box',el('h3','Testing your plan'),bar,say,btn('Stop',()=>{stopTest();out.replaceChildren()})));out.scrollIntoView({block:'nearest'});
  if(playing&&mode=='match'){playing=false;ui()} // leave the phone's power to the test
  $('m-test').disabled=true;const me=test={workers:[]},fail=()=>{if(test!=me)return;stopTest();out.replaceChildren(box('box',el('p','The test could not run on this phone. A normal match still works.')))};
  try{for(let i=0;i<Math.max(1,Math.min(4,(navigator.hardwareConcurrency||2)-1));i++){
    const w=new Worker('js/plan-worker.js'),next=()=>{const j=jobs.shift();if(j)w.postMessage(j)};me.workers.push(w);w.onerror=w.onmessageerror=fail;
    w.onmessage=e=>{if(test!=me)return;lists[e.data.plan].push(...e.data.list);if(count()<all)return next();stopTest();showTest(plans,lists.map(l=>sumUp(l.sort((a,b)=>a.seed-b.seed))))};next();
  }}catch{fail()}
};
function watch(c,seed,skip=0){formWas??=cfg();setForm(c);prep=false;layout();begin({...c,seed,skip});mode='match';playing=true;$('advice').hidden=true;stats();ui();text();$('panes').scrollTop=0}

/* ----- the result ----- */
const NS='http://www.w3.org/2000/svg',svg=(tag,at,...kids)=>{const e=document.createElementNS(NS,tag);for(const k in at)e.setAttribute(k,at[k]);e.append(...kids);return e};
const COLS=['close to your goal','in your own half','just before the halfway line','just after the halfway line','in their half','close to their goal'],ROWS=['on your left','in the middle','on your right'];
// A small pitch with squares: the more yellow, the more often. part: how much of the pitch is shown, from your goal.
function heat(v,cols,rows,part,label,name){
  const w=105*part,h=68,sum=v.reduce((a,b)=>a+b,0)||1,max=Math.max(...v,1),words=[],top=[...v].sort((a,b)=>b-a)[2],s=svg('svg',{viewBox:`-1 -1 ${w+2} ${h+2}`,role:'img','aria-label':label,class:'heat'});
  s.append(svg('rect',{x:0,y:0,width:w,height:h,fill:'#0b4f2a'}));
  v.forEach((n,i)=>{const x=i%cols,y=Math.floor(i/cols),W=w/cols,H=h/rows,p=Math.round(n/sum*100),r=svg('rect',{x:x*W+.4,y:y*H+.4,width:W-.8,height:H-.8,rx:1,fill:'#ffd21f','fill-opacity':(n/max*.92).toFixed(2)});
    r.append(svg('title',{},`${name?name(x,y)+': ':''}${p}%`));s.append(r);if(n&&n>=top&&p){const t=svg('text',{x:(x+.5)*W,y:(y+.5)*H,fill:n/max>.45?'#14201a':'#fff','font-size':part<1?5:8});t.append(p+'%');words.push(t)}});
  const l=svg('g',{fill:'none',stroke:'#fff','stroke-width':.6,'stroke-opacity':.75,'pointer-events':'none'});l.append(svg('rect',{x:0,y:0,width:w,height:h}),svg('path',{d:`M0 13.8H16.5V54.2H0M0 24.8H5.5V43.2H0`+(part<1?'':`M52.5 0V68M105 13.8H88.5V54.2H105M105 24.8H99.5V43.2H105`)}));if(part==1)l.append(svg('circle',{cx:52.5,cy:34,r:9.15}));
  s.append(l,...words);return s;
}
const topCell=v=>{const i=v.indexOf(Math.max(...v));return[i%PLAN.cols,Math.floor(i/PLAN.cols),Math.round(v[i]/(v.reduce((a,b)=>a+b,0)||1)*100)]};
function verdict(a,b){ // sentences only for differences that are bigger than luck
  const s=[],say=(k,up,down)=>{const d=differs(a[k],b[k]);if(d)s.push(d>0?up:down)};
  say('points','In this simulation, plan A had better results.','In this simulation, plan B had better results.');
  if(!s.length)s.push('The results of both plans were about equal. The difference can be luck.');
  say('gf','Plan A scored more.','Plan B scored more.');say('ga','Plan A conceded more.','Plan B conceded more.');say('sa','The opponent got more shots against plan A.','The opponent got more shots against plan B.');say('own3','Plan A lost the ball more often near your own goal.','Plan B lost the ball more often near your own goal.');
  return s;
}
function showTest(plans,r){
  const out=$('plan-out'),two=r.length>1,one=x=>x.m.toFixed(1),b=box('box');
  const h=el('h3',two?'Two plans compared':'Your plan tested');h.tabIndex=-1;b.append(h);
  plans.forEach((c,i)=>{const q=r[i],bar=el('div',null,'wdl');for(const[k,n]of[['w',q.w],['d',q.d],['l',q.l]])if(n){const s=el('i',null,k);s.style.flexGrow=n;bar.append(s)}
    b.append(el('p',(two?`Plan ${'AB'[i]}: `:'')+planName(c),'plan'),bar,box('key',el('span',`${q.w} wins`,'w'),el('span',`${q.d} draws`,'d'),el('span',`${q.l} losses`,'l')))});
  b.append(el('p',`${TESTS} matches${two?' for each plan':''} against ${plans[0].fb}, ${STYLES[plans[0].sb][0].toLowerCase()}. Your level ${plans[0].la}, their level ${plans[0].lb}.`,'mute'));
  const tips=two?verdict(...r):[];for(const q of two?[]:r){const[x,y,p]=topCell(q.lost);tips.push(`You lose the ball most often ${COLS[x]}, ${ROWS[y]} (${p}%).`)}
  if(tips.length){const u=el('ul');for(const t of tips)u.append(el('li',t));b.append(u)}
  const t=el('table'),row=(tag,...a)=>{const e=el('tr');a.forEach((x,i)=>e.append(el(i&&tag=='td'?'td':'th',x)));t.append(e)};
  row('th','Average per match',...(two?['Plan A','Plan B']:['Your plan']));
  for(const[name,f]of[['Goals you score',q=>one(q.gf)],['Goals you concede',q=>one(q.ga)],['Your shots',q=>one(q.sf)],['Their shots',q=>one(q.sa)],['You have the ball',q=>Math.round(q.ball.m)+'%'],['Passes that arrive',q=>Math.round(q.pass.m)+'%'],['Balls lost near your goal',q=>one(q.own3)]])row('td',name,...r.map(f));
  b.append(t);
  const maps=(title,note,f)=>{const g=el('div',null,'maps');r.forEach((q,i)=>{const d=box('',f(q,i));if(two)d.append(el('p','Plan '+'AB'[i],'mute'));g.append(d)});b.append(el('h4',title),el('p',note,'mute'),g)};
  maps('Where the opponent takes the ball from you','Your goal is on the left. More yellow: more often.',q=>{const[x,y,p]=topCell(q.lost);return heat(q.lost,PLAN.cols,PLAN.rows,1,`Most often ${COLS[x]}, ${ROWS[y]}: ${p}%`,(x,y)=>COLS[x]+', '+ROWS[y])});
  maps('Where they shoot from','Only the part near your goal.',q=>heat(q.against,PLAN.scols,PLAN.srows,PLAN.deep,'Starting places of the shots against you'));
  b.append(el('h4','Watch it on the pitch'));
  r.forEach((q,i)=>{const g=el('div',null,'row watch'),c=plans[i];if(two)g.append(el('b','Plan '+'AB'[i]));g.append(btn('Usual match',()=>watch(c,q.usual)));if(q.scored)g.append(btn('You score',()=>watch(c,q.scored.seed,q.scored.skip)));if(q.conceded)g.append(btn('They score',()=>watch(c,q.conceded.seed,q.conceded.skip)));b.append(g)});
  b.append(el('p','This is a simplified match. It does not know your real players. At equal levels it gives every plan a fair chance on purpose. Use it to see how a plan looks and where it is open. It cannot tell you which plan wins a real match.','mute'));
  out.replaceChildren(b);h.focus({preventScroll:true});out.scrollIntoView({block:'start'}); // screen readers start at the result
}
