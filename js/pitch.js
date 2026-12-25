/* ---------- DRAWING ---------- */
const cv=$('cv'),g=cv.getContext('2d');let cw=0,ch=0,cam=52,crowd=null;
// How many dots of the screen a canvas covers, exactly. One dot of the picture for each of them, so that the drawing and 3D are always sharp.
function dotsOf(c){const r=c.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,4),n=(a,b)=>Math.max(1,Math.round(b*d)-Math.round(a*d));return[n(r.left,r.right),n(r.top,r.bottom)]}
function sharp(){const r=cv.getBoundingClientRect();if(!r.width)return;cw=r.width;ch=r.height;[cv.width,cv.height]=dotsOf(cv);g.setTransform(cv.width/cw,0,0,cv.height/ch,0,0);crowd=null;draw()}
const roObj=new ResizeObserver(sharp);roObj.observe(cv);addEventListener('resize',()=>{if(cw&&cv.width!=dotsOf(cv)[0])sharp()});
let L=105,W=68,GW=7.32,ppm=8,zoomed=null; // zoomed: a small exercise is seen from close by, {x,y,vis,H}: its middle, and how many metres fit in the picture
function pr(x,y){if(zoomed&&board){const s=Math.min((cw-20)/zoomed.vis,(ch-14)/zoomed.H);return[cw/2+(x-zoomed.x)*s,ch/2+(y-zoomed.y)*s,s]}if(board){const s=Math.min((cw-20)/(L+4),(ch-14)/(W+2));return[cw/2+(x-L/2)*s,ch/2+(y-W/2)*s,s]}
  const k=1/(1+(1-(zoomed?(y-zoomed.y)/zoomed.H+.5:y/W))*.62),k0=1/1.62;return[cw/2+(x-cam)*ppm*k,ch*(.23+.72*(k-k0)/(1-k0)),ppm*k]}
function path(pts,fill,stroke,w){g.beginPath();pts.forEach((p,i)=>{const q=pr(...p);i?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1])});if(fill){g.fillStyle=fill;g.fill()}if(stroke){g.strokeStyle=stroke;g.lineWidth=w||1.6;g.stroke()}}
const arc=(x,y,r,a,b)=>Array.from({length:97},(_,i)=>{const t=a+(b-a)*i/96;return[x+Math.cos(t)*r,y+Math.sin(t)*r]});
function drawCrowd(){const c=document.createElement('canvas');c.width=2700;c.height=240;const h=c.getContext('2d');h.scale(3,3);h.fillStyle='#12241b';h.fillRect(0,0,900,80);const col=['#ffd21f','#2857d9','#e8e2d4','#c7462f','#7a8c80','#33463b'];for(let y=6;y<80;y+=8)for(let x=(y%16)/2;x<900;x+=8){h.fillStyle=col[(R()*R()*0+R()*6)|0];h.globalAlpha=.55+y/200;h.beginPath();h.arc(x+R()*2,y+R()*2,2.7,0,7);h.fill()}return c}
function pitch(){
  g.fillStyle='#2b8a3e';g.fillRect(0,0,cw,ch);
  if(!board){crowd??=drawCrowd();const h=ch*.155,o=((cam*2.2)%900+900)%900;for(let x=-o;x<cw;x+=900)g.drawImage(crowd,x,0,900,h);
    g.fillStyle='#f4f1e6';g.fillRect(0,h,cw,ch*.05);g.fillStyle='#0b4f2a';g.font=`700 ${ch*.036}px "Barlow Condensed",sans-serif`;g.textBaseline='middle';g.textAlign='center';const gap=ch*.36;for(let i=-9;i<26;i++){const x=cw/2+i*gap-cam*ppm*.6;if(x<-gap||x>cw+gap)continue;g.fillText(['PASS AND MOVE','LOOK UP','PLAY TOGETHER'][(i+9)%3],x,h+ch*.027)}}
  if(zoomed){ // a training ground: stripes of 2 metres, no lines of a pitch that would not be true
    const y0=zoomed.y-zoomed.H*.5,y1=zoomed.y+zoomed.H*.6,x0=zoomed.x-zoomed.vis*1.2,n=Math.ceil(zoomed.vis*1.2);for(let i=0;i<n;i++)path([[x0+i*2,y0],[x0+i*2+2,y0],[x0+i*2+2,y1],[x0+i*2,y1]],i%2?'#3a9d4c':'#33924a');return}
  const n=Math.round(L/5.25);for(let i=0;i<n;i++)path([[i*L/n,0],[(i+1)*L/n,0],[(i+1)*L/n,W],[i*L/n,W]],i%2?'#3a9d4c':'#33924a');
  const w='rgba(255,255,255,.88)',s=W/68;path([[0,0],[L,0],[L,W],[0,W],[0,0]],0,w);path([[L/2,0],[L/2,W]],0,w);path(arc(L/2,W/2,9.15*s,0,6.2832),0,w);
  for(const t of[0,1]){const X=x=>t?L-x:x,b=(d,h)=>path([[X(0),W/2-h],[X(d),W/2-h],[X(d),W/2+h],[X(0),W/2+h]],0,w);b(16.5*s,20.16*s);b(5.5*s,9.16*s);
    path(arc(X(11*s),W/2,9.15*s,t?Math.PI-.925:-.925,t?Math.PI+.925:.925),0,w);
    const a=pr(X(0),W/2-GW/2),c=pr(X(0),W/2+GW/2),a2=pr(X(-1.8),W/2-GW/2),c2=pr(X(-1.8),W/2+GW/2),up=q=>board?0:q[2]*2.55;
    g.strokeStyle='rgba(255,255,255,.4)';g.lineWidth=1;g.beginPath();for(let i=0;i<=6;i++){const m=(p,q)=>[p[0]+(q[0]-p[0])*i/6,p[1]+(q[1]-p[1])*i/6-(up(p)+(up(q)-up(p))*i/6)];const p=m(a,c),q=m(a2,c2);g.moveTo(...p);g.lineTo(...q);if(!board)g.lineTo(q[0],a2[1]+(c2[1]-a2[1])*i/6)}g.stroke();
    g.strokeStyle='#fff';g.lineWidth=2.6;g.beginPath();g.moveTo(a[0],a[1]);g.lineTo(a[0],a[1]-up(a));g.lineTo(c[0],c[1]-up(c));g.lineTo(c[0],c[1]);g.stroke()}
}
const KIT=[['#ffd21f','#17181a','#17181a'],['#2857d9','#fff','#fff']],GKK=[['#e2502f','#17181a','#fff'],['#b6e04a','#17181a','#17181a']],SKIN=['#6b4226','#8d5a35','#c68c5f','#e3b58c','#4f2f1c'];
// The goalkeeper dives in the drawing too. How far (0 to 1, with the direction along the goal line), or 0.
function dives(p,b,M){
  if(p.i)return 0;let w=0,way=0;
  if(M){ // the shot is on its way to his goal
    const left=b.shot&&!b.o&&b.last&&b.last.t!=p.t&&b.vx*(p.x-L/2)>0?((p.t?L:0)-b.x)/b.vx:9,y=b.y+b.vy*left;
    if(left<.5&&Math.abs(y-W/2)<GW/2+1){w=cl((.5-left)/.35,0,1);way=y>p.y?1:-1;p.fell={at:performance.now(),way,w}}
    else if(p.fell){const u=(performance.now()-p.fell.at)/1000;w=p.fell.w*cl((1-u)/.45,0,1);way=p.fell.way;if(u>1)p.fell=null}
  }else{
    const f=scene.frames[scene.k],from=f.from.ball,to=f.ball,u=cl(scene.t/f.sec,0,1)/.75;if(typeof from!='string'||from[0]==p.id[0])return 0;
    const a=bpos(from,f.from.pos),c=bpos(to,f.pos),goal=Array.isArray(to)&&(to[0]>=98||to[0]<=2)&&Math.abs(to[1]-50)<5.3,save=to==p.id&&hyp((a[0]-c[0])*1.05,(a[1]-c[1])*.68)<22;
    if(goal||save){way=(goal?c[1]*W/100>p.y:a[1]>c[1])?1:-1;w=cl((u-.5)/.35,0,1)*(1-cl((scene.t-f.sec-.7)/.5,0,1))}
  }
  return w*w*(3-2*w)*way;
}
// The ball as a viewer should see it. After a miss it flies on past the goal before play goes on, and after a save it comes into the goalkeeper's hands.
function shownBall(G){
  const b=G.b,f=G.fly,c=G.caught;
  if(f&&G.wait>0){const u=f.wait-G.wait,w=(1-Math.exp(-u*3))/3,x=f.x+f.vx*w;let y=f.y+f.vy*w,z=Math.max(0,f.z+(f.z>0||f.vz>0?f.vz*u-4.9*u*u:0));if(x<0||x>G.L){[y,z]=outside(y-G.W/2,z,f.y-G.W/2,f.z);y+=G.W/2}return{...b,o:null,shot:0,x,y,z}}
  if(c&&b.o&&!b.o.i){const u=(G.clock-c.clock)/.4;if(u>=0&&u<1){const w=u*u*(3-2*u);return{...b,x:c.x+(b.x-c.x)*w,y:c.y+(b.y-c.y)*w,z:c.z+(.5-c.z)*w}}}
  return b;
}
const tall=()=>zoomed?1.95:L<60?2.4:cw<700?4:3.4; // on the whole pitch players are drawn bigger than they are, so they can be seen on a phone
function man(p,x,y,hold,dive=0){
  if(dive&&!board){ // the same player, turned on his side and in the air
    const[sx,sy,s]=pr(x,y+dive*1.1),h=s*tall(),a=Math.abs(dive),out=p.t?-1:1;g.fillStyle='rgba(5,40,15,.35)';g.beginPath();g.ellipse(sx+out*h*.4*a,sy,h*.5,h*.1,0,0,7);g.fill();
    g.save();g.translate(sx,sy-h*.2*a);g.rotate(out*1.25*a);g.translate(-sx,-sy);g.strokeStyle=SKIN[(p.n*7+p.t*3)%5];g.lineCap='round';g.lineWidth=h*.07;for(const d of[1,-1]){g.beginPath();g.moveTo(sx+d*h*.13,sy-h*.76);g.lineTo(sx+d*h*.08,sy-h*1.13);g.stroke()}man.air=true;man(p,x,y+dive*1.1,false);man.air=false;g.restore();return}
  const[sx,sy,s]=pr(x,y),k=p.i?KIT[p.t]:GKK[p.t];
  if(board){const r=cl(s*1.9,7.5,17);g.beginPath();g.arc(sx,sy,r,0,7);g.fillStyle=k[0];g.fill();g.lineWidth=hold?3:1.2;g.strokeStyle=hold?'#fff':'#0008';g.stroke();g.fillStyle=k[2];g.font=`700 ${r*1.25}px "Barlow Condensed",sans-serif`;g.textAlign='center';g.textBaseline='middle';g.fillText(p.n,sx,sy+1);return}
  const h=s*tall(),v=hyp(p.vx,p.vy),sw=Math.sin(p.ph)*cl(v/6,0,1),lean=cl(p.vx/9,-.8,.8)*h*.1,sk=SKIN[(p.n*7+p.t*3)%5];
  if(!man.air){g.fillStyle='rgba(5,40,15,.35)';g.beginPath();g.ellipse(sx+h*.16,sy,h*.3,h*.085,0,0,7);g.fill()}
  if(hold){g.strokeStyle='#fff';g.lineWidth=2;g.beginPath();g.ellipse(sx,sy,h*.34,h*.12,0,0,7);g.stroke()}
  // fx, fy: where the body looks on the screen. From the side the shoulders are narrow and the steps are long; from the front it is the other way round.
  const a=p.face??(p.t?Math.PI:0),fx=Math.cos(a),fy=Math.sin(a),wide=.5+.5*Math.abs(fy),X=(o,n)=>sx+(-fy*o+fx*n)*h,hipX=d=>X(d*.055,0);
  g.lineCap='round';for(const d of fy>0?[1,-1]:[-1,1]){const n=d*sw*.25,fX=X(d*(.035+.05*(1-Math.abs(sw))),n),fY=sy+(fx*d*.05+fy*n*.4)*h-Math.max(0,d*sw)*h*.08,kx=(hipX(d)+fX)/2+fx*h*.045*Math.abs(sw),ky=(sy-h*.42+fY)/2;g.strokeStyle=sk;g.lineWidth=h*.085;g.beginPath();g.moveTo(hipX(d),sy-h*.42);g.lineTo(kx,ky);g.stroke();g.strokeStyle=k[0];g.beginPath();g.moveTo(kx,ky);g.lineTo(fX,fY-h*.03);g.stroke();g.strokeStyle='#15171a';g.lineWidth=h*.06;g.beginPath();g.moveTo(fX,fY-h*.015);g.lineTo(fX+fx*h*.075,fY-h*.015+fy*h*.03);g.stroke()}
  const hw=h*.125*(.7+.3*Math.abs(fy)),tx=sx+lean,tw=h*.18*wide,arm=d=>{const n=-d*sw*.13;g.strokeStyle=sk;g.lineWidth=h*.065;g.beginPath();g.moveTo(tx-fy*d*h*.15,sy-h*.75);g.lineTo(tx+(-fy*d*.2+fx*n)*h,sy-h*.62+fx*d*h*.02);g.lineTo(tx+(-fy*d*.19+fx*(n*1.7+.05))*h,sy-h*.53+fy*n*h*.3);g.stroke()},far=fx>0?-1:1;
  g.fillStyle=k[1]=='#fff'?'#fff':'#17181a';g.fillRect(sx-hw,sy-h*.5,hw*2,h*.14);if(!man.air)arm(far);
  g.fillStyle=k[0];g.beginPath();g.moveTo(sx-hw,sy-h*.45);g.lineTo(tx-tw,sy-h*.8);g.lineTo(tx+tw,sy-h*.8);g.lineTo(sx+hw,sy-h*.45);g.fill();
  g.fillStyle='rgba(0,0,0,.13)';g.beginPath();g.moveTo(sx-fx*hw*.2,sy-h*.45);g.lineTo(tx-fx*tw*.2,sy-h*.8);g.lineTo(tx-(fx<0?-1:1)*tw,sy-h*.8);g.lineTo(sx-(fx<0?-1:1)*hw,sy-h*.45);g.fill();
  const hx=tx+lean*.3+fx*h*.02;g.fillStyle='#1a1310';g.beginPath();g.arc(hx-fx*h*.018,sy-h*.905,h*.088,0,7);g.fill();if(fy>-.75){g.fillStyle=sk;g.beginPath();g.ellipse(hx+fx*h*.028,sy-h*.875,h*.07*(.72+.28*Math.abs(fy)),h*.068,0,0,7);g.fill()}if(!man.air)arm(-far);
  if(h>20){g.fillStyle=k[2];g.font=`700 ${h*.25}px "Barlow Condensed",sans-serif`;g.textAlign='center';g.textBaseline='middle';g.save();g.translate((sx+tx)/2-fx*h*.03,sy-h*.62);g.scale(.55+.45*Math.abs(fy),1);g.fillText(p.n,0,0);g.restore()}
}
function youTag(p){const[x,y,s]=pr(p.x,p.y),h=board?cl(s*1.9,7.5,17)+6:s*tall()+4,f=cl(s*1.7,11,18);g.font=`700 ${f}px "Barlow Condensed",sans-serif`;g.textAlign='center';g.textBaseline='middle';const w=g.measureText('YOU').width/2+5;g.fillStyle='#fff';g.fillRect(x-w,y-h-f*1.15,w*2,f*1.15);g.fillStyle='#14201a';g.fillText('YOU',x,y-h-f*.55)}
function ballD(x,y,z){const[sx,sy,s]=pr(x,y),r=Math.max(3.2,s*(zoomed?.15:L<60?.24:.34));g.fillStyle='rgba(5,40,15,.45)';g.beginPath();g.ellipse(sx+2,sy,r,r*.45,0,0,7);g.fill();const y2=sy-r*.8-(board?z*s*.4:z*s);g.fillStyle='#fff';g.beginPath();g.arc(sx,y2,r,0,7);g.fill();g.lineWidth=1;g.strokeStyle='#222';g.stroke();g.fillStyle='#222';g.beginPath();g.arc(sx,y2,r*.38,0,7);g.fill()}
function arrow(a,b,dash,col){const p=pr(...a),q=pr(...b);if(hyp(p[0]-q[0],p[1]-q[1])<12)return;const an=Math.atan2(q[1]-p[1],q[0]-p[0]);g.strokeStyle=g.fillStyle=col;g.lineWidth=2.6;g.setLineDash(dash?[7,6]:[]);g.beginPath();g.moveTo(p[0],p[1]);g.lineTo(q[0],q[1]);g.stroke();g.setLineDash([]);g.beginPath();g.moveTo(q[0]+Math.cos(an)*4,q[1]+Math.sin(an)*4);for(const d of[2.6,-2.6])g.lineTo(q[0]+Math.cos(an+d)*9,q[1]+Math.sin(an+d)*9);g.fill()}
function cone(p){const[x,y,s]=pr(p.x,p.y),r=Math.max(4,s*(zoomed?.17:.55));g.fillStyle='rgba(5,40,15,.35)';g.beginPath();g.ellipse(x,y,r*1.1,r*.35,0,0,7);g.fill();g.fillStyle='#ff6a1f';g.beginPath();g.moveTo(x-r*.8,y);g.lineTo(x,y-r*1.9);g.lineTo(x+r*.8,y);g.fill()}
// The picture of a small exercise: everything that is used in it, with a little space around.
function closeUp(sx,sy){
  if(!scene.box){const k=scene.S,q=[...scene.P.map(p=>scene.frames[0].from.pos[p.id]),...(scene.s.cones||[])];for(const f of scene.frames){q.push(...Object.values(f.pos));if(Array.isArray(f.ball))q.push(f.ball);for(const w of Object.values(f.ways))q.push(...w.P.filter((_,i)=>i%5==0).map(metres(k.k).back))}scene.box=[0,1].map(i=>[Math.min(...q.map(p=>p[i])),Math.max(...q.map(p=>p[i]))]);scene.box.apart=Math.max(...scene.frames.flatMap(f=>[f.from.pos,f.pos]).map(o=>{const x=Object.values(o).map(p=>sx(p[0]));return Math.max(...x)-Math.min(...x)}))}
  const[[a,b],[c,d]]=scene.box,w=sx(b)-sx(a),h=sy(d)-sy(c)+2.6,all=Math.max(8,w*1.18+1.6,h/1.1),vis=scene.P.length<3?Math.min(all,Math.max(11,h/1.1,scene.box.apart*1.2+3)):all,H=Math.max(vis*.8,h*1.25),l=sx(a)+vis*.42-1,r=sx(b)-vis*.42+1;
  return{x:l<r?cl(sx(scene.b.x),l,r):(sx(a)+sx(b))/2,y:sy(d)+.5-H*.38,vis,H}; // one or two players: closer, and the picture goes with the ball
}
function trail(w,Z,sx,sy,col){const M=metres(Z.k),q=w.P.map(p=>{const[x,y]=M.back(p);return pr(sx(x),sy(y))});g.strokeStyle=g.fillStyle=col;g.lineWidth=2.4;g.setLineDash([7,6]);g.beginPath();q.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.stroke();g.setLineDash([]);const e=q.at(-1),b=q.at(-4)||q[0],an=Math.atan2(e[1]-b[1],e[0]-b[0]);g.beginPath();g.moveTo(e[0]+Math.cos(an)*4,e[1]+Math.sin(an)*4);for(const d of[2.6,-2.6])g.lineTo(e[0]+Math.cos(an+d)*9,e[1]+Math.sin(an+d)*9);g.fill()}
// The coach shows: the way of the ball in red, the better choice in white, and rings around the two players who matter.
function pointAt(l,P){
  const o=k=>l[k]&&P.find(p=>(p.t?'B':'A')+p.n==l[k]),a=o('who'),t=o('to'),f=o('free'),q=o('foe'),mark=(p,col)=>{const[x,y,s]=pr(p.x,p.y),r=board?cl(s*1.9,7.5,17)*1.5:s*tall()*.42;g.strokeStyle=col;g.lineWidth=3.5;g.beginPath();g.ellipse(x,y,r,board?r:r*.4,0,0,7);g.stroke()};
  if(a&&t)arrow([a.x,a.y],[t.x,t.y],0,'#ff4a3a');if(a&&f)arrow([a.x,a.y],[f.x,f.y],1,'#fff');if(q)mark(q,'#ff4a3a');if(f)mark(f,'#fff');
}
function draw(){
  if(!cw)return;const M=mode=='match'&&G;[L,W,GW]=M?[G.L,G.W,G.GW]:DIM[11];
  const Z=M?null:scene?.S,sx=x=>(Z?Z.x+(x-Z.x)*Z.k:x)*L/100,sy=y=>(Z?Z.y+(y-Z.y)*Z.k:y)*W/100;zoomed=Z&&Z.k<1?closeUp(sx,sy):null;let P,b,hold=null;
  const look=M&&halt?.n;if(M){if(look?.snap){P=look.snap.P;b=look.snap.b}else{P=G.P;b=shownBall(G)}hold=b.o;for(const p of P){const o=hyp(p.vx,p.vy)>.8?[p.vx,p.vy]:[b.x-p.x,b.y-p.y];let a=Math.atan2(o[1],o[0])-(p.face??=p.t?Math.PI:0);p.face+=Math.atan2(Math.sin(a),Math.cos(a))*(playing?.2:0)}}else if(scene){P=scene.P.map(p=>({...p,x:sx(p.x),y:sy(p.y)}));b={x:sx(scene.b.x),y:sy(scene.b.y),z:scene.b.z}}else return;
  const vis=M?Math.min(L+8,cw>700?66:50):(cw>700?78:60);ppm=cw/(zoomed?zoomed.vis:vis);let focus=b.x;
  if(!M){const xs=P.map(p=>p.x);focus=(b.x*2+Math.min(...xs)+Math.max(...xs))/4}
  const half=vis/2,to=vis>=L+8?L/2:cl(focus,half*1.05-4,L+4-half*1.05);if(zoomed){const now=performance.now(),dt=Math.min(.3,(now-(scene.seen||0))/1000);scene.seen=now;zoomed.x=scene.cam=playing&&scene.cam!=null?scene.cam+(zoomed.x-scene.cam)*(1-Math.exp(-dt*5*speed)):zoomed.x}cam=zoomed?zoomed.x:cam+(to-cam)*(playing?.06:1);
  pitch();
  if(!M){
    const f=scene.frames[scene.k];for(const p of scene.P){const a=f.from.pos[p.id],c=f.pos[p.id];const w=f.ways[p.id];if(w&&w.far>1)trail(w,Z,sx,sy,p.t?'rgba(190,212,255,.8)':'rgba(255,232,120,.95)');else if(hyp(a[0]-c[0],a[1]-c[1])*Z.k>(zoomed?1:3))arrow([sx(a[0]),sy(a[1])],[sx(c[0]),sy(c[1])],1,p.t?'rgba(190,212,255,.8)':'rgba(255,232,120,.95)')}
    if(JSON.stringify(f.from.ball)!=JSON.stringify(f.ball)){const a=bpos(f.from.ball,f.from.pos),c=bpos(f.ball,f.pos);arrow([sx(a[0]),sy(a[1])],[sx(c[0]),sy(c[1])],0,'#fff')}}
  if(look)pointAt(look.look,P);
  const you=!M&&scene.s.me;const by=b.y+.05;let done=false;[...P,...(M?[]:(scene.s.cones||[]).map(([x,y])=>({cone:1,x:sx(x),y:sy(y)})))].sort((a,c)=>a.y-c.y).forEach(p=>{if(!done&&p.y>by){ballD(b.x,b.y,b.z);done=true}if(p.cone)return cone(p);man(p,p.x,p.y,p==hold||you&&p.id==you,dives(p,b,M));if(you&&p.id==you)youTag(p)});if(!done)ballD(b.x,b.y,b.z);
}
