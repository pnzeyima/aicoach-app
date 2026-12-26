/* ---------- THE PAGE WITH THE PLANS, and what is shown where something is locked ----------
   The rules are in js/plans.js. There is no payment yet: a person can say which plan they want (table wishes), and the owner of the app switches a plan on. */
const planOf=()=>window.claude?'captain':OWN.user?OWN.plan:'kickoff';
function usePlan(){const was=TIER.now;TIER.set(planOf());return was!=TIER.now}
usePlan();
const tierName=i=>PLANS[i].name,kid=()=>player().age<18;
const lockTag=n=>{const s=el('span',tierName(n),'lock');s.setAttribute('aria-label',`Opens with ${tierName(n)}`);return s};
let plansWhy='',plansFrom=null; // why the page was opened, and where to go back to
function upgrade(why=''){plansWhy=why;plansFrom=tab=='plans'?plansFrom:tab;pic=false;playing=false;show('plans')}
// Stands on a page that is locked: what it does, and the way to open it.
const lockBox=(title,does,n)=>box('box lockbox',lockTag(n),el('h3',title),el('p',does),btn('See the plans',()=>upgrade(`${title} opens with ${tierName(n)}.`),'go wide'));
function renderPlans(){
  const p=$('p-plans'),say=el('p',null,'mute'),out=[el('h2',plansWhy?'Learn more with a plan':'The plans')];say.setAttribute('role','status');if(plansWhy)out.push(el('p',plansWhy));
  if(kid())out.push(box('box',el('p','Only an adult can choose a plan. Show this page to your parent, your guardian or your coach.')));
  PLANS.forEach((q,i)=>{
    const on=i==TIER.now,d=box('box planbox'+(on?' on':''),el('h3',q.name));d.dataset.plan=q.id;if(on)d.append(el('span','✓ Your plan now','now'));d.append(el('p',q.for),el('p',q.price,'plan'));const u=el('ul');for(const w of TIER.words(i))u.append(el('li',w));d.append(u);
    if(i>TIER.now){const mine=OWN.user&&OWN.wish==q.id,b=btn(mine?`✓ You asked for ${q.name}`:`I want ${q.name}`,async()=>{
      if(!OWN.on||window.claude)return say.textContent='Plans need an account, and accounts do not work here.';if(!OWN.user||!OWN.open){ls.set('want',q.id);renderAccount();show('account');return}
      b.disabled=true;try{await OWN.wishPlan(q.id);renderPlans();$('p-plans').querySelector('[role=status]').textContent=`Saved: you want ${q.name}. Nothing was bought. You cannot pay in the app yet; the people who make SuperTrainaz see your wish.`}catch(e){say.textContent=NO[e?.code]||'That did not work. Check your connection and try again.';b.disabled=false}
    },'wide'+(i==TIER.now+1?' go':''));b.disabled=!!mine;d.append(b)}
    out.push(d);
  });
  out.push(say,el('p','Prices are in US dollars. You cannot pay in the app yet.','mute'),el('p','What you train and learn stays yours: nothing is deleted when a plan ends.','mute'));if(plansFrom&&!['plans','account'].includes(plansFrom))out.push(btn('Back',()=>show(plansFrom),'wide'));p.replaceChildren(...out);
}
// One line for the account page: the plan, and how many questions are left this month.
function planLine(){
  const m=OWN.most,u=OWN.used,left=k=>Math.max(0,m[k]-(u[k]||0)),d=box('box',el('h3',`Your plan: ${tierName(TIER.now)}`));if(OWN.until&&TIER.now)d.append(el('p',`Until ${new Date(OWN.until+'T12:00').toLocaleDateString()}`,'mute'));
  if(m)d.append(el('p',`This month you still have ${left('coach')} of ${m.coach} questions to the coach${m.team?`, and ${left('team')} of ${m.team} searches about an opponent`:''}.`));d.append(btn('See the plans',()=>upgrade()));return d;
}
