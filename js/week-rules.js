/* ---------- THE WEEKLY PLAN: rules only, no screen ----------
   Tested by tests/week.test.js. A plan has blocks of four weeks: three to build, one easier week with the tests.
   For children: few and short sessions, many skills, and never more hours than the rule in PROJECT.md section 7. */
const DAYMS=864e5;
// Small tests that anybody can do alone. The numbers are only for the player: there is no "good" or "bad" number, and nobody is compared.
const SMALL=[
 {id:'slalom',t:'Slalom',need:'ball',from:6,unit:'seconds',low:true,max:120,show:'dribble',how:'Put down 5 cones or stones, two big steps apart. Go around them with the ball, there and back. The best of two runs counts.'},
 {id:'weak',t:'Weaker foot',need:'ball',from:6,unit:'of 10',max:10,show:'p-hit',how:'A gate of two big steps, eight steps away. 10 passes with your weaker foot. Count the ones that go through.'},
 {id:'shots',t:'Low shots',need:'ball',from:7,unit:'of 10',max:10,show:'s-gate',how:'Two shoes are the goal, three steps apart, ten steps away. 5 shots with each foot. Count the goals.'},
 {id:'juggle',t:'Juggling',need:'ball',from:7,unit:'touches',max:9999,how:'Keep the ball in the air with your feet and thighs. The best of three tries counts.'},
 {id:'wall',t:'Wall passes',need:'wall',from:8,unit:'in 30 seconds',max:60,show:'p-wall',how:'Stand four big steps from the wall. How many passes in 30 seconds? Use both feet.'},
 {id:'stand',t:'Balance',need:'none',from:6,unit:'seconds',max:60,how:'Stand on your weaker leg with your hands on your hips, beside something you can hold. Stop at 60 seconds.'}];
const WEEK={
  // Monday, 0:00 on this phone.
  monday(t){const d=new Date(t);d.setHours(0,0,0,0);d.setDate(d.getDate()-(d.getDay()+6)%7);return d.getTime()},
  // Which week of the plan it is, from 0. Counts Mondays, so summer time does not matter.
  number(from,now){return Math.max(0,Math.round((WEEK.monday(now)-WEEK.monday(from))/DAYMS/7))},
  // The most that we suggest: days in a week and minutes in a session. A team usually comes on top of it.
  most:age=>age<=6?{days:2,min:30}:age<=9?{days:3,min:45}:age<=12?{days:4,min:60}:age<=17?{days:4,min:75}:{days:5,min:90},
  // The order of skills beside the goal. Small children play with the ball; positions start later.
  skills(age,pos){
    const all=['dribble','passing','touch','shoot','defend','brain','speed'],first=age<=12?[]:{Goalkeeper:['passing','touch','brain'],Defender:['defend','passing','brain','speed'],Midfielder:['passing','touch','brain'],Winger:['dribble','speed','shoot'],Striker:['shoot','touch','speed']}[pos]||[];
    return age<=7?['dribble','touch','passing','shoot']:[...first,...all.filter(f=>!first.includes(f))];
  },
  // The skills of one week: the goal every second time, and the others in turn, so that nothing is forgotten.
  week({age,days,goal,pos},n){
    const m=WEEK.most(age),easy=n%4==3,d=cl(days,1,m.days),count=easy&&d>1?d-1:d,rest=WEEK.skills(age,pos).filter(f=>f!=goal),each=goal?Math.max(1,Math.floor(d/2)):d,out=[];let k=goal&&d==1?n>>1:n*each;
    for(let i=0;i<count;i++)out.push(goal&&(d==1?n%2==0:i%2==0)?goal:rest[k++%rest.length]);
    return{list:out,easy,block:n%4,tests:n%4==3||n==0};
  },
  // Which of them are done: every training of this week with that skill counts once.
  done(list,log,now){const from=WEEK.monday(now),l=log.filter(x=>x.at>=from&&x.at<=now+6e4).map(x=>x.f);return list.map(f=>{const i=l.indexOf(f);if(i<0)return false;l.splice(i,1);return true})},
  // Exercises for a training: [main, ball time]. n changes them each time. null: words from SOLO or FOCUS are used.
  pick(f,age,eq,n){
    const l=fitting(f,age,eq),own=l.filter(e=>e.need!='all'),group=l.filter(e=>e.need=='all'),at=(a,i)=>a.length?a[i%a.length].id:null;
    if(!l.length)return[null,null];if(eq=='all'&&group.length)return[at(group,n),own.length?at(own,n):group.length>1?at(group,n+1):null];
    return[at(l,n),l.length>1?at(l,n+1):null];
  },
  // How often this skill was trained before today, and the week: so exercises change, but not while you are training.
  turn(f,log,now){const d=new Date(now);d.setHours(0,0,0,0);return log.filter(l=>l.f==f&&l.at<d.getTime()).length+Math.floor(WEEK.monday(now)/DAYMS/7)},
  // A test over time: first, best, last, and how much better than the first (always positive when better).
  result(t,list){const l=list.filter(x=>x.k==t.id).sort((a,b)=>a.at-b.at);if(!l.length)return null;const v=l.map(x=>x.v),best=Math[t.low?'min':'max'](...v),r=x=>Math.round(x*10)/10;return{n:l.length,first:v[0],best,last:v.at(-1),up:r(t.low?v[0]-best:best-v[0]),at:l.at(-1).at,list:l}},
  fits:(age,eq)=>SMALL.filter(t=>age>=t.from&&(t.need=='none'||HAVE[eq].includes(t.need))),
  // The last weeks, oldest first: how many trainings in each.
  weeks(log,now,n=8){const m=WEEK.monday(now),out=Array(n).fill(0);for(const l of log){const i=n-1-Math.round((m-WEEK.monday(l.at))/DAYMS/7);if(i>=0&&i<n)out[i]++}return out}
};
