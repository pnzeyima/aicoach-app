/* match form */
const opt=(o,v)=>o.map(([k,n])=>`<option value="${k}"${k==v?' selected':''}>${n}</option>`).join('');
function forms(a,b){const f=FORMS[$('m-size').value].map(x=>[x,x]);$('m-fa').innerHTML=opt(f,a);$('m-fb').innerHTML=opt(f,b||f[1][0]);$('pb-f').innerHTML=opt(f,f[1][0])}
forms();const so=Object.entries(STYLES).map(([k,v])=>[k,v[0]]);$('m-sa').innerHTML=opt(so,'press');$('m-sb').innerHTML=opt(so,'counter');
$('m-size').onchange=()=>forms();
const setForm=c=>{$('m-size').value=c.size;forms(c.fa,c.fb);for(const k of['sit','sa','sb','la','lb'])$('m-'+k).value=c[k]};
let prep=true,formWas=null; // prep: the match is being set up, so the pitch is away. formWas: the form before a tested match was watched
const cfg=()=>({size:+$('m-size').value,sit:$('m-sit').value,fa:$('m-fa').value,fb:$('m-fb').value,sa:$('m-sa').value,sb:$('m-sb').value,la:cl(+$('m-la').value||6,1,10),lb:cl(+$('m-lb').value||6,1,10)});
function startMatch(){day.open=prep=false;pic=true;formWas=null;$('learned').hidden=true;begin(cfg());mode='match';playing=true;layout();$('advice').hidden=true;stats();ui();text()}
$('m-go').onclick=()=>{startMatch();$('panes').scrollTop=0};
for(const id of['m-fa','m-fb','m-sa','m-sb'])$(id).onchange=()=>{if(prep||!G||G.done||G.c.size!=$('m-size').value)return;const c=G.c;c[id.slice(2)]=$(id).value;delete c.seed;delete c.skip;for(const t of[0,1]){const f=t?fpos(c.fb,c.sb):fpos(c.fa,c.sa);G.P.filter(p=>p.t==t).forEach(p=>p.f=f[p.i])}G.msg='Tactical change made.'};
function prepare(){prep=true;if(formWas)setForm(formWas);formWas=null;show('match')}
$('m-new').onclick=prepare;$('m-back').onclick=()=>{prep=false;setForm(G.c);show('match')};
const matchText=()=>G?`Simulated ${G.c.size}v${G.c.size}: Yellow (user) ${G.sc[0]}-${G.sc[1]} Blue, minute ${Math.floor(G.clock/G.len*90)}. Yellow ${G.c.fa} ${STYLES[G.c.sa][0]} level ${G.c.la}; Blue ${G.c.fb} ${STYLES[G.c.sb][0]} level ${G.c.lb}. Possession ${Math.round(G.st.pos[0]/(G.st.pos[0]+G.st.pos[1])*100)}%, shots ${G.st.shots}, passes completed ${G.st.ok} of ${G.st.pass}. Mistakes of Yellow that came most often: ${TALK.learn().map(l=>`${l.what} (${l.n})`).join('; ')||'none seen'}.`:'No match played yet.';
$('m-ask').onclick=()=>{show('ask');ask(G?'Look at my match. What should I change, and show me on the pitch.':'Which formation should I start with, and why?')};

function doMatch(o){if(!FORMS[o.size])throw 0;$('m-size').value=o.size;const F=FORMS[o.size];forms(F.includes(o.fa)?o.fa:F[0],F.includes(o.fb)?o.fb:F[1]);if(STYLES[o.sa])$('m-sa').value=o.sa;if(STYLES[o.sb])$('m-sb').value=o.sb;$('m-la').value=cl(+o.la||6,1,10);$('m-lb').value=cl(+o.lb||6,1,10);$('m-sit').value=['even','down','up'].includes(o.sit)?o.sit:'even';startMatch()}
