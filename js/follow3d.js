/* ---------- CAMERAS THAT STAY WITH ONE PLAYER ----------
   "Behind player" and "Player's eyes", for lessons, Decide and the match. js/view3d.js and js/match3d.js call follow() for every picture.
   Drag the picture to look around; after a moment the player looks at the game again. */
import{V,clamp,mix,smooth,angle,men,B,cam,moveCamera}from'./view3d.js';
const F={id:null,yaw:0,pitch:0,at:null,from:null,off:null,u:1,hidden:null,turn:0,held:false,idle:0};
let who=''; // '' means: the yellow player near the ball
const far=m=>Math.hypot(m.x-B.p.x,m.z-B.p.z);
const show=(m,on)=>{if(m)for(const t of[m.mesh.material,m.mesh.material.userData.twin])if(t)t.colorWrite=t.depthWrite=on}; // his own body is not in the picture, but it still has a shadow
export const setWho=id=>{who=id};
export const followed=()=>F.id;
export function look(dx,held){F.turn=clamp(F.turn-dx,-2.8,2.8);F.held=held;F.idle=0}
// Which player? Stays with the same one as long as it makes sense, so the camera does not jump all the time.
function pick(me){
  if(men[me])return me;if(men[who])return who;
  const o=B.owner,now=men[F.id]&&F.id[0]=='A'&&F.id;if(o&&o[0]=='A')return o;if(now&&(!o||far(men[now])<13))return now;
  const all=Object.values(men),our=all.filter(m=>m.id[0]=='A'),field=our.filter(m=>m.id!='A1');
  return(field.length?field:our.length?our:all).reduce((a,b)=>far(b)<far(a)?b:a).id;
}
export function release(){show(F.hidden,true);F.hidden=null;F.id=null}
export function follow(real,cut,me,eyes){
  if(!F.at)F.at=V(),F.from=V(),F.off=V();
  const id=pick(me),m=men[id];if(cut||!men[F.id]){F.u=1;F.id=id;F.turn=0;cut=true}
  else if(id!=F.id){F.id=id;F.u=0;F.from.copy(F.at)}
  // He looks where the ball is. With the ball at his feet he looks where he plays: to the goal, and a little to where he runs.
  const goal=id[0]=='A'?Math.PI/2:-Math.PI/2,d=far(m),ball=Math.atan2(B.p.x-m.x,B.p.z-m.z),ahead=goal+clamp(angle(m.yaw-goal),-1.8,1.8)*.55;
  const yaw=ahead+angle(ball-ahead)*smooth((d-1.4)/4),down=eyes?mix(-.32,Math.atan2(B.p.y-1.65,Math.max(d,4))*.6-.04,smooth((d-1.4)/4)):-.17;
  if(cut)F.yaw=yaw,F.pitch=down;
  else{const k=1-Math.exp(-real*4),w=eyes?2.6:1.6;F.yaw+=clamp(angle(yaw-F.yaw)*k,-w*real,w*real);F.pitch+=(down-F.pitch)*k}
  F.idle+=real;if(!F.held&&F.idle>1.5&&playing)F.turn*=Math.exp(-real*2.5);
  const a=F.yaw+F.turn,x=Math.sin(a),z=Math.cos(a),p=V();
  if(eyes){ // the eyes move with the head, without its fast shaking
    const h=m.bones.head.matrixWorld.elements,o=V(h[12]-m.x,h[13]+.09,h[14]-m.z);if(cut||F.u==0)F.off.copy(o);else F.off.lerp(o,1-Math.exp(-real*6));
    p.set(m.x+F.off.x+x*.1,Math.max(1.25,F.off.y),m.z+F.off.z+z*.1); // in a slide the picture does not go down to the grass
  }else p.set(m.x-x*5.4-z*.8,2.75,m.z-z*5.4+x*.8);
  F.u=Math.min(1,F.u+real/.7);F.at.lerpVectors(F.from,p,smooth(F.u));if(F.u==1)F.at.copy(p);
  const hide=eyes&&F.u>.75?m:null;if(hide!=F.hidden){show(F.hidden,true);show(hide,false);F.hidden=hide}
  const c=Math.cos(F.pitch),l=V(F.at.x+x*c*12,F.at.y+Math.sin(F.pitch)*12,F.at.z+z*c*12);
  moveCamera(F.at,l,eyes?60:44);
}
// Numbers above the other players who are not too far away.
export const named=m=>m.id!=F.id&&Math.hypot(m.x-F.at.x,m.z-F.at.z)<38;
