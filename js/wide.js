/* ---------- FULL SCREEN AND A SCREEN THAT STAYS ON ----------
   Whatever plays on the pitch can fill the whole screen, with the phone on its side, like a film: a match, a lesson, an exercise, a drawing of the coach, a situation of Decide. Two ways in: the button beside the view, or simply turning the phone.
   The buttons go away after a few seconds; a tap on the picture brings them back. On an iPhone a page may not hide the bars of the browser: there the pitch only fills the page.
   A lesson has its words in a strip under the picture, so that they never hide a player. In Decide the answers stand beside the picture. */
const W5={on:false,locked:false,left:0,down:null,awake:null,wait:0,free:false}; // left: seconds until the buttons go away; awake: what keeps the screen on; wait: not asked again before this moment; free: opened on a computer, where the pitch is always there
const onSide=()=>/^landscape/.test(screen.orientation?.type||(innerWidth>innerHeight?'landscape':'')),shown5=()=>tab=='match'?!!G&&!prep&&!day.open:pic; // something plays for the open tab
const ICON5=['<path d="M8 3H3v5M16 3h5v5M8 21H3v-5M16 21h5v-5"/>','<path d="M3 8h5V3M21 8h-5V3M3 16h5v5M21 16h-5v5"/>'];
function wideButton(){$('wide').setAttribute('aria-label',W5.on?'Leave full screen':'Full screen');$('wide').querySelector('svg').innerHTML=ICON5[+W5.on]}
async function goWide(){
  if(W5.on||!$('stage').offsetWidth)return;W5.on=true;W5.free=!shown5();$('stage').classList.add('wide');wideButton();controls5(true);beatWide();const s=$('stage');
  try{await s.requestFullscreen({navigationUI:'hide'})}catch{} // the pitch fills the page all the same
  if(!W5.on){if(document.fullscreenElement==s)document.exitFullscreen().catch(()=>{});return} // left again while it was opening
  try{await screen.orientation.lock('landscape');W5.locked=W5.on}catch{}
  if(W5.on&&!onSide()&&!W5.locked)note4('Turn your phone on its side for a bigger picture.');
}
function leaveWide(){
  if(!W5.on)return;W5.on=W5.locked=false;$('stage').classList.remove('wide','bare','quiet','words','quiz');$('panes').insertBefore($('p-decide'),$('p-plans'));wideButton();
  try{screen.orientation.unlock()}catch{}if(document.fullscreenElement)document.exitFullscreen().catch(()=>{});
}
$('wide').onclick=()=>W5.on?leaveWide():goWide();
document.addEventListener('fullscreenchange',()=>{if(!document.fullscreenElement)leaveWide()}); // also the Back button of the phone
document.addEventListener('keydown',e=>{if(e.key=='Escape')leaveWide()});
// Turning the phone while something plays opens the full screen, and turning it back closes it.
screen.orientation?.addEventListener?.('change',()=>{if(!matchMedia('(pointer:coarse)').matches)return;if(onSide()){if(shown5())goWide()}else if(!W5.locked)leaveWide()});

/* ----- the buttons over the picture ----- */
function controls5(show){W5.left=show?3.5:0;$('stage').classList.toggle('bare',W5.on&&!show)}
for(const c of[$('cv'),$('cv3')]){
  c.addEventListener('pointerdown',e=>W5.down=[e.clientX,e.clientY]);
  c.addEventListener('click',e=>{const d=W5.down;if(W5.on&&!(d&&Math.hypot(e.clientX-d[0],e.clientY-d[1])>12))controls5($('stage').classList.contains('bare'))}); // not after dragging to look around
}
for(const k of['pointerdown','keydown','focusin','change'])$('stage').addEventListener(k,e=>{if(W5.on&&e.target!=$('cv')&&e.target!=$('cv3'))controls5(true)});

/* ----- four times a second ----- */
// Also called by layout, so that a new lesson, question or page is right at once.
function dressWide(){
  if(!W5.on)return;if(!W5.free&&!shown5())return leaveWide();
  const c=$('stage').classList,quiz=!!D&&tab=='decide';c.toggle('words',mode=='lesson');c.toggle('quiz',quiz);
  const st=$('stage').style;if(W5.of!=scene?.s){W5.of=scene?.s;st.removeProperty('--strip')}if(mode=='lesson'){const h=$('say').offsetHeight;if(h>(parseInt(st.getPropertyValue('--strip'))||60))st.setProperty('--strip',h+'px')} // long words get more room, until the next lesson
  if(quiz&&D.phase=='ask'&&W5.asked!=D.s){W5.asked=D.s;controls5(false)} // nothing over the players while somebody decides
  if(quiz!=($('p-decide').parentNode==$('stage')))quiz?$('stage').append($('p-decide')):$('panes').insertBefore($('p-decide'),$('p-plans')); // the same buttons, beside the picture
}
function beatWide(){
  dressWide();
  if(W5.on){
    const s=$('score5'),t=$('score').textContent;if(s.textContent!=t)s.textContent=t;$('stage').classList.toggle('quiet',mode=='match'&&playing&&!halt&&!said); // words only when the coach has something to say
    if(!playing&&!(mode=='lesson'&&scene?.s.freeze)||halt||document.activeElement?.matches('#ctl select,#follow select'))controls5(true);else if((W5.left-=.25)<=0)controls5(false);
  }
  // The screen stays on while something plays on the pitch. After a pause the phone may sleep again.
  const want=playing&&!document.hidden&&!!$('stage').offsetWidth&&(mode=='match'?!!G:!!scene);
  if(want&&!W5.awake&&navigator.wakeLock&&Date.now()>W5.wait){W5.awake='asked';navigator.wakeLock.request('screen').then(l=>{W5.awake=l;l.addEventListener('release',()=>{if(W5.awake==l)W5.awake=null})},()=>{W5.awake=null;W5.wait=Date.now()+1e4})}
  else if(!want&&W5.awake?.release)W5.awake.release();
}
setInterval(beatWide,250);wideButton();
