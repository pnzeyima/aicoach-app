/* ---------- SHARE OR PRINT A PLAN ----------
   Draws a training or a match plan as one picture, for WhatsApp or paper. Made on the phone: nothing is sent to us or to the AI.
   A plan is {title,sub,file,parts:[{h,t,p,scene,pitch,list}],end:[lines]}. Names of players are only in it when the coach chooses that. */
const SHEET={
  site:'pnzeyima.github.io/aicoach-app',ink:'#0b1f6b',mute:'#4a5688',
  // The picture. w: its width; words keep their size, so a wider picture fits more on paper.
  async draw(plan,w,sharpness){
    await Promise.all(['700 40px "Barlow Condensed"','400 34px Barlow','600 34px Barlow','italic 800 50px Brand'].map(f=>document.fonts.load(f).catch(()=>{})));
    SHEET.logo??=await new Promise(ok=>{const i=new Image();i.onload=()=>ok(i);i.onerror=()=>ok(null);i.src='icons/mark.svg'});
    const c=document.createElement('canvas'),g=c.getContext('2d');c.width=c.height=8;const h=Math.ceil(SHEET.paint(g,plan,w,false)); // first only to measure how high it gets
    c.width=Math.round(w*sharpness);c.height=Math.round(h*sharpness);g.scale(sharpness,sharpness);g.fillStyle='#fff';g.fillRect(0,0,w,h);SHEET.paint(g,plan,w,true);return c;
  },
  paint(g,plan,w,real){
    const M=48,I=w-2*M;let y=0;
    const wrap=(t,font,max)=>{g.font=font;const out=[];let line='';for(let word of String(t).split(' ')){while(g.measureText(word).width>max){let n=word.length-1;while(n>1&&g.measureText(word.slice(0,n)).width>max)n--;if(line){out.push(line);line=''}out.push(word.slice(0,n));word=word.slice(n)}const next=line?line+' '+word:word;if(g.measureText(next).width>max){out.push(line);line=word}else line=next}out.push(line);return out};
    const text=(t,x,font,size,max,col=SHEET.ink)=>{g.textAlign='left';g.textBaseline='alphabetic';for(const l of wrap(t,font.replace('$',size),max)){y+=size*1.3;if(real){g.fillStyle=col;g.fillText(l,x,y-size*.3)}}};
    const H='700 $px "Barlow Condensed",sans-serif',B='400 $px Barlow,sans-serif',S='600 $px Barlow,sans-serif';
    if(real){g.fillStyle=SHEET.ink;g.fillRect(0,0,w,104);g.fillStyle='#ff7a00';g.fillRect(0,104,w,7);if(SHEET.logo)g.drawImage(SHEET.logo,M,18,68,68);g.font='italic 800 46px Brand,"Barlow Condensed",sans-serif';g.textBaseline='middle';g.textAlign='left';g.fillStyle='#fff';g.fillText('Super',M+84,53);const s=g.measureText('Super').width;g.fillStyle='#ff7a00';g.fillText('Trainaz',M+84+s,53)}
    y=134;text(plan.title,M,H,66,I);text(plan.sub,M,S,34,I,SHEET.mute);y+=22;
    for(const p of plan.parts){
      if(real){g.fillStyle='#cdd5f0';g.fillRect(M,y,I,2)}y+=16;let tw=0;
      if(p.t){g.font=H.replace('$',38);tw=g.measureText(p.t).width+36;if(real){g.fillStyle='#eef1fc';g.beginPath();g.roundRect(w-M-tw,y+2,tw,52,12);g.fill();g.fillStyle=SHEET.ink;g.textAlign='center';g.textBaseline='middle';g.fillText(p.t,w-M-tw/2,y+30)}}
      text(p.h,M,H,44,I-tw-20);if(p.p)text(p.p,M,B,34,I);
      if(p.scene){y+=12;y+=SHEET.exercise(g,p.scene,M,y,I,real);const T=p.scene.steps.map((s,i)=>`${i+1}. ${s.say}`);for(const t of T)text(t,M,B,31,I)}
      if(p.pitch){y+=12;y+=SHEET.lineup(g,p.pitch,M,y,I,real)}
      g.font=S.replace('$',33);const tab=Math.min(250,Math.max(0,...(p.list||[]).map(l=>g.measureText(l[0]).width))+28);
      for(const[a,...b]of p.list||[]){const at=y;text(a,M,S,33,tab-10);const left=y;y=at;for(const l of b)text(l,M+tab,B,33,I-tab);y=Math.max(y,left)+12}
      y+=20;
    }
    if(plan.end.length){const at=y;let k=real;if(k){real=false;y+=16;for(const l of plan.end)text(l,M+26,B,30,I-52);real=true;g.fillStyle='#eef1fc';g.beginPath();g.roundRect(M,at,I,y-at+16,18);g.fill();y=at}y+=16;for(const l of plan.end)text(l,M+26,B,30,I-52);y+=30}
    text(`Made with SuperTrainaz, free at ${SHEET.site}`,M,S,28,I,SHEET.mute);return y+26;
  },
  // One exercise from above, with every run, dribble and pass. Returns how high it is.
  exercise(g,s,x0,y0,w,real){
    const{frames}=framesOf(s),k=s.size||1,m=metres(k).to,dots=[...s.you.map(p=>[...m(p.slice(1)),p[0],0]),...s.them.map(p=>[...m(p.slice(1)),p[0],1])],cones=(s.cones||[]).map(m),runs=[],balls=[];
    frames.forEach((f,i)=>{
      for(const id in f.pos){const a=m(f.from.pos[id]),b=m(f.pos[id]);if(hyp(a[0]-b[0],a[1]-b[1])<.4&&!f.ways[id])continue;const P=f.ways[id]?.P||[a,b];runs.push({P,ball:f.ball==id&&f.from.ball==id,them:id[0]=='B'})}
      const won=typeof f.ball=='string'&&typeof f.from.ball=='string'&&f.ball[0]!=f.from.ball[0]; // a tackle is not a pass
      if(!won&&!Array.isArray(f.from.ball)&&JSON.stringify(f.ball)!=JSON.stringify(f.from.ball))balls.push({P:[m(bpos(f.from.ball,f.from.pos)),m(bpos(f.ball,f.pos))],n:i+1,free:Array.isArray(f.ball)});
    });
    const all=[...dots,...cones,...runs.flatMap(r=>r.P),...balls.flatMap(b=>b.P)],pad=k==1?5:2,X=all.map(p=>p[0]),Y=all.map(p=>p[1]);let x1=Math.min(...X)-pad,x2=Math.max(...X)+pad,y1=Math.min(...Y)-pad,y2=Math.max(...Y)+pad;
    if(k==1){x2=Math.max(x2,x1+30);y1=Math.min(y1,24);y2=Math.max(y2,44);if(x2>95)x2=108}
    const want=(x2-x1)*.36;if(y2-y1<want){const d=(want-y2+y1)/2;y1-=d;y2+=d}const q=Math.min(w/(x2-x1),w*.62/(y2-y1)),h=(y2-y1)*q,ox=x0+(w-(x2-x1)*q)/2,at=p=>[ox+(p[0]-x1)*q,y0+(p[1]-y1)*q];if(!real)return h+62;
    g.save();g.beginPath();g.roundRect(x0,y0,w,h,16);g.clip();g.fillStyle='#2f8f45';g.fillRect(x0,y0,w,h);
    const line=(P,col,wide,dash)=>{g.strokeStyle=col;g.lineWidth=wide;g.setLineDash(dash||[]);g.lineJoin=g.lineCap='round';g.beginPath();P.forEach((p,i)=>i?g.lineTo(...at(p)):g.moveTo(...at(p)));g.stroke();g.setLineDash([])};
    if(k==1){line([[105,0],[105,68],[0,68],[0,0],[105,0]],'#ffffffcc',4);for(const[d,r]of[[16.5,20.16],[5.5,9.16]])line([[105,34-r],[105-d,34-r],[105-d,34+r],[105,34+r]],'#ffffffcc',4);line([[105,30.34],[106.8,30.34],[106.8,37.66],[105,37.66]],'#fff',7)}
    for(const c of cones){const[x,y]=at(c);g.fillStyle='#ff7a00';g.beginPath();g.moveTo(x,y-15);g.lineTo(x+13,y+11);g.lineTo(x-13,y+11);g.fill()}
    // stop before the dot of a player, so that every arrow head can be seen
    const arrow=(P,col,wide,dash,short)=>{const E=at(P.at(-1));P=P.map(at);while(P.length>2&&hyp(P.at(-2)[0]-E[0],P.at(-2)[1]-E[1])<short+20)P.pop();const a=P.at(-2)||P[0],d=hyp(E[0]-a[0],E[1]-a[1])||1,ux=(E[0]-a[0])/d,uy=(E[1]-a[1])/d,e=[E[0]-ux*Math.min(short,d*.4),E[1]-uy*Math.min(short,d*.4)];P[P.length-1]=[e[0]-ux*14,e[1]-uy*14];if(P.length==1)P.unshift(a);g.strokeStyle=g.fillStyle=col;g.lineWidth=wide;g.setLineDash(dash||[]);g.lineCap=dash?'butt':'round';g.beginPath();P.forEach((p,i)=>i?g.lineTo(...p):g.moveTo(...p));g.stroke();g.setLineDash([]);g.beginPath();g.moveTo(...e);g.lineTo(e[0]-ux*24-uy*13,e[1]-uy*24+ux*13);g.lineTo(e[0]-ux*24+uy*13,e[1]-uy*24-ux*13);g.fill()};
    for(const r of runs)arrow(r.P,r.them?'#bcd0ff':'#fff',5,r.ball?null:[14,11],0);
    for(const b of balls)arrow(b.P,'#ffb066',7,null,b.free?0:30);
    for(const[x,y,n,t]of dots){const p=at([x,y]);g.fillStyle=t?'#2857d9':'#ffd21f';g.strokeStyle='#0b1f6b';g.lineWidth=3;g.beginPath();g.arc(...p,26,0,7);g.fill();g.stroke();g.fillStyle=t?'#fff':'#0b1f6b';g.font='700 32px "Barlow Condensed",sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(n,p[0],p[1]+2)}
    const put=[];for(const b of balls){const[a,c]=b.P.map(at);let x,y;for(const u of[.42,.58,.3,.7,.5,.22,.8]){x=a[0]+(c[0]-a[0])*u;y=a[1]+(c[1]-a[1])*u;if(put.every(q=>hyp(q[0]-x,q[1]-y)>38))break}put.push([x,y]);g.fillStyle='#0b1f6b';g.beginPath();g.arc(x,y,17,0,7);g.fill();g.fillStyle='#fff';g.font='600 24px Barlow,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(b.n,x,y+1)}
    g.restore();
    // what the lines mean, only for lines that are there
    let x=x0;const Y0=y0+h+30;g.textAlign='left';g.textBaseline='middle';g.font='400 28px Barlow,sans-serif';
    for(const[on,label,col,dash]of[[runs.some(r=>!r.ball),'Run','#23803a',[14,11]],[runs.some(r=>r.ball),'Run with the ball','#23803a'],[balls.length,'Pass or shot','#d95f00']])if(on){g.strokeStyle=col;g.lineWidth=6;g.setLineDash(dash||[]);g.lineCap='butt';g.beginPath();g.moveTo(x,Y0);g.lineTo(x+58,Y0);g.stroke();g.setLineDash([]);g.fillStyle=SHEET.mute;g.fillText(label,x+70,Y0+1);x+=100+g.measureText(label).width}
    return h+62;
  },
  // The line-up, our goal below. p: {f,slot:[words under each player]}
  lineup(g,p,x0,y0,w,real){
    const rows=[[0]];let i=1;for(const n of p.f.split('-').map(Number))rows.push(Array.from({length:n},()=>i++));const step=150,h=rows.length*step+30;if(!real)return h+12;
    g.save();g.beginPath();g.roundRect(x0,y0,w,h,16);g.clip();for(let k=0;k*step/2<h;k++){g.fillStyle=k%2?'#2b8a3e':'#2f8f45';g.fillRect(x0,y0+k*step/2,w,step/2)}
    g.strokeStyle='#ffffffb0';g.lineWidth=4;g.strokeRect(x0+16,y0+16,w-32,h-32);g.strokeRect(x0+w*.27,y0+h-16-110,w*.46,110);g.beginPath();g.arc(x0+w/2,y0+16,90,0,Math.PI);g.stroke();
    rows.forEach((r,k)=>r.forEach((s,n)=>{const x=x0+w*(n+.5)/r.length,y=y0+h-70-k*step,gk=!s,name=p.slot[s],max=w/r.length-14;g.fillStyle=name?gk?'#fff':'#ffd21f':'#ffffff55';g.strokeStyle='#0b1f6b';g.lineWidth=3;g.beginPath();g.arc(x,y-22,24,0,7);g.fill();g.stroke();
      g.textAlign='center';g.textBaseline='middle';if(gk){g.fillStyle='#0b1f6b';g.font='700 24px "Barlow Condensed",sans-serif';g.fillText('GK',x,y-21)}
      g.font='600 32px Barlow,sans-serif';const full=name||'empty';let t=full;for(let n=full.length-1;n>0&&g.measureText(t).width>max-20;n--)t=full.slice(0,n).trimEnd()+'…';const l=g.measureText(t).width+20;g.fillStyle='#0b1f6b';g.beginPath();g.roundRect(x-l/2,y+8,l,42,9);g.fill();g.fillStyle='#fff';g.fillText(t,x,y+30)}));
    g.restore();return h+12;
  },
  // The same plan as words, for people who cannot see the picture.
  words:p=>[p.title,p.sub,...p.parts.flatMap(q=>[[q.h,q.t].filter(Boolean).join(', '),q.p,...(q.pitch?q.pitch.slot.map((n,i)=>(i?'':'In goal: ')+(n||'empty')):[]),...(q.scene?.steps.map(s=>s.say)||[]),...(q.list||[]).map(l=>l[0]+': '+l.slice(1).join('. '))]),...p.end].filter(Boolean).join('. ').replace(/([.!?])\. /g,'$1 '),

  /* ----- the window with the picture ----- */
  // make: gives the plan, with or without names. key: [[letter, name]] when there are names to hide.
  async open(make,key){
    $('sheet')?.remove();const d=el('dialog');d.id='sheet';d.setAttribute('aria-label','Share or print');let names=false,turn=0,file=null;
    const img=el('img'),msg=el('p',null,'mute'),send=btn('Share',()=>{navigator.share({files:[file]}).catch(e=>{if(e.name!='AbortError')msg.textContent='Sharing did not work. Tap “Save picture” and send it from your photos.'})},'go'),save=btn('Save picture',()=>{const a=el('a');a.href=img.src;a.download=file.name;a.click();msg.textContent='Saved. Look in your downloads or photos.'}),print=btn('Print',async()=>{print.disabled=true;try{await SHEET.print(make(names))}finally{print.disabled=false}}),acts=box('row acts',send,save,print);msg.setAttribute('role','status');
    const top=box('row top',el('h2','Share or print'),btn('Close',()=>d.close()));d.append(top,acts,msg);
    if(key){const t=tick('sheet-names','Show the players’ names. Only do this if their parents agree: everybody who gets the picture can read them.');t.lastChild.id='sheet-why';t.firstChild.onchange=()=>{names=t.firstChild.checked;who.hidden=names;fill()};const who=el('details'),u=el('ul');for(const[k,n]of key)u.append(el('li',`${k}: ${n}`));who.append(el('summary','Who is who (only you see this)'),u);d.append(t);if(key.length)d.append(who)}
    d.append(img);
    const fill=async()=>{const me=++turn;for(const b of[send,save,print])b.disabled=true;const plan=make(names);let blob=null;try{const c=await SHEET.draw(plan,1080,1.5);blob=await new Promise(ok=>c.toBlob(ok,'image/png'))}catch{}
      if(me!=turn||!d.isConnected)return;if(!blob){msg.textContent='The picture could not be made. Try again.';return}file=new File([blob],plan.file+'.png',{type:'image/png'});URL.revokeObjectURL(img.src);img.src=URL.createObjectURL(blob);img.alt=SHEET.words(plan);send.hidden=!navigator.canShare?.({files:[file]});save.classList.toggle('go',send.hidden);for(const b of[send,save,print])b.disabled=false};
    d.onclose=()=>{turn++;URL.revokeObjectURL(img.src);d.remove()};document.body.append(d);d.showModal();await fill();
  },
  // On paper: one page, with smaller words than in the picture for the phone.
  async print(plan){
    const c=await SHEET.draw(plan,1500,1.5),p=el('div'),i=el('img');p.id='paper';i.alt='';i.src=c.toDataURL('image/png');await i.decode();p.append(i);$('paper')?.remove();document.body.append(p);
    const old=document.title;document.title=plan.file;addEventListener('afterprint',()=>{document.title=old;p.remove()},{once:true});window.print();
  }
};
/* ----- the two plans ----- */
function trainSheet(){const t=today;return{title:'Training session',sub:`${t.focus}, ${t.min} minutes, age ${t.age}`,file:`training-${t.focus.toLowerCase().replace(/\W+/g,'-')}`,parts:[{h:'You need',p:t.need+'.'},...t.parts.map(p=>({h:p.h,t:p.min+' min',p:p.p,scene:DRILLS[p.d]}))],end:t.safe}}
$('t-share').onclick=()=>SHEET.open(trainSheet);
// A shirt number is not a name, so it stays. Everybody else gets a letter, in the order of the list.
function letters(){const out={};let n=0;for(const p of team.players)out[p.id]=/^#?\d{1,3}$/.test(p.name)?p.name:'Player\u00a0'+(n<26?'':'A')+String.fromCharCode(65+n++%26);return out}
function daySheet(m,named){
  const L=letters(),nm=id=>named?nameOf(id):L[id],F=DAY.future(m,0),[a,b]=DAY.range(m,F.ms).map(mins),s=m.parts==1?'':'s',part=m.parts==1?'part':{2:'half',3:'part',4:'quarter'}[m.parts],many=m.parts==1?'1 part':`${m.parts} ${m.parts==2?'halves':part+s}`,said=c=>[c.goal&&`In goal: ${nm(c.goal)}`,c.off.length&&`Off: ${c.off.map(nm).join(', ')}`,c.on.length&&`On: ${c.on.map(nm).join(', ')}`].filter(Boolean),lone=m.goal.every(x=>x==m.goal[0])&&m.size<DAY.here(m).length;
  const parts=[{h:'Who starts',pitch:{f:m.f,slot:m.slot.map(id=>id&&nm(id))}},{h:'On the bench',p:m.bench.length?m.bench.map(nm).join(', ')+'.':'Nobody.'}];
  if(F.list.length)parts.push({h:'Changes',list:F.list.map(c=>[c.i?minuteOf(m,c):`Before the ${partName(m,c.part)}`,...said(c)])});
  return{title:'Match plan',sub:`${m.size} v ${m.size}, formation ${m.f}, ${many} of ${mins(m.len)} minutes`,file:'match-plan',parts,end:[`Everyone ${lone?'except the goalkeeper ':''}plays ${a==b?a:`between ${a} and ${b}`} minutes.`]};
}
function shareDay(m){const L=letters();SHEET.open(n=>daySheet(m,n),team.players.some(p=>L[p.id]!=p.name)?DAY.here(m).filter(id=>L[id]!=nameOf(id)).map(id=>[L[id],nameOf(id)]).sort((a,b)=>a[0].length-b[0].length||(a[0]<b[0]?-1:1)):null)}
