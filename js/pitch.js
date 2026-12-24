/* ---------- DRAWING ---------- */
const cv=$('cv'),g=cv.getContext('2d');let cw=0,ch=0,cam=52,crowd=null;
const roObj=new ResizeObserver(()=>{const r=cv.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,2);if(!r.width)return;cw=r.width;ch=r.height;cv.width=cw*d;cv.height=ch*d;g.setTransform(d,0,0,d,0,0);crowd=null;draw()});roObj.observe(cv);
let L=105,W=68,GW=7.32,ppm=8;
function pr(x,y){if(board){const s=Math.min((cw-20)/(L+4),(ch-14)/(W+2));return[cw/2+(x-L/2)*s,ch/2+(y-W/2)*s,s]}
  const k=1/(1+(1-y/W)*.62),k0=1/1.62;return[cw/2+(x-cam)*ppm*k,ch*(.23+.72*(k-k0)/(1-k0)),ppm*k]}
function path(pts,fill,stroke,w){g.beginPath();pts.forEach((p,i)=>{const q=pr(...p);i?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1])});if(fill){g.fillStyle=fill;g.fill()}if(stroke){g.strokeStyle=stroke;g.lineWidth=w||1.6;g.stroke()}}
const arc=(x,y,r,a,b)=>Array.from({length:33},(_,i)=>{const t=a+(b-a)*i/32;return[x+Math.cos(t)*r,y+Math.sin(t)*r]});
function drawCrowd(){const c=document.createElement('canvas');c.width=900;c.height=80;const h=c.getContext('2d');h.fillStyle='#12241b';h.fillRect(0,0,900,80);const col=['#ffd21f','#2857d9','#e8e2d4','#c7462f','#7a8c80','#33463b'];for(let y=6;y<80;y+=8)for(let x=(y%16)/2;x<900;x+=8){h.fillStyle=col[(R()*R()*0+R()*6)|0];h.globalAlpha=.55+y/200;h.beginPath();h.arc(x+R()*2,y+R()*2,2.7,0,7);h.fill()}return c}
function pitch(){
  g.fillStyle='#2b8a3e';g.fillRect(0,0,cw,ch);
  if(!board){crowd??=drawCrowd();const h=ch*.155,o=((cam*2.2)%900+900)%900;for(let x=-o;x<cw;x+=900)g.drawImage(crowd,x,0,900,h);
    g.fillStyle='#f4f1e6';g.fillRect(0,h,cw,ch*.05);g.fillStyle='#0b4f2a';g.font=`700 ${ch*.036}px "Barlow Condensed",sans-serif`;g.textBaseline='middle';g.textAlign='center';const gap=ch*.36;for(let i=-9;i<26;i++){const x=cw/2+i*gap-cam*ppm*.6;if(x<-gap||x>cw+gap)continue;g.fillText(['PASS AND MOVE','LOOK UP','PLAY TOGETHER'][(i+9)%3],x,h+ch*.027)}}
  const n=Math.round(L/5.25);for(let i=0;i<n;i++)path([[i*L/n,0],[(i+1)*L/n,0],[(i+1)*L/n,W],[i*L/n,W]],i%2?'#3a9d4c':'#33924a');
  const w='rgba(255,255,255,.88)',s=W/68;path([[0,0],[L,0],[L,W],[0,W],[0,0]],0,w);path([[L/2,0],[L/2,W]],0,w);path(arc(L/2,W/2,9.15*s,0,6.2832),0,w);
  for(const t of[0,1]){const X=x=>t?L-x:x,b=(d,h)=>path([[X(0),W/2-h],[X(d),W/2-h],[X(d),W/2+h],[X(0),W/2+h]],0,w);b(16.5*s,20.16*s);b(5.5*s,9.16*s);
    path(arc(X(11*s),W/2,9.15*s,t?Math.PI-.925:-.925,t?Math.PI+.925:.925),0,w);
    const a=pr(X(0),W/2-GW/2),c=pr(X(0),W/2+GW/2),a2=pr(X(-1.8),W/2-GW/2),c2=pr(X(-1.8),W/2+GW/2),up=q=>board?0:q[2]*2.7;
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
function man(p,x,y,hold,dive=0){
  if(dive&&!board){ // the same player, turned on his side and in the air
    const[sx,sy,s]=pr(x,y+dive*1.1),h=s*(L<60?2.4:cw<700?4:3.4),a=Math.abs(dive),out=p.t?-1:1;g.fillStyle='rgba(5,40,15,.35)';g.beginPath();g.ellipse(sx+out*h*.4*a,sy,h*.5,h*.1,0,0,7);g.fill();
    g.save();g.translate(sx,sy-h*.2*a);g.rotate(out*1.25*a);g.translate(-sx,-sy);g.strokeStyle=SKIN[(p.n*7+p.t*3)%5];g.lineCap='round';g.lineWidth=h*.07;for(const d of[1,-1]){g.beginPath();g.moveTo(sx+d*h*.13,sy-h*.76);g.lineTo(sx+d*h*.08,sy-h*1.13);g.stroke()}man.air=true;man(p,x,y+dive*1.1,false);man.air=false;g.restore();return}
  const[sx,sy,s]=pr(x,y),k=p.i?KIT[p.t]:GKK[p.t];
  if(board){const r=cl(s*1.9,7.5,17);g.beginPath();g.arc(sx,sy,r,0,7);g.fillStyle=k[0];g.fill();g.lineWidth=hold?3:1.2;g.strokeStyle=hold?'#fff':'#0008';g.stroke();g.fillStyle=k[2];g.font=`700 ${r*1.25}px "Barlow Condensed",sans-serif`;g.textAlign='center';g.textBaseline='middle';g.fillText(p.n,sx,sy+1);return}
  const h=s*(L<60?2.4:cw<700?4:3.4),v=hyp(p.vx,p.vy),sw=Math.sin(p.ph)*cl(v/6,0,1),lean=cl(p.vx/9,-.8,.8)*h*.1,sk=SKIN[(p.n*7+p.t*3)%5];
  if(!man.air){g.fillStyle='rgba(5,40,15,.35)';g.beginPath();g.ellipse(sx+h*.16,sy,h*.3,h*.085,0,0,7);g.fill()}
  if(hold){g.strokeStyle='#fff';g.lineWidth=2;g.beginPath();g.ellipse(sx,sy,h*.34,h*.12,0,0,7);g.stroke()}
  g.lineCap='round';for(const d of[1,-1]){const fx=sx+d*sw*h*.24+(1-Math.abs(sw))*d*h*.07,fy=sy-Math.max(0,d*sw)*h*.07;g.strokeStyle=sk;g.lineWidth=h*.085;g.beginPath();g.moveTo(sx+d*h*.05,sy-h*.42);g.lineTo(fx,fy-h*.17);g.stroke();g.strokeStyle=k[0];g.beginPath();g.moveTo(fx,fy-h*.17);g.lineTo(fx,fy-h*.03);g.stroke()}
  g.fillStyle=k[1]=='#fff'?'#fff':'#17181a';g.fillRect(sx-h*.125,sy-h*.5,h*.25,h*.14);
  const tx=sx+lean;if(!man.air)for(const d of[1,-1]){g.strokeStyle=sk;g.lineWidth=h*.065;g.beginPath();g.moveTo(tx+d*h*.14,sy-h*.75);g.lineTo(tx+d*h*.2-d*sw*h*.1,sy-h*.52);g.stroke()}
  g.fillStyle=k[0];g.beginPath();g.moveTo(sx-h*.125,sy-h*.45);g.lineTo(tx-h*.18,sy-h*.8);g.lineTo(tx+h*.18,sy-h*.8);g.lineTo(sx+h*.125,sy-h*.45);g.fill();
  g.fillStyle='rgba(0,0,0,.13)';g.beginPath();g.moveTo(sx+h*.03,sy-h*.45);g.lineTo(tx+h*.06,sy-h*.8);g.lineTo(tx+h*.18,sy-h*.8);g.lineTo(sx+h*.125,sy-h*.45);g.fill();
  g.fillStyle=sk;g.beginPath();g.arc(tx+lean*.3,sy-h*.89,h*.085,0,7);g.fill();g.fillStyle='#1a1310';g.beginPath();g.arc(tx+lean*.3,sy-h*.915,h*.085,Math.PI,0);g.fill();
  if(h>20){g.fillStyle=k[2];g.font=`700 ${h*.25}px "Barlow Condensed",sans-serif`;g.textAlign='center';g.textBaseline='middle';g.fillText(p.n,(sx+tx)/2,sy-h*.62)}
}
function youTag(p){const[x,y,s]=pr(p.x,p.y),h=board?cl(s*1.9,7.5,17)+6:s*(cw<700?4:3.4)+4,f=cl(s*1.7,11,18);g.font=`700 ${f}px "Barlow Condensed",sans-serif`;g.textAlign='center';g.textBaseline='middle';const w=g.measureText('YOU').width/2+5;g.fillStyle='#fff';g.fillRect(x-w,y-h-f*1.15,w*2,f*1.15);g.fillStyle='#14201a';g.fillText('YOU',x,y-h-f*.55)}
function ballD(x,y,z){const[sx,sy,s]=pr(x,y),r=Math.max(3.2,s*(L<60?.24:.34));g.fillStyle='rgba(5,40,15,.45)';g.beginPath();g.ellipse(sx+2,sy,r,r*.45,0,0,7);g.fill();const y2=sy-r*.8-(board?z*s*.4:z*s);g.fillStyle='#fff';g.beginPath();g.arc(sx,y2,r,0,7);g.fill();g.lineWidth=1;g.strokeStyle='#222';g.stroke();g.fillStyle='#222';g.beginPath();g.arc(sx,y2,r*.38,0,7);g.fill()}
function arrow(a,b,dash,col){const p=pr(...a),q=pr(...b);if(hyp(p[0]-q[0],p[1]-q[1])<12)return;const an=Math.atan2(q[1]-p[1],q[0]-p[0]);g.strokeStyle=g.fillStyle=col;g.lineWidth=2.6;g.setLineDash(dash?[7,6]:[]);g.beginPath();g.moveTo(p[0],p[1]);g.lineTo(q[0],q[1]);g.stroke();g.setLineDash([]);g.beginPath();g.moveTo(q[0]+Math.cos(an)*4,q[1]+Math.sin(an)*4);for(const d of[2.6,-2.6])g.lineTo(q[0]+Math.cos(an+d)*9,q[1]+Math.sin(an+d)*9);g.fill()}
function draw(){
  if(!cw)return;const M=mode=='match'&&G;[L,W,GW]=M?[G.L,G.W,G.GW]:DIM[11];
  let P,b,hold=null;const sx=x=>x*L/100,sy=y=>y*W/100;
  if(M){P=G.P;b=G.b;hold=b.o}else if(scene){P=scene.P.map(p=>({...p,x:sx(p.x),y:sy(p.y)}));b={x:sx(scene.b.x),y:sy(scene.b.y),z:scene.b.z}}else return;
  const vis=M?Math.min(L+8,cw>700?66:50):(cw>700?78:60);ppm=cw/vis;let focus=b.x;
  if(!M){const xs=P.map(p=>p.x);focus=(b.x*2+Math.min(...xs)+Math.max(...xs))/4}
  const half=vis/2,to=vis>=L+8?L/2:cl(focus,half*1.05-4,L+4-half*1.05);cam+=(to-cam)*(playing?.06:1);
  pitch();
  if(!M){(scene.s.cones||[]).forEach(([x,y])=>{const q=pr(sx(x),sy(y)),r=Math.max(4,q[2]*.55);g.fillStyle='#ff6a1f';g.beginPath();g.moveTo(q[0]-r*.8,q[1]);g.lineTo(q[0],q[1]-r*1.7);g.lineTo(q[0]+r*.8,q[1]);g.fill()});
    const f=scene.frames[scene.k];for(const p of scene.P){const a=f.from.pos[p.id],c=f.pos[p.id];if(hyp(a[0]-c[0],a[1]-c[1])>3)arrow([sx(a[0]),sy(a[1])],[sx(c[0]),sy(c[1])],1,p.t?'rgba(190,212,255,.8)':'rgba(255,232,120,.95)')}
    if(JSON.stringify(f.from.ball)!=JSON.stringify(f.ball)){const a=bpos(f.from.ball,f.from.pos),c=bpos(f.ball,f.pos);arrow([sx(a[0]),sy(a[1])],[sx(c[0]),sy(c[1])],0,'#fff')}}
  const you=!M&&scene.s.me;const by=b.y+.05;let done=false;[...P].sort((a,c)=>a.y-c.y).forEach(p=>{if(!done&&p.y>by){ballD(b.x,b.y,b.z);done=true}man(p,p.x,p.y,p==hold||you&&p.id==you,dives(p,b,M));if(you&&p.id==you)youTag(p)});if(!done)ballD(b.x,b.y,b.z);
}
