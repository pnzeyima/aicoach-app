/* ---------- OUR OWN SERVER ----------
   Login, players and the coach on Supabase. No screen code here: that is js/account.js. js/ai.js uses this when the app does not run inside Claude.
   Every problem is thrown as {code}. With ?preview in the address, js/preview-server.js pretends to be the server. */
const OWN=(()=>{
  const preview=/[?&]preview\b/.test(location.search),K=preview?'preview-':'',oops=code=>Object.assign(Error(code),{code});
  const net=async(path,o)=>{try{return preview?await(await import('./preview-server.js')).answer(path,o):await fetch(SERVER.url+path,o)}catch(e){throw oops(o.signal?.aborted?'aborted':'offline')}};
  let key=ls.get(K+'login',null),me=ls.get(K+'account',{players:[]}),refreshing=null; // key: the login of this phone. me: {email,open,players,active}, also there without internet
  const KEPT=['log','prof','decide','seen','week','tests','best']; // what the phone keeps for each player
  const keep=()=>ls.set(K+'account',me);
  const setKey=k=>{key=k&&{a:k.access_token,r:k.refresh_token,till:Date.now()+(k.expires_in||3600)*1000,id:k.user?.id||key?.id};ls.set(K+'login',key)};
  async function problem(r){let b={};try{b=await r.json()}catch{}const c=b.error_code||(b.code=='P0001'||!b.message&&b.error?b.message||b.error:'');return oops(typeof c=='string'&&/^[a-z_]+$/.test(c)?c:r.status==401?'sign_in':'broken')}
  const auth=async(path,body,token,method='POST')=>{const r=await net('/auth/v1/'+path,{method,headers:{apikey:SERVER.key,'content-type':'application/json',...(token&&{authorization:'Bearer '+token})},body:JSON.stringify(body)});if(!r.ok)throw await problem(r);return r.status==204?null:r.json()};
  // A login works for an hour, then we ask for a new one. Only when the server says no, the person must sign in again.
  async function token(force){
    const k=ls.get(K+'login',null);if(k&&key&&k.id==key.id&&k.till>key.till){key=k;force=false} // another tab already has a newer one
    if(!key)throw oops('sign_in');if(!force&&key.till-Date.now()>60000)return key.a;
    refreshing??=auth('token?grant_type=refresh_token',{refresh_token:key.r}).then(setKey).finally(()=>refreshing=null);
    try{await refreshing}catch(e){if(['offline','broken'].includes(e.code)||/rate_limit/.test(e.code))throw e;forget();throw oops('sign_in')}
    if(!key)throw oops('sign_in');return key.a;
  }
  async function call(path,o={},again){
    const r=await net(path,{...o,headers:{apikey:SERVER.key,'content-type':'application/json',...o.headers,authorization:'Bearer '+await token(again)}});
    if(r.status==401&&!again)return call(path,o,true);if(!r.ok)throw await problem(r);return r;
  }
  const rest=async(path,o)=>{const r=await call('/rest/v1/'+path,o),t=await r.text();return t?JSON.parse(t):null},rpc=(f,a={})=>rest('rpc/'+f,{method:'POST',body:JSON.stringify(a)});
  let proven=null; // the login that came with a code from an email: used only to save the new password
  function forget(){for(const p of me.players)for(const k of KEPT)ls.drop(k+'-'+p.id);setKey(null);me={players:[]};keep()} // nothing of this account stays on the phone
  // The coach answers in lines of JSON, piece by piece.
  async function stream(body,{signal,onText}={}){
    const r=await call('/functions/v1/coach',{method:'POST',body:JSON.stringify(body),signal}),d=new TextDecoder,g=r.body.getReader();let rest='',text='',end=null;
    const line=l=>{if(!l.trim())return;const o=JSON.parse(l);if(o.error)throw oops(o.error);if(o.text){text+=o.text;onText?.({text})}if(o.done)end=o};
    try{for(;;){const{done,value}=await g.read();rest+=done?d.decode():d.decode(value,{stream:true});const p=rest.split('\n');rest=p.pop();p.forEach(line);if(done)break}line(rest)}
    catch(e){throw e.code&&typeof e.code=='string'?e:oops(signal?.aborted?'aborted':'offline')}
    if(!end)throw oops('offline');return{text,sources:end.sources||[]};
  }
  return{
    preview,on:!!SERVER.url||preview,mail:!!SERVER.mail||preview,
    get user(){return key&&{email:me.email||''}},get open(){return !!me.open},get terms(){return me.terms},get players(){return me.players},get player(){return me.players.find(p=>p.id==me.active)||null},
    // The plan also counts without internet, until its last day.
    get plan(){const p=me.plan;return p&&(!p.until||new Date().toISOString().slice(0,10)<=p.until)?p.plan:'kickoff'},get until(){return me.plan?.until},get used(){return me.plan?.used||{}},get most(){return me.plan?.most},get wish(){return me.plan?.wish},
    async loadPlan(){const p=await rpc('my_plan');if(p){me.plan=p;keep()}},async wishPlan(plan){await rpc('wish_plan',{wanted:plan});await this.loadPlan()},
    // Returns false when the person must first open an email.
    async signUp(email,password,terms){const r=await auth('signup',{email,password});if(!r.access_token)return false;setKey(r);me={email,players:[]};keep();await this.openAccount(terms);return true},
    async signIn(email,password){setKey(await auth('token?grant_type=password',{email,password}));me={email,players:[]};keep();await this.load()},
    // A new password: first a code by email, then the code together with the new password. The server never tells whether an email has an account.
    async sendCode(email){proven=null;await auth('recover',{email})},
    async newPassword(email,code,password){
      if(proven?.email!=email)proven={email,k:await auth('verify',{type:'recovery',email,token:code})}; // a code works once, so it is remembered when the password is refused
      const{k}=proven;try{await auth('user',{password},k.access_token,'PUT')}catch(e){if(e.code!='same_password'){if(!['weak_password','offline','broken'].includes(e.code)&&!/rate_limit/.test(e.code))proven=null;throw e}}
      proven=null;auth('logout?scope=others',{},k.access_token).catch(()=>{}); // other phones must sign in again
      setKey(k);me={email,players:[]};keep();await this.load();
    },
    async openAccount(terms){await rpc('open_account',{adult:true,terms_version:terms});me.open=true;me.terms=terms;keep();await this.loadPlan().catch(()=>{})},
    async signOut(){const a=key?.a;forget();if(a)auth('logout?scope=local',{},a).catch(()=>{})},
    async load(){const[a,p]=await Promise.all([rest('accounts?select=terms'),rest('players?select=id,nick,birth_year,position&order=created_at'),this.loadPlan().catch(()=>{})]);me.open=!!a.length;me.terms=a[0]?.terms;for(const o of me.players)if(!p.some(x=>x.id==o.id))for(const k of KEPT)ls.drop(k+'-'+o.id);me.players=p;if(!p.some(x=>x.id==me.active))me.active=p[0]?.id;keep()},
    choose(id){me.active=id;keep()},
    async addPlayer(p){const id=await rpc('add_player',{nick:p.nick,birth_year:p.birth_year,field_position:p.position,guardian_agrees:p.guardian});me.active=id;await this.load()},
    async removePlayer(id){await rest('players?id=eq.'+id,{method:'DELETE'});await this.load()},
    exportData:()=>rpc('export_my_data'),
    async deleteAccount(){await rpc('delete_my_account');forget()},
    // Sends the trainings that are only on this phone, and gets the ones from other phones.
    async syncSessions(player,log){
      const mine=log.filter(l=>!l.up);if(mine.length)await rest('sessions',{method:'POST',headers:{prefer:'return=minimal,resolution=ignore-duplicates'},body:JSON.stringify(mine.map(l=>({owner:key.id,player,at:l.at,focus:l.f,how:l.how})))});
      return(await rest(`sessions?select=at,focus,how&player=eq.${player}&order=at.desc&limit=300`)).reverse().map(s=>({f:s.focus,how:s.how,at:s.at,up:1}));
    },
    // The same for the results of the small tests.
    async syncTests(player,list){
      const mine=list.filter(l=>!l.up);if(mine.length)await rest('tests',{method:'POST',headers:{prefer:'return=minimal,resolution=ignore-duplicates'},body:JSON.stringify(mine.map(l=>({owner:key.id,player,at:l.at,kind:l.k,value:l.v})))});
      return(await rest(`tests?select=at,kind,value&player=eq.${player}&order=at.desc&limit=300`)).reverse().map(s=>({at:s.at,k:s.kind,v:+s.value,up:1}));
    },
    // The best results in Decide: gets those of other phones, and sends what is better here. better: joins two lists.
    async syncBest(player,mine,better){
      const got=Object.fromEntries((await rest(`bests?select=situation,points,q,ms,at&player=eq.${player}`)).map(b=>[b.situation,{p:b.points,q:b.q,...(b.ms!=null&&{ms:b.ms}),at:b.at}])),all=better(got,mine),news=Object.keys(all).filter(k=>all[k]!=got[k]);
      if(news.length)await rest('bests?on_conflict=player,situation',{method:'POST',headers:{prefer:'return=minimal,resolution=merge-duplicates'},body:JSON.stringify(news.map(k=>({owner:key.id,player,situation:k,points:all[k].p,q:all[k].q,ms:all[k].ms??null,at:all[k].at})))});return all;
    },
    removeTest:(player,l)=>rest(`tests?player=eq.${player}&at=eq.${l.at}&kind=eq.${l.k}`,{method:'DELETE'}),
    notes:async()=>(await rest('notes?select=at,topic,text,sources&order=at')).map(n=>({...n,id:'n'+n.at})),
    saveNote:o=>rest('notes',{method:'POST',headers:{prefer:'return=minimal'},body:JSON.stringify({owner:key.id,at:o.at,topic:o.topic,text:o.text,sources:o.sources})}),
    removeNote:id=>rest('notes?at=eq.'+id.slice(1),{method:'DELETE'}),
    ask:(messages,facts,o)=>stream({kind:'coach',messages,facts:facts.slice(0,7000)},o),study:topic=>stream({kind:'study',topic}),findTeam:(q,o)=>stream({kind:'team',...q},o)
  };
})();
