/* ---------- 3D SWITCH ----------
   Decides when the 3D view is shown. js/view3d.js and the 3D engine are fetched only after the first tap on "3D view".
   Everything that moves on the pitch has it. The drawing of js/pitch.js stays for board view and for phones without 3D. The choice is remembered. */
let look3=null;        // null: drawing, 'far': 3D, 'near': 3D close to the player
let V3=null,load3=null,still3=0;
const can3=()=>!no3&&(mode=='match'?!!G:!!scene);
let no3=false;
const count3=/[?&]fps/.test(location.search); // open the app with ?fps at the end of the address to see how smooth 3D is
const on3=()=>!!(V3&&look3&&can3());
function viewName(){$('view').textContent=can3()?look3=='far'?'Close-up':look3=='near'?'Board view':board?'TV view':'3D view':board?'TV view':'Board view'}
function nextView(){
  if(!can3())board=!board;
  else if(look3=='far')look3='near';
  else if(look3=='near'){look3=null;board=true}
  else if(board)board=false;
  else look3='far';
  if(can3())ls.set('view3',look3);
  return apply3();
}
async function apply3(){
  if(look3&&!V3){
    const b=$('view');b.disabled=true;b.textContent='Loading…';
    try{load3??=import('./view3d.js').then(async m=>{await m.open($('cv3'));return m});V3=await load3}
    catch(e){no3=true;look3=null;ls.set('view3',null);scene3Note()}
    b.disabled=false;
  }
  V3?.view(look3=='near');still3=0;show3();viewName();draw();
}
function scene3Note(){$('note3').hidden=false;setTimeout(()=>$('note3').hidden=true,6000)}
function show3(){const o=on3();if($('cv3').hidden==o){$('cv3').hidden=!o;$('cv').hidden=o;if(o)V3.size()}return o}
// Called by the main loop for every picture. Returns true when 3D has drawn it.
function draw3(dt,real){
  if(!show3())return false;
  const M=mode=='match',at=M?G:scene.s; // in the match the time that passed is enough to know if something moved
  still3=dt>0?0:still3+real;if(still3<2||draw3.s!=at||!M&&(draw3.k!=scene.k||draw3.t!=scene.t)){if(M){if(V3.match(dt*1.4,real)&&playing){playing=false;ui()}}else{$('cv3').style.opacity=1;V3.frame(dt,real)}if(count3){$('note3').hidden=false;const i=V3.info();$('note3').textContent=`${i.fps} pictures per second, quality ${3-i.level} of 3`}draw3.s=at;if(!M){draw3.k=scene.k;draw3.t=scene.t}} // rests when paused, to save the battery
  return true;
}
addEventListener('resize',()=>{if(on3()){V3.size();still3=0}});
$('cv3').addEventListener('webglcontextlost',e=>{e.preventDefault();no3=true;look3=null;show3();viewName();scene3Note();draw()});
