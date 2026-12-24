/* ---------- WAYS: how a player really runs from one place to another ----------
   Curves, slalom round cones, a feint before a defender, slower in tight turns. No screen code.
   The drawing (js/player.js) and 3D (js/view3d.js) both ask wayAt, so they always show the same. Lengths here are real metres.
   A move can have: do:'weave' (round the cones on the way), do:'feint' (one way, then past the defender on the other side), via:[[x,y],...] (a curve through these places). */
const CLEAR=.72,TOP=6.2; // metres between a cone and the runner; the fastest average speed we show
const glide=(u,a=.3)=>{u=cl(u,0,1);const p=1/(1-a);return u<a?p*u*u/(2*a):u>1-a?1-p*(1-u)**2/(2*a):p*(u-a/2)}; // speed up, run, slow down
const metres=(k=1)=>({to:p=>[p[0]*1.05*k,p[1]*.68*k],back:p=>[p[0]/1.05/k,p[1]/.68/k]});
// A smooth line through all points, about every 10 cm (centripetal Catmull-Rom: no loops and no overshoot).
function curve(P){
  P=P.filter((p,i)=>!i||hyp(p[0]-P[i-1][0],p[1]-P[i-1][1])>.05);if(P.length<3)return P;
  const e=(a,b)=>[2*a[0]-b[0],2*a[1]-b[1]],Q=[e(P[0],P[1]),...P,e(P.at(-1),P.at(-2))],out=[P[0]];
  for(let i=1;i<Q.length-2;i++){
    const[a,b,c,d]=Q.slice(i-1,i+3),t=(p,q)=>Math.max(.01,Math.sqrt(hyp(p[0]-q[0],p[1]-q[1]))),t1=t(a,b),t2=t1+t(b,c),t3=t2+t(c,d),n=Math.max(4,Math.ceil(hyp(b[0]-c[0],b[1]-c[1])/.1)),m=(p,q,u,v,s)=>[0,1].map(j=>(p[j]*(v-s)+q[j]*(s-u))/(v-u));
    for(let j=1;j<=n;j++){const s=t1+(t2-t1)*j/n,A=m(a,b,0,t1,s),B=m(b,c,t1,t2,s),C=m(c,d,t2,t3,s),D=m(A,B,0,t2,s),E=m(B,C,t1,t3,s);out.push(m(D,E,t1,t2,s))}
  }
  return out;
}
// When the runner is where: slow in tight turns, fast on straight parts. Returns the points, the time at each point and the whole time.
function timed(P,top,slowTo=0){
  const d=[0];for(let i=1;i<P.length;i++)d.push(d[i-1]+hyp(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]));
  const at=(i,h)=>{let j=i;while(j>0&&j<P.length-1&&Math.abs(d[j]-d[i])<Math.abs(h))j+=Math.sign(h);return P[j]},v=P.map((p,i)=>{
    const a=at(i,-.35),b=at(i,.35),h=(x,y)=>Math.atan2(y[1]-x[1],y[0]-x[0]);if(a==p||b==p)return top;let w=h(p,b)-h(a,p);w=Math.abs(Math.atan2(Math.sin(w),Math.cos(w)));return cl(Math.sqrt(4.2*.35/Math.max(w,.01)),1.1,d[i]<slowTo?2.4:top)});
  v[0]=v[v.length-1]=.7;for(let i=1;i<v.length;i++)v[i]=Math.min(v[i],Math.sqrt(v[i-1]**2+2*3.6*(d[i]-d[i-1])));for(let i=v.length-2;i>=0;i--)v[i]=Math.min(v[i],Math.sqrt(v[i+1]**2+2*4.6*(d[i+1]-d[i])));
  const t=[0];for(let i=1;i<P.length;i++)t.push(t[i-1]+(d[i]-d[i-1])*2/(v[i]+v[i-1]));return{P,t,all:t.at(-1),far:d.at(-1)};
}
// Points for a slalom: past every cone near the line, on the other side each time.
function around(a,c,cones,side,wide){ // wide: how far beside the line a cone still counts
  const l=hyp(c[0]-a[0],c[1]-a[1])||1,ux=(c[0]-a[0])/l,uy=(c[1]-a[1])/l,near=cones.map(q=>({q,s:(q[0]-a[0])*ux+(q[1]-a[1])*uy,o:(q[1]-a[1])*ux-(q[0]-a[0])*uy})).filter(q=>q.s>.25&&q.s<l-.25&&Math.abs(q.o)<wide).sort((p,q)=>p.s-q.s).filter((q,i,A)=>!i||q.s-A[i-1].s>.5);
  return near.map((q,i)=>{const w=(i%2?-1:1)*side,g=near.length>1?Math.min(CLEAR,.35+.25*Math.min(q.s-(near[i-1]?.s??-9),(near[i+1]?.s??99)-q.s)):CLEAR;return[q.q[0]-uy*w*g,q.q[1]+ux*w*g]});
}
// The way of one move, or null for a plain straight run. all: where everybody stands. id: who runs.
function makeWay(m,a,c,s,all,id){
  const k=s.size||1,M=metres(k),A=M.to(a),C=M.to(c),l=hyp(C[0]-A[0],C[1]-A[1]),cones=(s.cones||[]).map(M.to),via=(m.via||[]).map(M.to);if(l<.3&&!via.length)return null;
  if(via.length)return timed(curve([A,...via,C]),TOP);
  const side=s.you.concat(s.them).length%2?1:-1,go=around(A,C,cones,side,m.do=='weave'?1.3:.4);
  if(m.do=='feint'){
    const ux=(C[0]-A[0])/l,uy=(C[1]-A[1])/l;let o=null;for(const q in all)if(q[0]!=id[0]){const p=M.to(all[q]),d=(p[0]-A[0])*ux+(p[1]-A[1])*uy,w=(p[1]-A[1])*ux-(p[0]-A[0])*uy;if(d>.8&&d<l+1.5&&Math.abs(w)<2.5&&(!o||d<o.d))o={d,w,q}}
    const d=o?Math.min(o.d,l-.6):l*.5,w=o?.w||0,out=Math.abs(w)>.3?-Math.sign(w):side,p=(f,h)=>[A[0]+ux*f-uy*h,A[1]+uy*f+ux*h],first=Math.max(.5,d-2.1);
    const way=timed(curve([A,p(first*.6,w*.5),p(first,w-out*.55),p(d-1.15,w-out*.5),p(d-.45,w+out*.75),p(d+.35,w+out*1.25),C]),TOP+.8,first+.9);way.fooled=o&&{id:o.q,by:M.back([uy*out*.65,-ux*out*.65])};return way;
  }
  if(m.do=='weave'||go.length)return go.length?timed(curve([A,...go,C]),4.4):null; // also without 'weave' nobody runs through a cone
  return null;
}
// Where the runner is (in pitch numbers) when u, from 0 to 1, of the time has passed.
function wayAt(f,id,u,k=1){
  const a=f.from.pos[id],c=f.pos[id],w=f.ways?.[id];if(!w){const s=glide(u);return[a[0]+(c[0]-a[0])*s,a[1]+(c[1]-a[1])*s]}
  const t=cl(u,0,1)*w.all,T=w.t;let i=0,j=T.length-1;while(j-i>1){const m=(i+j)>>1;T[m]<=t?i=m:j=m}
  const q=(t-T[i])/((T[j]-T[i])||1),p=w.P;return metres(k).back([p[i][0]+(p[j][0]-p[i][0])*q,p[i][1]+(p[j][1]-p[i][1])*q]);
}
// Drills are drawn big on the board; this is their real size around their own middle.
function realSize(s){const k=s.size||1;if(k==1)return{k:1,x:50,y:50};const all=[...s.you,...s.them,...(s.cones||[]).map(c=>[0,...c])],mid=i=>(Math.min(...all.map(p=>p[i]))+Math.max(...all.map(p=>p[i])))/2;return{k,x:mid(1),y:mid(2)}}
