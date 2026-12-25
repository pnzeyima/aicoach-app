/* ---------- MATCHES THAT CAN BE REPEATED ----------
   A match with a number (seed) always runs in the same way. So the plan tester can play hundreds of matches in the
   background (js/plan-worker.js), and later show exactly one of them on the pitch. No screen code here. */
function numberedDice(seed){let a=seed>>>0;return()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const TICK=1/30;
let seeStep=()=>{}; // js/talk.js puts the eyes of the coach here; not used for the 200 matches of the plan tester
// Starts a match. c.seed: repeatable; c.skip: number of steps to jump over first.
function begin(c){
  if(!c.seed)return newMatch(c);
  dice=numberedDice(c.seed);try{newMatch(c);G.dice=dice}finally{dice=null}
  for(let i=0;i<(c.skip||0)&&!G.done;i++)roll(TICK);
}
// One step of the running match, with its own dice when it has them.
function roll(dt){if(!G.dice)return step(dt);dice=G.dice;try{step(dt)}finally{dice=null}}
// For the drawing: a repeatable match needs steps of exactly the same length.
function play(dt){
  if(!G.dice){while(dt>0){step(Math.min(dt,TICK));seeStep();dt-=TICK}return}
  G.rest=(G.rest||0)+dt;while(G.rest>=TICK&&!G.done){roll(TICK);seeStep();G.rest-=TICK}
}

const PLAN={cols:6,rows:3,scols:4,srows:5,deep:.42}; // map of lost balls: whole pitch; map of shots: only the part near your goal
const cell=(v,n)=>cl(Math.floor(v*n),0,n-1);
// Plays one match to the end and writes down what a coach wants to know. You are yellow.
function testMatch(c,seed){
  begin({...c,seed,skip:0});const g=G,b=g.b,lost=Array(PLAN.cols*PLAN.rows).fill(0),against=Array(PLAN.scols*PLAN.srows).fill(0),goals=[];let own3=0;
  for(let n=0;!g.done;n++){
    if(n>40000)throw Error('the match did not end');
    const had=g.poss,shot=b.shot,s1=g.st.shots[1],a=g.sc[0],z=g.sc[1];roll(TICK);
    if(had===0&&g.poss===1&&!shot&&!(g.wait>0)){lost[cell(b.y/g.W,PLAN.rows)*PLAN.cols+cell(b.x/g.L,PLAN.cols)]++;if(b.x<g.L/3)own3++} // the opponent takes the ball in play; not throw-ins or shots
    if(g.st.shots[1]>s1)against[cell(b.last.y/g.W,PLAN.srows)*PLAN.scols+cell(b.last.x/g.L/PLAN.deep,PLAN.scols)]++;
    if(g.sc[0]>a)goals.push([0,n]);if(g.sc[1]>z)goals.push([1,n]);
  }
  const s=g.st;return{seed,sc:[...g.sc],shots:[...s.shots],ball:s.pos[0]/(s.pos[0]+s.pos[1])*100,pass:s.pass[0]?s.ok[0]/s.pass[0]*100:0,own3,lost,against,goals};
}
// What usually happened in a list of matches.
function sumUp(list){
  const n=list.length,num=f=>{const v=list.map(f),m=v.reduce((a,b)=>a+b,0)/n;return{m,se:Math.sqrt(v.reduce((a,b)=>a+(b-m)**2,0)/Math.max(1,n-1)/n)}},res=r=>Math.sign(r.sc[0]-r.sc[1]),of=k=>list.filter(r=>res(r)==k).length;
  const o={n,w:of(1),d:of(0),l:of(-1),points:num(r=>[0,1,3][res(r)+1]),gf:num(r=>r.sc[0]),ga:num(r=>r.sc[1]),sf:num(r=>r.shots[0]),sa:num(r=>r.shots[1]),ball:num(r=>r.ball),pass:num(r=>r.pass),own3:num(r=>r.own3)};
  for(const k of['lost','against'])o[k]=list[0][k].map((_,i)=>list.reduce((a,r)=>a+r[k][i],0));
  // The match nearest to the average, with the most common result.
  const most=[1,0,-1].sort((a,b)=>of(b)-of(a))[0],far=r=>Math.abs(r.sc[0]-o.gf.m)+Math.abs(r.sc[1]-o.ga.m)+(Math.abs(r.shots[0]-o.sf.m)+Math.abs(r.shots[1]-o.sa.m))/4+Math.abs(r.ball-o.ball.m)/10,near=[...list].sort((a,b)=>far(a)-far(b)||a.seed-b.seed);
  o.usual=near.find(r=>res(r)==most).seed;
  for(const t of[0,1]){const r=near.find(r=>r.goals.some(q=>q[0]==t));o[t?'conceded':'scored']=r&&{seed:r.seed,skip:Math.max(0,r.goals.find(q=>q[0]==t)[1]-360)}} // 12 seconds before the goal
  return o;
}
// Is the difference between two plans bigger than luck? 1: first is higher, -1: second is higher, 0: may be luck.
const differs=(a,b)=>{const d=a.m-b.m,s=Math.hypot(a.se,b.se);return s&&Math.abs(d)/s>2.6||!s&&d?Math.sign(d):0};
