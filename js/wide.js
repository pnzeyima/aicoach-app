/* ---------- FULL SCREEN AND A SCREEN THAT STAYS ON ----------
   A match can fill the whole screen, with the phone on its side, like a film. Two ways in: the button beside the view, or simply turning the phone.
   The buttons go away after a few seconds; a tap on the picture brings them back. On an iPhone a page may not hide the bars of the browser: there the match only fills the page. */
const W5={on:false,locked:false,left:0,down:null,awake:null,wait:0}; // left: seconds until the buttons go away; awake: what keeps the screen on; wait: not asked again before this moment
const onSide=()=>/^landscape/.test(screen.orientation?.type||(innerWidth>innerHeight?'landscape':'')),showsMatch=()=>mode=='match'&&!!G&&!prep&&!!$('stage').offsetWidth;
const ICON5=['<path d="M8 3H3v5M16 3h5v5M8 21H3v-5M16 21h5v-5"/>','<path d="M3 8h5V3M21 8h-5V3M3 16h5v5M21 16h-5v5"/>'];
function wideButton(){$('wide').hidden=mode!='match';$('wide').setAttribute('aria-label',W5.on?'Leave full screen':'Full screen');$('wide').querySelector('svg').innerHTML=ICON5[+W5.on]}
async function goWide(){
  if(W5.on||!showsMatch())return;W5.on=true;$('stage').classList.add('wide');wideButton();controls5(true);beatWide();const s=$('stage');
  try{await s.requestFullscreen({navigationUI:'hide'})}catch{} // the match fills the page all the same
  if(!W5.on){if(document.fullscreenElement==s)document.exitFullscreen().catch(()=>{});return} // left again while it was opening
  try{await screen.orientation.lock('landscape');W5.locked=W5.on}catch{}
  if(W5.on&&!onSide()&&!W5.locked)note4('Turn your phone on its side for a bigger picture.');
}
function leaveWide(){
  if(!W5.on)return;W5.on=W5.locked=false;$('stage').classList.remove('wide','bare');wideButton();
  try{screen.orientation.unlock()}catch{}if(document.fullscreenElement)document.exitFullscreen().catch(()=>{});
}
$('wide').onclick=()=>W5.on?leaveWide():goWide();
document.addEventListener('fullscreenchange',()=>{if(!document.fullscreenElement)leaveWide()}); // also the Back button of the phone
document.addEventListener('keydown',e=>{if(e.key=='Escape')leaveWide()});
// Turning the phone during a match opens the full screen, and turning it back closes it.
screen.orientation?.addEventListener?.('change',()=>{if(!matchMedia('(pointer:coarse)').matches)return;if(onSide())goWide();else if(!W5.locked)leaveWide()});

/* ----- the buttons over the picture ----- */
function controls5(show){W5.left=show?3.5:0;$('stage').classList.toggle('bare',W5.on&&!show)}
for(const c of[$('cv'),$('cv3')]){
  c.addEventListener('pointerdown',e=>W5.down=[e.clientX,e.clientY]);
  c.addEventListener('click',e=>{const d=W5.down;if(W5.on&&!(d&&Math.hypot(e.clientX-d[0],e.clientY-d[1])>12))controls5($('stage').classList.contains('bare'))}); // not after dragging to look around
}
for(const k of['pointerdown','keydown','focusin','change'])$('stage').addEventListener(k,e=>{if(W5.on&&e.target!=$('cv')&&e.target!=$('cv3'))controls5(true)});

/* ----- four times a second ----- */
function beatWide(){
  if(W5.on){
    if(!showsMatch())return leaveWide();
    const s=$('score5'),t=$('score').textContent;if(s.textContent!=t)s.textContent=t;$('stage').classList.toggle('quiet',playing&&!halt&&!said); // words only when the coach has something to say
    if(!playing||halt||document.activeElement?.matches('#ctl select,#follow select'))controls5(true);else if((W5.left-=.25)<=0)controls5(false);
  }
  // The screen stays on while something plays on the pitch. After a pause the phone may sleep again.
  const want=playing&&!document.hidden&&!!$('stage').offsetWidth&&(mode=='match'?!!G:!!scene);
  if(want&&!W5.awake&&navigator.wakeLock&&Date.now()>W5.wait){W5.awake='asked';navigator.wakeLock.request('screen').then(l=>{W5.awake=l;l.addEventListener('release',()=>{if(W5.awake==l)W5.awake=null})},()=>{W5.awake=null;W5.wait=Date.now()+1e4})}
  else if(!want&&W5.awake?.release)W5.awake.release();
}
setInterval(beatWide,250);wideButton();
