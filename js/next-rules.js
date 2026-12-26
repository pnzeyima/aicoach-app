/* ---------- THE NEXT OPPONENT AND HALF-TIME: rules only, no screen ----------
   Tested by tests/next.test.js. The advice comes from common coaching principles, not from counting wins: the match engine is made fair on purpose,
   so it cannot say which plan beats which. A qualified coach must still check these words (docs/coach-sheet.pdf).
   show: the title of a lesson, or the key of an exercise in DRILLS. young: the words for players under 12, who do not head the ball. */
const tip=(t,show,young)=>({t,show,young});
const NEXT={
  // What the coach saw: [words, style of the engine that comes nearest]
  ball:{unknown:['I do not know'],short:['Many short passes'],long:['Long balls forward'],wing:['Attacks on the wings'],fast:['Quick attacks after winning it']},
  lost:{unknown:['I do not know'],press:['They press us high'],back:['They wait near their goal'],middle:['They wait around the middle']},
  level:{'-2':'Weaker than us','0':'About the same','2':'Stronger than us','3':'Much stronger than us'},
  strong:{fast:'Fast attackers',high:'High balls',dribble:'Good dribblers',set:'Free kicks and corners',shots:'Shots from far away'},
  weak:{slow:'Slow defenders',nervous:'Nervous under pressure',wings:'Space on their wings',late:'Tired late in the match',open:'Slow to run back'},
  // The style that the opponent gets in the practice match.
  style(ball,lost){return lost=='press'&&ball!='long'?'press':{short:'possession',long:'direct',wing:'wing',fast:'counter'}[ball]||(lost=='back'?'counter':'balanced')},
  has:{ // when we have the ball
    press:[tip('Make the pitch wide and use the goalkeeper as an extra passer. The first good pass beats their first line.','Play out from the back'),tip('Play up to a forward, who lays it back to a free player.','Third-man run')],
    back:[tip('Be patient. Move the ball quickly from one side to the other until a gap opens.','Switch the play'),tip('Make two against one on the wing.','Overlap on the wing')],
    middle:[tip('Find a player between their lines, then play forward at once.','Third-man run'),tip('Pull them to one side, then attack the other.','Switch the play')],
    unknown:[tip('Look in the first ten minutes: do they press, or do they wait? Then choose.','Play out from the back'),tip('Pass and move, so that somebody is always free.','Give and go')]},
  without:{ // when they have the ball
    short:[tip('Stay close together and protect the middle. Let them pass where it does not hurt.','Compact defending'),tip('Leave the pass to the side open, then close it together.','Pressing trap at the line')],
    long:[tip('Defenders stand a few steps deeper. Others stay near for the ball that drops.','Compact defending'),tip('Step in front of their forward before the ball comes.','f-front')],
    wing:[tip('Two players help on the wing, so that the cross does not come.','Pressing trap at the line'),tip('In the box: look at the ball and at your opponent.','Defend a cross')],
    fast:[tip('Two or three players always stay behind the ball when we attack.','Compact defending'),tip('In the first five seconds after losing it, the nearest players press. Then run back.','Counter-press')],
    unknown:[tip('Stay close together, and between the ball and our goal.','Compact defending'),tip('One player goes to the ball, the next one covers.','f-cover')]},
  watch:{
    fast:tip('Fast attackers: do not stand too far from your own goal, and turn early.','f-delay'),
    high:tip('High balls: go to the ball early, and keep one player behind to cover. For corners, everybody knows whom to mark.','Defend a cross','High balls: do not head the ball at this age. Stand where it lands, let it come down, and control it with the foot.'),
    dribble:tip('Good dribblers: slow them down, show them to the outside, and wait for help. Do not jump in.','f-delay'),
    set:tip('Free kicks and corners: make no fouls near our goal, and give everybody a job before the match.','Defend a cross','Free kicks and corners: make no fouls near our goal, and give everybody a job before the match. Nobody heads the ball at this age.'),
    shots:tip('Shots from far away: go out to the player with the ball quickly, and look for the rebound.','f-delay')},
  use:{
    slow:tip('Slow defenders: run into the space behind them, and pass early.','Run in behind'),
    nervous:tip('Nervous under pressure: press together when they pass back or have a bad first touch.','Counter-press'),
    wings:tip('Space on their wings: bring the ball there, and send a second runner.','Overlap on the wing'),
    late:tip('Tired late in the match: keep fresh, fast players for the last part, and keep passing.','Three against two'),
    open:tip('Slow to run back: when you win the ball, look forward first.','Three against two')},
  // Which style to practise. One change at most: players do best what they know. Under 12 nothing changes.
  mine(o,usual){
    const say=(s,why)=>({s,why,same:s==usual});if(o.age<12)return say(usual,'Keep your own way of playing. At this age players learn more from playing than from a new plan.');
    const up=+o.level>0;
    if(o.lost=='press')return up?say('direct','They press high and are stronger. Play over the press sometimes, and fight for the second ball.'):say('possession','They press high. Calm, short passes make them run, and leave space behind them.');
    if(o.lost=='back')return say('wing','They wait near their goal, so the middle is full. The way in is on the wings.');
    if(o.ball=='short')return up?say('counter','They are stronger with the ball. Wait for them, win it, and go forward fast.'):say('press','They like short passes. Press together, and win the ball near their goal.');
    if(o.ball=='wing'||o.ball=='fast')return say('balanced','They need space for their attacks. Keep a good balance, and do not send everybody forward.');
    if(o.ball=='long')return say('possession','They play long and lose many balls. Keep it when you win it, and let them run.');
    return say(usual,'You do not know much about them yet. Start in your own way, and watch them in the first ten minutes.');
  },
  // o: {age,level,ball,lost,strong:[],weak:[]}
  plan(o,usual){
    const kid=o.age<12,w=t=>({t:kid&&t.young||t.t,show:t.show}),list=(from,l)=>(l||[]).filter(k=>from[k]).map(k=>w(from[k]));
    const parts=[['When we have the ball',NEXT.has[o.lost]||NEXT.has.unknown],['When they have the ball',NEXT.without[o.ball]||NEXT.without.unknown]].map(([h,l])=>({h,tips:l.map(w)}));
    const a=list(NEXT.watch,o.strong),b=list(NEXT.use,o.weak);if(a.length)parts.push({h:'Watch out for',tips:a});if(b.length)parts.push({h:'Use this',tips:b});
    return{parts,mine:NEXT.mine(o,usual),theirs:NEXT.style(o.ball,o.lost),train:NEXT.train(o)};
  },
  // Checks what the search about a team found. Everything here comes from the internet and from AI: only short plain text, only pages that the search
  // really opened (sources), and a way of playing only when one of these facts shows it. Returns null when the answer cannot be read.
  found(text,sources,now){
    let o;try{o=JSON.parse(String(text).match(/```team\s*([\s\S]*?)```/)[1])}catch{return null}if(!o||typeof o!='object')return null;
    const s=(v,n)=>typeof v=='string'?v.replace(/\s+/g,' ').trim().slice(0,n):'',at=u=>{try{const x=new URL(u);return/^https?:$/.test(x.protocol)?x.host.replace(/^www\./,'')+x.pathname.replace(/\/$/,'')+x.search:''}catch{return''}},pages=new Map((sources||[]).map(p=>[at(p.url),String(p.url)]));pages.delete('');
    const facts=(Array.isArray(o.facts)?o.facts:[]).slice(0,8).map(f=>{const t=s(f?.t,260),url=pages.get(at(f?.url)),day=/^\d{4}-\d\d-\d\d$/.test(f?.date)?Date.parse(f.date):NaN,ok=day<=now+DAYMS*2;return t&&url?{t,url,site:new URL(url).host.replace(/^www\./,''),date:ok?f.date:'',old:!ok||now-day>60*DAYMS,sure:f.sure=='clear'?'clear':'likely'}:null});
    const why=(v,list)=>Array.isArray(v)&&Object.hasOwn(list,v[0])&&v[0]!='unknown'&&facts[v[1]]?v[0]:'',two=(v,list)=>[...new Set((Array.isArray(v)?v:[]).map(x=>why(x,list)).filter(Boolean))].slice(0,2),forms=Object.fromEntries(FORMS[11].map(f=>[f,1]));
    const r={team:s(o.team,60),league:s(o.league,80),note:s(o.note,260),facts:facts.filter(Boolean),them:why(o.form,forms),ball:why(o.ball,NEXT.ball),lost:why(o.lost,NEXT.lost),strong:two(o.strong,NEXT.strong),weak:two(o.weak,NEXT.weak),at:now};
    r.ok=o.found===true&&r.facts.length>0;return r;
  },
  // The skill for the last training before the match. Always one that has an exercise at this age.
  train(o){
    const l=[o.lost=='press'&&'passing',o.weak?.includes('slow')&&'shoot',(o.ball=='wing'||o.strong?.includes('dribble')||o.strong?.includes('fast'))&&'defend',o.lost=='back'&&'touch',o.ball=='short'&&'defend','brain','passing','dribble'].filter(Boolean),ok=TEAM.skills(o.age);return l.find(f=>ok.includes(f))||ok[0];
  },
  // Half-time: what goes wrong: [words, the one change, what to tell the players, show, if it does not help]
  half:{
    out:['We cannot get out of our half','Make the pitch wide at goal kicks: defenders to the sides, and one midfielder comes to the ball.','Look before the ball comes, and use the goalkeeper.','Play out from the back','Play some balls long to the side, and go there together.'],
    chance:['We have the ball but no chances','Attack more on the wings: the outside defender runs past the winger on one side.','Pass quickly to the other side when it is full here.','Overlap on the wing','Send one more player into the box when the ball is on the wing.'],
    break:['They attack fast when we lose it','Two or three players stay behind the ball when we attack.','When we lose it: the nearest one presses, the others run back.','Counter-press','Stand ten steps deeper for a while.'],
    middle:['They come through the middle','One forward drops back into midfield, and everybody stands closer together.','Close the middle first. Let them go to the side.','Compact defending','Put one midfielder just in front of the defenders.'],
    wing:['They come down the wing','The winger on that side runs back and helps, so it is two against one.','Do not jump in. Slow them down until help comes.','Pressing trap at the line','Change the two players on that side.'],
    long:['They win the long balls','Defenders stand a few steps deeper, and two midfielders stay near for the ball that drops.','Be first at the second ball.','f-front','Press the player who kicks it, so that the ball is not good.'],
    goal:['We shoot but do not score','Play one more pass before the shot, and send one player to the rebound.','Low, into the corner. Look up first.','Three against two','Let players shoot who are calm today, and take turns.'],
    tired:['We are tired','Bring fresh players on now, and keep the ball more.','Drink something. Rest while we have the ball.','Switch the play','Stand a little deeper and closer together, so that everybody runs less.'],
    good:['It goes well','Change nothing. Only change tired players.','Keep playing like this, also after the score changes.','Give and go','Look what they change, and talk about it in the first break.']},
  // us, them: goals. left: minutes to play.
  help({why,us,them,left,age}){
    const[,one,say,show,then]=NEXT.half[why]||NEXT.half.good,d=us-them,kid=age<12;let score=d<0?`You are ${-d} behind. `:d>0?`You are ${d} ahead. `:'It is a draw. ';
    if(kid)score+='At this age everybody plays, and learning is more important than the score.';
    else if(d<0)score+=left>10?`There are ${left} minutes, so there is time. Do not send everybody forward yet.`:'For the last minutes one more player can go forward.';
    else if(d>0)score+='Keep playing forward. A team that only defends gets under pressure.';else score+='One goal decides, so take no big risk in the first minutes.';
    return{one,say,show,then,score,sit:d<0?'down':d>0?'up':'even'};
  }
};
