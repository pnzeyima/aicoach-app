/* ---------- THE TEAM TRAINING: rules only, no screen ----------
   Tested by tests/team.test.js. Makes one training for the players who are here, from what each of them works on.
   There are no scores and no order of players: what a child works on is only a skill from FOCUS. */
const TEAM={
  // How many people an exercise needs.
  need:id=>DRILLS[id].you.length+DRILLS[id].them.length,
  // The skills with an exercise for this age. A wall is only for training alone.
  skills:age=>{const l=Object.keys(FOCUS).filter(f=>EXERCISES.some(e=>e.f==f&&e.need!='wall'&&e.from<=age));return l.length?l:['dribble']},
  // An exercise of a skill for n players, another one each time. Never one from “used”, if there is a choice.
  exercise(f,age,n,turn,used=[],own=false){
    const l=fitting(f,age,'all').filter(e=>own?e.need=='ball':e.need=='all'&&TEAM.need(e.id)<=n),fresh=l.filter(e=>!used.includes(e.id)),a=fresh.length?fresh:l;return a.length?a[turn%a.length].id:null;
  },
  // What this training is about: what many players need, but not the same thing every time.
  theme(players,age,log,now){
    const ok=TEAM.skills(age),order=WEEK.skills(age,'Any').filter(f=>ok.includes(f)),all=[...order,...ok.filter(f=>!order.includes(f))],day=new Date(now).setHours(0,0,0,0),old=log.filter(l=>l.at<day),late=old.filter(l=>now-l.at<28*DAYMS),last=old.at(-1)?.f,many=f=>players.filter(p=>p.work?.includes(f)).length,times=f=>late.filter(l=>l.f==f).length,worth=f=>(many(f)+.5)/(1+times(f)*1.5);
    return(all.length>1?all.filter(f=>f!=last):all).reduce((a,f)=>worth(f)>worth(a)+1e-9?f:a); // only older days count, so it stays the same during the day
  },
  // Groups for the part in which each player works on their own skill: at most four, because one coach must see them all, and never one player alone.
  groups(players,f,age){
    const ok=TEAM.skills(age),G=new Map([[f,[]]]),put=(k,id)=>{if(!G.has(k))G.set(k,[]);G.get(k).push(id)},wish=p=>(p.work||[]).filter(k=>ok.includes(k)&&k!=f);
    for(const p of players)put(wish(p)[0]||f,p.id);
    const by=()=>[...G].filter(([k,l])=>k!=f&&l.length).sort((a,b)=>b[1].length-a[1].length);
    const free=[];by().forEach(([k,l],i)=>{if(i>2||l.length<2){free.push(...l);G.delete(k)}});
    for(const id of free){const k=wish(players.find(p=>p.id==id)).find(k=>G.has(k));put(k||f,id)}
    const rest=G.get(f);if(rest.length==1&&by().length)by().at(-1)[1].push(rest.pop());if(!rest.length)G.delete(f);
    return[...G].map(([f,ids])=>({f,ids}));
  },
  // Splits n into equal parts: [4,4,3].
  split:(n,k)=>Array.from({length:k},(_,i)=>Math.floor(n/k)+(i<n%k?1:0)),
  // How n players do an exercise.
  how(id,n,each){
    if(EX[id].need!='all')return each||n<2?(n<2?'':'Everybody has a ball.'):'Two or three players share a ball and take turns.';
    const p=TEAM.need(id),s=TEAM.split(n,Math.max(1,Math.floor(n/p))),big=s.filter(x=>x==s[0]).length,name=(k,x)=>`${k} ${k==1?'group':'groups'} of ${x}`;
    if(s.length==1)return n==p?'':`${p} play and ${n-p} ${n-p==1?'waits':'wait'}. Change often.`;
    return`${name(big,s[0])}${big<s.length?' and '+name(s.length-big,s.at(-1)):''}, each with a ball.${s[0]>p?` ${p} play at a time. Change often.`:''}`;
  },
  // The small game: small teams, so that everybody touches the ball often.
  game(n,age){
    const most=age<=9?3:5,s=TEAM.split(n,Math.ceil(n/(2*most+1))),out=[];for(const x of s){const t=`${x>>1} v ${x>>1}${x%2?' and one who always plays with the team that has the ball':''}`,o=out.find(o=>o.t==t);if(o)o.k++;else out.push({t,k:1})}
    return(s.length>1?`${s.length} small pitches${out.length==1?', on each':''}: `:'')+out.map(o=>(o.k>1&&s.length>o.k?`${o.k} times `:'')+o.t).join(', and ')+'.';
  },
  // players: [{id,pos,work}] who are here, at least two. f: a skill, or '' to choose it. each: everybody has a ball.
  make({players,age,min,f,each,log,now}){
    const n=players.length,M=Math.min(min,WEEK.most(age).min),auto=!f||!TEAM.skills(age).includes(f);if(auto)f=TEAM.theme(players,age,log,now);const turn=WEEK.turn(f,log,now),used=[],take=(...a)=>{const x=TEAM.exercise(...a);if(x)used.push(x);return x};
    const ball=take(f,age,n,turn,used,true)||take('dribble',age,n,turn,used,true),main=take(f,age,n,turn,used)||take(f,age,n,turn+1,used,true);
    let G=M>=40?TEAM.groups(players,f,age):[];if(G.length<2&&(!G[0]||G[0].f==f))G=[];
    for(const g of G)g.ex=take(g.f,age,g.ids.length,WEEK.turn(g.f,log,now),used)||take(g.f,age,g.ids.length,WEEK.turn(g.f,log,now),used,true);
    const last=log.filter(l=>l.f==f).slice(-3),lv=cl(last.reduce((a,l)=>a+({easy:1,hard:-1}[l.how]||0),0),-2,2),share=G.length?[.15,.17,.23,.22,.18]:[.17,.22,.28,0,.27],t=share.map(x=>Math.round(M*x));
    return{f,auto,n,min:M,cut:min>M,many:players.filter(p=>p.work?.includes(f)).length,ball,main,groups:G,lv,times:{warm:t[0],ball:t[1],main:t[2],groups:t[3],game:t[4],end:M-t.reduce((a,b)=>a+b)},keepers:players.filter(p=>p.pos=='Goalkeeper').map(p=>p.id)};
  }
};
