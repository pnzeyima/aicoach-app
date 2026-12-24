/* ---------- MATCH DAY: THE COUNTING ----------
   Who is on the pitch, how long everybody played, and which change is fair next. No screen code and no AI here.
   A real match m: {size,f,parts,len,k, goal:[who is in goal in each part], slot:[on the pitch, 0 is the keeper; null is an empty place], bench, out, ms:{played}, gms:{in goal}, plus:{counted as played, for who came late},
   part, phase:'ready'|'play'|'break'|'done', acc,from (the clock), mark (played time is counted up to here), done (last change moment that was handled)}. Times are in milliseconds. */
const DAY={
  MIN:60000,EXTRA:10*60000, // a part that nobody ends stops by itself after 10 extra minutes
  here:m=>[...m.slot,...m.bench].filter(Boolean),
  clock:(m,now)=>Math.max(m.mark,Math.min(m.len+DAY.EXTRA,m.acc+(m.from!=null?Math.max(0,now-m.from):0))),
  settle(m,now){const c=DAY.clock(m,now),d=c-m.mark;m.slot.forEach((id,i)=>{if(id){m.ms[id]=(m.ms[id]||0)+d;if(!i)m.gms[id]=(m.gms[id]||0)+d}});m.mark=c;return m},
  played:(m,id,now)=>(m.ms[id]||0)+(m.slot.includes(id)?DAY.clock(m,now)-m.mark:0),
  keeper(m,s,p){const g=m.goal[p];return g&&(s.slot.includes(g)||s.bench.includes(g))?g:s.slot[0]},
  key:(m,s,id)=>(s.ms[id]||0)+(m.plus[id]||0),
  // How long each player can still sit on the bench and yet reach a fair number of minutes. Time in goal that is planned counts too. t: the clock in part p.
  slack(m,s,p,t){
    const all=[...s.slot,...s.bench].filter(Boolean),g=Array.from({length:m.parts},(_,q)=>DAY.keeper(m,s,q)),long=q=>q==p?Math.max(0,m.len-t):m.len,goal={},rest={};let open=0;
    for(const id of all)goal[id]=rest[id]=0;for(let q=p;q<m.parts;q++){open+=long(q)*(Math.min(all.length,m.size)-1);for(const id of all)if(id==g[q])goal[id]+=long(q);else rest[id]+=long(q)}
    const sure=id=>DAY.key(m,s,id)+goal[id],needs=(id,fair)=>cl(fair-sure(id),0,rest[id]);let lo=0,hi=1e9;
    for(let n=0;n<50;n++){const fair=(lo+hi)/2;if(all.reduce((a,id)=>a+needs(id,fair),0)<open)lo=fair;else hi=fair}
    return{slack:Object.fromEntries(all.map(id=>[id,rest[id]-needs(id,lo)])),sure,full:id=>sure(id)>=lo-100?1:0};
  },
  // The fair line-up for the next piece of the match, which lasts `next`, starting at clock t of part p.
  turn(m,s,p,t,next){
    const slot=[...s.slot],bench=[...s.bench],g=DAY.keeper(m,s,p),{slack,sure,full}=DAY.slack(m,s,p,t),key=id=>slack[id],take=id=>bench.splice(bench.indexOf(id),1)[0],less=(a,b)=>full(a)-full(b)||Math.round(key(a)-key(b))||(m.last[a]||0)-(m.last[b]||0);
    if(g&&slot[0]!=g){const i=slot.indexOf(g),old=slot[0];slot[0]=g;if(i>0)slot[i]=old;else{take(g);if(old)bench.push(old)}}
    for(let i=0;i<slot.length;i++)if(!slot[i]&&bench.length)slot[i]=take([...bench].sort(less)[0]);
    const off=slot.map((id,i)=>[id,i]).filter(([id,i])=>i&&id).sort((a,b)=>full(b[0])-full(a[0])||Math.round(key(b[0])-key(a[0]))),on=[...bench].sort(less);
    for(let n=0;n<Math.min(off.length,on.length);n++){const[o,i]=off[n],b=on[n];const d=key(o)-key(b);if(d<=1||Math.max(d,sure(o)-sure(b))<=next/2+1)break;slot[i]=take(b);bench.push(o)}
    return{slot,bench};
  },
  // Plays the rest of the match in thought: every change still to come, and the minutes at the end.
  future(m,now){
    const s={slot:[...m.slot],bench:[...m.bench],ms:{...m.ms}},L=m.len/m.k,list=[];
    const run=d=>{for(const id of s.slot)if(id)s.ms[id]=(s.ms[id]||0)+d};
    if(m.phase!='done')for(let p=m.part;p<m.parts;p++){
      const c=p==m.part?DAY.clock(m,now):0;let t=p==m.part?m.mark:0,i=0;if(p==m.part)i=Math.max(m.done+1,Math.floor(c/L));
      for(;i<m.k;i++){const at=Math.max(i*L,c);run(at-t);t=at;
        const n=DAY.turn(m,s,p,at,(i+1)*L-at);
        if(n.slot.some((id,j)=>id!=s.slot[j]))list.push({part:p,i,at:i*L,slot:n.slot,bench:n.bench,on:n.slot.filter(id=>id&&!s.slot.includes(id)),off:s.slot.filter(id=>id&&!n.slot.includes(id)),goal:n.slot[0]!=s.slot[0]?n.slot[0]:null});
        s.slot=n.slot;s.bench=n.bench}
      run(Math.max(m.len,c)-t);
    }
    return{list,ms:s.ms};
  },
  // Biggest difference in minutes, without somebody who is in goal for the whole match.
  range(m,ms){const v=DAY.here(m).filter(id=>!m.goal.every(g=>g==id)).map(id=>ms[id]||0);return v.length?[Math.min(...v),Math.max(...v)]:[0,0]},
  // o: {size,f,parts,len,goal,players,last,breaks}. Chooses how often to change: fair, but no more often than needed and never sooner than 4 minutes.
  make(o){
    const m={size:o.size,f:o.f,parts:o.parts,len:o.len,k:1,goal:[...o.goal],slot:Array(o.size).fill(null),bench:[...o.players],out:[],ms:{},gms:{},plus:{},last:o.last||{},part:0,phase:'ready',acc:0,from:null,mark:0,done:0};
    Object.assign(m,DAY.turn(m,m,0,0,o.len));let best=1/0,k=1;
    if(!o.breaks)for(let n=1;n<=10&&(n==1||o.len/n>=4*DAY.MIN);n++){m.k=n;const f=DAY.future(m,0),[a,b]=DAY.range(m,f.ms),v=(b-a)/DAY.MIN+.6*f.list.filter(c=>c.i).length;if(v<best-1e-6){best=v;k=n}}
    m.k=k;return m;
  },
  start(m,now){m.phase='play';m.from=now;m.done=Math.max(m.done,0)},
  pause(m,now){m.acc=DAY.clock(m,now);m.from=null},
  resume(m,now){m.from=now},
  end(m,now){DAY.settle(m,now);m.part++;m.acc=m.mark=0;m.from=null;m.done=-1;m.phase=m.part<m.parts?'break':'done';if(m.phase=='done')m.part=m.parts-1},
  change(m,c,now){DAY.settle(m,now);m.slot=[...c.slot];m.bench=[...c.bench];m.done=c.i},
  skip(m,c){m.done=c.i},
  // Two players change places: both on the pitch, or one of them from the bench. An empty place is given as its number.
  swap(m,a,b,now){
    DAY.settle(m,now);const at=x=>typeof x=='number'?['slot',x]:m.slot.includes(x)?['slot',m.slot.indexOf(x)]:['bench',m.bench.indexOf(x)],[la,ia]=at(a),[lb,ib]=at(b),va=m[la][ia]??null;
    m[la][ia]=m[lb][ib]??null;m[lb][ib]=va;m.bench=m.bench.filter(Boolean);if(m.slot[0])m.goal[m.part]=m.slot[0];
  },
  leave(m,id,now){
    DAY.settle(m,now);const i=m.slot.indexOf(id);m.out.push(id);
    if(i<0)m.bench=m.bench.filter(x=>x!=id);else{m.slot[i]=null;const b=[...m.bench].sort((a,b)=>DAY.key(m,m,a)-DAY.key(m,m,b))[0];if(b){m.slot[i]=b;m.bench=m.bench.filter(x=>x!=b)}else if(!i){const j=m.slot.findLastIndex(Boolean);if(j>0){m.slot[0]=m.slot[j];m.slot[j]=null}} // somebody must be in goal
      if(!i&&m.slot[0])m.goal[m.part]=m.slot[0]}
  },
  // Came late, or can play again: from now on a fair share, without catching up the time before.
  join(m,id,now){DAY.settle(m,now);const h=DAY.here(m),mean=h.length?h.reduce((a,x)=>a+(m.ms[x]||0)+(m.plus[x]||0),0)/h.length:0;m.out=m.out.filter(x=>x!=id);m.plus[id]=Math.max(m.plus[id]||0,mean-(m.ms[id]||0));const e=m.slot.indexOf(null);if(e>=0)m.slot[e]=id;else m.bench.push(id)},
};
