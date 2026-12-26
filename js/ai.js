/* ---------- AI AND ACCOUNT STORAGE ----------
   The only file that talks to window.claude. Outside Claude it uses our own server (OWN, js/server.js), when there is one. */
const AI=(()=>{
  const c=window.claude,own=!c&&OWN.on;let sample=null,db=null,me=null,ready=false;
  return{
    get ready(){return ready},      // we know whether AI is available
    get canAsk(){return own?!!OWN.user&&OWN.open:!!sample},  // questions and research work

    get account(){return own},      // people sign in here with our own account

    // on.ready() and on.sessions(list) are called as things become available.
    async connect(on){
      if(own){ready=true;return on.ready()} // js/account.js brings the rest
      if(!c?.use){ready=true;return on.ready()}
      c.use('sample').then(s=>{sample=s;ready=true;on.ready()}).catch(()=>{ready=true;on.ready()});
      try{db=await c.use('db');const u=await c.use('user');me=u&&await u.id();
        if(db){if(me){const s=await db.collection('data/users/'+me).get();on.sessions(s.docs.map(d=>d.data()))}}}catch{}
    },

    // messages: [{role,content}]. facts: what is known about the player. Returns {text}. onText receives the answer while it is being written.
    askCoach(messages,facts,{signal,onText}){
      if(own)return OWN.ask(messages,facts,{signal,onText}); // our server adds the rules itself
      const[first,...more]=messages;return sample([{role:'user',content:coachRules(FORMS,STYLES)+'\n\n'+facts+'\n\nThe conversation starts here.\n'+first.content},...more],{cache:false,signal,onText});
    },

    // The sound of an answer, read by the coach: an mp3 from our server.
    voice:text=>own&&OWN.user&&OWN.terms==TERMS?OWN.voice(text):Promise.reject({code:'no_voice'}),

    // Looks for an adult opponent on the internet. q: {name,country,league}. Returns {text, sources}; NEXT.found checks it.
    async findTeam(q,o){
      if(own)return OWN.findTeam(q,o);
      if(!(await sample.limits()).webSearch)throw{code:'no_search'};
      return sample(teamTask(q,new Date().toISOString().slice(0,10),FORMS[11]),{webSearch:true,cache:false,...o});
    },

    async saveSession(l){if(own){await syncing;return syncAccount()}if(db&&me)try{await db.doc(`data/users/${me}/log-${l.at}`).set(l)}catch{}},

    // Claude can reload the page after an update; these keep the user's place.
    onReload(save){c?.hot?.snapshot?.(save)},
    onStart(start){c?.hot?.ready?c.hot.ready(start):start(c?.hot?.data)}
  };
})();
