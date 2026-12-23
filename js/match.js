/* ---------- MATCH ENGINE ---------- */
const DIM={11:[105,68,7.32],9:[73,46,4.88],7:[55,37,3.66],5:[38,27,3]};
const FORMS={11:['4-3-3','4-4-2','4-2-3-1','3-5-2','5-3-2','4-5-1'],9:['3-3-2','3-2-3','2-4-2'],7:['2-3-1','3-2-1','2-2-2'],5:['1-2-1','2-1-1','1-1-2']};
const STYLES={balanced:['Balanced',.5,.5,.5,.4],possession:['Patient possession',.6,.7,.35,.1],press:['High press',1,.85,.7,.45],counter:['Deep and counter',.15,.1,.8,.8],direct:['Long and direct',.45,.4,.85,1],wing:['Attack the wings',.55,.55,.6,.45]};
const NUM=[1,3,5,4,2,6,8,10,11,9,7];
// Keeps formations fair at equal level, for each style: [stand higher (+) or deeper (-), stretch front to back, stretch side to side].
// Found by simulation. After any change to the engine, run: node tests/balance.js 1000 0 all
const SHAPE={
  balanced:{
    '4-3-3':[-0.006,1.001,1.063],'4-4-2':[-0.025,1.026,1.077],'4-2-3-1':[-0.032,0.942,0.938],'3-5-2':[0.027,0.908,1.072],'5-3-2':[0.015,0.934,0.926],'4-5-1':[-0.007,0.969,0.931],
    '3-3-2':[0.049,1.029,0.993],'3-2-3':[-0.022,1.005,1.023],'2-4-2':[-0.001,0.981,1.003],
    '2-3-1':[-0.044,1.054,1.031],'3-2-1':[0.043,0.989,1.003],'2-2-2':[-0.009,0.962,1.012],
    '1-2-1':[0.03,0.98,0.992],'2-1-1':[0.193,1.021,1.018],'1-1-2':[-0.166,0.951,0.988]},
  possession:{
    '4-3-3':[-0.058,1.047,1.176],'4-4-2':[-0.081,1.02,1.083],'4-2-3-1':[-0.071,0.941,1.007],'3-5-2':[-0.031,0.886,1.132],'5-3-2':[0.11,1.118,1.001],'4-5-1':[-0.036,0.932,1.078],
    '3-3-2':[0.051,1.015,0.99],'3-2-3':[-0.049,1.001,1.034],'2-4-2':[-0.043,1.009,0.997],
    '2-3-1':[-0.046,0.977,0.919],'3-2-1':[0.027,1.004,0.994],'2-2-2':[0.034,0.984,0.982],
    '1-2-1':[0.035,1.017,0.993],'2-1-1':[0.167,1.085,1.038],'1-1-2':[-0.129,0.82,0.984]},
  press:{
    '4-3-3':[-0.085,1.099,1.177],'4-4-2':[-0.12,0.965,0.98],'4-2-3-1':[-0.131,1.236,0.901],'3-5-2':[-0.111,0.871,1.042],'5-3-2':[-0.07,0.905,0.818],'4-5-1':[-0.029,0.935,1.122],
    '3-3-2':[0.026,0.978,0.988],'3-2-3':[-0.083,1,1.019],'2-4-2':[-0.035,0.988,1],
    '2-3-1':[-0.087,1.016,0.998],'3-2-1':[0.01,1.015,0.996],'2-2-2':[-0.012,0.946,0.962],
    '1-2-1':[-0.005,1.005,1],'2-1-1':[0.095,0.994,1],'1-1-2':[-0.205,0.968,0.993]},
  counter:{
    '4-3-3':[-0.09,1.013,1.056],'4-4-2':[-0.063,0.866,0.971],'4-2-3-1':[-0.137,1.157,0.911],'3-5-2':[-0.085,0.877,0.923],'5-3-2':[-0.066,0.877,0.999],'4-5-1':[0.008,0.986,0.985],
    '3-3-2':[-0.043,0.961,1.019],'3-2-3':[-0.075,1.028,0.991],'2-4-2':[-0.05,1.007,0.988],
    '2-3-1':[-0.048,1.039,1.02],'3-2-1':[-0.02,1.047,1.011],'2-2-2':[-0.095,1.014,1.005],
    '1-2-1':[-0.016,0.975,1.013],'2-1-1':[0.054,1.058,1.004],'1-1-2':[-0.188,1.001,0.971]},
  direct:{
    '4-3-3':[-0.13,0.828,1.039],'4-4-2':[-0.098,1.063,1.167],'4-2-3-1':[-0.136,0.939,0.851],'3-5-2':[-0.09,0.751,0.967],'5-3-2':[-0.075,0.768,1.099],'4-5-1':[-0.063,1.106,1.058],
    '3-3-2':[-0.08,0.99,1.033],'3-2-3':[-0.085,0.976,0.997],'2-4-2':[-0.094,1,1.007],
    '2-3-1':[-0.082,1.014,0.999],'3-2-1':[-0.029,1.037,1.01],'2-2-2':[-0.093,0.942,1.008],
    '1-2-1':[-0.058,1.027,1.019],'2-1-1':[0.012,0.954,1.052],'1-1-2':[-0.239,1.039,0.947]},
  wing:{
    '4-3-3':[-0.021,1.031,1.114],'4-4-2':[-0.062,1.059,1.107],'4-2-3-1':[-0.065,1.088,0.894],'3-5-2':[-0.054,0.951,1.048],'5-3-2':[0.073,0.874,0.992],'4-5-1':[-0.058,0.994,0.869],
    '3-3-2':[0.053,0.982,1.007],'3-2-3':[-0.019,1.03,1.035],'2-4-2':[-0.031,0.988,1.01],
    '2-3-1':[-0.074,0.99,1.004],'3-2-1':[0.003,0.979,0.997],'2-2-2':[-0.027,0.998,0.992],
    '1-2-1':[-0.014,1.018,1.011],'2-1-1':[0.126,0.968,1.017],'1-1-2':[-0.173,0.991,0.995]}};
const fpos=(f,style)=>{const a=f.split('-').map(Number),o=[[0,.5]];a.forEach((n,i)=>{for(let j=0;j<n;j++){const y=(j+.5)/n;o.push([.16+i*.76/(a.length-1),.5+(y-.5)*(n<4?.86:i?.74:1)])}});
  const[up,long,wide]=SHAPE[style]?.[f]||[0,1,1],mid=o.slice(1).reduce((t,p)=>t+p[0],0)/(o.length-1);
  o.forEach((p,i)=>{if(i){p[0]=mid+(p[0]-mid)*long+up;p[1]=.5+(p[1]-.5)*wide}});return o};
function newMatch(c){
  const[L,W,GW]=DIM[c.size],P=[];
  [[c.fa,c.sa],[c.fb,c.sb]].forEach(([f,s],t)=>fpos(f,s).forEach((p,i)=>P.push({t,i,n:c.size==11?NUM[i]:i+1,f:p,x:0,y:0,vx:0,vy:0,ph:R()*6,run:0,lock:0,sk:cl((t?c.lb:c.la)+(R()-.5)*2,1,11)})));
  G={c,L,W,GW,P,b:{x:L/2,y:W/2,z:0,vx:0,vy:0,vz:0,o:null,to:null,last:null,shot:0},sc:[0,0],clock:0,len:360,wait:0,hold:0,think:0,turn:0,half:0,done:false,st:{pos:[1,1],shots:[0,0],on:[0,0],pass:[0,0],ok:[0,0],win:[0,0]},msg:'Kick-off!',tip:0};
  if(c.sit=='down'){G.sc=[0,1];G.clock=260;G.half=1}if(c.sit=='up'){G.sc=[1,0];G.clock=280;G.half=1}
  kick(0,true);
}
// Keeps every exact pair of plans (formation and style) fair at equal level: how much better (+) or worse (-), in percent,
// the first plan's shots go in against the second. Order: planNo, first plan before second. The same plan on both sides needs nothing.
// Written by: node tools/fair.js     Check with: node tests/balance.js 100 0 plans
const FAIR={
  11:[-15,-14,-10,-33,-14,1,-15,-7,-1,-9,-17,6,-9,-10,-4,-5,-6,-6,-18,-16,9,10,-16,-5,-3,-12,-11,-20,-12,-1,-11,-22,-1,-11,-9,-8,10,-3,-11,15,6,11,9,3,-1,5,-2,1,2,5,-7,8,-4,8,16,18,6,7,2,-5,3,-2,-4,8,-3,-11,10,5,1,11,0,2,3,-4,8,16,-5,-6,14,2,5,6,9,7,6,2,7,19,25,-5,5,7,-2,6,-2,0,11,-1,-9,14,4,4,5,-10,21,18,21,31,23,-1,1,-3,-16,3,8,-18,25,24,28,26,33,18,17,-1,7,12,13,-6,10,-2,-8,26,15,-2,10,19,25,26,33,23,9,5,-6,-20,11,13,-19,40,31,16,19,50,30,46,-1,3,12,16,4,23,8,2,50,31,12,9,-2,10,10,0,-5,7,-5,-2,3,3,2,9,2,1,16,18,4,7,6,-1,4,-6,4,7,-4,-12,6,-1,1,-9,-14,-7,-9,-19,1,-6,0,-1,0,-9,-4,-12,-19,-4,-1,-5,-3,3,-24,-18,-31,-10,-3,-5,-29,4,-1,-5,-4,-12,-8,2,3,-4,-7,6,6,-5,3,-4,7,-2,6,3,9,0,-8,-17,-27,-7,3,3,-11,17,12,-2,1,-1,3,5,0,-4,26,20,0,34,22,17,5,9,14,14,3,9,-15,-27,-3,8,12,4,17,19,1,5,-6,-4,0,-9,-10,-12,-13,7,6,6,-2,7,3,4,-9,-12,-15,-17,-2,-10,-8,-18,6,2,-13,-7,6,9,1,-4,3,4,7,12,13,2,17,11,8,3,-12,-15,-21,1,9,-2,-10,10,8,-3,10,3,2,13,8,3,28,7,7,12,19,9,9,8,-13,-7,-9,8,12,-1,-7,21,27,4,-21,-35,-1,-1,-23,10,-2,-13,2,10,0,-7,-10,-2,-5,-7,-3,-3,0,4,12,6,-6,-19,8,7,-5,1,4,-11,-7,9,8,-3,1,11,-12,0,4,5,8,12,20,16,8,14,8,23,11,11,-14,8,18,3,15,-5,12,5,0,11,9,5,6,15,14,-2,-1,-14,15,6,-18,0,4,-7,4,-3,-10,-1,-7,-7,5,6,3,20,12,-4,-10,20,7,-23,4,5,-8,9,-4,-10,-1,-8,6,7,1,4,14,10,-6,11,13,-13,6,22,-2,3,-7,0,8,4,-1,9,4,10,24,14,1,-13,-35,-2,-1,-21,-1,0,-33,-20,-34,-12,-1,-8,-27,-9,-5,-10,-16,-7,4,5,8,-1,-22,-24,-28,-5,9,3,-13,9,14,0,-6,-2,-1,25,22,13,-19,-29,15,34,23,19,21,21,0,9,-4,0,-6,-4,-15,-15,-7,-7,-4,-11,14,2,-5,-7,-5,-4,-12,-24,-21,-12,-4,-12,-12,12,8,-19,11,3,-10,-20,-18,0,23,5,0,19,24,9,-9,-10,-21,-25,-6,4,-1,-22,1,-2,0,8,3,-2,19,-17,-11,-8,6,3,-28,-13,-16,3,15,11,4,12,8,0,-4,9,-4,1,-9,25,11,-6,10,6,1,-2,34,21,-4,-3,-8,-19,3,-11,-10,-2,-3,8,-1,-2,-1,9,8,-1,12,6,-2,-4,-16,-11],
  9:[1,3,-9,-13,4,0,-6,-9,-5,-7,-6,-2,-4,-3,-6,-3,-8,5,-5,-4,4,4,2,2,8,9,-2,0,-5,-3,-5,-3,-5,-7,-6,0,9,2,5,8,13,-3,1,-4,-3,-2,-3,-3,2,3,-3,-9,-13,-5,-6,-12,11,-2,5,1,6,4,3,-2,-10,-15,-7,-5,-11,14,4,5,0,3,7,8,4,6,13,13,-1,4,0,5,1,3,-2,-3,-4,-4,-1,-7,1,-10,-11,14,15,-5,0,0,3,-5,10,0,-4,23,24,4,1,1,-5,18,3,0,22,21,6,1,-7,10,-3,-1,22,20,2,-8,5,-4,-3,19,25,0,10,0,-2,18,19,2,-2,-5,-4,-8,-5,3,-2,1,-2,-7,-5,-5,-1,7,9],
  7:[4,1,1,0,-3,1,-2,-1,-5,-4,-1,4,5,4,-9,-6,-1,0,2,3,-2,1,0,5,-5,-3,-5,9,7,11,-8,3,4,0,-1,-6,-2,-6,0,-8,-5,-5,6,8,15,-15,-8,4,0,-1,-6,-7,-7,-8,-7,-11,1,-2,-1,-7,-8,-8,-3,-3,-9,-8,-2,-5,-12,3,-1,-2,-14,-7,-3,4,2,5,-7,-2,0,-3,5,9,-16,-11,2,-4,1,-4,-2,-5,-2,-2,1,-2,-2,-2,9,-3,3,1,3,2,10,3,5,-3,0,1,-2,-4,-2,1,-2,1,-4,2,0,0,-3,-2,-5,-4,0,-3,-2,-2,-3,-9,-6,-2,7,5,9,3,6,7,6,5,5,10,-5,4,0,4,-10,-7,-6,-9,8,2,-7],
  5:[7,3,-12,-10,-9,2,-3,-4,-9,-6,-8,1,2,2,2,5,2,-4,-10,-11,-12,-4,-7,-10,-15,-12,-8,1,5,-1,5,8,0,-13,-15,-13,-4,-9,-8,-12,-10,-8,-5,-3,-5,-2,2,-5,3,7,11,10,13,4,3,9,-9,1,-3,-6,-2,-4,4,8,10,13,2,2,7,-17,-3,-8,-5,-6,-5,5,1,3,-9,-9,1,-1,7,0,5,6,0,0,2,-6,-7,-2,7,-8,-10,6,12,-17,0,-9,-7,-4,4,3,-4,0,3,-13,-6,-6,-1,11,17,13,9,17,8,-6,8,22,29,21,18,13,20,7,13,30,23,8,6,23,14,17,11,7,15,3,-1,-5,7,3,-1,-4,6,1,3,13,8,9,-6,-8,-3]};
const planNo=(size,f,s)=>{const a=FORMS[size].indexOf(f),b=Object.keys(STYLES).indexOf(s);return a<0||b<0?-1:a*6+b};
function fair(size,a,b){if(a<0||b<0||a==b)return 0;if(a>b)return-fair(size,b,a);const n=FORMS[size].length*6;return(FAIR[size]?.[a*(2*n-a-1)/2+b-a-1]||0)/100}
const edge=t=>{const c=G.c,e=fair(c.size,planNo(c.size,c.fa,c.sa),planNo(c.size,c.fb,c.sb));return t?-e:e};
const sty=t=>STYLES[t?G.c.sb:G.c.sa]||STYLES.balanced;
const dirX=(t,x)=>t?G.L-x:x;
function home(p,poss){
  const{L,W,b}=G,s=sty(p.t),bx=dirX(p.t,b.x);
  if(!p.i){const gx=cl(2+bx*.09,2,L*.16);return[dirX(p.t,gx),W/2+(b.y-W/2)*.22]}
  let u=L*(.07+p.f[0]*.6)+(bx-L/2)*.62+(poss?L*(.09+(s[4]>.6?G.c.size>9?.1:.06:0)):-L*.05)+(s[2]-.5)*L*(poss?.03:.12); // with the ball, deep and direct teams move up quickly, or they would never have a chance
  const wid=poss?(G.c[p.t?'sb':'sa']=='wing'?1.02:.9):.66;
  let y=W/2+(p.f[1]-.5)*W*wid+(b.y-W/2)*(poss?.14:.42);
  if(poss&&p.run>0)u+=L*.16;
  if(poss){let d=-1e9,m=-1e9;for(const q of G.P)if(q.t!=p.t){const x=dirX(p.t,q.x);if(x>m){d=m;m=x}else if(x>d)d=x}/* d: second-last defender, for offside */u=Math.min(u,Math.max(d,bx,L/2)-.6)}
  return[dirX(p.t,cl(u,3,L-4)),cl(y,2,W-2)];
}
function kick(t,all){const{L,W,b}=G;G.P.forEach(p=>{if(p.i){p.x=dirX(p.t,Math.min(L*(.07+p.f[0]*.44),L/2-1));p.y=W/2+(p.f[1]-.5)*W*.86}else{p.x=dirX(p.t,3);p.y=W/2}p.vx=p.vy=0});
  Object.assign(b,{x:L/2,y:W/2,z:0,vx:0,vy:0,vz:0,shot:0,to:null});const s=G.P.filter(p=>p.t==t).sort((a,b)=>b.f[0]-a.f[0]||Math.abs(a.f[1]-.5)-Math.abs(b.f[1]-.5))[0];s.x=L/2;s.y=W/2;own(s);G.wait=.8;G.safe=1.2}
function own(p){const b=G.b;if(b.o==null&&b.last&&b.last.t==p.t&&b.last!=p&&b.isPass)G.st.ok[p.t]++;if(G.poss!=null&&G.poss!=p.t){G.st.win[p.t]++;G.turn=5}
  b.o=p;b.last=p;b.to=null;b.shot=0;b.isPass=0;b.z=0;b.vx=b.vy=b.vz=0;G.poss=p.t;G.hold=0;G.think=.3}
const segD=(a,m,q)=>{const dx=m.x-a.x,dy=m.y-a.y,l=dx*dx+dy*dy||1,k=cl(((q.x-a.x)*dx+(q.y-a.y)*dy)/l,0,1);return hyp(q.x-a.x-k*dx,q.y-a.y-k*dy)+k*.8};
const near=(o,f)=>{let m=null,d=1e9;for(const q of G.P)if(f(q)){const x=q.x-o.x,y=q.y-o.y,e=x*x+y*y;if(e<d){d=e;m=q}}return[m,Math.sqrt(d)]};
// The two outfield players of team t nearest to a point.
const nearest2=(t,x,y)=>{let a=null,b=null,da=1e9,db=1e9;for(const p of G.P)if(p.t==t&&p.i){const u=p.x-x,v=p.y-y,e=u*u+v*v;if(e<da){b=a;db=da;a=p;da=e}else if(e<db){b=p;db=e}}return[a,b]};
function launch(p,tx,ty,v,vz,lock=.45){const b=G.b,d=hyp(tx-p.x,ty-p.y)||1;b.o=null;b.x=p.x+(tx-p.x)/d*.7;b.y=p.y+(ty-p.y)/d*.7;b.vx=(tx-p.x)/d*v;b.vy=(ty-p.y)/d*v;b.vz=vz;b.z=.1;b.last=p;p.lock=lock}
function decide(p){
  const{L,W,b,st}=G,s=sty(p.t),gx=dirX(p.t,L),gd=hyp(gx-p.x,W/2-p.y),[,pr]=near(p,q=>q.t!=p.t),ang=Math.abs(W/2-p.y)/(Math.abs(gx-p.x)+1);
  if(p.i&&gd<L*.36&&ang<1.5&&R()<Math.min(.6,.6*((.36-gd/L)/.24)**2.5)/* likely when close, rare from far */){
    st.shots[p.t]++;const e=(R()+R()+R()-1.5)*(12.5-p.sk)*.07*gd/3.4,side=R()<.5?-1:1;
    launch(p,gx,W/2+side*(G.GW/2-.7)+e,24,1+R()*4.5+Math.max(0,R()-.75)*12);b.shot=1;b.isPass=0;G.msg=`${tn(p.t)} number ${p.n} shoots!`;return}
  let best=null,bs=-1e9;
  for(const m of G.P){if(m.t!=p.t||m==p||(!m.i&&pr>4))continue;const d=hyp(m.x-p.x,m.y-p.y);if(d<4||d>L*.5)continue;
    let lane=9,open=9;for(const q of G.P)if(q.t!=p.t){lane=Math.min(lane,segD(p,m,q));open=Math.min(open,hyp(q.x-m.x,q.y-m.y))}
    const pg=dirX(p.t,m.x)-dirX(p.t,p.x);let sc=Math.min(open,8)*.45+Math.min(lane,4)*1.3+pg*(.07+s[4]*.13)-Math.abs(d-L*.13)*.06*(1-s[4]*.6)+(R()-.5)*(12-p.sk)*.35+(m.run>0?1.5:0)-(m.i?0:4);
    if(sc>bs){bs=sc;best=m;best._l=lane}}
  const quick=.5+(1-s[3])*1.5;
  if(best&&(pr<2.6||G.hold>quick||bs>10||!p.i&&G.hold>.6)){
    const d=hyp(best.x-p.x,best.y-p.y),e=(R()+R()-1)*(12-p.sk)*.022*d,loft=d>L*.27||best._l<1.4&&d>12,v=loft?13+d*.22:8+d*.5,T=d/v;
    const lx=best.x+best.vx*T*.8,ly=best.y+best.vy*T*.8,a=Math.atan2(ly-p.y,lx-p.x);
    launch(p,cl(lx-Math.sin(a)*e,1,L-1),cl(ly+Math.cos(a)*e,1,W-1),v,loft?4.9*T:0);b.to=best;b.isPass=1;st.pass[p.t]++}
}
const tn=t=>t?'Blue':'Yellow';
function restart(t,x,y,msg){const b=G.b;b.x=cl(x,.5,G.L-.5);b.y=cl(y,.5,G.W-.5);b.o=null;b.isPass=0;const gk=msg=='Goal kick';const[p]=near(b,q=>q.t==t&&(gk?!q.i:q.i));p.x=b.x;p.y=b.y;own(p);G.wait=.5;G.safe=1.4;G.msg=`${msg}, ${tn(t)}`}
function step(dt){
  const{L,W,b,P,st}=G;if(G.done)return;
  if(G.wait>0){G.wait-=dt;if(G.wait<=0&&G.ko!=null){kick(G.ko);G.ko=null}return}
  G.clock+=dt;G.turn-=dt;G.safe-=dt;
  if(!G.half&&G.clock>=G.len/2){G.half=1;kick(1);G.msg='Second half';return}
  if(G.clock>=G.len){G.done=true;G.msg=`Full time. Yellow ${G.sc[0]}, Blue ${G.sc[1]}.`;advise();return}
  const poss=b.o?b.o.t:b.last?b.last.t:0;st.pos[poss]+=dt;
  const chase=[[],[]],ax=b.x+b.vx*.45,ay=b.y+b.vy*.45;
  for(const t of[0,1]){const c=nearest2(t,ax,ay),s=sty(t);
    if(b.o){if(b.o.t!=t){const deep=dirX(t,b.x)>L*(.45+s[1]*.6);chase[t]=deep&&G.turn<=0?[]:c.slice(0,s[1]>.8||G.turn>0&&s[1]>.5?2:1)}}else chase[t]=c.slice(0,1)}
  for(const p of P){
    p.lock-=dt;p.run-=dt;const ps=p.t==poss,s=sty(p.t);let tx,ty,sp=5.2;
    if(ps&&p.i&&p!=b.o&&p.run<-3&&R()<dt*(.05+p.f[0]*.22))p.run=2.2;
    if(b.o==p){const gx=dirX(p.t,L),[q,d]=near(p,q=>q.t!=p.t);tx=gx;ty=p.y+(W/2-p.y)*(dirX(p.t,p.x)>L*.7?.7:.1);
      if(q&&d<5){const a=(p.y-q.y>=0?1:-1);ty+=a*(5-d)*2.4}ty=cl(ty,2,W-2);sp=p.i?4.9+p.sk*.09:0}
    else if(!b.o&&b.to==p){tx=ax;ty=ay;sp=7.4}
    else if(chase[p.t].includes(p)){tx=b.o?b.o.x+b.o.vx*.35:ax;ty=b.o?b.o.y+b.o.vy*.35:ay;sp=6.3+p.sk*.09+s[1]*.3}
    else{[tx,ty]=home(p,ps);if(!ps&&p.i){const[q,d]=near({x:tx,y:ty},q=>q.t!=p.t&&q.i);if(q&&d<7){tx+=(q.x+dirX(p.t,0)*0-tx)*.35+(p.t?.5:-.5);ty+=(q.y-ty)*.45}}
      if(!p.i&&!ps&&b.shot){tx=dirX(p.t,1.2);ty=cl(b.y+b.vy*Math.abs((b.x-p.x)/(b.vx||1)),W/2-G.GW/2,W/2+G.GW/2);sp=5.5}else if(hyp(tx-p.x,ty-p.y)>8||p.run>0)sp=6.8}
    const dx=tx-p.x,dy=ty-p.y,d=hyp(dx,dy),v=Math.min(sp,d*2.2),k=1-Math.exp(-dt*5);
    p.vx+=((d?dx/d*v:0)-p.vx)*k;p.vy+=((d?dy/d*v:0)-p.vy)*k;p.x+=p.vx*dt;p.y+=p.vy*dt;p.ph+=hyp(p.vx,p.vy)*dt*2.1}
  if(b.o){const p=b.o,v=hyp(p.vx,p.vy)||1;b.x=p.x+p.vx/v*.7;b.y=p.y+p.vy/v*.7+.15;G.hold+=dt;
    if(G.safe<=0&&p.i){const[q,d]=near(p,q=>q.t!=p.t&&q.lock<=0);if(d<1.5&&R()<dt*(.95+(q.sk-p.sk)*.13)){p.lock=.9;own(q);return}}
    if((G.think-=dt)<=0){G.think=.22;decide(p)}
  }else{
    b.x+=b.vx*dt;b.y+=b.vy*dt;b.z+=b.vz*dt;if(b.z>0)b.vz-=9.8*dt;else{b.z=0;if(b.vz<-2)b.vz*=-.4;else b.vz=0;const f=Math.exp(-dt*(b.shot?.15:.5));b.vx*=f;b.vy*=f}
    if(b.x<0||b.x>L){const t=b.x>L?0:1,gk=P.find(p=>p.t!=t&&!p.i);
      if(b.last.t==t&&Math.abs(b.y-W/2)<G.GW/2&&b.z<2.44){if(b.shot)st.on[t]++;
        if(R()<cl(.86-Math.abs(gk.y-b.y)*.17+(gk.sk-b.last.sk)*.03-edge(t),.08,.92)){own(gk);gk.x=dirX(gk.t,1.5);G.safe=1.5;G.msg=`Saved by the ${tn(1-t)} goalkeeper!`}
        else{G.sc[t]++;G.msg=`GOAL! ${tn(t)} number ${b.last.n} scores.`;b.vx*=.1;b.vy*=.1;G.wait=2.4;G.ko=1-t}return}
      if(b.last.t==t)restart(1-t,dirX(1-t,L*.05),W/2,'Goal kick');else restart(t,b.x,b.y<W/2?0:W,'Corner');return}
    if(b.y<0||b.y>W){restart(1-b.last.t,b.x,b.y,'Throw-in');return}
    if(b.z<1.7)for(const p of P){if(p.lock>0)continue;const d=hyp(p.x-b.x,p.y-b.y);if(d<(p.i?1.15:1.7)){const v=hyp(b.vx,b.vy);if(b.shot?R()<(p.t!=b.last.t?.12:0):p.t==b.last.t||v<13||R()<.3){own(p);break}else p.lock=.25}}
  }
  if(G.clock-G.tip>45){G.tip=G.clock;advise()}
}
function advise(){
  const s=G.st,p=s.pos[0]/(s.pos[0]+s.pos[1]),a=[],min=Math.floor(G.clock/G.len*90);
  if(G.done)a.push(G.sc[0]>G.sc[1]?'A good win. Now ask why it worked.':G.sc[0]<G.sc[1]?'Defeat teaches most. Change one thing and replay it.':'Level match. One brave change could have decided it.');
  if(p<.42)a.push(`You have only ${Math.round(p*100)}% of the ball. Either add a midfielder, or accept it and play deep and counter.`);
  if(s.pass[0]>12&&s.ok[0]/s.pass[0]<.62)a.push('Many passes are lost. Try patient possession with shorter distances.');
  if(s.shots[1]>s.shots[0]+3)a.push('They shoot too often. Use a five-player defence or a deeper style to protect the middle.');
  if(p>.55&&s.shots[0]<=s.shots[1])a.push('You have the ball but not the chances. Attack the wings to stretch them.');
  if(!G.done&&min>70&&G.sc[0]<G.sc[1])a.push('Time is short. Press high and add a forward, but expect counter-attacks.');
  if(!G.done&&min>70&&G.sc[0]>G.sc[1])a.push('You lead. Stay compact and make them play in front of you.');
  $('advice').hidden=false;$('advice').textContent=`${min}′  `+(a.length?a.slice(0,3).join(' '):'The match is balanced. Keep the shape and wait for their mistake.');
}
