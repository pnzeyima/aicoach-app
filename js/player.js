/* ---------- LESSON PLAYER ---------- */
// Who takes part in a scene, and where everybody is at the end of each step.
function framesOf(s){
  const P=[];const add=(a,t)=>a.forEach(([n,x,y],i)=>P.push({t,i:n==1?0:1,n,id:(t?'B':'A')+n,x,y,ph:0,vx:0,vy:0}));add(s.you,0);add(s.them||[],1);
  const frames=[];let cur={pos:Object.fromEntries(P.map(p=>[p.id,[p.x,p.y]])),ball:s.ball};
  s.steps.forEach(q=>{
    const pos={...cur.pos},ways={};q.moves.forEach(m=>{if(pos[m.p])pos[m.p]=[m.x,m.y]});let sec=q.sec;
    for(const m of q.moves)if(pos[m.p]&&!s.freeze&&!s.me){const w=makeWay(m,cur.pos[m.p],pos[m.p],s,cur.pos,m.p);if(w){ways[m.p]=w;sec=Math.max(sec,w.all);const o=w.fooled;if(o&&!q.moves.some(n=>n.p==o.id))pos[o.id]=cur.pos[o.id].map((v,i)=>cl(v+o.by[i],0,100))}}
    if(!s.freeze&&!s.me)for(const id in pos)if(!ways[id])sec=Math.max(sec,hyp((pos[id][0]-cur.pos[id][0])*1.05,(pos[id][1]-cur.pos[id][1])*.68)*(s.size||1)/TOP); // nobody runs faster than people can
    const n={from:cur,pos,ways,ball:q.ball??cur.ball,say:q.say,sec,over:q.over};frames.push(n);cur=n});
  return{P,frames};
}
function loadScene(s){
  const{P,frames}=framesOf(s);for(const p of P)p.face=p.t?Math.PI:0;
  scene={s,S:realSize(s),P,frames,k:0,t:0,b:null};mode='lesson';playing=true;G=G;place(0);ui();pic=true;layout();
}
function bpos(b,pos){return Array.isArray(b)?b:pos[b]||[50,50]}
// Where the ball is when somebody has it: at the feet, in front of the way the player looks. It rolls a little ahead at every touch.
function feet(p){const k=scene.S.k,d=(k<1?.42:.8)+(k<1?.3:.45)*Math.abs(Math.sin(p.ph*.5))*cl(hyp(p.vx,p.vy)/4,0,1);return[p.x+Math.cos(p.face)*d/1.05/k,p.y+Math.sin(p.face)*d/.68/k]}
function place(dt){
  const f=scene.frames[scene.k],k=scene.S.k,u=cl(scene.t/f.sec,0,1),by=Object.fromEntries(scene.P.map(p=>[p.id,p])),same=JSON.stringify(f.from.ball)==JSON.stringify(f.ball);
  if(!(dt>0)||scene.kick?.k!=scene.k)scene.kick={k:scene.k};
  const spot=b=>Array.isArray(b)?b:by[b]?feet(by[b]):[50,50],aim=!same&&u<.2?bpos(f.ball,f.pos):null;
  for(const p of scene.P){
    const[x,y]=wayAt(f,p.id,u,k);if(dt>0){p.vx=(x-p.x)*1.05*k/dt;p.vy=(y-p.y)*.68*k/dt}else p.vx=p.vy=0;p.ph+=hyp(p.vx,p.vy)*dt*(k<1?3.6:2.1);p.x=x;p.y=y;
    // the body turns to where the player runs; who stands looks at the ball, and who passes looks at the target
    const run=hyp(p.vx,p.vy)>.7,has=f.from.ball==p.id&&(same||u<.2),to=aim&&f.from.ball==p.id?[(aim[0]-x)*1.05,(aim[1]-y)*.68]:run?[p.vx,p.vy]:has||!scene.b?null:[(scene.b.x-x)*1.05,(scene.b.y-y)*.68];
    if(to&&hyp(...to)>.01){let a=Math.atan2(to[1],to[0])-p.face;a=Math.atan2(Math.sin(a),Math.cos(a));p.face+=dt>0?cl(a*(1-Math.exp(-dt*11)),-9*dt,9*dt):run||!has?a:0}
  }
  let x,y,z=0;
  if(same)[x,y]=spot(f.ball);
  else{const v=cl((u-.06)/.69,0,1),a=scene.kick.b??=spot(f.from.ball),c=spot(f.ball);if(v<.02)scene.kick.b=spot(f.from.ball);x=a[0]+(c[0]-a[0])*v;y=a[1]+(c[1]-a[1])*v;const d=hyp((c[0]-a[0])*1.05,(c[1]-a[1])*.68)*k;if(d>42)z=Math.sin(v*Math.PI)*7}
  scene.b={x,y,z};
}
