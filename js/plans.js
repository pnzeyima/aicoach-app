/* ---------- PLANS: what is open in each plan. No screen: that is js/upgrade.js. Tests: tests/plans.test.js ----------
   How many questions each plan has is in the database (plan_limits); the numbers in PLANS.ask are only for the words on the screen and must be the same.
   What is locked here is locked on the phone only. The questions to the AI, which cost money, are counted by our server. */
const PLANS=[
  {id:'kickoff',name:'Kick-off',price:'Free',for:'For starting to learn.',ask:5,find:0},
  {id:'playmaker',name:'Playmaker',price:'$5 a month',for:'For players who train every week, and coaches with a team.',ask:60,find:4},
  {id:'captain',name:'Captain',price:'$12 a month',for:'For players and coaches who want everything.',ask:150,find:10}];
const FREE={
  lessons:7, // the first ones
  exercises:['dribble','passing','touch','shoot','defend','speed','brain','d-turn','d-box','p-hit','p-wall','t-out','t-wall','s-gate','s-wall','f-shield','v-zig','b-gates','b-scan'], // half of them, with something for each skill, for a ball alone and for a wall
  // 15 situations: 5 of each level and 3 of each kind, so three full rounds
  situations:['alone','openwing','twovone','back2goal','freegrass','wall','overlap','gap','buildup','threetwo','blockedpass','backwards','covered','thirdman','offside']};
const TOOLS={team:1,next:1,test:1,half:0,day:0}; // the tools for a team: three of five need a plan
const TIER={
  now:2, // the number of the plan in PLANS. js/upgrade.js sets it when the app starts; tests and tools see everything
  set(id){TIER.now=Math.max(0,PLANS.findIndex(p=>p.id==id))},
  need:{lesson:i=>i<FREE.lessons?0:1,exercise:id=>FREE.exercises.includes(id)?0:1,situation:q=>FREE.situations.includes(q.id)?0:q.plan,tool:k=>TOOLS[k]},
  open:(kind,x)=>TIER.need[kind](x)<=TIER.now,
  situations:(tier=TIER.now)=>SITUATIONS.filter(q=>TIER.need.situation(q)<=tier),
  exercises:(tier=TIER.now)=>EXERCISES.filter(e=>TIER.need.exercise(e.id)<=tier),
  // What a plan has, in words.
  words(i){const p=PLANS[i],all=i?'All':'';return[
    i?`All ${LESSONS.length} lessons`:`${FREE.lessons} of ${LESSONS.length} lessons`,i?`All ${EXERCISES.length} exercises`:`${FREE.exercises.length} of ${EXERCISES.length} exercises`,
    `${i==2?'All ':''}${TIER.situations(i).length} situations in Decide${i==1?', now also defending, goalkeeping and corners':''}`,'Matches in 3D, your week plan and the voice of the coach',
    i?'All tools for a team: My team, Next opponent, plan tester, Match day, Half-time':'Match day helper and half-time help',
    `${p.ask} questions to the AI coach a month`,...(p.find?[`${p.find} internet searches about adult opponents a month`]:[])]}
};
/* ---------- POINTS: the best result in each situation counts. Only for the player, never compared with others. ---------- */
const DAY1=864e5;
const POINTS={
  ranks:[[0,'First look'],[60,'Open eyes'],[200,'Sharp eyes'],[500,'Quick mind'],[1000,'Game reader'],[1800,'Mastermind']],
  // r: {q, ms, slow}. The best choice brings 10, 20 or 30 points for the level, and half as many more when it was fast. A choice that can work brings half.
  of(q,r){const w=q.level*10;return r.q==2?w+(r.ms!=null&&!r.slow&&r.ms<=LEVELS[q.level].sec*500?w/2:0):r.q==1?w/2:0},
  most:l=>l.reduce((s,q)=>s+q.level*15,0),
  // Puts a new answer into the list of bests. A better answer takes the place of the old one. Returns what changed.
  add(best,q,r,at){const p=POINTS.of(q,r),old=best[q.id];if(!old||p>old.p||p==old.p&&r.ms!=null&&r.q==old.q&&(old.ms==null||r.ms<old.ms))best[q.id]={p,q:r.q,...(r.ms!=null&&{ms:r.ms}),at};return{p,old:old?.p??null,up:Math.max(0,p-(old?.p??0))}},
  merge(a,b){const o={...a};for(const k in b)if(!o[k]||b[k].p>o[k].p||b[k].p==o[k].p&&b[k].at>o[k].at)o[k]=b[k];return o},
  sum:(best,l=SITUATIONS)=>l.reduce((s,q)=>s+(best[q.id]?.p||0),0),
  rank(n){const i=POINTS.ranks.findLastIndex(r=>n>=r[0]),next=POINTS.ranks[i+1];return{name:POINTS.ranks[i][1],from:POINTS.ranks[i][0],next:next&&{name:next[1],at:next[0],left:next[0]-n}}},
  // When a situation should come back: the next day after a wrong answer; after good ones later and later, just before it is forgotten.
  due(list){const last=list.at(-1);if(!last)return 0;let n=0;for(let i=list.length-1;i>=0&&list[i].q==2;i--)n++;return(last.at||0)+[1,3,7,21,60][Math.min(n,4)]*DAY1-DAY1/3},
  // The five of today: first up to three that are due, the wrong ones first, then new ones, then what was not seen for the longest time.
  today(open,answers,now,dice,n=5){
    const of=q=>answers.filter(a=>a.id==q.id),all=open.map(q=>{const a=of(q);return{q,a,due:POINTS.due(a),r:dice()}}),old=all.filter(x=>x.a.length&&x.due<=now).sort((x,y)=>x.a.at(-1).q-y.a.at(-1).q||x.due-y.due),fresh=all.filter(x=>!x.a.length).sort((x,y)=>x.q.level-y.q.level||x.r-y.r),rest=all.filter(x=>x.a.length&&x.due>now).sort((x,y)=>x.due-y.due);
    const first=old.slice(0,fresh.length?3:n);return[...first,...fresh.slice(0,n-first.length),...old.slice(first.length),...rest].slice(0,n).map(x=>x.q)},
  // The days of this week (Monday first) on which something was answered.
  days(answers,now){const m=WEEK.monday(now),d=Array(7).fill(false);for(const a of answers){const i=Math.floor((a.at-m)/DAY1+.05);if(a.at>=m&&i<7)d[i]=true}return d},
  done:(open,best)=>open.filter(q=>best[q.id]).length
};
