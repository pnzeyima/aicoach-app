/* ---------- START ---------- */
const FIELDS=['q','s-topic','m-size','m-sit','m-fa','m-fb','m-sa','m-sb','m-la','m-lb'];
AI.onReload(()=>({tab,chat,f:FIELDS.map(i=>$(i).value)}));
function start(d){d=d||{};if(d.f){FIELDS.forEach((i,k)=>{if(d.f[k]!=null){$(i).value=d.f[k];if(i=='m-size')forms()}})}if(Array.isArray(d.chat)&&d.chat.length){chat=d.chat;chat.forEach(bubble)}
  plan();renderNotes();show(d.tab||'ask');loadScene(LESSONS[1]);if(matchMedia('(prefers-reduced-motion:reduce)').matches){playing=false;ui()}boot();look3=ls.get('view3',null);if(look3)apply3();requestAnimationFrame(loop)}
AI.onStart(start);
window.__t={newMatch,step,get G(){return G},LESSONS,DRILLS};
// Keeps the app working without internet after the first visit (not inside Claude, which has its own loading).
if('serviceWorker'in navigator&&!window.claude&&location.protocol!='file:')navigator.serviceWorker.register('sw.js').catch(()=>{});
