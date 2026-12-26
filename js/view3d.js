/* ---------- 3D VIEW ----------
   Draws the same lesson data as js/pitch.js, in 3D. Loaded only when somebody asks for 3D.
   Reads the shared `scene` of js/player.js: frames, step number k and time t. The match is in js/match3d.js, which uses the players, ball and stadium from here. */
import * as T from './vendor/three.min.js';
import{matchFrame,matchSays}from'./match3d.js';
import{follow,release,named,setWho,look as turn,followed}from'./follow3d.js';
import{makeQuality,LEVELS}from'./quality3d.js';
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),Q=(a,b)=>a?new T.Quaternion().setFromAxisAngle(a,b):new T.Quaternion(),clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),mix=(a,b,k)=>a+(b-a)*k;
const smooth=u=>{u=clamp(u,0,1);return u*u*(3-2*u)},angle=a=>Math.atan2(Math.sin(a),Math.cos(a));
let S={k:1,x:50,y:50}; // drills are drawn big on the board; here they get their real size around their own middle
const wx=x=>(S.x+(x-S.x)*S.k-50)*1.05,wz=y=>(S.y+(y-S.y)*S.k-50)*.68,X=V(1,0,0),Y=V(0,1,0),Z=V(0,0,1);
const coneSkin=new T.MeshStandardMaterial({color:'#ff6a1f',roughness:.7});
let ren,world,cam,sun,ball,ring,aids,cones,you,body,men={},pool={},shown=null,step=-1,lastT=0,plan=null,camera='tv',jump=false,simple=null,grade=makeQuality(ls.get('quality5',null)),lastPaint=0;
const look=V(),eye=V(),B={p:V(),err:V(),rest:true,owner:null,hands:false};

/* ----- the player model (made by tools/make-player.py) ----- */
const mats={};let ballSpot;
async function loadBody(file){
  const r=await fetch('models/'+file);if(!r.ok)throw Error(file);const buf=await r.arrayBuffer(),n=new DataView(buf).getUint32(0,true),h=JSON.parse(new TextDecoder().decode(new Uint8Array(buf,4,n)));let o=4+n;
  const take=(C,c)=>{const a=new C(buf,o,c);o+=a.byteLength;return a},v=h.verts,pos=take(Int16Array,v*3),uv=take(Uint16Array,v*2),idx=take(Uint16Array,h.tris*3),nor=take(Int8Array,v*3),part=take(Uint8Array,v),bi=take(Uint8Array,v*4),bw=take(Uint8Array,v*4);
  const J={};for(const[b,x,y,z]of h.bones)J[b]=V(x,y,z);for(const k in h.joints)J[k]=V(...h.joints[k]);
  return{names:h.bones.map(b=>b[0]),J,part,pos:new T.BufferAttribute(Float32Array.from(pos,a=>a/8000),3),uv:new T.BufferAttribute(uv,2,true),nor:new T.BufferAttribute(nor,3,true),idx:new T.BufferAttribute(idx,1),bi:new T.BufferAttribute(bi,4),bw:new T.BufferAttribute(bw,4,true)};
}
const KITS={A:{shirt:'#ffd21f',ink:'#17181a',trim:'#17181a',shorts:'#1b1d20',socks:'#ffd21f'},B:{shirt:'#2450d0',ink:'#ffffff',trim:'#ffffff',shorts:'#f4f6fb',socks:'#2450d0'},A1:{shirt:'#e2502f',ink:'#ffffff',trim:'#17181a',shorts:'#17181a',socks:'#e2502f'},B1:{shirt:'#b6e04a',ink:'#17181a',trim:'#17181a',shorts:'#17181a',socks:'#b6e04a'}};
const SKINS=['#7a4a2b','#9a6440','#c98f62','#e6b894','#5b3722'],HAIR=['#15100d','#1d1512','#2a1b12','#4a3018','#100c0a'];
function shirtPicture(k,n){
  const c=document.createElement('canvas');c.width=768;c.height=384;const g=c.getContext('2d');g.scale(.75,.75);g.fillStyle=k.shirt;g.fillRect(0,0,1024,512);
  for(const x of[256,768]){g.fillStyle=k.trim;g.globalAlpha=.9;g.fillRect(x-124,0,12,512);g.fillRect(x+112,0,12,512);g.globalAlpha=1}
  g.fillStyle=k.trim;g.fillRect(0,0,1024,20);
  g.fillStyle=k.ink;g.textAlign='center';g.textBaseline='middle';
  const num=(x,y,s)=>{g.save();g.translate(x,y);g.scale(.8,1.03);g.font=`700 ${s}px "Barlow Condensed",sans-serif`;g.fillText(n,0,0);g.restore()};num(768,205,265);num(290,150,90);
  g.fillStyle='#fff';g.fillRect(0,496,16,16); // everything that is not a shirt reads this white corner
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t;
}
function makeMan(id){
  const n=+id.slice(1),k=KITS[id]||KITS[id[0]],q=(n*7+(id[0]=='B')*3)%5,cols=[SKINS[q],'#ffffff',k.shorts,k.socks,n%3?'#17181a':'#e9edf2',HAIR[q]].map(c=>new T.Color(c));
  const shape=body=>{const col=new Float32Array(body.part.length*3);body.part.forEach((p,i)=>cols[p].toArray(col,i*3));
    const geo=new T.BufferGeometry();geo.setIndex(body.idx);for(const[a,b]of[['position',body.pos],['normal',body.nor],['uv',body.uv],['skinIndex',body.bi],['skinWeight',body.bw],['color',new T.BufferAttribute(col,3)]])geo.setAttribute(a,b);return geo};
  const mesh=new T.SkinnedMesh(shape(body),new T.MeshStandardMaterial({vertexColors:true,map:shirtPicture(k,n),roughness:.78,metalness:0}));
  const bones=body.names.map(()=>{const b=new T.Bone();b.matrixAutoUpdate=b.matrixWorldAutoUpdate=false;return b});
  mesh.bind(new T.Skeleton(bones,body.names.map(b=>new T.Matrix4().makeTranslation(body.J[b].clone().negate()))),new T.Matrix4());
  const team=KITS[id[0]],tag=label(n,team.shirt,team.ink);world.add(tag);
  mesh.frustumCulled=false;mesh.castShadow=true;mesh.receiveShadow=true;world.add(mesh);
  const m={id,mesh,tag,shape,spot:spot(.42),simple:false,bones:Object.fromEntries(body.names.map((b,i)=>[b,bones[i]])),x:0,z:0,yaw:0,vx:0,vz:0,v:0,acc:0,ph:0,run:false,py:.93,off:{x:0,z:0},lookYaw:0,arm:0,breath:n,feet:[foot(-1),foot(1)],scale:1};dress(m);return m;
}
// A soft dark spot on the grass, instead of a real shadow, on slow phones.
function spot(r){const s=new T.Mesh(mats.round??=new T.CircleGeometry(1,20),mats.dark??=new T.MeshBasicMaterial({color:'#06210f',transparent:true,opacity:.38,depthWrite:false}));s.rotation.x=-Math.PI/2;s.position.y=.02;s.scale.setScalar(r);s.visible=false;world.add(s);return s}
// Light materials on the lowest level. Every material keeps its other version, so the way back is free.
function flat(root){
  const on=!!LEVELS[grade.level].flat;root.traverse(o=>{const m=o.material;if(!m||!(m.isMeshStandardMaterial||m.isMeshLambertMaterial)||!!m.isMeshLambertMaterial==on)return;
    if(!m.userData.twin){const t=new T.MeshLambertMaterial({color:m.color,map:m.map,vertexColors:m.vertexColors,side:m.side,polygonOffset:m.polygonOffset,polygonOffsetFactor:m.polygonOffsetFactor,polygonOffsetUnits:m.polygonOffsetUnits});t.colorWrite=m.colorWrite;t.depthWrite=m.depthWrite;m.userData.twin=t;t.userData.twin=m}
    o.material=m.userData.twin});
}
function dress(m){const s=!!(simple&&LEVELS[grade.level].simple);if(m.simple!=s){m.simple=s;m.full??=m.mesh.geometry;m.mesh.geometry=s?m.light??=m.shape(simple):m.full}flat(m.mesh)}
// Makes the picture as good as the level says.
async function applyLevel(){
  const l=LEVELS[grade.level];ren.shadowMap.enabled=sun.castShadow=!!l.shadow;flat(world);for(const id in pool)dress(pool[id]);size();
  if(l.simple&&!simple)try{simple=await loadBody('player-low.bin');for(const id in pool)dress(pool[id])}catch{} // without it the normal players stay
}
// A small sign that keeps the same size on the screen.
function label(text,back,ink,w=64){
  const t=canvasTexture(w,64,g=>{g.fillStyle=back;g.beginPath();g.roundRect(3,3,w-6,58,16);g.fill();g.lineWidth=4;g.strokeStyle='#0b1a10';g.stroke();g.fillStyle=ink;g.font='700 46px "Barlow Condensed",sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(text,w/2,35)});
  const s=new T.Sprite(new T.SpriteMaterial({map:t,depthTest:false,transparent:true,fog:false}));s.userData.w=w/64;s.center.set(.5,0);s.renderOrder=back==KITS.B.shirt?5:back==KITS.A.shirt?6:7;s.visible=false;return s;
}
function showLabel(s,m,h,on){s.visible=on;if(!on)return;s.position.set(m.x,m.py+1.02,m.z);const k=cam.position.distanceTo(s.position)*h*cam.zoomed;s.scale.set(k*s.userData.w,k,1)}
const foot=s=>({s,x:0,z:0,y:0,yaw:0,pitch:0,down:true,u:0,dur:.3,ax:0,az:0,ayaw:0,timed:false});

/* ----- walking and running: a foot that carries weight never moves ----- */
const side=(m,s,w)=>({x:m.x-Math.sin(m.yaw+Math.PI/2)*-s*w,z:m.z-Math.cos(m.yaw+Math.PI/2)*-s*w}); // s=1 is the left foot
function placeMan(m,x,z,yaw){Object.assign(m,{dive:null,x,z,yaw,vx:0,vz:0,v:0,acc:0,run:false,py:.93,off:{x:0,z:0}});for(const f of m.feet){const p=side(m,f.s,.12);Object.assign(f,{x:p.x,z:p.z,y:0,yaw,pitch:0,down:true})}}
function lift(f,dur,timed){Object.assign(f,{down:false,u:0,dur,ax:f.x,az:f.z,ayaw:f.yaw,apitch:f.pitch,ay:f.y,timed})}
function moveMan(m,x,z,yaw,dt,kick,soon){ // soon(s): where the body will be in s seconds, so a foot lands under it
  if(dt<=0)return;
  const vx=(x-m.x)/dt,vz=(z-m.z)/dt,v0=m.v;m.vx=vx;m.vz=vz;m.v=Math.hypot(vx,vz);m.acc=mix(m.acc,clamp((m.v-v0)/dt,-9,9),1-Math.exp(-dt*7));m.x=x;m.z=z;
  const yaw0=m.yaw;m.yaw+=clamp(angle(yaw-m.yaw)*(1-Math.exp(-dt*9)),-7*dt,7*dt);m.breath+=dt;
  m.bank=mix(m.bank||0,clamp(-m.v*(m.yaw-yaw0)/dt/9.8,-.38,.38),1-Math.exp(-dt*8)); // the body leans into a turn
  const v=m.v,len=Math.min(.7+.45*v,.3+.75*v),duty=clamp(.85/len,.2,.64),behind=Math.max(...m.feet.map(f=>f.down&&v>.1?((x-f.x)*vx+(z-f.z)*vz)/v:0)),cad=v/len*(1+Math.max(0,behind-.42)*6)+Math.max(0,behind-.26)*clamp(3.2-v,0,2)*3.5; // a foot left behind hurries up
  if(v>.55&&!m.run){m.run=true;m.ph=m.feet[0].down&&(!m.feet[1].down||(m.feet[0].x-x)*vx+(m.feet[0].z-z)*vz<(m.feet[1].x-x)*vx+(m.feet[1].z-z)*vz)?duty:duty+.5;
    const i=m.feet.findIndex(f=>!f.down);if(i>=0&&!(kick&&kick.own(m.feet[i]))){m.ph=(i?duty+.5:duty)%1;lift(m.feet[i],1,false);const o=m.feet[1-i];if(!o.down){o.down=true;o.y=0}}} // already in the air: this foot makes the first step
  if(v<.4&&m.run)m.run=false;
  if(m.run)m.ph=(m.ph+cad*dt)%1;
  m.feet.forEach((f,i)=>{
    if(kick&&kick.own(f))return;
    const w=mix(.12,.065,clamp(v/5,0,1));
    if(f.down&&Math.hypot(f.x-x,f.z-z)>.58&&!(m.feet[1-i].timed&&m.feet[1-i].u<.5))lift(f,.17,true); // too far away to stand on, for example in a sharp turn: a quick extra step
    if(m.run){
      const p=(m.ph+(i?.5:0))%1,stance=p<duty;
      if(stance&&!f.down&&!f.timed){if(f.u<.7){f.timed=true;f.dur=.2}else{f.down=true;f.y=0}} // a step that has just begun is finished first
      if(!stance&&f.down){const late=(p-duty)/(1-duty)>.4;lift(f,late?.18:(1-duty)/cad,late)} // late, for example after a kick: a quick step of its own, never a jump
      if(f.down){const s=stance?p/duty:1;f.pitch=smooth((s-.5)/.5)*mix(.45,.8,clamp(v/7,0,1))*(s>.5);const b=v>.1?((x-f.x)*vx+(z-f.z)*vz)/v:0;f.pitch=Math.max(f.pitch,smooth((b-.2)/.4)*1.05)}
      else{
        const u=f.timed?f.u+dt/f.dur:Math.max(f.u,(p-duty)/(1-duty)),left=(1-Math.min(u,1))*(1-duty)/cad,q=side(m,f.s,w),n=soon(left+duty/cad*.5);f.u=u;swing(f,q.x+n.x,q.z+n.z,m.yaw,mix(.09,.42,clamp((v-1.5)/5.5,0,1)),clamp(v/7,.15,1));
        if(f.timed&&u>=1)f.timed=false,f.down=true,f.y=0;
      }
    }else{
      const q=side(m,f.s,w),o=m.feet[1-i];
      if(f.down){f.pitch*=Math.exp(-dt*12);if(o.down&&(Math.hypot(f.x-q.x,f.z-q.z)>.13||Math.abs(angle(f.yaw-m.yaw))>.45)&&Math.hypot(f.x-q.x,f.z-q.z)>=Math.hypot(o.x-side(m,o.s,w).x,o.z-side(m,o.s,w).z)-.02)lift(f,.26,true)}
      else{if(!f.timed){f.timed=true;f.dur=.26;f.ax=f.x;f.az=f.z;f.ayaw=f.yaw;f.ay=0;f.u=.35}f.u+=dt/f.dur;swing(f,q.x+vx*.12,q.z+vz*.12,m.yaw,.08,.15);if(f.u>=1){f.down=true;f.y=0;f.pitch=0}}
    }
  });
}
function swing(f,x,z,yaw,h,hard){const u=clamp(f.u,0,1),s=u*u*(3-2*u);f.x=mix(f.ax,x,s);f.z=mix(f.az,z,s);f.yaw=f.ayaw+angle(yaw-f.ayaw)*s;f.y=h*Math.sin(Math.PI*Math.pow(u,.75))+(f.ay||0)*(1-s);f.pitch=u<.45?mix(f.apitch||0,1.15*hard,smooth(u/.45)):mix(1.15*hard,-.22*hard,smooth((u-.45)/.5))}

/* ----- turning a position into a body: 14 bones ----- */
const tmpM=new T.Matrix4(),m1=new T.Matrix4(),one=V(1,1,1);
function basis(d,f){const y=d.clone().normalize(),z=f.clone().addScaledVector(y,-f.dot(y)).normalize(),x=V().crossVectors(y,z);return new T.Matrix4().makeBasis(x,y,z)}
const aim=(rest,d,f)=>Q().setFromRotationMatrix(m1.multiplyMatrices(basis(d,f),basis(rest,Z).transpose()));
const put=(m,name,p,q)=>{m.bones[name].matrixWorld.compose(p,q,one)};
function pose(m,t){
  const J=body.J,f=V(Math.sin(m.yaw),0,Math.cos(m.yaw)),dv=m.dive,dw=dv?dv.w:0,yaw=Q(Y,m.yaw).multiply(Q(Z,dw*(dv?.roll||0))),v=m.v,fast=clamp(v/7,0,1);
  const up=m.cheer||0,over=m.over||0,ahead=m.feet.map(k=>clamp((k.x-m.x)*f.x+(k.z-m.z)*f.z,-.75,.75)),tw=(ahead[1]-ahead[0])*.22*Math.min(1,v); // + when the left foot is in front
  const lean=clamp(v*.03+m.acc*.022+(m.lean||0),-.22,.42)*(1-dw)-.6*(m.slide||0);
  const rot=(l,y,r=0)=>yaw.clone().multiply(Q().setFromAxisAngle(Y,y)).multiply(Q().setFromAxisAngle(X,l)).multiply(Q().setFromAxisAngle(Z,r));
  const bank0=(m.bank||0)*(1-dw)*.6,qp=rot(lean*.35,-tw,bank0),bank=(m.bank||0)*(1-dw),qs=rot(lean*.75,0,bank),qc=rot(lean,tw*1.2,bank);
  // how high the hips can be: as high as the standing legs allow
  const feet=m.feet.map(k=>{const n=k.s>0?'L':'R',q=Q().setFromAxisAngle(Y,k.yaw).multiply(Q().setFromAxisAngle(X,k.pitch)),toe=J['toe'+n],a=J['foot'+n].clone().sub(toe).applyQuaternion(q).add(V(k.x,toe.y+k.y,k.z));return{n,k,q,a}});
  const L1=J.thighL.distanceTo(J.shinL),L2=J.shinL.distanceTo(J.footL),max=(L1+L2)*.992,centre=V(m.x,0,m.z).addScaledVector(f,-lean*.12*(1-(m.slide||0)));
  let top=mix(.925,.9,fast)+(v<.4?Math.sin(m.breath*1.8)*.003:0);
  for(const o of feet)if(o.k.down){const h=J['thigh'+o.n].clone().sub(J.pelvis).applyQuaternion(qp).add(centre),d=Math.hypot(h.x-o.a.x,h.z-o.a.z);top=Math.min(top,o.a.y+Math.sqrt(Math.max(.2,max*max-d*d))+.025)}
  if(m.run&&!m.feet[0].down&&!m.feet[1].down)top+=.035*fast;
  m.py=mix(m.py,top,m.jump?1:.45);if(top<m.py-.03)m.py=top+.03;
  if(m.slide)m.py=Math.min(m.py,mix(.92,.3,m.slide));
  const pp=centre.setY(mix(m.py,dv?.h||0,dw)+(m.hop||0));if(dw)for(const o of feet){o.a.lerp(V(o.k.s*(.1+.09*Math.sin(dv.t*9)),-.8,-.06).applyQuaternion(yaw).add(pp),dw);o.q.slerp(yaw,dw)} // a goalkeeper in the air: the legs follow the body
  const sp=J.spine.clone().sub(J.pelvis).applyQuaternion(qp).add(pp),cp=J.chest.clone().sub(J.spine).applyQuaternion(qs).add(sp),hp=J.head.clone().sub(J.chest).applyQuaternion(qc).add(cp);
  put(m,'pelvis',pp,qp);put(m,'spine',sp,qs);put(m,'chest',cp,qc);put(m,'head',hp,rot(lean*.3+.06,clamp(m.lookYaw,-1.15,1.15)));
  for(const o of feet){
    const h=J['thigh'+o.n].clone().sub(J.pelvis).applyQuaternion(qp).add(pp),u=o.a.clone().sub(h),d=Math.min(u.length(),L1+L2-.002);u.normalize();const a=h.clone().addScaledVector(u,d);
    const pole=f.clone().add(V(Math.sin(o.k.yaw),0,Math.cos(o.k.yaw))).addScaledVector(V(Math.cos(m.yaw),0,-Math.sin(m.yaw)),o.k.s*.16);pole.addScaledVector(u,-pole.dot(u)).normalize();
    const c=clamp((L1*L1+d*d-L2*L2)/(2*L1*d),-1,1),knee=h.clone().addScaledVector(u,L1*c).addScaledVector(pole,L1*Math.sqrt(1-c*c)),rt=J['shin'+o.n].clone().sub(J['thigh'+o.n]),rs=J['foot'+o.n].clone().sub(J['shin'+o.n]);
    put(m,'thigh'+o.n,h,aim(rt,knee.clone().sub(h),pole));put(m,'shin'+o.n,knee,aim(rs,a.clone().sub(knee),pole));put(m,'foot'+o.n,a,o.q);
  }
  for(const[n,s,sw]of[['L',1,ahead[0]],['R',-1,ahead[1]]]){ // arms swing against the legs
    const gr=(m.grab||0)*(1-dw),a0=mix(sw*mix(.9,1.55,fast)-.05+(m.armUp||0)*(n=='L'?-.5:.3),.55,gr),e0=mix(.32,1.6,smooth(v/5))*(1-gr)+Math.max(0,a0)*.35*(1-gr)+gr*.75,top=Math.max(dw,up,over),e=mix(e0,over?.75:.12,top),out0=mix(.2+(m.armUp||0)*(n=='L'?.9:.35),.1,gr),a=mix(a0,over?m.overA:dw>up?2.85:2.7,top),out=mix(out0,over?.22:dw>up?.1:.55,top);
    const sh=J['uarm'+n].clone().sub(J.chest).applyQuaternion(qc).add(cp),d1=V(s*out,-Math.cos(a),Math.sin(a)).normalize(),d2=V(s*mix(out*.5-.12*fast,-.3,gr),-Math.cos(a+e),Math.sin(a+e)).normalize();
    const f1=V(0,Math.sin(a),Math.cos(a)).applyQuaternion(qc),f2=V(0,Math.sin(a+e),Math.cos(a+e)).applyQuaternion(qc);d1.applyQuaternion(qc);d2.applyQuaternion(qc);
    const rest=J['farm'+n].clone().sub(J['uarm'+n]);put(m,'uarm'+n,sh,aim(rest,d1,f1));put(m,'farm'+n,sh.clone().addScaledVector(d1,rest.length()),aim(rest,d2,f2));
  }
}

/* ----- the plan of one lesson step: who runs where, and when the ball leaves the foot ----- */
function route(id,t){
  const w=plan.kicker==id&&!plan.hard?plan.t0:0,[x,y]=wayAt(plan.f,id,(t-w)/(plan.T-w),S.k); // js/ways.js, the same way as in the drawing
  return{x:wx(x),z:wz(y)};
}
const isId=b=>typeof b=='string'&&!!men[b];
function makePlan(f){
  const from=f.from.ball,to=f.ball,free=scene.s.freeze;
  let fast=0;for(const id in f.pos){const a=f.from.pos[id],c=f.pos[id];fast=Math.max(fast,Math.hypot(wx(c[0])-wx(a[0]),wz(c[1])-wz(a[1]))/f.sec)}
  plan={f,T:f.sec+(free?0:fast>6?1.3:.9),kicker:null}; // the step stays on the screen 1.6 s longer, so sprints get a little more time. A freeze needs everybody in place at once.
  if(JSON.stringify(from)==JSON.stringify(to))return;
  const goalMouth=Array.isArray(to)&&(to[0]>=98||to[0]<=2)&&Math.abs(to[1]-50)<5.3;
  if(!isId(from)){plan.take=to;return}                                             // a loose ball: somebody picks it up
  const e=f.pos[from],r=isId(to)?f.pos[to]:to,d=Math.hypot(wx(e[0])-wx(r[0]),wz(e[1])-wz(r[1]));
  if(isId(to)&&to[0]!=from[0]&&to.slice(1)!='1'&&d<6){plan.take=to;return} // won in a duel, not a pass
  plan.kicker=from;plan.to=isId(to)?to:null;plan.shot=goalMouth;plan.save=!!plan.to&&to[0]!=from[0]&&to.slice(1)=='1';plan.hard=plan.shot||plan.save;plan.kicked=false;
  const last=free?f.sec-.12:f.sec+1.25,far0=Math.hypot(wx(f.from.pos[from][0])-wx(r[0]),wz(f.from.pos[from][1])-wz(r[1]));
  plan.t0=plan.hard?clamp(Math.min(plan.T*.5,last-far0/24),.5,9):free?.45:.62;
  const p=route(from,plan.hard?plan.t0:0),dist=q=>Math.hypot(q.x-p.x,q.z-p.z);
  if(!plan.to){plan.end=V(wx(to[0]),plan.shot?.35:.11,wz(to[1]));plan.t1=plan.t0+dist(plan.end)/(plan.shot?21:12.5)}
  else if(plan.save){const q=route(to,plan.T),yaw=Math.atan2(p.x-q.x,p.z-q.z);plan.end=V(q.x+Math.sin(yaw)*.36,1.12,q.z+Math.cos(yaw)*.36);plan.t1=plan.t0+dist(plan.end)/21}
  else{plan.t1=1.6;for(let i=0;i<8;i++){const D=dist(route(to,plan.t1));plan.t1=plan.t0+Math.max(.35,D/(11+D*.22))}}
  plan.t1=Math.min(plan.t1,last);
  if(plan.to&&!plan.save){const q=catchPoint(to,plan.t1);plan.end=V(q.x,.11,q.z)}
  if(plan.hard)planDive(p,from);
}
/* ----- a goalkeeper in the air, for lessons and for the match ----- */
const aside=(e,tau)=>e.stand?0:e.way*e.go*smooth((tau+.45)/.5)*(1-smooth((tau-.5)/.7)); // how far a dive has moved him along the goal line
// e: way (1 or -1 along the goal line), go (how far), high (how high his hands are). tau: 0 when the ball arrives. r already holds his place, with aside().
function fly(m,e,tau,r,yaw){
  if(tau<-.45||tau>.74)return land(m);
  const w=smooth((tau+.42)/.36)*(1-smooth((tau-.32)/.42)),left=Math.sin(-yaw)*e.way,roll=-left*1.4,up=Math.max(.22,e.high-.12),h=tau<0?mix(.8,up,smooth((tau+.4)/.4)):mix(up,.17,smooth(tau/.26)); // left: 1 when the dive goes to his own left
  m.dive={w,roll,h,t:tau,hand:V(r.x+Math.sin(yaw)*.12,Math.max(.12,h+Math.cos(roll)*1.12),r.z+e.way*Math.sin(Math.abs(roll))*1.12)};
  for(const f of m.feet){const q=side({x:r.x,z:r.z,yaw},f.s,.12);Object.assign(f,{x:q.x,z:q.z,y:0,yaw,pitch:0,down:false,timed:false})}
  return{own:()=>true,free:true,yaw};
}
function land(m){if(m.dive){m.dive=null;for(const f of m.feet){const q=side(m,f.s,.12);Object.assign(f,{x:q.x,z:q.z,y:0,yaw:m.yaw,pitch:0,down:true,timed:false})}}return null}
// A shot in a lesson: a goal goes just past his hands, a shot from near that he saves goes to his side, a shot from far he simply catches.
function planDive(p,from){
  const who=plan.save?plan.to:(from[0]=='A'?'B':'A')+1;if(!men[who]||from==who)return;
  if(plan.save){
    const flight=plan.t1-plan.t0;if(flight<.25||Math.hypot(plan.end.x-p.x,plan.end.z-p.z)>22)return;
    const k=route(who,plan.t1),yaw=who[0]=='B'?-Math.PI/2:Math.PI/2,to=w=>({x:k.x+Math.sin(yaw)*.12,z:k.z+w*1.78}),room=w=>{const e=to(w),dx=e.x-p.x,dz=e.z-p.z,l=dx*dx+dz*dz;let n=9;for(const id in men)if(id[0]!=from[0]&&id!=who){const q=route(id,plan.t0+flight/2),u=clamp(((q.x-p.x)*dx+(q.z-p.z)*dz)/l,0,1);n=Math.min(n,Math.hypot(p.x+dx*u-q.x,p.z+dz*u-q.z))}return Math.min(n,1.2)-Math.abs(e.z)*.05};
    const way=room(1)>room(-1)?1:-1,e=to(way);plan.end=V(e.x,.97,e.z);plan.dive={who,t:plan.t1,way,go:.7,high:.9,yaw};return;
  }
  let u=.8,k;for(let i=0;i<4;i++){k=route(who,plan.t0+u*(plan.t1-plan.t0));u=clamp((k.x-p.x)/((plan.end.x-p.x)||1),0,1)}
  if(u<.15)return; // already past him
  const d=mix(p.z,plan.end.z,u)-k.z,far=Math.abs(d);plan.dive={who,t:plan.t0+u*(plan.t1-plan.t0),way:(Math.sign(d)||1)*(far<1.6?-1:1),go:far<1.6?.9:clamp(far-1.75,.2,2.4),high:.45,yaw:who[0]=='B'?-Math.PI/2:Math.PI/2}; // near: he guessed the wrong side
}
function heading(id,t){const a=route(id,t-.06),b=route(id,t+.06),d=Math.hypot(b.x-a.x,b.z-a.z);return d>.06?Math.atan2(b.x-a.x,b.z-a.z):null}
function catchPoint(id,t){const p=route(id,t),h=heading(id,t)??Math.atan2(B.p.x-p.x,B.p.z-p.z);return{x:p.x+Math.sin(h)*.5,z:p.z+Math.cos(h)*.5}}

/* ----- one moment of the lesson ----- */
function advance(dt,t){
  const ks=plan.kicker,k=ks&&men[ks],tau=k?t-plan.t0:9;
  if(k&&plan.dir==null){const p=route(ks,plan.t0),bx=plan.hard?p.x:B.p.x,bz=plan.hard?p.z:B.p.z;plan.dir=Math.atan2(plan.end.x-bx,plan.end.z-bz)}
  apart(dt,id=>route(id,t+.15),id=>id==B.owner||id==ks);
  for(const id in men){
    const m=men[id],r=route(id,t);r.x+=m.off.x;r.z+=m.off.z;let yaw=Math.atan2(B.p.x-m.x,B.p.z-m.z),kick=null;
    if(id==ks&&!plan.hard){ // step behind the ball, then pass
      const d=plan.dir,sx=Math.sin(d),sz=Math.cos(d),b0=plan.b0??=B.p.clone(),wantX=b0.x-sx*.4+sz*.13,wantZ=b0.z-sz*.4-sx*.13,s=tau<0?smooth(t/(plan.t0-.08)):1-smooth(tau/.7),s0=route(id,0);
      r.x+=(wantX-s0.x)*s;r.z+=(wantZ-s0.z)*s;
    }
    const vx=(r.x-m.x)/(dt||1),vz=(r.z-m.z)/(dt||1);if(Math.hypot(vx,vz)>1.6)yaw=Math.atan2(vx,vz);
    if(id==ks&&tau<.22&&tau>-.6)yaw=plan.hard?mix(yaw,yaw+angle(plan.dir-yaw),.6):plan.dir;
    m.armUp=0;m.lean=0;m.grab=mix(m.grab||0,B.hands&&B.owner==id||plan.save&&id==plan.to&&tau>.1?1:0,1-Math.exp(-dt*10));
    if(id==ks&&tau>-.34&&tau<.34){const h=plan.hard&&route(ks,plan.t0);plan.hit??=h?{x:h.x+Math.sin(plan.dir)*.3,z:h.z+Math.cos(plan.dir)*.3}:{x:plan.b0.x,z:plan.b0.z};kick=kickLeg(m,tau,plan);m.armUp=smooth(1-Math.abs(tau)/.34);m.lean=tau<0?-.05:.06}
    const e=plan.dive,own=e&&e.who==id&&(m.armUp=.5*smooth((t-e.t+1)/.4)*(1-smooth((t-e.t)/.5)),r.z+=aside(e,t-e.t),fly(m,e,t-e.t,r,e.yaw));if(!own&&m.dive)land(m);
    if(own){m.vx=m.vz=m.v=0;m.x=r.x;m.z=r.z;m.yaw+=clamp(angle(e.yaw-m.yaw),-8*dt,8*dt);m.lookYaw+=(clamp(angle(Math.atan2(B.p.x-m.x,B.p.z-m.z)-m.yaw),-1,1)-m.lookYaw)*(1-Math.exp(-dt*8));continue}
    const p0=route(id,t);
    moveMan(m,r.x,r.z,yaw,dt,kick,s=>{const p=route(id,t+s);return{x:p.x-p0.x,z:p.z-p0.z}});
    m.lookYaw+=(angle(Math.atan2(B.p.x-m.x,B.p.z-m.z)-m.yaw)-m.lookYaw)*(1-Math.exp(-dt*8));
  }
  moveBall(t,dt,tau);
}
// Players make a small step aside instead of running through each other. The player with the ball keeps his line.
function apart(dt,at,firm){
  const L=Object.values(men),P=L.map(m=>{const p=at(m.id);return{x:p.x+m.off.x,z:p.z+m.off.z,gx:0,gz:0}}),k=1-Math.exp(-dt*9);
  L.forEach((a,i)=>{for(let j=i+1;j<L.length;j++){const b=L[j],p=P[i],q=P[j];let x=q.x-p.x,z=q.z-p.z,d=Math.hypot(x,z);if(d>=.95)continue;if(d<.05){x=0;z=d=1}const f=(.95-d)/d,ballA=firm(a.id),ballB=firm(b.id),wa=ballA?0:ballB?1:.5;p.gx-=x*f*wa;p.gz-=z*f*wa;q.gx+=x*f*(1-wa);q.gz+=z*f*(1-wa)}});
  L.forEach((m,i)=>{const p=P[i],busy=p.gx||p.gz,e=busy?1:Math.exp(-dt*1.5);m.off.x=m.off.x*e+p.gx*k;m.off.z=m.off.z*e+p.gz*k});
}
// The right leg: back, through the ball at tau=0, follow through. The left foot stands beside the ball.
// p: dir (direction), hit (where the ball is), hard (a shot), pow (how far the leg swings), stay (how long the left foot stands).
function kickLeg(m,tau,p){
  const d=p.dir,sx=Math.sin(d),sz=Math.cos(d),c=p.hit,R_=m.feet[0],L=m.feet[1],pow=p.pow??(p.hard?1:.62),stay=p.stay??.16;
  const K=[[-.34,null],[-.13,[-.62*pow,.34*pow,.9*pow]],[0,[-.17,.05,p.hard?.55:.12]],[.13,[.42*pow,.34*pow,.1]],[.34,null]],home=()=>{const q=side(m,-1,.1);return[q.x+m.vx*.05,0,q.z+m.vz*.05,0]};
  p.start??=[R_.x,R_.y,R_.z,R_.pitch];
  const at=i=>{const k=K[i][1];return k?[c.x+sx*k[0]-0*sz,k[1],c.z+sz*k[0],k[2]]:i?home():p.start};
  let i=0;while(i<3&&tau>K[i+1][0])i++;const u=clamp((tau-K[i][0])/(K[i+1][0]-K[i][0]),0,1),e=i==1?u*u:i==2?1-(1-u)*(1-u):smooth(u),a=at(i),b=at(i+1);
  R_.x=mix(a[0],b[0],e);R_.y=mix(a[1],b[1],e);R_.z=mix(a[2],b[2],e);R_.pitch=mix(a[3],b[3],e);R_.yaw=d-(p.hard?0:.75*Math.sin(clamp((tau+.34)/.5,0,1)*Math.PI));R_.down=false;R_.timed=true;R_.dur=.16;R_.u=0;R_.ax=R_.x;R_.az=R_.z;R_.ayaw=R_.yaw;R_.ay=0;R_.apitch=R_.pitch;
  const near=p.hard?.16:.1,tp=p.hard?-.08:-.12,lx=c.x-sx*near+sz*.24,lz=c.z-sz*near-sx*.24; // left foot, beside the ball
  if(tau<tp){p.left??=[L.x,L.z,L.yaw];const w=clamp((tau+.34)/(tp+.34),0,1),s=smooth(w);L.x=mix(p.left[0],lx,s);L.z=mix(p.left[1],lz,s);L.y=.07*Math.sin(Math.PI*w);L.yaw=p.left[2]+angle(d-p.left[2])*s;L.pitch=0;L.down=false;L.timed=false}
  else if(tau<stay){Object.assign(L,{x:lx,z:lz,y:0,yaw:d,down:true,pitch:smooth((tau-.02)/.14)*.5})}
  return{own:f=>f===R_||f===L&&tau<stay};
}
function moveBall(t,dt,tau){
  const o=B.p.clone();
  if(plan.kicker&&tau>=0){
    if(!plan.kicked){plan.kicked=true;plan.p0=B.p.clone()}
    const u=(t-plan.t0)/(plan.t1-plan.t0);
    if(u<1){const s=plan.hard?u:1-Math.pow(1-u,1.2),far=plan.p0.distanceTo(plan.end);B.p.lerpVectors(plan.p0,plan.end,s);B.p.y=mix(.11,plan.end.y,s)+(plan.shot?Math.sin(u*Math.PI)*(scene.frames[scene.k].over?2.4:.45):plan.save?Math.sin(u*Math.PI)*far*.035:far>28?4*u*(1-u)*far*.13:0)}
    else if(plan.shot){const w=t-plan.t1,k=1-Math.exp(-w*7),s=Math.sin(plan.dir),c=Math.cos(plan.dir);B.p.set(plan.end.x+s*1.35*k,Math.max(.11,.45-w*w*3.5),plan.end.z+c*1.35*k)}
    else if(!plan.to){B.owner=null;B.p.copy(plan.end)}
    else{if(B.owner!=plan.to){B.hands=plan.save}if(B.owner!=plan.to){B.owner=plan.to;hold(men[plan.to],0);B.err.copy(B.p).sub(B.want);B.rest=false}carry(dt)}
  }else{
    if(plan.take!==undefined)take(t);else B.owner=isId(plan.f.from.ball)?plan.f.from.ball:null;
    if(B.owner)carry(dt,plan.hard?smooth((tau+.3)/.3):0,plan.hit);
  }
  spin(o);
}
function spin(o){const dx=B.p.x-o.x,dz=B.p.z-o.z,d=Math.hypot(dx,dz);if(d>1e-5&&d<3)ball.quaternion.premultiply(Q().setFromAxisAngle(V(dz/d,0,-dx/d),d/.11));
}
// The ball changes hands without a pass: when the new player is close enough, or late in the step.
function take(t){
  const n=plan.take,m=isId(n)&&men[n];
  if(!m){const b=bpos(plan.f.from.ball,plan.f.from.pos),k=smooth(t/plan.T);if(B.owner)return;B.p.set(mix(wx(b[0]),wx(n[0]),k),.11,mix(wz(b[1]),wz(n[1]),k));return}
  if(B.owner!=n&&(t>plan.T*.75||t>.35&&Math.hypot(m.x-B.p.x,m.z-B.p.z)<1.1)){B.owner=n;B.hands=false;hold(m,0);B.err.copy(B.p).sub(B.want);B.rest=false}
}
// Running with the ball: a touch with the right foot every stride pushes it on, then the runner catches up.
function hold(m,aimed){if(B.hands){B.want=V(m.x+Math.sin(m.yaw)*.36,m.py+.2,m.z+Math.cos(m.yaw)*.36);if(m.dive?.w)B.want.lerp(m.dive.hand,m.dive.w);if(m.over)B.want.lerp(V(m.x+Math.sin(m.yaw)*(m.overA<2.4?.35:-.02),m.py+1.13,m.z+Math.cos(m.yaw)*(m.overA<2.4?.35:-.02)),m.over);return}const q=((m.ph-.98)%1+1)%1,push=clamp(m.v*.075,0,.55)*(1-aimed),d=mix(.42+push*4*q*(1-q)*.9+.1*Math.min(1,m.v/3),.42,aimed),r=.1;B.want=V(m.x+Math.sin(m.yaw)*d-Math.cos(m.yaw)*r,.11,m.z+Math.cos(m.yaw)*d+Math.sin(m.yaw)*r)}
function carry(dt,aimed=0,hit){
  const m=men[B.owner];hold(m,aimed);
  if(aimed&&hit)B.want.lerp(V(hit.x,.11,hit.z),aimed);
  if(!B.hands&&m.v<.45&&B.p.distanceTo(B.want)<.7){B.rest=true;return}
  if(B.rest){B.rest=false;B.err.copy(B.p).sub(B.want)}
  B.err.multiplyScalar(Math.exp(-dt*6));B.p.copy(B.want).add(B.err);B.p.y=Math.max(.11,B.p.y);
}

/* ----- pitch, stadium, light ----- */
function canvasTexture(w,h,paint,rx=1,ry=1){const c=document.createElement('canvas'),g=c.getContext('2d');c.width=w*2;c.height=h*2;g.scale(2,2);paint(g);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(rx,ry);t.anisotropy=16;return t}
function build(){
  world=new T.Scene();world.background=new T.Color('#a9cfe8');world.fog=new T.Fog('#a9cfe8',150,380);
  world.add(new T.HemisphereLight('#eaf4ff','#5d8a4a',1.7));sun=new T.DirectionalLight('#fff3da',2.6);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-20,right:20,top:20,bottom:-20,near:5,far:90});sun.shadow.bias=-.0006;sun.shadow.normalBias=.02;world.add(sun,sun.target);
  const grass=canvasTexture(1024,512,g=>{for(let i=0;i<2;i++){g.fillStyle=i?'#4c9a3e':'#408c36';g.fillRect(i*512,0,512,512)}for(let i=0;i<60000;i++){g.fillStyle=`rgba(${R()<.5?'20,60,15':'150,205,100'},${.05+R()*.1})`;g.fillRect(R()*1024,R()*512,1,1.5+R()*3.5)}},10,8);
  mats.grass=grass;
  const around=new T.Mesh(new T.PlaneGeometry(260,200),new T.MeshStandardMaterial({color:'#3c7c33',roughness:1}));around.rotation.x=-Math.PI/2;around.position.y=-.03;around.receiveShadow=true;world.add(around);
  // ball
  ball=new T.Mesh(new T.IcosahedronGeometry(.11,4),new T.MeshStandardMaterial({map:canvasTexture(256,128,g=>{g.fillStyle='#fff';g.fillRect(0,0,256,128);g.fillStyle='#1b1e22';for(let y=0;y<4;y++)for(let x=0;x<6;x++){g.beginPath();g.arc(x*42.7+(y%2)*21,18+y*31,8.5,0,7);g.fill()}}),roughness:.45}));ball.castShadow=true;world.add(ball);ballSpot=spot(.13);
  ring=new T.Mesh(new T.RingGeometry(.52,.62,72),new T.MeshBasicMaterial({color:'#fff',transparent:true,opacity:.85,depthWrite:false}));ring.rotation.x=-Math.PI/2;ring.position.y=.03;world.add(ring);
  aids=new T.Group();cones=new T.Group();you=label('YOU','#ffffff','#14201a',116);world.add(aids,cones,you);cam=new T.PerspectiveCamera(30,1.42,.5,420);lens(30);
}
// The pitch and stadium for a match size. Lessons always use the full size.
let nearSide=[],park=null,size3='';
const tile=(t,x,y)=>{const c=t.clone();c.repeat.set(x,y);c.needsUpdate=true;return c};
function stage(L=105,W=68,GW=7.32){
  if(size3==L+'x'+W)return;size3=L+'x'+W;const l=L/2,w=W/2,k=W/68;
  if(park){park.traverse(o=>{o.geometry?.dispose();if(o.material){o.material.map?.dispose();o.material.userData.twin?.dispose();o.material.dispose()}});world.remove(park)}park=new T.Group();world.add(park);
  const ground=new T.Mesh(new T.PlaneGeometry(L,W+8),new T.MeshStandardMaterial({map:tile(mats.grass,Math.round(L/10.5),8*k),roughness:1}));ground.rotation.x=-Math.PI/2;ground.receiveShadow=true;park.add(ground);
  const pts=[],quad=(a,b,w=.06)=>{const dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz)||1,nx=-dz/l*w,nz=dx/l*w;pts.push(a[0]+nx,0,a[1]+nz,b[0]+nx,0,b[1]+nz,b[0]-nx,0,b[1]-nz,a[0]+nx,0,a[1]+nz,b[0]-nx,0,b[1]-nz,a[0]-nx,0,a[1]-nz)},line=(...p)=>p.slice(1).forEach((q,i)=>quad(p[i],q)),arc=(x,z,r,a,b)=>{const p=[];const n=r<1?16:96;for(let i=0;i<=n;i++){const t=a+(b-a)*i/n;p.push([x+Math.cos(t)*r,z+Math.sin(t)*r])}line(...p)};
  line([-l,-w],[l,-w],[l,w],[-l,w],[-l,-w]);line([0,-w],[0,w]);arc(0,0,9.15*k,0,7);
  for(const s of[1,-1]){const x=d=>s*(l-d*k),b=20.16*k,c=9.16*k;line([x(0),-b],[x(16.5),-b],[x(16.5),b],[x(0),b]);line([x(0),-c],[x(5.5),-c],[x(5.5),c],[x(0),c]);arc(x(11),0,9.15*k,s>0?Math.PI-.925:-.925,s>0?Math.PI+.925:.925);arc(x(11),0,.12,0,7);goal(s,l,GW/2+.06)}
  const lg=new T.BufferGeometry();lg.setAttribute('position',new T.Float32BufferAttribute(pts,3));lg.setAttribute('normal',new T.Float32BufferAttribute(pts.map((_,i)=>i%3==1?1:0),3));const lines=new T.Mesh(lg,new T.MeshStandardMaterial({color:'#f6faf4',roughness:1,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}));lines.position.y=.012;lines.receiveShadow=true;park.add(lines);
  // stands with a crowd, and boards with our own words
  const crowd=mats.crowd??=canvasTexture(1024,512,g=>{g.fillStyle='#26332c';g.fillRect(0,0,1024,512);const col=['#ffd21f','#2857d9','#e8e2d4','#c7462f','#7a8c80','#e08a2c','#f4f6fb','#3d4f45'];for(let y=0;y<16;y++){g.fillStyle='#4d5a53';g.fillRect(0,y*32+27,1024,5);for(let x=0;x<48;x++){if(R()<.13)continue;const cx=x*21.3+6+R()*8,cy=y*32+9+R()*3;g.fillStyle=col[R()*8|0];g.beginPath();g.roundRect(cx-7,cy+4,14,17,4);g.fill();g.fillStyle=SKINS[R()*5|0];g.beginPath();g.arc(cx,cy,4.8,0,7);g.fill()}}});
  const stand=(w,x,z,ry)=>{const g=new T.Group(),m=new T.Mesh(new T.PlaneGeometry(w,21),new T.MeshStandardMaterial({map:tile(crowd,w/26,1.7),color:'#aeb8b2',roughness:1}));m.rotation.x=-.95;m.position.set(0,7.2,-8.6);g.add(m);const roof=new T.Mesh(new T.BoxGeometry(w+3,.5,13),new T.MeshStandardMaterial({color:'#e9eef0',roughness:.8}));roof.position.set(0,17.5,-14);roof.rotation.x=.09;g.add(roof);const back=new T.Mesh(new T.PlaneGeometry(w,20),new T.MeshStandardMaterial({color:'#31443a'}));back.position.set(0,9,-18);g.add(back);g.position.set(x,0,z);g.rotation.y=ry;park.add(g);return g};
  stand(L+13,0,-w-7,0);nearSide=[stand(L+13,0,w+7,Math.PI)]; // the TV camera is on this side, so there the stand is hidden
  stand(W+8,l+9.5,0,-Math.PI/2);stand(W+8,-l-9.5,0,Math.PI/2);
  const words=mats.words??=canvasTexture(2048,64,g=>{g.fillStyle='#0b4f2a';g.fillRect(0,0,2048,64);g.font='700 46px "Barlow Condensed",sans-serif';g.textBaseline='middle';g.textAlign='center';['PASS AND MOVE','LOOK UP','PLAY TOGETHER','ENJOY THE GAME'].forEach((w,i)=>{g.fillStyle=i%2?'#ffd21f':'#fff';g.fillText(w,256+i*512,34)})}),board=w=>new T.MeshStandardMaterial({map:tile(words,w/33,1),roughness:.7});
  for(const[n,x,z,r]of[[L+1,0,-w-4,0],[W+2,l+5,0,-Math.PI/2],[W+2,-l-5,0,Math.PI/2],[L+1,0,w+4,Math.PI]]){const b=new T.Mesh(new T.PlaneGeometry(n,1),board(n));b.position.set(x,.5,z);b.rotation.y=r;park.add(b);if(z>0)nearSide.push(b)}
  flat(park);
}
function goal(s,l,w){
  const mat=new T.MeshStandardMaterial({color:'#ffffff',roughness:.4}),bar=(a,b,r=.06)=>{const d=b.clone().sub(a),m=new T.Mesh(new T.CylinderGeometry(r,r,d.length(),10),mat);m.position.copy(a).addScaledVector(d,.5);m.quaternion.setFromUnitVectors(Y,d.normalize());m.castShadow=true;park.add(m)},x=s*(l+.06),b=s*(l+2.1),h=2.5,back=s*(l+1.1);
  bar(V(x,0,-w),V(x,h,-w));bar(V(x,0,w),V(x,h,w));bar(V(x,h,-w),V(x,h,w));for(const z of[w,-w]){bar(V(b,0,z),V(back,h,z),.025);bar(V(x,h,z),V(back,h,z),.025)}
  const p=[],top=back,net=(a,c,d,e,n,m)=>{for(let i=0;i<=n;i++){const u=i/n;p.push(...V().lerpVectors(a,c,u).toArray(),...V().lerpVectors(d,e,u).toArray())}for(let i=0;i<=m;i++){const u=i/m;p.push(...V().lerpVectors(a,d,u).toArray(),...V().lerpVectors(c,e,u).toArray())}};
  net(V(top,h,-w),V(top,h,w),V(b,0,-w),V(b,0,w),Math.round(w*12),16);net(V(x,h,-w),V(x,h,w),V(top,h,-w),V(top,h,w),Math.round(w*12),7);for(const z of[w,-w])net(V(x,h,z),V(top,h,z),V(x,0,z),V(b,0,z),12,15);
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));park.add(new T.LineSegments(g,new T.LineBasicMaterial({color:'#ffffff',transparent:true,opacity:.42})));
}
/* ----- arrows on the grass ----- */
function ribbon(a,b,color,dash,w){
  const d=Math.hypot(b.x-a.x,b.z-a.z);if(d<1)return;const p=[],ux=(b.x-a.x)/d,uz=(b.z-a.z)/d,at=(l,s)=>[a.x+ux*l-uz*s,0,a.z+uz*l+ux*s],q=(l,m)=>p.push(...at(l,w),...at(m,w),...at(m,-w),...at(l,w),...at(m,-w),...at(l,-w)),end=d-.75;
  if(dash)for(let l=.4;l<end;l+=1.1)q(l,Math.min(end,l+.65));else q(.4,end);p.push(...at(end,.38),...at(d,0),...at(end,-.38));
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));const m=new T.Mesh(g,new T.MeshBasicMaterial({color,transparent:true,opacity:.8,side:T.DoubleSide,depthWrite:false}));m.position.y=.025;aids.add(m);
}
// The same for a curved way: a dash every half metre, and an arrow at the end.
function track(w,P,color){
  const M=metres(S.k),n=Math.ceil(w.far/.55),at=i=>P(M.back(w.P[Math.round(i/n*(w.P.length-1))])),p=[];let ux=1,uz=0,e;
  for(let i=0;i<n;i++){const a=at(i),b=at(i+1),d=Math.hypot(b.x-a.x,b.z-a.z)||1;ux=(b.x-a.x)/d;uz=(b.z-a.z)/d;e=b;const r=.045,k=.62,c={x:a.x+(b.x-a.x)*k,z:a.z+(b.z-a.z)*k};if(i<n-1)p.push(a.x-uz*r,0,a.z+ux*r,c.x-uz*r,0,c.z+ux*r,c.x+uz*r,0,c.z-ux*r,a.x-uz*r,0,a.z+ux*r,c.x+uz*r,0,c.z-ux*r,a.x+uz*r,0,a.z-ux*r)}
  p.push(e.x-ux*.4-uz*.2,0,e.z-uz*.4+ux*.2,e.x,0,e.z,e.x-ux*.4+uz*.2,0,e.z-uz*.4-ux*.2);
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));const m=new T.Mesh(g,new T.MeshBasicMaterial({color,transparent:true,opacity:.8,side:T.DoubleSide,depthWrite:false}));m.position.y=.025;aids.add(m);
}
function drawAids(f){
  for(const m of aids.children){m.geometry.dispose();m.material.dispose()}aids.clear();const P=a=>({x:wx(a[0]),z:wz(a[1])});
  for(const id in f.pos){const a=P(f.from.pos[id]),b=P(f.pos[id]);const w=f.ways?.[id],col=id[0]=='A'?'#ffe878':'#bcd3ff';if(w&&w.far>1){track(w,P,col)}else if(Math.hypot(a.x-b.x,a.z-b.z)>2)ribbon(a,b,col,true,.09)}
  const at=f.from.ball,a=isId(at)?P(f.from.pos[at]):P(at);if(plan.kicker)ribbon(a,plan.end,'#ffffff',false,.13);
}

/* ----- camera ----- */
const near2=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
// The smallest distance from which all these points are inside the picture. In: points and the point we look at.
function distance(pts,l){
  const ty=Math.tan(cam.fov*Math.PI/360)*.9,tx=ty*cam.aspect;let lo=11,hi=150;
  for(let i=0;i<9;i++){
    const d=(lo+hi)/2,c=place3(d),n=Math.hypot(c.x,c.y,c.z),fx=-c.x/n,fy=-c.y/n,fz=-c.z/n,h=Math.hypot(fx,fz),rx=-fz/h,rz=fx/h,ux=-fx*fy/h,uy=h,uz=-fz*fy/h;let ok=true;
    for(const p of pts)for(const y of[-.1,2.5]){const x=p.x-l.x-c.x,Y_=y-l.y-c.y,z=p.z-l.z-c.z,w=x*fx+Y_*fy+z*fz;if(w<1||Math.abs(x*rx+z*rz)>w*tx||Math.abs(x*ux+Y_*uy+z*uz)>w*ty){ok=false;break}}
    if(ok)hi=d;else lo=d;
  }
  return hi;
}
const place3=d=>{const t=clamp((d-18)/40,0,1);return{x:-d*.12,y:d*mix(.36,.62,t),z:d*mix(.93,.78,t)}}; // the wider the picture, the higher the camera
function aimCamera(dt,cut){
  if(camera!='tv')return follow(dt,cut,scene.s.me,camera=='eyes');
  const quiz=!!scene.s.me,k=cut?1:1-Math.exp(-dt*2.6);let e,l,d=16;
  {
    // Decide: everybody who can matter, because a hidden player would make the question unfair. Lessons: who plays the ball, who moves, who is close, and our whole team when it defends.
    const f=plan.f,pts=[{x:B.p.x,z:B.p.z}];
    for(const id in men){const m=men[id],a=f.from.pos[id],c=f.pos[id],to={x:wx(c[0]),z:wz(c[1])},moved=Math.hypot(wx(a[0])-to.x,wz(a[1])-to.z),keeper=id.slice(1)=='1',main=id==B.owner||id==plan.kicker||id==plan.to||id==plan.take;
      if(main||(S.k<1||quiz?!keeper||near2(m,B.p)<32:!keeper&&(id[0]=='A'&&(moved>1.5||f.ball[0]=='B')||moved>1.5&&near2(m,B.p)<16||near2(m,B.p)<9)))pts.push({x:m.x,z:m.z},to)}
    if(plan.shot)pts.push({x:plan.end.x,z:plan.end.z});if(plan.dive){const m=men[plan.dive.who];pts.push({x:m.x,z:m.z})}
    let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;for(const p of pts){x0=Math.min(x0,p.x);x1=Math.max(x1,p.x);z0=Math.min(z0,p.z);z1=Math.max(z1,p.z)}
    l=V((x0+x1)/2,.9,mix(z0,z1,.6));d=distance(pts,l);const c=place3(d);e=V(l.x+c.x,l.y+c.y,l.z+c.z);
  }
  setCamera(e,l,k,d);
}
// fov: how wide the camera sees. Labels and ball keep their size on the screen.
function lens(fov){if(cam.fov!=fov||!cam.zoomed){cam.fov=fov;cam.near=fov>50?.2:.5;cam.zoomed=Math.tan(fov*Math.PI/360)/Math.tan(Math.PI/12);cam.updateProjectionMatrix()}}
function moveCamera(e,l,fov){lens(fov);eye.copy(e);look.copy(l);setCamera(e,l,1,fov>50?42:30)}
function setCamera(e,l,k,d){
  eye.lerp(e,k);look.lerp(l,k);cam.position.copy(eye);cam.lookAt(look);
  const w=Math.ceil(clamp(d*.62,18,55)/6)*6,sc=sun.shadow.camera;if(sc.right!=w){Object.assign(sc,{left:-w,right:w,top:w,bottom:-w});sc.updateProjectionMatrix()}
  sun.target.position.set(look.x,0,look.z);sun.position.set(look.x-14,30,look.z+16);
}

/* ----- used by js/threed.js ----- */
export async function open(canvas){
  if(!ren){ren=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'});ren.shadowMap.type=T.PCFShadowMap}
  if(!world){[body]=await Promise.all([loadBody('player.bin'),document.fonts?.load('700 40px "Barlow Condensed"')]);build();applyLevel()}
  shown=null;size();
}
export function size(){if(!ren)return;const r=ren.domElement.getBoundingClientRect();if(!r.width)return;const[w,h]=dotsOf(ren.domElement);ren.setPixelRatio(1);ren.setSize(w,h,false);cam.aspect=r.width/r.height;cam.updateProjectionMatrix()}
export function view(name){jump=jump||camera!=name;camera=name;if(name=='tv'){release();if(cam)lens(30)}}
export{setWho,turn,followed,applyLevel};
export const info=()=>({fps:Math.round(grade.fps),level:grade.level,grade,B,men,plan,ren,cam});
export function frame(dt,real){ // dt: lesson time that passed (0 when paused), real: clock time
  let cut=takeJump();
  if(shown!=scene.s){
    const s=scene.s,old=S;S=scene.S;
    const ids=scene.P.map(p=>p.id),same=shown&&old.k==S.k&&old.x==S.x&&old.y==S.y&&ids.length==Object.keys(men).length&&ids.every(i=>men[i]);
    stage();if(!same){cast(ids);cut=true}
    for(const c of cones.children)c.geometry.dispose();cones.clear();for(const[x,y]of s.cones||[]){const c=new T.Mesh(new T.ConeGeometry(.17,.42,16),coneSkin);c.position.set(wx(x),.21,wz(y));c.castShadow=true;cones.add(c)}
    shown=s;step=-1;
  }
  if(step!=scene.k||scene.t<lastT-.01){
    const f=scene.frames[scene.k],b=bpos(f.from.ball,f.from.pos),id0=isId(f.from.ball)?f.from.ball:null;
    // When everybody already stands where this step starts, the movement simply goes on. Otherwise (Back, Next, a new lesson) put them in place.
    const stand=!cut&&Object.keys(men).every(id=>Math.hypot(men[id].x-men[id].off.x-wx(f.from.pos[id][0]),men[id].z-men[id].off.z-wz(f.from.pos[id][1]))<.8),on=stand&&B.owner===id0&&(!id0||B.p.distanceTo(V(men[id0].x,.11,men[id0].z))<1.6);
    if(!on){
      B.owner=id0;B.hands=false;
      if(!stand)for(const id in men){const a=f.from.pos[id],x=wx(a[0]),z=wz(a[1]);men[id].grab=0;placeMan(men[id],x,z,id==id0?Math.PI/2*(id[0]=='A'?1:-1):Math.atan2(wx(b[0])-x,wz(b[1])-z))}
      const o=men[id0];B.p.set(wx(b[0])+(o?Math.sin(o.yaw)*.45:0),.11,wz(b[1])+(o?.1:0));B.rest=true;B.err.set(0,0,0);if(S.k!=1||shown.me)cut=true;
    }
    makePlan(f);drawAids(f);step=scene.k;
  }
  lastT=scene.t;const n=Math.ceil(dt/.034);for(let i=1;i<=n;i++)advance(dt/n,scene.t-dt*(1-i/n)); // small steps, so feet stay exact on slow phones and at 4x
  for(const id in men)pose(men[id]);
  ball.position.copy(B.p);const o=men[B.owner];ring.visible=!!o&&!(plan.kicked&&scene.t<plan.t1);if(o){ring.position.x=o.x;ring.position.z=o.z}
  aimCamera(real,cut);showBall();
  const me=scene.s.me;for(const id in men)showLabel(men[id].tag,men[id],id[0]=='A'?.036:.028,id!=me&&(camera=='tv'||named(men[id])));if(men[me])showLabel(you,men[me],.044,camera=='tv');else you.visible=false;paint(real);
}
function showBall(){const big=clamp(cam.position.distanceTo(ball.position)*cam.zoomed/17,1,camera=='eyes'?2:3.2);ball.scale.setScalar(big);ball.position.y+=.11*(big-1); // from far away the ball is drawn bigger, so it can be followed on a phone
}
function paint(real){
  for(const o of nearSide)o.visible=camera!='tv';
  const s=!LEVELS[grade.level].shadow;for(const id in pool){const m=pool[id];if(m.spot.visible=s&&men[id]==m){m.spot.position.x=m.x;m.spot.position.z=m.z}}
  if(ballSpot.visible=s){ballSpot.position.x=B.p.x;ballSpot.position.z=B.p.z;ballSpot.scale.setScalar(.13*ball.scale.x)}
  ren.render(world,cam);
  if(!(real>0))return;
  const now=performance.now(),todo=lastPaint&&grade.add((now-lastPaint)/1000);lastPaint=now; // the real clock, because the main loop never reports more than .05 s
  if(todo)ls.set('quality5',grade.save());if(todo=='change')applyLevel();if(todo=='stop')dispatchEvent(new Event('slow3d'));
}
// Which players are on the pitch. They are made once and used again.
function cast(ids){
  for(const id in men){const m=men[id];m.mesh.visible=m.tag.visible=false}men={};
  for(const id of ids){const m=men[id]=pool[id]??=makeMan(id);m.mesh.visible=true;Object.assign(m,{grab:0,dive:null,slide:0,over:0,hop:0,cheer:0,armUp:0,lean:0,off:{x:0,z:0}})}
  B.owner=undefined;B.hands=false;
}
const takeJump=()=>{const j=jump;jump=false;return j};
// A picture of the match. Returns true when the match is over and everything has been shown.
export function match(dt,real){
  shown=null;for(const m of aids.children){m.geometry.dispose();m.material.dispose()}aids.clear();cones.clear();you.visible=false;stage(G.L,G.W,G.GW);
  if(pointed)drawPoints();return matchFrame(dt,real,takeJump(),camera);
}
export const says=matchSays;
// The coach has stopped the match and points at players: the same colours as pointAt in js/pitch.js. null: nothing.
let pointed=null;
export function point(l){pointed=l}
export const points=()=>pointed;
function drawPoints(){
  const l=pointed,a=men[l.who],to=men[l.to],f=men[l.free],q=men[l.foe];if(a&&to)ribbon(a,to,'#ff4a3a',false,.16);if(a&&f)ribbon(a,f,'#ffffff',true,.16);
  for(const[m,col]of[[q,'#ff4a3a'],[f,'#ffffff']])if(m){const r=new T.Mesh(new T.RingGeometry(.75,1,48),new T.MeshBasicMaterial({color:col,transparent:true,opacity:.9,depthWrite:false}));r.rotation.x=-Math.PI/2;r.position.set(m.x,.035,m.z);aids.add(r)}
}
export{V,clamp,mix,smooth,angle,men,B,ball,ring,cam,cast,side,placeMan,moveMan,kickLeg,apart,aside,fly,hold,carry,spin,pose,showBall,showLabel,setCamera,moveCamera,paint,ren,near2,distance,place3};
