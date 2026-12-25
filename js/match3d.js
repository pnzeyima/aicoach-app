/* ---------- THE MATCH IN 3D ----------
   The match engine (js/match.js) decides everything and is not changed here. This file runs it about 3 seconds ahead, writes down what happened,
   and shows it a little later. So it knows that a shot, tackle or save is coming, and the body can start to move in time. */
import{V,clamp,mix,smooth,angle,men,B,ball,ring,cam,cast,side,placeMan,moveMan,kickLeg,apart,aside,fly,hold,carry,spin,pose,showBall,showLabel,setCamera,paint,ren,points,near2,distance,place3}from'./view3d.js';
import{follow,named}from'./follow3d.js';
const AHEAD=3.2,STEP=1/30,PULL=3;
const slip=(j,t)=>{const l=.7+Math.min(1.3,Math.hypot(j.dx,j.dz)*.3);return smooth((t-j.t+l)/(l+.5))}; // a jump of one player becomes a run that starts before it
let M=null; // the recording: S moments, E events, segs parts without a cut, t the time that is shown

function begin(){
  M={G,S:[],base:0,E:[],segs:[],t:0,at:-1,end:null,id:G.P.map(p=>(p.t?'B':'A')+p.n),key:0};M.num=Object.fromEntries(M.id.map((d,i)=>[d,i]));
  cast(M.id);M.men=men;M.carry=G.P.map(()=>[0,0]);M.segs.push({a:0,from:-1e9,end:null,till:1e9,jumps:[]});write();
}
const moment=i=>M.S[clamp(i-M.base,0,M.S.length-1)],lastI=()=>M.base+M.S.length-1;
function write(){
  const b=G.b,n=G.P.length,s={x:new Float32Array(n),z:new Float32Array(n),vx:new Float32Array(n),vz:new Float32Array(n),o:b.o?G.P.indexOf(b.o):-1,last:b.last?G.P.indexOf(b.last):-1,bx:b.x-G.L/2,by:b.z,bz:b.y-G.W/2,bvx:b.vx,bvy:b.vz,bvz:b.vy,shot:b.shot,wait:G.wait,sc:[...G.sc],msg:G.msg,clock:G.clock};
  G.P.forEach((p,i)=>{s.x[i]=p.x-G.L/2;s.z[i]=p.y-G.W/2;s.vx[i]=p.vx;s.vz[i]=p.vy});
  const q=M.S.at(-1);M.S.push(s);if(q)compare(q,s,lastI());
  const seg=M.segs.at(-1),c=M.carry;s.x.forEach((_,i)=>{s.x[i]-=c[i][0];s.z[i]-=c[i][1]}); // jumps of single players are taken out here and shown as a run in where()
  M.mark=G.clock+G.wait;
}
// What happened between two moments?
function compare(q,s,i){
  const t=i*STEP,c=M.carry,seg=M.segs.at(-1),jumps=[],add=e=>M.E.push({t,seg,...e});
  s.x.forEach((x,k)=>{const dx=x-c[k][0]-q.x[k],dz=s.z[k]-c[k][1]-q.z[k];if(Math.hypot(dx,dz)>.55)jumps.push([k,dx,dz])});
  const goal=s.sc[0]!=q.sc[0]||s.sc[1]!=q.sc[1],stop=s.wait>0&&q.wait<=0,ballJump=Math.hypot(s.bx-q.bx,s.bz-q.bz),cross=()=>{const k=Math.abs(q.bvx)>1?clamp((Math.sign(q.bvx)*G.L/2-q.bx)/q.bvx,0,STEP*2):0;return{x0:q.bx,z:q.bz+q.bvz*k,y:Math.max(0,q.by+q.bvy*k),v:Math.hypot(q.bvx,q.bvz)}};
  const team=k=>G.P[k].t,keeper=t=>G.P.findIndex(p=>p.t==t&&!p.i);
  if(q.o>=0&&s.o<0&&!stop){const v=Math.hypot(s.bvx,s.bvz);add({type:'kick',who:q.o,dir:Math.atan2(s.bvx,s.bvz),shot:!!s.shot,hard:!!s.shot||v>19})}
  if(goal){const t=s.sc[0]!=q.sc[0]?0:1;let who=q.last;if(team(who)!=t)who=G.P.reduce((m,p,k)=>p.t==t&&p.i&&(m<0||Math.hypot(s.x[k]-s.bx,s.z[k]-s.bz)<Math.hypot(s.x[m]-s.bx,s.z[m]-s.bz))?k:m,-1);add({type:'goal',who,team:t})}
  const saved=q.o<0&&s.o>=0&&!stop&&!G.P[s.o].i&&q.last>=0&&team(q.last)!=team(s.o);
  if(goal||q.shot&&(saved||stop)){const e=cross(),k=saved?s.o:goal?keeper(s.sc[0]!=q.sc[0]?1:0):keeper(1-team(q.last));if(Math.abs(e.z)<G.GW/2+.9&&e.y<3.2)add({type:'arrive',who:k,saved,goal,...e})}
  if(q.o>=0&&s.o>=0&&q.o!=s.o&&!stop)add({type:'tackle',who:s.o,from:q.o});
  if(stop&&!goal&&(ballJump>2.5||jumps.some(j=>Math.hypot(j[1],j[2])>7))||jumps.length>3){ // too far to run: cut to the next scene, like on television
    seg.end=i-1;seg.till=t+(q.wait>0?0:s.wait>.7?.8:.4);M.segs.push({a:i,from:seg.till,end:null,till:1e9,jumps:[]});c.forEach(p=>p[0]=p[1]=0);
  }else for(const[k,dx,dz]of jumps){seg.jumps.push({k,t,dx,dz});c[k][0]+=dx;c[k][1]+=dz}
  if(stop&&!goal){const e={t,seg:M.segs.at(-1),type:'restart',who:s.o,msg:s.msg.split(',')[0],till:1e9};M.E.push(e);if(e.msg=='Throw-in'){const w=G.W/2+.2;e.x=s.bx;e.z=s.bz>0?w:-w;e.seg.throws=[...(e.seg.throws||[]).slice(-2),e];M.throw=e}}
  else if(M.throw&&s.o!=M.throw.who){M.throw.till=t;M.throw.dir=Math.atan2(s.bvx,s.bvz);M.throw=null} // thrown
}
const segAt=t=>M.segs.find(s=>t<s.till)||M.segs.at(-1);
// Position in the recording. After the end of a part everybody slows down by himself.
function raw(seg,k,t,out){
  const e=seg.end??(M.end!=null?M.end:null),f=t/STEP;
  if(e!=null&&f>e){const s=moment(e),w=(1-Math.exp(-2.5*(f-e)*STEP))/2.5;out.x+=s.x[k]+s.vx[k]*w;out.z+=s.z[k]+s.vz[k]*w;return}
  const i=Math.max(seg.a,Math.floor(f)),a=moment(i),b=moment(Math.min(i+1,e??1e9)),u=clamp(f-i,0,1);out.x+=mix(a.x[k],b.x[k],u);out.z+=mix(a.z[k],b.z[k],u);
}
// Where player k is at time t: smoothed, because the engine stops and starts everybody at once at a throw-in.
function where(k,t,seg=segAt(M.t)){
  const o={x:0,z:0};for(let i=-2;i<=2;i++)raw(seg,k,t+i*.09,o);o.x/=5;o.z/=5;
  for(const j of seg.jumps)if(j.k==k&&!(seg.throws||[]).some(e=>e.who==k&&e.t==j.t&&t<e.till)){const w=slip(j,t);o.x+=j.dx*w;o.z+=j.dz*w}
  for(const e of seg.throws||[])if(e.who==k&&t>e.t-PULL&&t<e.till+2.4){ // a throw-in: he stays on the line with the ball in his hands until he throws
    const w=t<e.t?smooth((t-e.t+PULL)/PULL):1-smooth((t-e.till)/2.4);if(t<e.till){o.x=mix(o.x,e.x,w);o.z=mix(o.z,e.z,w)}else{e.d??=(()=>{const p={x:0,z:0};for(let i=-2;i<=2;i++)raw(seg,k,e.till+i*.09,p);p.x/=5;p.z/=5;for(const j of seg.jumps)if(j.k==k){const w=slip(j,e.till);p.x+=j.dx*w;p.z+=j.dz*w}return{x:e.x-p.x,z:e.z-p.z}})();o.x+=e.d.x*w;o.z+=e.d.z*w}
  }
  const g=seg.goal;if(g&&t>g.t){const p=party(g,k,seg);if(p){const w=smooth((t-g.t-p.wait)/1.9);o.x+=p.x*w;o.z+=p.z*w}}
  return o;
}
// After a goal the scorer runs to the side and teammates who are near follow.
function party(g,k,seg){
  const p=G.P[k];if(p.t!=g.team||!p.i)return null;
  g.to??=(()=>{const o={x:0,z:0};raw(seg,g.who,g.t,o);const s=o.z>0?1:-1;return{x:clamp(o.x,-G.L/2+4,G.L/2-4),z:clamp(o.z+s*6,-G.W/2+1.5,G.W/2-1.5),ox:o.x,oz:o.z}})();
  const o={x:0,z:0};raw(seg,k,g.t,o);const a=k*2.4,own=k==g.who,x=g.to.x+(own?0:Math.cos(a)*1.5)-o.x,z=g.to.z+(own?0:Math.sin(a)*1.5)-o.z,d=Math.hypot(x,z);
  if(!own&&d>20)return null;const f=Math.min(1,9/(d||1));return{x:x*f,z:z*f,wait:own?.15:.3};
}

// The engine puts a saving goalkeeper in place in one jump. Here: when does the ball really reach the goalkeeper who is shown?
function meet(e){
  e.met=true;const to=e.t;const shot=M.E.findLast(k=>k.type=='kick'&&k.t<to)?.t??0;for(let t=Math.max(to-.8,shot+STEP);t<to;t+=STEP/2){const f=t/STEP,i=Math.floor(f),s=moment(i);if(i<e.seg.a||s.o>=0)continue;
    const p=where(e.who,t,e.seg),u=f-i,x=s.bx+s.bvx*u*STEP,g=Math.sign(e.x0);if(x*g>=p.x*g-.4){e.t=t;e.z=s.bz+s.bvz*u*STEP;e.y=Math.max(0,s.by+s.bvy*u*STEP);break}}
  if(to-shot<.3){const b=moment(Math.round(shot/STEP)),p=where(e.who,e.t,e.seg);e.t=Math.max(e.t,shot+Math.hypot(b.bx-p.x,b.bz-p.z)/24)} // a shot from very near also needs its time
  e.gap=to-e.t+STEP;
}

/* ----- one moment ----- */
const at=e=>M.t-e.t;
function advance(dt){
  M.t+=dt;const t=M.t,seg=segAt(t);let cut=false;
  if(seg!=M.now){M.now=seg;cut=true}
  seg.goal=M.E.find(e=>e.type=='goal'&&e.seg==seg);
  for(const e of M.E)if(e.type=='arrive'&&e.saved&&!e.met&&at(e)>-1.2)meet(e);
  const s=moment(Math.min(Math.floor(t/STEP),seg.end??1e9)),id=M.id;
  if(cut){
    B.owner=undefined;B.hands=false;B.rest=true;B.err.set(0,0,0);B.p.set(s.bx,.11,s.bz);
    id.forEach((d,k)=>{const p=where(k,t,seg),m=men[d];Object.assign(m,{off:{x:0,z:0},dive:null,slide:0,cheer:0,hop:0,grab:0});placeMan(m,p.x,p.z,k==s.o?(G.P[k].t?-1:1)*Math.PI/2:Math.atan2(s.bx-p.x,s.bz-p.z))});
  }
  const kicks=M.E.filter(e=>e.type=='kick'&&e.seg==seg&&at(e)>-.5&&at(e)<.34),kick=kicks.find(e=>B.owner==id[e.who]&&at(e)<.05)||kicks[0],tackles=M.E.filter(e=>e.type=='tackle'&&e.seg==seg&&at(e)>-.4&&at(e)<.6),arrive=M.E.findLast(e=>e.type=='arrive'&&e.seg==seg&&at(e)>-.6&&at(e)<1.4);
  apart(dt,d=>where(M.num[d],t+.15,seg),d=>d==B.owner||kicks.some(e=>d==id[e.who])||arrive&&d==id[arrive.who]);
  id.forEach((d,k)=>{
    const kick=kicks.find(e=>e.who==k&&!thrown(seg,e)),tackle=tackles.find(e=>e.who==k)||tackles.find(e=>e.from==k),hand=(seg.throws||[]).find(e=>e.who==k&&t>e.t-.25&&t<e.till+.3),m=men[d],r=where(k,t,seg),r0={...r};let own=null,yaw=Math.atan2(B.p.x-m.x,B.p.z-m.z);
    r.x+=m.off.x;r.z+=m.off.z;m.armUp=m.lean=0;m.slide=0;m.cheer=0;m.hop=0;
    if(arrive&&arrive.who==k)own=save(m,arrive,r,dt);else m.dive=null;
    const vx=(r.x-m.x)/(dt||1),vz=(r.z-m.z)/(dt||1),v=Math.hypot(vx,vz);if(v>(B.owner==d?.6:2.4)&&!own)yaw=Math.atan2(vx,vz);else if(B.owner==d&&!own)yaw=(G.P[k].t?-1:1)*Math.PI/2;
    if(own)yaw=own.yaw;
    m.over=0;if(hand){const u=t-hand.till;yaw=u>-.4&&hand.dir!=null?hand.dir:hand.z>0?Math.PI:0;const side=hand.z>0?Math.PI:0;yaw=side+clamp(angle(yaw-side),-1.1,1.1);m.over=smooth((t-hand.t+.05)/.3)*(1-smooth(u/.3));m.overA=mix(2.95,1.75,smooth((u+.12)/.2));m.lean=mix(-.12,.2,smooth((u+.14)/.2))*m.over}
    if(kick&&kick.who==k){
      const tau=at(kick);if(!kick.hit){const p=where(k,kick.t,seg),x=p.x+m.off.x,z=p.z+m.off.z+(arrive?.who==k&&arrive.ready?aside(arrive,kick.t-arrive.t):0),l=kick.hard?.32:.4;kick.hit={x:x+Math.sin(kick.dir)*l,z:z+Math.cos(kick.dir)*l};kick.stay=clamp(.4/(m.v+.1),.05,.16)}
      if(tau<.22)yaw=kick.dir;
      if(tau>-.34&&!own){kick.from??=Math.min(tau,-.01);own=kick.from>-.1?null:kickLeg(m,tau<0&&kick.from>-.3?-.34*tau/kick.from:tau,kick);m.armUp=smooth(1-Math.abs(tau)/.34);m.lean=tau<0?-.05:.06}
    }
    if(tackle&&!own){
      const tau=at(tackle);
      if(tackle.who==k){
        if(tackle.slide==null){const p=where(k,tackle.t,seg),o=where(tackle.from,tackle.t,seg);tackle.slide=m.v>5.2&&Math.hypot(p.x-o.x,p.z-o.z)>.9;tackle.dir=Math.atan2(o.x-p.x,o.z-p.z)}
        if(tackle.slide){if(tau>-.3)own=slide(m,tau,tackle)}
        else if(tau>-.34&&tau<.34){tackle.hit??=(()=>{const p=where(k,tackle.t,seg);return{x:p.x+Math.sin(tackle.dir)*.45,z:p.z+Math.cos(tackle.dir)*.45}})();tackle.pow=.3;tackle.stay=clamp(.4/(m.v+.1),.05,.16);yaw=tackle.dir;own=kickLeg(m,tau,tackle);m.lean=.12}
      }else if(tackle.from==k&&tau>0){const w=Math.sin(Math.PI*clamp(tau/.55,0,1));m.lean=.3*w;m.armUp=.8*w} // loses balance for a moment
    }
    const g=seg.goal;if(g&&t>g.t&&G.P[k].t==g.team&&party(g,k,seg)){const w=smooth((t-g.t-.25)/.35);m.cheer=w*(k==g.who?1:.85);if(m.v<1.5)m.hop=w*.16*Math.abs(Math.sin((t+k*.13)*7))}
    m.grab=mix(m.grab||0,B.hands&&B.owner==d||arrive&&arrive.who==k&&arrive.stand&&Math.abs(at(arrive))<.3?1:0,1-Math.exp(-dt*12));
    if(own&&own.free){m.vx=vx;m.vz=vz;m.v=v;m.x=r.x;m.z=r.z;m.yaw+=clamp(angle(yaw-m.yaw),-8*dt,8*dt)}
    else moveMan(m,r.x,r.z,yaw,dt,own,q=>{const p=where(k,t+q,seg);return{x:p.x-r0.x,z:p.z-r0.z}});
    m.lookYaw+=(angle(Math.atan2(B.p.x-m.x,B.p.z-m.z)-m.yaw)-m.lookYaw)*(1-Math.exp(-dt*8));
  });
  moveBall(t,dt,s,seg,kick,arrive);
  return cut;
}
const thrown=(seg,e)=>(seg.throws||[]).some(h=>h.who==e.who&&Math.abs(h.till-e.t)<.02);
// The goalkeeper and a ball that comes to the goal line. Catches it standing when it is near, otherwise dives.
function save(m,e,r,dt){
  const tau=at(e),k=e.who;
  if(!e.ready){e.ready=true;const p=where(k,e.t),d=e.z-p.z,far=Math.abs(d);e.stand=far<.75&&!e.goal&&e.y<2;
    e.way=(Math.sign(d)||1)*(e.goal&&far<1.6?-1:1);e.go=e.goal?far<1.6?.9:Math.max(.2,far-1.75):Math.max(.15,far-1.05);e.high=clamp(e.goal?e.y*.7:e.y,.25,1.75)}
  if(e.stand||tau<-.45||tau>1.2)return m.dive=null;
  r.z+=aside(e,tau);return fly(m,e,tau,r,G.P[k].t?-Math.PI/2:Math.PI/2);
}
// Sliding tackle: both feet forward along the grass, then up again.
function slide(m,tau,e){
  const w=smooth((tau+.3)/.24)*(1-smooth((tau-.14)/.36)),sx=Math.sin(m.yaw),sz=Math.cos(m.yaw);m.slide=w;m.armUp=w;
  if(tau>.5){if(!e.up){e.up=true;for(const f of m.feet)Object.assign(f,{down:false,timed:true,u:0,dur:f.s>0?.14:.2,ax:f.x,az:f.z,ay:f.y,ayaw:f.yaw,apitch:f.pitch})}return null}
  for(const f of m.feet){const l=f.s>0?.34:.8,q=side(m,f.s,.12);e['f'+f.s]??=[f.x-m.x,f.z-m.z,f.y];const b=e['f'+f.s],u=smooth((tau+.3)/.2);Object.assign(f,{x:mix(m.x+b[0],q.x+sx*l*w,u),z:mix(m.z+b[1],q.z+sz*l*w,u),y:mix(b[2],.07*w,u),yaw:m.yaw,pitch:-.7*w,down:false,timed:false})}
  return{own:()=>true,free:true,yaw:m.yaw};
}
function moveBall(t,dt,s,seg,kick,arrive){
  const o=B.p.clone(),i=Math.floor(t/STEP),over=seg.end!=null&&t/STEP>seg.end,early=arrive?.saved&&s.o<0&&at(arrive)>=0&&at(arrive)<arrive.gap,who=over?-1:early?arrive.who:s.o;
  const g=seg.goal;
  if(g&&t>=g.t){ // into the net
    g.p??=B.p.clone();const a=arrive||g,u=t-g.t,k=1-Math.exp(-u*9),x=Math.sign(g.p.x)*(G.L/2+1.45),y=a.y??.3;B.owner=null;B.p.set(mix(g.p.x,x,k),Math.max(.11,y+.11-u*u*4),clamp(mix(g.p.z,a.z??g.p.z,k),-G.GW/2+.25,G.GW/2-.25));
  }else if(who>=0){
    const d=M.id[who],m=men[d];
    if(B.owner!==d){const hand=(seg.throws||[]).some(e=>e.who==who&&t<e.till);B.hands=hand||!G.P[who].i&&(arrive?.saved||s.last==who&&hands(seg,i,who));if(B.owner===undefined){hold(m,0);B.p.copy(B.want);B.rest=true}B.owner=d;hold(m,0);B.err.copy(B.p).sub(B.want);B.rest=false}
    const tau=kick&&kick.who==who?at(kick):-9;const th=kick&&thrown(seg,kick);if(tau>-.3&&!th&&B.hands){B.hands=false;hold(m,0);B.err.copy(B.p).sub(B.want);B.rest=false} // lets the ball fall to his foot
    if(arrive?.saved&&at(arrive)<.3)B.err.multiplyScalar(Math.exp(-dt*14));
    carry(dt,th?0:smooth((tau+.3)/.3),kick?.hit);
  }else{
    const n=over?null:moment(i+1),f=t/STEP-i;let x,y,z;
    if(over){const q=moment(seg.end),w=t-seg.end*STEP,u=(1-Math.exp(-4*w))/4,l=G.L/2+3,h=G.W/2+3.6;x=clamp(q.bx+q.bvx*u,-l,l);z=clamp(q.bz+q.bvz*u,-h,h);y=Math.max(0,q.by+q.bvy*w-4.9*w*w);if(q.o>=0){x=B.p.x;y=B.p.y-.11;z=B.p.z}else if(Math.abs(x)>G.L/2){const k=Math.max(0,(G.L/2-Math.abs(q.bx))/(Math.abs(q.bvx)||1));[z,y]=outside(z,y,q.bz+q.bvz*k,q.by+q.bvy*k)}}
    else if(n.o<0&&Math.hypot(n.bx-s.bx,n.bz-s.bz)<2){x=mix(s.bx,n.bx,f);y=mix(s.by,n.by,f);z=mix(s.bz,n.bz,f)}else{x=s.bx+s.bvx*f*STEP;y=s.by;z=s.bz+s.bvz*f*STEP}
    if(B.owner!==null){B.slow=B.hands?3:7;B.owner=null;B.hands=false;B.err.set(B.p.x-x,B.p.y-y-.11,B.p.z-z)}
    B.err.multiplyScalar(Math.exp(-dt*(B.slow||7)));B.p.set(x,y+.11,z).add(B.err);B.p.y=Math.max(.11,B.p.y);
  }
  spin(o);
}
// A goalkeeper may pick up the ball when an opponent played it and he is in his own area. A pass from a teammate stays at his feet.
function hands(seg,i,k){for(let j=i-1;j>=Math.max(seg.a,i-90);j--){const s=moment(j);if(s.o>=0&&s.o!=k)return G.P[s.o].t!=G.P[k].t;if(s.last>=0&&s.last!=k)return G.P[s.last].t!=G.P[k].t}return false}

/* ----- used by js/view3d.js ----- */
export function matchFrame(dt,real,cut,view){
  if(!M||M.G!==G||M.mark!==G.clock+G.wait){begin();cut=true} // a new match, or it went on in the drawing for a while
  if(M.men!==men){cast(M.id);M.men=men;M.now=null;cut=true} // back from a lesson: our players return to their places
  while(lastI()*STEP<M.t+dt+AHEAD&&!G.done){roll(STEP);seeStep();write()}
  if(G.done&&M.end==null)M.end=lastI();
  const over=M.end!=null&&M.t>M.end*STEP+1;
  if(!over){const n=Math.max(M.now?0:1,Math.ceil(dt/.034));for(let i=0;i<n;i++)cut=advance(dt/n)||cut}
  if(M.S.length>400){const k=Math.floor(M.t/STEP)-130-M.base;if(k>60){M.S.splice(0,k);M.base+=k;M.E=M.E.filter(e=>M.t-e.t<6);M.segs=M.segs.filter(s=>s.till>M.t-4)}}
  for(const d in men)pose(men[d]);
  ball.position.copy(B.p);const o=men[B.owner];ring.visible=!!o;if(o){ring.position.x=o.x;ring.position.z=o.z}
  view=='tv'?camera(real,cut):follow(real,cut,null,view=='eyes');showBall();
  for(const d in men)showLabel(men[d].tag,men[d],d[0]=='A'?.036:.032,view=='tv'?d==B.owner||!!points()&&Object.values(points()).includes(d):named(men[d]));
  let c=1;for(const s of M.segs){if(s.end!=null)c=Math.min(c,Math.abs(M.t-s.till)/.18)}ren.domElement.style.opacity=clamp(c,0,1); // a short dark moment hides the cut
  paint(real);return over;
}
function camera(real,cut){
  const p=points()&&Object.values(points()).map(d=>men[d]).filter(Boolean);if(p?.length){ // the coach explains: everybody he talks about is in the picture
    const X=p.map(m=>m.x),Z=p.map(m=>m.z),l=V((Math.min(...X)+Math.max(...X))/2,.9,mix(Math.min(...Z),Math.max(...Z),.6)),d=Math.max(22,distance(p,l)),c=place3(d);return setCamera(V(l.x+c.x,l.y+c.y,l.z+c.z),l,1-Math.exp(-real*3),d)}
  const l=G.L/2,small=clamp(G.W/68,.62,1),ahead=B.owner==null?moment(Math.floor(M.t/STEP)+14):null;
  let k=cut?1:1-Math.exp(-real*3),x=ahead&&Math.abs(ahead.bx-B.p.x)<16?mix(B.p.x,ahead.bx,.6):B.p.x,z=B.p.z;
  const a=M.E.findLast(e=>e.type=='arrive'&&e.seg==M.now&&at(e)>-1.3&&at(e)<1.3),g=M.now.goal,hero=g&&at(g)>1.1&&men[M.id[g.who]];
  if(hero)x=hero.x,z=hero.z; // after a goal: the scorer
  else if(a){const w=smooth((at(a)+1.3)/.7);if(!cut)k=1-Math.exp(-real*5);x=mix(x,Math.sign(a.x0)*(l-5),w);z=mix(z,a.z,w*.6)} // a shot is coming: show the goal in time
  x=clamp(x,-l+3,l);const goal=smooth((Math.abs(x)-l*.55)/(l*.3));
  const d=mix(33,27,goal)*mix(small,1,.25),c=V(clamp(x+(x>0?2:-2)*goal,-l+8*small,l-4*small),.8+B.p.y*.35,z*.86+1.2);setCamera(V(c.x*.95,d*.4,c.z+d*.9),c,k,d);
}
// Text for the screen, from the moment that is shown and not from the engine, which is already further.
export function matchSays(){if(!M||M.G!==G||!M.now)return null;const s=moment(Math.min(Math.floor(M.t/STEP),M.now.end??1e9));return{msg:s.msg,sc:s.sc,clock:s.clock}}
export const recording=()=>M;
