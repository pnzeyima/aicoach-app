// Only for looking at the account screens before the real server exists: add ?preview to the address.
// It pretends to be the server, inside this browser tab. Nothing is sent anywhere, and closing the tab forgets everything.
const db=JSON.parse(sessionStorage.getItem('preview')||'{"users":[],"n":0}'),year=new Date().getFullYear();
const give=(o,status=200)=>{sessionStorage.setItem('preview',JSON.stringify(db));return new Response(o==null?null:JSON.stringify(o),{status})},no=(message,status=400)=>give({code:'P0001',message},status);
const login=u=>give({access_token:'t'+u.id,refresh_token:'t'+u.id,expires_in:3600,user:{id:u.id}});
export async function answer(path,o){
  await new Promise(r=>setTimeout(r,150));const b=o.body?JSON.parse(o.body):{},[,part,,rest]=path.match(/^\/(\w+)\/(v1)\/(.*)$/),q=new URLSearchParams(rest.split('?')[1]),name=rest.split('?')[0],eq=k=>q.get(k)?.replace('eq.','');
  if(part=='auth'){
    const u=db.users.find(u=>u.email==b.email);
    if(name=='signup'){if(u)return give({error_code:'user_already_exists'},422);const n={id:'u'+ ++db.n,email:b.email,password:b.password,players:[],sessions:[],notes:[],tests:[]};db.users.push(n);return login(n)}
    if(name=='logout')return give(null,204);
    if(name=='recover')return give({});
    if(name=='verify')return u&&b.token=='123456'?login(u):give({error_code:'otp_expired'},403);
    if(name=='user'){const w=db.users.find(u=>'Bearer t'+u.id==o.headers.authorization);if(w.password==b.password)return give({error_code:'same_password'},422);w.password=b.password;return give({})}
    if(q.get('grant_type')=='password')return u&&u.password==b.password?login(u):give({error_code:'invalid_credentials'},400);
    const r=db.users.find(u=>'t'+u.id==b.refresh_token);return r?login(r):give({error_code:'refresh_token_not_found'},400);
  }
  const me=db.users.find(u=>'Bearer t'+u.id==o.headers.authorization);if(!me)return no('sign_in',401);
  if(part=='functions'){if(b.kind=='team')return new Response(JSON.stringify({text:'```team\n'+JSON.stringify({found:true,team:'Example FC (preview, not a real team)',league:'Example league',note:'',facts:[{t:'This is only an example of what the search can show.',date:new Date().toISOString().slice(0,10),url:'https://example.com/',sure:'clear'}],ball:['wing',0]})+'\n```'})+'\n'+JSON.stringify({done:true,sources:[{url:'https://example.com/',title:'Example'}]})+'\n');const t=b.kind=='study'?'This is only a preview. The real coach will write a note here.':'This is only a preview, so I cannot really answer. The real coach will answer here and draw on the pitch.';return new Response(t.match(/.{1,12}/g).map(text=>JSON.stringify({text})+'\n').join('')+'{"done":true,"sources":[]}\n')}
  me.tests??=[];me.bests??=[];
  if(name=='rpc/my_plan')return give({plan:me.plan||'kickoff',until:null,used:{coach:0,team:0},most:{coach:{playmaker:60,captain:150}[me.plan]||5,team:{playmaker:4,captain:10}[me.plan]||0},wish:me.wish||null});
  if(name=='rpc/wish_plan'){me.wish=b.wanted;return give(null,204)}
  if(name=='bests'&&o.method=='POST'){for(const n of b)me.bests=[...me.bests.filter(x=>x.player!=n.player||x.situation!=n.situation),n];return give(null,201)}
  if(name=='rpc/open_account'){me.terms=b.terms_version;return give(null,204)}
  if(name=='rpc/add_player'){if(year-b.birth_year<=18&&!b.guardian_agrees)return no('guardian_needed');if(year-b.birth_year<4)return no('too_young');if(me.players.length>7)return no('too_many');const id='p'+ ++db.n;me.players.push({id,nick:b.nick,birth_year:b.birth_year,position:b.field_position});return give(id)}
  if(name=='rpc/export_my_data')return give({account:{terms:me.terms},players:me.players,sessions:me.sessions,notes:me.notes,tests:me.tests,bests:me.bests});
  if(name=='rpc/delete_my_account'){db.users=db.users.filter(u=>u!=me);return give(null,204)}
  if(name=='accounts')return give(me.terms?[{terms:me.terms}]:[]);
  if(o.method=='DELETE'){me[name]=me[name].filter(x=>name=='players'?x.id!=eq('id'):x.at!=eq('at')||name=='tests'&&(x.kind!=eq('kind')||x.player!=eq('player')));return give(null,204)}
  if(o.method=='POST'){me[name].push(...[b].flat());return give(null,201)}
  return give(['sessions','tests','bests'].includes(name)?me[name].filter(s=>s.player==eq('player')).reverse():me[name]);
}
