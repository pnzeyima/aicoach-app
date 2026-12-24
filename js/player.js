/* ---------- LESSON PLAYER ---------- */
function loadScene(s){
  const P=[];const add=(a,t)=>a.forEach(([n,x,y],i)=>P.push({t,i:n==1?0:1,n,id:(t?'B':'A')+n,x,y,ph:0,vx:0,vy:0}));add(s.you,0);add(s.them||[],1);
  const frames=[];let cur={pos:Object.fromEntries(P.map(p=>[p.id,[p.x,p.y]])),ball:s.ball};
  s.steps.forEach(q=>{const pos={...cur.pos};q.moves.forEach(m=>{if(pos[m.p])pos[m.p]=[m.x,m.y]});const n={from:cur,pos,ball:q.ball??cur.ball,say:q.say,sec:q.sec};frames.push(n);cur=n});
  scene={s,P,frames,k:0,t:0,b:{x:0,y:0,z:0}};mode='lesson';playing=true;G=G;place(0);ui();pic=true;layout();
}
const ease=u=>u<.5?2*u*u:1-2*(1-u)*(1-u);
function bpos(b,pos){return Array.isArray(b)?b:pos[b]||[50,50]}
function place(dt){
  const f=scene.frames[scene.k],u=cl(scene.t/f.sec,0,1),e=ease(u),now={};
  for(const p of scene.P){const a=f.from.pos[p.id],c=f.pos[p.id],x=a[0]+(c[0]-a[0])*e,y=a[1]+(c[1]-a[1])*e;if(dt>0){p.vx=(x-p.x)*1.05/dt;p.vy=(y-p.y)*.68/dt}else p.vx=p.vy=0;p.ph+=hyp(p.vx,p.vy)*dt*2.1;p.x=x;p.y=y;now[p.id]=[x,y]}
  const same=JSON.stringify(f.from.ball)==JSON.stringify(f.ball);let x,y,z=0;
  if(same){[x,y]=bpos(f.ball,now);if(!Array.isArray(f.ball))x+=f.ball[0]=='A'?1:-1}
  else{const v=cl(u/.75,0,1),a=bpos(f.from.ball,f.from.pos),c=bpos(f.ball,now);x=a[0]+(c[0]-a[0])*v;y=a[1]+(c[1]-a[1])*v;const d=hyp(c[0]-a[0],c[1]-a[1]);if(d>42)z=Math.sin(v*Math.PI)*7}
  scene.b={x,y,z};
}
