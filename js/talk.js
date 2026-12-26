/* ---------- WHAT THE COACH SEES IN A MATCH: rules only, no screen ----------
   Looks at the match after every step and writes notes: what happened, why, and what to do better. It never touches the match and never throws
   the match's dice, so no result can change. It says a reason only when the places of the players show it; otherwise it stays silent.
   A note: {at: match clock when it happened, from: clock of the decision, say, why, stop: worth stopping the match for,
   look: {who, to, free, foe} names of players to point at, snap: where everybody was at the decision}. Tested by tests/talk.test.js.
   Every sentence is also recorded (voice/): after a change here run the steps in tools/make-voice.py. */
const pid=p=>(p.t?'B':'A')+p.n,nam=p=>p.i?`number ${p.n}`:'the goalkeeper',side=p=>p.i?`${tn(p.t)} number ${p.n}`:`the ${tn(p.t)} goalkeeper`,Side=p=>p.i?side(p):'T'+side(p).slice(1),Nam=p=>p.i?`Number ${p.n}`:'The goalkeeper';
const TALK={
  gap:13,soon:6,quiet:30,rare:{good:80,win:60,body:45}, // match seconds between two notes, after a note when the next one can stop the match, between two stops, and between two notes of the same kind
  // Name for the report, then what to do better: said in turn.
  WHY:{
    way:['A pass with an opponent in the way',['Look at the way of the ball first, not only at your teammate.','If the way is closed, keep the ball one moment more, or turn.','Teammates: move to where the ball can reach you.']],
    high:['A high pass that Blue had time to reach',['A high ball is in the air for a long time. Play on the grass when you can.','Play high only when your teammate has a lot of space.']],
    long:['A long pass',['The longer the pass, the more time they have. Two short passes are safer.','Teammates: come closer and offer a short pass.']],
    aim:['A pass that was not exact',['Point the standing foot at your teammate, and lock the ankle.','Look up, then look at the ball when you kick it.']],
    press:['A pass with an opponent very close',['Look around before the ball comes, then you can pass earlier.','Let the first touch go away from the opponent.']],
    late:['Too long on the ball',['Pass as soon as somebody is free.','Look up while you run, so that you see who is free.']],
    crowd:['Running into two or more opponents',['Two against one is their game. Stop, turn, and pass back.','When two come to you, somebody else is free. Find that player.']],
    body:['Lost the ball in a duel',['Keep your body between the opponent and the ball.','Use the foot that is further from the opponent.','Slow down, or change direction, before the opponent is near.','Small touches when an opponent is near, long ones only in open space.']]},
  // The teammate who was easier to reach. least: how much space the way of the ball needs, in metres.
  free(p,not,least){
    let best=null,m=-9;for(const q of G.P){if(q.t!=p.t||q==p||q==not||!q.i)continue;const d=hyp(q.x-p.x,q.y-p.y);if(d<4||d>Math.min(22,G.L*.4))continue;let way=9,open=99;
      for(const o of G.P)if(o.t!=p.t){way=Math.min(way,late(p,q.x,q.y,o,rollV(d)));open=Math.min(open,hyp(o.x-q.x,o.y-q.y))}
      const v=Math.min(way,5)+Math.min(open,8)*.3-d*.12+(dirX(p.t,q.x)-dirX(p.t,p.x))*.05;if(way>=least&&open>=3.5&&v>m){m=v;best=q}}
    return best;
  },
  snap:b=>({P:G.P.map(p=>({...p,fell:null})),b:{x:b.x,y:b.y,z:b.z,o:null}}),
  // A pass or a shot has just left the foot of p.
  release(p){
    const b=G.b,[foe,close]=near(p,q=>q.t!=p.t),r={p,close,foe,at:G.clock,snap:TALK.snap(b)},goal=dirX(p.t,G.L);
    if(b.shot){r.shot=true;r.d=hyp(goal-p.x,G.W/2-p.y);r.side=Math.abs(G.W/2-p.y)/(Math.abs(goal-p.x)+1);
      r.free=G.P.filter(q=>q.t==p.t&&q.i&&q!=p&&hyp(goal-q.x,G.W/2-q.y)<r.d-4&&hyp(q.x-p.x,q.y-p.y)<20).find(q=>G.P.every(o=>o.t==p.t||!o.i||late(p,q.x,q.y,o,rollV(hyp(q.x-p.x,q.y-p.y)))>1.5&&hyp(o.x-q.x,o.y-q.y)>2.5));return r}
    const to=b.to;if(!to)return null;const d=hyp(to.x-p.x,to.y-p.y),v=hyp(b.vx,b.vy);r.to=to;r.d=d;r.high=b.vz>2;r.gap=9;
    for(const q of G.P)if(q.t!=p.t){const l=late(p,to.x,to.y,q,v);if(l<r.gap){r.gap=l;r.block=q}}
    const T=r.high?b.vz/4.9:d/rollV(d),x=to.x+to.vx*Math.min(T,1.2)*.8-p.x,y=to.y+to.vy*Math.min(T,1.2)*.8-p.y;r.off=Math.abs(x*b.vy-y*b.vx)/v; // metres beside the place where it should go
    r.free=TALK.free(p,to,Math.max(2,r.gap+1));return r;
  },
  why:r=>r.high?'high':r.gap<1.2?'way':r.off>1.6?'aim':r.close<1.7?'press':r.d>Math.min(20,G.L*.3)?'long':null,
  note(n){
    const w=G.eye;n.at=G.clock;n.from??=G.clock;const can=n.stop&&!G.done&&n.at-w.stop>TALK.quiet&&(w.why!=n.why||n.at-w.stop>70),kind=n.kind||n.why;
    if(!n.big&&(n.at-w.said<(can?TALK.soon:TALK.gap)||G.wait>0&&!n.out||n.at-(w.kind[kind]??-999)<(TALK.rare[kind]||0)))return;w.kind[kind]=n.at;if(n.tip)n.say+=' '+TALK.tip(n.tip);
    n.stop=can;if(n.stop){w.stop=n.at;w.why=n.why}else delete n.snap;
    w.said=n.at;G.notes.push(n);
  },
  tip(k){const w=G.eye,t=TALK.WHY[k][1];w.tip[k]=(w.tip[k]??-1)+1;return t[w.tip[k]%t.length]},
  // p has lost the ball to an opponent.
  lost(k,r,q){
    const w=G.eye,p=r.p;if(k)w.count[p.t][k]=(w.count[p.t][k]||0)+1;w.loss={t:p.t,at:G.clock};
    const deep=!q.i?0:dirX(q.t,q.x)/G.L;
    if(p.t)return deep>.62?TALK.note({say:`Yellow number ${q.n} wins the ball near the other goal. Good. Go forward at once, before Blue is back in place.`,good:1,kind:'win'}):undefined; // the user is yellow: Blue's mistakes are only news when they help
    if(!k||!p.i&&k!='way'&&k!='high'&&k!='long')return;
    const free=r.free,also=free?` ${Nam(free)} is free${r.d&&hyp(free.x-p.x,free.y-p.y)<r.d-3?' and closer':''}.`:'',who=Side(p),n={way:`${who} passes to ${nam(r.to||q)}, but ${side(r.block||q)} is close to the way of the ball.`,high:`${who} plays a high ball to ${nam(r.to||q)}. It is slow, and ${side(q)} has time to get there.`,
      long:`${who} tries a long pass: ${Math.round(r.d||0)} metres. ${Side(q)} has time to get there.`,aim:`${who} does not hit the pass to ${nam(r.to||q)} well. It misses by ${Math.round(r.off)} metres.`,press:`${who} passes when ${side(r.foe||q)} is already very close.`,
      late:`${who} keeps the ball for ${Math.round(r.hold)} seconds, and ${side(q)} takes it.`,crowd:`${who} runs into ${r.many} opponents and loses the ball.`,body:`${Side(q)} takes the ball from ${side(p)}.`}[k];
    TALK.note({say:n+also,tip:k,why:k,stop:k!='body'&&(!!free||k=='way'||k=='crowd'),from:r.at,snap:r.snap,look:{who:pid(p),to:r.to&&pid(r.to),free:free&&pid(free),foe:pid(k=='way'&&r.block||q)}});
  },
  shot(r,end){
    const w=G.eye,p=r.p,m=Math.round(r.d),free=r.free,far=r.d>Math.min(22,G.L*.36),what=end=='saved'?'The goalkeeper saves it.':end=='over'?'It goes over the bar.':'It goes wide.',look={who:pid(p),free:free&&pid(free)};
    if(p.t)return r.close>3&&r.foe?.i?TALK.note({say:`${tn(1)} number ${p.n} can shoot, from ${m} metres. The nearest Yellow player is ${Math.round(r.close)} metres away. Go closer, and block the shot.`,why:'open',out:1}):undefined;
    const k=far?'far':r.side>1.3?'side':r.close<1.6?'hurry':'calm';if(end!='saved'||k!='calm')w.count[0].shot=(w.count[0].shot||0)+1;
    TALK.note({say:`Yellow number ${p.n} shoots, from ${m} metres. ${what} `+(free?`${Nam(free)} is free in a better place. Look up before you shoot.`:{far:'From so far away few shots go in. Play one more pass.',side:'From the side the goal is small. Pass back to the middle.',hurry:'An opponent was very close. Touch the ball away first, then shoot.',calm:end=='saved'?'A good chance. Next time low, into the corner.':'There was time. Look at the corner, then place the ball low.'}[k]),
      why:'shot',stop:!!free,from:r.at,snap:r.snap,look,out:1});
  },
  goal(t,r){
    const w=G.eye,b=G.b,own=!b.last||b.last.t!=t,m=r&&Math.round(r.d),since=w.loss&&w.loss.t!=t?G.clock-w.loss.at:99,row=w.was[t],head=own?`An own goal. One for ${tn(t)}.`:`Goal for ${tn(t)}! Number ${b.last.n} scores${r?m<2?', from very near':`, from ${m} metres`:''}.`;
    const back=since<10?` ${tn(1-t)} lost the ball only ${since<1.5?'a moment':Math.round(since)+' seconds'} before.`:'';
    TALK.note({big:1,goal:1,say:head+(own?'':t?back+(back?' After you lose the ball, run back at once.':r?.close>3?` The nearest Yellow player was ${Math.round(r.close)} metres away. Stay between the player and the goal, and go close.`:' Yellow, stop the pass before the shot.')
      :back?back+' Quick and direct: well done.':row>=4?` ${row} passes before it. Well done, everybody.`:r?.close>3?' There was space, and time to aim.':' Well done.')});
  }
};
// Called after every step of a match that is shown (js/plan-match.js, js/match3d.js).
seeStep=()=>{
  if(!G)return;const b=G.b,st=G.st;
  const w=G.eye??={o:null,hold:0,r:null,sc:[...G.sc],row:[0,0],was:[0,0],said:G.clock-6,stop:G.clock-26,why:'',tip:{},kind:{},count:[{},{}],loss:null,half:G.half};G.notes??=[];
  const o=b.o,p=w.o;
  if(G.sc[0]!=w.sc[0]||G.sc[1]!=w.sc[1]){const t=G.sc[0]!=w.sc[0]?0:1;w.was[t]=w.row[t];TALK.goal(t,w.r?.p.t==t&&w.r.shot?w.r:null);w.sc=[...G.sc];w.r=null;w.o=null;w.row=[0,0];w.loss=null;return}
  if(G.half!=w.half){w.half=G.half;w.r=null;w.o=o;w.row=[0,0];return}
  if(p&&!o&&!(G.wait>0)){w.r=TALK.release(p)}
  else if(o&&o!=p){
    const stop=G.wait>0; // the ball was out, and somebody has it for a throw-in, corner or goal kick
    if(stop){const r=w.r;if(r?.shot&&/!/.test(G.msg))TALK.shot(r,/^Over/.test(G.msg)?'over':'wide');else if(r&&!r.shot&&o.t!=r.p.t){const k=TALK.why(r);w.count[r.p.t][k||'aim']=(w.count[r.p.t][k||'aim']||0)+1;w.loss={t:r.p.t,at:G.clock}}w.row=[0,0]}
    else if(p&&o.t!=p.t){ // taken from his feet
      let many=0;for(const q of G.P)if(q.t!=p.t&&hyp(q.x-p.x,q.y-p.y)<3.5)many++;const free=TALK.free(p,null,2),r={p,free,hold:w.hold,many,at:Math.max(0,G.clock-.9),snap:TALK.snap(b)};w.row[p.t]=0;TALK.lost(many>1?'crowd':w.hold>1.8&&free?'late':'body',r,o);
    }else if(!p&&w.r&&o.t!=w.r.p.t){if(w.r.shot){if(!o.i)TALK.shot(w.r,'saved')}else TALK.lost(TALK.why(w.r),w.r,o);w.row[w.r.p.t]=0}
    else if(w.r&&!w.r.shot){w.row[o.t]++;w.row[1-o.t]=0;if(!o.t&&w.row[0]==6)TALK.note({say:'Six Yellow passes in a row. Good: after each pass you move, so somebody is always free.',good:1,kind:'good'})}
    w.r=null;
  }
  w.o=o;w.hold=o?G.hold:0;
};
// What to learn from the match: the mistakes of Yellow that came most often. Always a next step, never a mark for a player.
TALK.learn=()=>{
  const c=G?.eye?.count[0]||{},n=Object.entries(c).filter(([k,n])=>k!='shot'&&n>1).sort((a,b)=>b[1]-a[1]).slice(0,3).map(([k,n])=>({k,n,what:TALK.WHY[k][0],tip:TALK.WHY[k][1][0]}));
  if(c.shot>2&&n.length<3)n.push({k:'shot',n:c.shot,what:'A shot that was too far, hurried or wide',tip:'Play one more pass, then aim low into a corner.'});return n;
};
