/* ---------- EXERCISES ----------
   Every exercise has a drawing in DRILLS under the same key. The first seven are in js/lessons.js under the name of their skill.
   Places are in real metres from the far left corner. No screen code here.
   f: skill. need: ball (one ball, and stones or shoes as cones), wall (also a wall), all (other players). from: youngest age. n: how much. */
const EXERCISES=[
 {id:'dribble',f:'dribble',need:'ball',from:6,n:'4 rounds, then 4 with the other foot'},{id:'passing',f:'passing',need:'all',from:8,n:'3 minutes in each direction'},{id:'touch',f:'touch',need:'all',from:9,n:'8 each, then change places'},
 {id:'shoot',f:'shoot',need:'all',from:9,n:'6 shots with each foot'},{id:'defend',f:'defend',need:'all',from:8,n:'6 duels, then change places'},{id:'speed',f:'speed',need:'ball',from:8,n:'6 sprints with full rest'},{id:'brain',f:'brain',need:'all',from:8,n:'4 times 2 minutes, change the middle'}];
{
const men=t=>pl(t),run=t=>t.split(' ').filter(Boolean).map(m=>{ // A8:9,4 runs there, ~ slalom, ^ feint, <x,y<x,y through these places
  const[a,...via]=m.split('<'),[p,x,y]=a.split(/[:,~^]/),o={p,x:+x,y:+y};if(/~/.test(a))o.do='weave';if(/\^/.test(a))o.do='feint';if(via.length)o.via=via.map(v=>v.split(',').map(Number));return o});
const ex=(id,f,need,from,title,n,area,you,them,cones,ball,...steps)=>{EXERCISES.push({id,f,need,from,n});const{area:_,...s}=fromMetres({title,area,you:men(you),them:them?men(them):[],cones,ball,steps:steps.map(([say,ball,moves='',sec=2])=>({say,sec,ball,moves:run(moves)}))});DRILLS[id]=s};
const full=(id,f,need,from,title,n,you,them,ball,...steps)=>{EXERCISES.push({id,f,need,from,n});DRILLS[id]={title,you:pl(you),them:pl(them),cones:[],ball,steps}};

/* dribbling */
ex('d-turn','dribble','ball',5,'Stop and turn','6 trips, a new turn each time',[12,5],'10:1.5,2.5','',[[2,1],[2,4],[10,1],[10,4]],'A10',
 ['Small touches to the other side. The ball stays close to your foot.','A10','A10:9.3,2.5',3],['Stop the ball with the sole, turn your body around it and pull it back.','A10','A10:8.4,2.8<9.7,2.9',1.6],['Two quick touches to get away from the turn.','A10','A10:3,2.5',2.2],['Turn again, now with the inside of the other foot.','A10','A10:4,2.2<2.3,2.1',1.6]);
ex('d-eight','dribble','ball',7,'Figure of eight','6 rounds, then change direction',[10,6],'10:4.75,3','',[[3,3],[6.5,3]],'A10',
 ['Go around the first cone. Use the inside of the foot in the turn.','A10','A10:4.75,3<5.6,4.1<7.5,3<5.6,1.9',4],['Across the middle, then around the other cone with the outside of the foot.','A10','A10:4.75,3<3.9,4.1<2,3<3.9,1.9',4],['Once more, a little faster. If the ball runs away, slow down.','A10','A10:4.75,3<5.6,4.1<7.5,3<5.6,1.9',3.6]);
ex('d-box','dribble','ball',6,'Four corners','4 rounds of one minute',[9,9],'10:4.5,4.5','',[[1,1],[8,1],[8,8],[1,8]],'A10',
 ['Dribble to a corner with your eyes up.','A10','A10:7,2',1.8],['Turn before the cone and go back to the middle.','A10','A10:4.5,4.5<7.3,2.6',2],['Choose another corner and another turn.','A10','A10:2,7',1.8],['Every turn ends with a burst of three fast steps.','A10','A10:4.5,4.5<1.7,6.4',2]);
ex('d-feint','dribble','all',8,'Beat the defender','8 duels, then change places',[17,8],'8:1,4','5:8.5,4',[[15,3],[15,5]],'A8',
 ['Dribble straight at the defender, so that they must stop.','A8','A8:4,4 B5:7.4,4',2],['Drop your shoulder to one side. When they lean, burst past the other side.','A8','A8:12,3.2^',3],['Go through the gate. The first touch after the feint is a big one.','A8','A8:16,4 B5:10,4.5',1.6]);

/* passing */
ex('p-wall','passing','wall',6,'Wall passes, both feet','3 times 20, right and left in turn',[10,6],'8:2,3 10:8.5,3','',[[8.5,1.6],[8.5,4.4]],'A8',
 ['Number 10 shows the wall. Pass with the inside of the foot, ankle firm.','A10','',1.5],['The ball comes straight back. Small steps, so that you are ready.','A8','A8:2,3.3',1.5],['Stop it with one foot and pass with the other.','A10','',1.5],['Easy? Take one step back. Hard? Take one step closer.','A8','A8:1.4,3',1.5]);
ex('p-hit','passing','ball',6,'Hit the gate','10 passes with each foot, count the hits',[12,6],'8:1.5,3','',[[8,2],[8,4]],'A8',
 ['Put your standing foot beside the ball, toes towards the gate.','A8','A8:2,3',1.2],['Pass through the gate with the inside of the foot. The ball stays on the grass.',[10,3],'',1.6],['Follow it and stop it.','A8','A8:9.6,3',2],['Bring it back with small touches. The next pass is with the other foot.','A8','A8:2,3.4<8.6,4.9<5,4.4',3.4]);
ex('p-gate','passing','all',7,'Pass through the gate','Two minutes, count the passes that go through',[14,7],'8:1.5,3.5 10:12.5,3.5','',[[7,2.6],[7,4.4]],'A8',
 ['Look at the gate, then at the ball. Pass through the middle.','A10','A10:12.2,3.5',1.6],['One touch to stop it, one to send it back.','A8','A8:1.8,3.5',1.6],['Now move to the side and pass from an angle.','A8','A8:2,5',1.4],['Your friend moves too, to where the ball comes out.','A10','A10:12,2.2',1.6]);
ex('p-go','passing','all',9,'Pass, go, get it back','8 each, on both sides',[17,9],'8:1.5,6 9:9,2','',[[6.5,6]],'A8',
 ['Dribble towards the cone. It stands for a defender.','A8','A8:4.3,6',1.4],['Pass to the feet of 9 and run at once.','A9','A8:6.4,7.5',1.5],['9 plays it first time into your path, behind the cone.','A8','A8:12,6 A9:9.4,2.6',1.8],['Take it with you at speed. Then change places.','A8','A8:16,5',1.4]);
ex('p-square','passing','all',8,'Two-touch square','3 minutes, then the other way round',[13,13],'6:1.5,1.5 8:11.5,1.5 10:11.5,11.5 4:1.5,11.5','',[[1,1],[12,1],[12,12],[1,12]],'A6',
 ['Before the ball comes, take a step away from your cone.','A8','A8:10.6,2.2',1.5],['First touch towards the next player, second touch is the pass.','A10','A10:10.8,10.6',1.5],['Pass to the foot that is further away, so that they can play on.','A4','A4:2.4,10.8',1.5],['Listen: the coach calls “across”, and the pass goes through the middle.','A8','A8:10.8,2.6',1.8]);
ex('p-long','passing','all',12,'Long pass to a friend','10 with each foot, rest when your leg is tired',[34,9],'6:3,4.5 11:30,4.5','',[[28,2],[28,7],[32,2],[32,7]],'A6',
 ['Push the ball a little ahead, to the side of your kicking foot.','A6','A6:4.5,4.3',1.2],['Standing foot beside the ball, strike through the lower half with the laces.','A11','A11:29.6,4.5',2.2],['The first touch stops the ball inside the square.','A11','A11:30.6,4',1.2],['Send it back. A friend too far away? Come closer: a clean pass is better than a long one.','A6','A6:4.5,4.8',2.2]);

/* first touch */
ex('t-wall','touch','wall',8,'Touch to the side at the wall','10 to the right, 10 to the left',[10,8],'8:2.5,4 10:8.8,4','',[[2.5,2.2],[2.5,5.8]],'A8',
 ['Pass to the wall. Number 10 shows the wall.','A10','',1.5],['Turn your foot out and take the ball to the side, not under your body.','A8','A8:2.6,4.3',1.5],['Two steps with the ball, past the cone.','A8','A8:3.4,6.6',1.3],['Pass from the new place. The next touch goes to the other side.','A10','A10:8.8,5.8',1.6]);
ex('t-out','touch','ball',6,'Push it, catch it, turn','10 times, change the foot',[11,6],'10:1.5,3','',[[8.5,1.8],[8.5,4.2]],'A10',
 ['Push the ball ahead, softer than a pass.',[6.6,3],'A10:3,3',1.2],['Run after it and stop it before the cones.','A10','A10:6.6,3',1.5],['With the same touch, turn away to the side.','A10','A10:5,4.4<7,4',1.5],['Go back to the start, with your head up.','A10','A10:1.5,3',1.8]);
ex('t-half','touch','all',10,'Open up and turn','2 minutes in the middle, then change',[19,7],'6:1.5,3.5 8:9.5,3.5 9:17.5,3.5','',[[9.5,2],[9.5,5]],'A6',
 ['Look over your shoulder before the ball comes.','A6','A8:8.7,3.3',1.3],['Stand half turned. Take the ball with the foot that is further away.','A8','A8:9,3.8',1.6],['One touch and you face the other side.','A8','A8:10.6,3.9',1],['Pass, and get ready for the next one from there.','A9','A9:17,3.5 A8:10,3.5',1.6]);
ex('t-cone','touch','all',8,'Touch around the cone','8 each, 4 to every side',[15,7],'8:1.5,3.5 10:9.2,3.5','',[[10.8,3.5]],'A8',
 ['A firm pass to the feet. The cone behind 10 is the defender.','A10','A10:8.8,3.5',1.6],['The first touch goes past the cone, not towards it.','A10','A10:12.6,4.2<10.6,4.9',1.8],['Turn and look for your friend.','A10','A10:12,2.4<13.4,3.4',1.8],['Pass it back beside the cone, and start again.','A8','A8:2,3',1.7]);

/* shooting */
ex('s-gate','shoot','ball',5,'Small goal','10 shots with each foot, count the goals',[13,8],'9:1.5,4','',[[9.5,2.9],[9.5,5.1]],'A9',
 ['Two stones or shoes are the goal. Dribble a little to the side.','A9','A9:4,4.9',1.5],['Look at the corner, then at the ball. Place it low.',[11.5,3.6],'',1.6],['Every shot counts. Fetch the ball and stop it.','A9','A9:11.2,3.7',2.2],['Come back around the goal and shoot from the other side.','A9','A9:4,3<9.5,1.8',3]);
ex('s-wall','shoot','wall',8,'Wall, touch, shot','8 with each foot',[13,10],'8:3,3.5 10:9.5,3.5','',[[10.5,6.3],[10.5,8.7]],'A8',
 ['Pass to the wall. Number 10 shows the wall.','A10','',1.6],['The ball comes back while you are moving.','A8','A8:3.4,4',1.5],['Take it to the side, ready for the shot.','A8','A8:5,6.4',1.3],['Shoot low between the two cones. Aim first, power later.',[12.2,7.6],'A8:5.4,6.6',1.6]);
full('s-run','shoot','all',10,'Dribble and finish','6 from each side','9:72,62','1:97,50','A9',
 st('Dribble towards goal at a speed that you can control.','A9','A9:80,58 B1:96,51',2),st('Look up: where is the goalkeeper?','A9','A9:85,56 B1:95,52',1.4),st('Place it low into the far corner, across the goalkeeper.',[100,46],'A9:87,55 B1:95.500,50',1.2));
full('s-two','shoot','all',9,'Give, go and shoot','6 each, from both sides','8:66,56 9:81,46','1:97,50','A8',
 st('Pass to 9 with your back foot and run.','A9','A8:70,58',1.5),st('9 lays it softly into your path.','A8','A8:80,57 A9:82,46',1.9),st('One touch forward, not to the side.','A8','A8:84,56 B1:96,51',1.1),st('Finish low. Follow the shot, there can be a rebound.',[100,46.5],'A8:88,55 B1:96,50',1.2));
full('s-cut','shoot','all',11,'Cut-back and finish','5 from each side, then change places','7:78,82 9:72,52 10:70,40','1:97,50','A7',
 st('7 goes outside, towards the goal line. 9 and 10 wait.','A7','A7:88,82 A9:75,52 A10:73,41 B1:97,53',2.4),st('Now they run: 9 to the near side, 10 to the far side.','A7','A7:93,76 A9:85,57 A10:84,43 B1:97.500,54',2),st('The pass goes low and backwards, away from the goalkeeper.','A9','A9:86,56 A10:89,44',1.5),st('First time, with the inside of the foot.',[100,47],'B1:97,52',1.1));

/* defending */
ex('f-shield','defend','ball',7,'Roll it and protect it','8 times, both sides',[11,6],'4:1.5,3','',[[8.5,1.6],[8.5,4.4]],'A4',
 ['Push the ball ahead and imagine an attacker beside you.',[6.4,3],'A4:3,3.2',1.2],['Get there first and put your body between the attacker and the ball.','A4','A4:6.4,3',1.5],['Knees bent, arms a little out for balance, never to push.','A4','A4:6.9,2.6',1.4],['Turn away from the danger and bring the ball home.','A4','A4:1.8,3<7.3,3.6<5,4.2',3]);
ex('f-delay','defend','all',9,'Slow them down, help comes','6 times, then change places',[18,9],'4:9,4.5 5:16.5,6.5','9:3,4.5',[[17,2],[17,7]],'B9',
 ['4 runs out, then makes small steps before the attacker.','B9','A4:7.2,4.5 B9:4.8,4.5 A5:14,5.8',1.6],['Do not dive in. Go back slowly and keep them in front of you.','B9','A4:9.6,4.2 B9:7.3,4.6 A5:12,5.6',1.8],['5 arrives and says it loudly: “I am here!”','B9','A4:10.4,4 B9:8.4,4.8 A5:10.6,6',1.5],['Now 4 steps in, and 5 takes the ball.','A5','A4:9.7,3.9 A5:9.4,5.6',1.1]);
ex('f-cover','defend','all',11,'Press and cover, 2 against 2','4 times 2 minutes',[20,15],'4:14,5 5:14,10','9:5,4 11:5,11',[[18,2],[18,13]],'B9',
 ['The nearest defender goes to the ball. The other one comes inside.','B9','A4:8,4.4 A5:11,7.5 B9:5.6,4',1.8],['4 presses, 5 stands behind and sees both the ball and 11.','B9','A4:7.4,4.2 A5:10.6,7.2 B11:6.5,11.4',1.4],['The pass goes across. While it rolls, the roles change.','B11','A5:8.8,10.6 A4:10.6,7.6 B11:6.8,11.4',1.6],['5 presses, 4 covers. Always one near, one behind.','B11','A5:8.4,11 A4:10.8,8 B9:6,4.6',1.6]);
ex('f-front','defend','all',10,'Step in front','8 times, then change places',[20,8],'5:15,4.6','6:2.5,4 9:13,4',[[18,2],[18,6]],'B6',
 ['Stand close behind, a little to one side, and look at the ball.','B6','A5:14.2,4.8 B9:12.6,4',1.5],['The moment the pass leaves the foot, you go.','A5','A5:10.8,4.9 B9:12,3.6',1.5],['Too late? Then stay behind them and do not foul.','A5','A5:8,5.6 B6:3.5,4',1.5],['You have the ball: lift your eyes and play on.','A5','A5:4,7 B6:4.6,4.4',1.8]);

/* speed */
ex('v-zig','speed','ball',8,'Zigzag at speed','6 runs, walk back each time',[18,8],'7:1.5,4','',[[4.5,2.2],[7.5,5.8],[10.5,2.2],[13.5,5.8]],'A7',
 ['Around the outside of every cone. Short steps before the turn.','A7','A7:14.6,4.6<4.5,1.3<7.5,6.7<10.5,1.3<13.3,6.7',5.5],['After the last cone, a big touch and sprint.','A7','A7:17.4,4',1.3],['Walk back and breathe. A tired sprint does not make you faster.','A7','A7:9,4',4]);
ex('v-line','speed','ball',10,'Turn at the line','5 times, one minute rest between',[16,5],'7:8,2.5','',[[2,1],[2,4],[8,1],[8,4],[14,1],[14,4]],'A7',
 ['Sprint with the ball to the first line.','A7','A7:13.4,2.5',1.7],['Low hips, turn with the outside of the foot.','A7','A7:12,2.9<14,3',1.3],['All the way to the other line.','A7','A7:2.6,2.5',2.6],['Turn once more and finish in the middle.','A7','A7:8,2.5<2,2',2.4]);
ex('v-race','speed','all',8,'Race to the ball','6 races with full rest, change the start',[20,9],'10:1.5,7.5 7:3,3.5','8:3,5.2',[[18,2],[18,7]],'A10',
 ['10 sends the ball into the space. Both start when the ball moves.',[11,4.4],'A7:6.6,3.7 B8:6.2,5.3',1.3],['Fast short steps first. Use your body fairly, no hands.','A7','A7:11,4.2 B8:9.8,5.4',1.3],['The winner goes through the gate, the other one chases.','A7','A7:18.6,4.4 B8:16.4,5.4',1.9]);

/* game understanding */
ex('b-gates','brain','ball',7,'Eyes up, four gates','4 times one minute, count the gates',[13,11],'10:6.5,5.5','',[[2,2],[3.6,2],[9.6,2],[11.2,2],[2,9],[3.6,9],[9.6,9],[11.2,9]],'A10',
 ['Look first: which gate is free? Say its name out loud.','A10','A10:10.4,3',2],['Through it. While you turn, you already look for the next one.','A10','A10:7,4.6<10.4,1<8,1.4',2.6],['Change the direction, not always the nearest gate.','A10','A10:2.8,8<4.6,6.4',2.2],['Through, and look up again.','A10','A10:6.5,5.5<2.8,10<5,9.8',2.6]);
ex('b-scan','brain','wall',8,'Look behind you, then play','3 times 10 passes',[11,9],'8:4.5,4.5 10:9.8,4.5','',[[1.2,1.4],[1.2,3],[1.2,6],[1.2,7.6]],'A8',
 ['Pass to the wall. Number 10 shows the wall.','A10','',1.4],['While the ball travels, look behind you: which gate will you take?','A8','A8:4.3,4.7',1.5],['Open your body with the first touch.','A8','A8:3.4,5.6<4.6,5.4',1.3],['Through the gate that you chose. A friend can call “left” or “right”.','A8','A8:0.6,6.8',1.5]);
ex('b-free','brain','all',10,'Find the free gate','8 each, then change places',[17,11],'6:1.5,5.5 10:8,5.5','4:12,5.5',[[15,1.5],[15,3.5],[15,7.5],[15,9.5]],'A6',
 ['Look over your shoulder: where does the defender stand?','A6','A10:7.6,5.2 B4:11.4,5',1.4],['The defender comes to one side, so the other gate is free.','A10','A10:7.8,5.8 B4:10.6,4.4',1.5],['The first touch already goes to the free side.','A10','A10:10.4,7.8 B4:11.4,5.8',1.3],['Speed up through the gate.','A10','A10:16,8.5 B4:13.6,6.8',1.7]);
ex('b-three','brain','all',11,'3 against 2','6 attacks, then change places',[27,18],'10:3,9 7:4,16 11:4,2','4:15,7 5:15,11',[[25,2],[25,16]],'A10',
 ['The player with the ball runs at the defenders. The others stay wide.','A10','A10:9.4,9 A7:10,16 A11:10,2 B4:14,7.4 B5:13.8,10.4',1.9],['One defender must come. That is the sign.','A10','A10:11,9.2 A7:12.4,15.6 A11:12.4,2.6 B5:13.2,9.8 B4:14.6,6.6',1.2],['Pass to the side where the defender came from.','A7','A7:17,14.6 A10:13,11.6 A11:16,3 B5:14.6,11.4 B4:16.2,7.6',1.7],['Reach the line, or play it inside again if it closes.','A7','A7:25,13 A11:22,4 A10:17,12.4 B4:20.5,9 B5:19,12',2]);
ex('b-third','brain','all',12,'Play to the third player','3 times 2 minutes',[23,13],'6:2,6 9:15,5 8:6.5,11','4:17,5.6 6:9,8.6',[[21,3],[21,10]],'A6',
 ['The pass to 8 is closed, so 6 looks further.','A6','A6:2.6,6 A9:14,4.6 B6:7.4,8.8',1.4],['Pass to 9, who comes to the ball. 8 is already running.','A9','A9:13,4.4 A8:9.8,10.8 B4:15,5 B6:8.4,8',1.7],['9 plays one touch back into the path of 8.','A8','A8:14,9 A9:13,4 B6:10,7.4 B4:15.2,5.4',1.6],['8 faces forward with space. Nobody followed the run.','A8','A8:21,7.6 B4:17.8,6.4',1.8]);
}
const EX=Object.fromEntries(EXERCISES.map(e=>[e.id,e]));
const HAVE={all:['ball','wall','all'],wall:['ball','wall'],ball:['ball'],none:[]}; // what can be done with what the player has
// Exercises for one skill that fit the age and what the player has, the ones for other players first when there are players.
const fitting=(f,age,eq)=>{const all=TIER.exercises().filter(e=>e.f==f&&HAVE[eq].includes(e.need)&&(eq!='all'||e.need!='wall')),ok=all.filter(e=>e.from<=age),l=ok.length?ok:all.slice().sort((a,b)=>a.from-b.from).slice(0,1);return l.sort((a,b)=>(b.need=='all')-(a.need=='all'))};
