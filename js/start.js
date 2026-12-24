/* ---------- START ---------- */
const FIELDS=['q','s-topic','m-size','m-sit','m-fa','m-fb','m-sa','m-sb','m-la','m-lb'];
AI.onReload(()=>({tab,chat,f:FIELDS.map(i=>$(i).value)}));
function start(d){d=d||{};if(d.f){FIELDS.forEach((i,k)=>{if(d.f[k]!=null){$(i).value=d.f[k];if(i=='m-size')forms()}})}if(Array.isArray(d.chat)&&d.chat.length){chat=d.chat;chat.forEach(bubble)}
  plan();renderNotes();loadScene(LESSONS[1]);renderLessons();show(d.tab||'home');if(matchMedia('(prefers-reduced-motion:reduce)').matches){playing=false;ui()}boot();startDay();startAccount();startView();requestAnimationFrame(loop)}
AI.onStart(start);
window.__t={newMatch,step,get G(){return G},LESSONS,DRILLS};
// Keeps the app working without internet after the first visit (not inside Claude, which has its own loading).
if('serviceWorker'in navigator&&!window.claude&&location.protocol!='file:'){
  const S=navigator.serviceWorker,had=!!S.controller;let used=false;for(const e of['pointerdown','keydown'])addEventListener(e,()=>used=true,{once:true,capture:true});
  $('newer').onclick=()=>location.reload();
  S.addEventListener('controllerchange',()=>{if(!had)return;if(used)$('newer').hidden=false;else location.reload()}); // a new version is saved: open it at once, or ask when somebody is already busy
  S.register('sw.js',{updateViaCache:'none'}).then(r=>document.addEventListener('visibilitychange',()=>{if(!document.hidden)r.update().catch(()=>{})})).catch(()=>{}); // phones often keep the page open for days
}
