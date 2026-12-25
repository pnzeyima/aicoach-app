/* ---------- 3D SWITCH ----------
   Holds the list of views. js/view3d.js and the 3D engine are fetched only when a 3D view is first chosen.
   Everything that moves on the pitch has it. The drawing of js/pitch.js stays for board view and for phones without 3D. The choice is remembered. */
const VIEWS={tv:'3D TV',behind:'Behind',eyes:'Eyes',board:'Board',draw:'Drawing'},IN3D=['tv','behind','eyes'];
let view='draw',V3=null,load3=null,still3=0,no3=false,lost3=0,gone3=false; // gone3: the phone took the 3D memory away for a moment
const can3=()=>mode=='match'?!!G:!!scene;
const count3=/[?&]fps/.test(location.search); // open the app with ?fps at the end of the address to see how smooth 3D is
const on3=()=>!!(V3&&!no3&&!gone3&&IN3D.includes(view)&&can3());
for(const v in VIEWS)$('view').add(new Option(VIEWS[v],v));
// Shows the chosen view, and the list of players for the cameras that stay with one player. In Decide that is always YOU.
function viewName(){
  $('view').value=view;for(const o of $('view').options)o.disabled=no3&&IN3D.includes(o.value);
  const one=on3()&&view!='tv',P=mode=='match'?G?.P.map(p=>(p.t?'B':'A')+p.n):scene?.P.map(p=>p.id),key=one&&P.join();
  $('follow').hidden=!one;$('cv3').classList.toggle('turn',one);if(!one)return;$('who').hidden=mode!='match'&&!!scene.s.me;
  if(viewName.key!==key){viewName.key=key;const old=$('who').value;$('who').replaceChildren(new Option('Yellow near the ball',''),...P.map(i=>new Option((i[0]=='A'?'Yellow ':'Blue ')+i.slice(1),i)));$('who').value=P.includes(old)?old:'';V3.setWho($('who').value)}
}
function setView(v){view=v;board=v=='board';ls.set('view3',v);return apply3()}
function startView(){const v=ls.get('view3',null),old={far:'tv',near:'behind'}[v]||v;view=VIEWS[old]?old:'draw';board=view=='board';apply3()} // far and near: names from before
$('view').onchange=()=>setView($('view').value);
$('who').onchange=()=>{V3.setWho($('who').value);still3=0};
async function apply3(){
  if(IN3D.includes(view)&&!V3&&!no3){
    const b=$('view');b.disabled=true;note3('Loading 3D…');
    try{load3??=import('./view3d.js').then(async m=>{await m.open($('cv3'));return m});V3=await load3;$('note3').hidden=true}
    catch(e){load3=null;if(works3())sorry3('3D could not be loaded. Check the internet and choose it again.');else fail3()}
    b.disabled=false;
  }
  if(V3&&IN3D.includes(view))V3.view(view);still3=0;show3();viewName();draw();
}
const note3=t=>{$('note3').textContent=t;$('note3').hidden=false};
const works3=()=>{try{return!!document.createElement('canvas').getContext('webgl2')}catch{return false}};
function sorry3(t){view='draw';board=false;note3(t);clearTimeout(sorry3.t);sorry3.t=setTimeout(()=>$('note3').hidden=true,8000)} // back to the drawing
function fail3(){no3=true;sorry3('3D does not work on this phone. The drawing still shows everything.');ls.set('view3',view)}
addEventListener('slow3d',()=>{sorry3('3D is too slow on this phone right now, so you see the drawing. You can choose 3D again.');ls.set('view3',view);show3();viewName();draw()});
// Drag to look around.
let drag3=null;
$('cv3').onpointerdown=e=>{if(view!='tv'&&on3()){drag3=e.clientX;$('cv3').setPointerCapture?.(e.pointerId)}};
$('cv3').onpointermove=e=>{if(drag3==null)return;V3.turn((e.clientX-drag3)/$('cv3').clientWidth*2.4,true);drag3=e.clientX;still3=0};
$('cv3').onpointerup=$('cv3').onpointercancel=()=>{if(drag3!=null){drag3=null;V3.turn(0,false)}};
function show3(){const o=on3();if($('cv3').hidden==o){$('cv3').hidden=!o;$('cv').hidden=o;if(o)V3.size()}return o}
// Called by the main loop for every picture. Returns true when 3D has drawn it.
function draw3(dt,real){
  if(!show3())return false;
  const M=mode=='match',at=M?G:scene.s; // in the match the time that passed is enough to know if something moved
  still3=dt>0?0:still3+real;if(still3<2||draw3.s!=at||!M&&(draw3.k!=scene.k||draw3.t!=scene.t)){if(M){V3.point(halt?.in3?halt.n.look:null);if(V3.match(dt*1.4,real)&&playing){playing=false;ui()}}else{$('cv3').style.opacity=1;V3.frame(dt,real)}if(count3){const i=V3.info();note3(`${i.fps} pictures per second, quality ${4-i.level} of 4, ${$('cv3').width} of ${dotsOf($('cv3'))[0]} dots`)}draw3.s=at;if(!M){draw3.k=scene.k;draw3.t=scene.t}} // rests when paused, to save the battery
  return true;
}
addEventListener('resize',()=>{if(on3()){V3.size();still3=0}});
new ResizeObserver(()=>{const c=$('cv3');if(on3()&&c.offsetWidth&&dotsOf(c).join()!=c.width+','+c.height){V3.size();still3=0;V3.paint(0)}}).observe($('cv3'));
// Android may take the 3D memory away when another app needs it. The drawing helps out until it comes back.
$('cv3').addEventListener('webglcontextlost',e=>{e.preventDefault();gone3=true;if(++lost3>4)fail3();show3();viewName();draw()});
$('cv3').addEventListener('webglcontextrestored',()=>{gone3=false;still3=0;show3();viewName()});
