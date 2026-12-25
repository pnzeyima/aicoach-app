/* ---------- LESSONS: x runs 0-100 towards the goal we attack, y 0-100 from far to near touchline ---------- */
const pl=s=>s.split(' ').map(p=>{const[n,x,y]=p.split(/[:,]/).map(Number);return[n,x,y]});
const st=(say,ball,moves,sec=3)=>({say,ball,sec,moves:(moves||'').split(' ').filter(Boolean).map(m=>{const[p,x,y]=m.split(/[:,~^]/),o={p,x:+x,y:+y};if(m.endsWith('~'))o.do='weave';if(m.endsWith('^'))o.do='feint';return o})});
const LESSONS=[
{title:'Give and go',about:'Two players beat one defender. The first skill of team football.',you:pl('8:52,55 9:68,42'),them:pl('4:62,52 5:80,46 1:97,50'),ball:'A8',steps:[
 st('8 dribbles straight at the defender. Make him choose: you or the pass.','A8','A8:58,55 B4:62,54'),
 st('Pass to 9 and sprint at once. The pass is only half of the move.','A9','A8:66,62 A9:69,42 B4:61,54',2),
 st('9 returns it first time into the space behind the defender.','A8','A8:79,58 B4:67,52 B5:82,52',2.2),
 st('8 is through. Look up, then pass the ball low into the corner.',[100,46],'A8:86,56 B5:85,52 B1:96,52 A9:80,42',2)]},
{title:'Overlap on the wing',about:'The full-back runs outside the winger to make two against one.',you:pl('2:45,88 7:66,84 9:80,48 10:66,56 11:78,20'),them:pl('3:74,82 4:84,56 5:84,42 6:68,64 2:80,24 1:97,50'),ball:'A7',steps:[
 st('7 has the ball and faces the full-back. He stands still to freeze him.','A7','A2:52,92 B3:72,83',2.5),
 st('7 dribbles inside and drags the full-back with him. 2 sprints outside.','A7','A7:70,72 B3:73,70 A2:70,94 B6:69,68'),
 st('Pass into the path of 2, not to his feet.','A2','A2:86,93 A9:86,48 A11:86,34 B4:87,58 B5:87,44',2.3),
 st('Attackers arrive at different spots: near post, far post, edge of the box.','A2','A2:92,86 A9:93,54 A11:92,38 A10:82,54 B4:92,60 B5:90,46 B1:97,54',2),
 st('Low cut-back to the free player, who finishes first time.','A10','A10:86,54 B5:92,49',1.6),
 st('Goal chance made by a run that never touched the ball inside.',[100,47],'B1:97,52',1.2)]},
{title:'Third-man run',about:'A passes to B so that C can receive free. Central to positional play, the school of Cruyff and Guardiola.',you:pl('4:30,50 6:46,50 8:50,70 9:68,48 7:64,88 11:64,12'),them:pl('9:40,46 10:52,46 8:55,62 4:74,52 5:74,40 1:97,50'),ball:'A4',steps:[
 st('4 wants to find 8, but the direct pass is blocked.','A4','A4:33,50 B9:38,47 B8:51,63',2.5),
 st('So he plays up to 9, who comes short and pulls a defender out.','A9','A9:62,50 B4:66,51 A8:54,70',2.2),
 st('8 starts running while the ball travels. That is the secret.','A9','A8:60,64 B8:56,62',1.4),
 st('9 sets it back one touch. 8 receives facing the goal.','A8','A8:66,62 A9:64,46 B4:67,53',1.6),
 st('Now 8 attacks the open space behind the defender who stepped out.','A8','A8:82,58 A7:84,82 A11:84,20 B5:82,48 B4:78,56',2.6)]},
{title:'Play out from the back',about:'Beat a high press calmly by making the pitch wide and finding the spare player.',you:pl('1:4,50 5:16,28 4:16,72 3:30,8 2:30,92 6:28,50 8:46,64 10:48,36'),them:pl('9:24,50 11:26,24 7:26,76 10:38,50 8:46,60 6:48,38'),ball:'A1',steps:[
 st('Centre-backs go wide, full-backs go high. The press must cover more grass.','A1','A5:12,24 A4:12,76 A3:34,6 A2:34,94',2.5),
 st('Goalkeeper plays to 5. The nearest attacker jumps to press him.','A5','A5:13,24 B9:18,38 B11:20,22 B7:26,64 B10:32,46',2.2),
 st('His run leaves space. 6 moves off the shadow of 9 to show for the ball.','A6','A6:25,38 B10:30,42 B11:18,20',1.9),
 st('6 is under pressure, so one touch wide to the free full-back.','A3','A3:42,8 B10:27,40 B6:46,26',1.8),
 st('The press is beaten. Drive forward and support him quickly.','A3','A3:60,12 A10:62,34 A8:60,58 B6:58,22',2.8)]},
{title:'Switch the play',about:'Draw the opponent to one side, then attack the other.',you:pl('2:46,90 7:62,88 8:48,70 6:38,50 5:30,34 11:62,8 9:72,48'),them:pl('11:52,82 8:56,72 6:56,56 10:52,40 3:70,82 5:74,60 4:74,46 2:70,32 1:97,50'),ball:'A7',steps:[
 st('Keep the ball on one side. Count how many defenders come across.','A8','A7:62,90 B2:71,38 B10:54,50 B11:54,80',2.2),
 st('Do not force it. Go back to 6, who opens his body to see the far side.','A6','A6:38,54 B10:50,54 B6:52,60',1.9),
 st('11 stays wide on the touchline with patience.','A6','A6:41,48 A11:66,6',1.3),
 st('One long pass across the pitch. The ball runs faster than any defender.','A11','A11:72,8 B2:73,26 B4:77,42',2.4),
 st('11 is one against one with space. Attack him at speed!','A11','A11:86,18 B2:82,22 A9:86,48 A7:86,72 B4:86,42 B5:85,56',2.6)]},
{title:'Counter-press',about:'Win the ball back in the seconds after you lose it. Associated with Rangnick and Klopp.',you:pl('10:66,50 8:58,64 9:74,42 7:68,76 11:70,24 6:50,48'),them:pl('6:72,54 8:64,36 4:84,54 5:84,38 9:46,52 1:97,50'),ball:'A10',steps:[
 st('10 tries to dribble and loses it. This is the moment.','B6','A10:69,52 B6:71,54',1.6),
 st('No one runs back first. The nearest player attacks the ball, the others close the exits.','B6','A10:71,52 A8:67,60 A9:74,47 A7:72,64 A6:60,50 B6:72,55 B8:64,38',1.8),
 st('Every short pass is covered, so he panics and the ball is won.','A8','A8:71,57 A10:72,52 A9:78,46 B6:69,54',1.3),
 st('The opponent was opening up to attack, so the goal is close and open.','A9','A9:85,46 A11:84,28 B4:84,52 B5:84,34',1.6),
 st('Finish quickly. If you do not win it in about five seconds, drop back into shape.',[100,52],'A9:88,47 B1:96,49',1.2)]},
{title:'Compact defending',about:'Move as one block and protect the middle. Arrigo Sacchi built great teams on this.',you:pl('1:4,50 3:22,24 5:20,42 4:20,58 2:22,76 11:36,22 6:34,42 8:34,58 7:36,78 10:46,44 9:48,56'),them:pl('6:56,50 11:44,8 7:44,92 9:28,50 10:42,50 5:70,36 3:60,14 2:60,86'),ball:'B6',steps:[
 st('Two lines of four, close together. The middle is shut.','B6','',2),
 st('Ball goes wide: the whole team slides across together.','B11','A3:26,12 A5:21,30 A4:21,46 A2:23,60 A11:38,13 A6:34,28 A8:34,44 A7:36,60 A10:46,30 A9:46,44',2.6),
 st('3 presses. 5 covers behind him. The far side comes inside, not out.','B11','A3:38,10 A5:26,22 A11:43,14 A6:36,22',1.8),
 st('He must pass back, so everyone steps up and wins ground.','B3','A3:36,16 A5:30,32 A4:30,46 A2:31,60 A11:52,15 A6:44,30 A8:44,44 A10:54,30 A9:54,42 A7:46,58 A1:10,50 B9:38,46',2.6)]},
{title:'Defend deep and counter',about:'Invite pressure, win it, and reach goal in a few passes. Italian football made it an art.',you:pl('1:4,50 5:16,42 4:16,58 3:18,28 2:18,72 6:27,50 8:29,64 10:29,36 9:46,50 7:34,80 11:34,22'),them:pl('10:34,52 8:42,40 9:22,50 7:30,86 11:30,14 5:54,38 4:54,62 1:96,50'),ball:'B10',steps:[
 st('The opponent has the ball, but there is no space near our goal.','B10','A6:29,50',2),
 st('He forces a pass through the middle. 6 has read it and steps in front.','A6','A6:28,49 B9:21,50',1.4),
 st('First pass forward, to feet. 7 and 11 are already sprinting.','A9','A9:50,50 A7:48,82 A11:48,18 B4:55,58 B5:56,38',1.8),
 st('9 holds it, then releases 11 into the open side.','A11','A11:72,24 A7:70,78 A9:60,52 B5:68,34 B4:66,58',2.3),
 st('Three against two. Drive at the defender until he commits.','A11','A11:84,32 A7:86,64 A9:78,50 B5:87,34 B4:80,54',2.2),
 st('Square pass, easy finish. Eleven seconds of football.','A7','A7:91,60 B1:96,42',1.2)]},
{title:'Three against two',about:'The most common chance after winning the ball. Patience first, then speed.',you:pl('10:50,50 7:52,82 11:52,18'),them:pl('4:72,56 5:72,42 1:96,50'),ball:'A10',steps:[
 st('10 runs straight at the two defenders. 7 and 11 stay wide.','A10','A10:62,50 A7:62,82 A11:62,18 B4:76,55 B5:76,44',2.6),
 st('Do not pass too early. Wait until one of them steps out.','A10','A10:69,51 A7:72,80 A11:72,20 B4:75,53 B5:78,45',2),
 st('Now pass to the side that was left open.','A7','A7:82,74 A10:74,52 A11:82,28 B4:79,60 B5:82,50',2),
 st('The goalkeeper comes to 7, so the low pass across is better than the shot.','A11','A11:91,42 A7:86,72 B1:94,56 B5:86,48',2),
 st('Two passes, one easy finish.',[100,48],'B1:96,50',1.2)]},
{title:'Cross to the far post',about:'One player takes a defender to the near post. Another arrives behind everybody.',you:pl('7:72,86 9:76,52 11:74,20 10:66,50'),them:pl('3:80,78 5:84,54 4:83,42 2:82,28 1:97,50'),ball:'A7',steps:[
 st('7 takes the ball outside and looks up early.','A7','A7:80,90 A9:80,53 A11:80,24 A10:73,50 B3:82,84 B5:87,55 B4:87,44 B2:86,32',2),
 st('9 runs to the near post and takes a defender along.','A7','A7:86,90 A9:88,58 A11:84,26 A10:80,50 B3:85,84 B5:92,59 B4:89,49 B2:87,36 B1:97,53',1.8),
 st('Low and hard, between the defenders and the goalkeeper. 11 arrives late, so nobody follows.','A11','A11:93,35 B2:89,40 B4:91,46 B1:97,48',2),
 st('Side of the foot, first time. Speed comes from the pass.',[100,46],'B1:97.500,48',1.1)]},
{title:'Corner played short',about:'A corner without a high ball. Good when the opponents are taller.',you:pl('7:99,98 8:92,90 9:88,50 5:87,42 10:78,56'),them:pl('2:93,61 4:93,50 5:92,43 6:86,60 8:90,76 1:98,50'),ball:'A7',steps:[
 st('Everybody waits for the high ball. 7 plays it short to 8.','A8','A8:92,90 B8:91,83',1.6),
 st('7 is offside now, so 8 must not play it back. 8 turns inside instead.','A8','A8:86,84 A7:95,96 B8:88,79 B2:92,62',1.8),
 st('The defenders move towards the ball. 10 stands free at the edge of the box.','A10','A10:82,55 B6:85,61 B8:86,78',1.8),
 st('Low shot through the open space. The others watch for the rebound.',[100,53],'A9:91,53 A5:90,43 B1:98,51',1.3)]},
{title:'Run in behind',about:'A defence that stands far from its goal leaves grass behind it.',you:pl('6:46,50 8:54,60 9:70,50 11:68,22'),them:pl('4:74,57 5:74,43 6:60,50 2:73,24 1:95,50'),ball:'A8',steps:[
 st('Look at the space between the defenders and their goalkeeper.','A8','A8:57,61 B6:62,50',1.8),
 st('9 comes towards the ball. One defender follows and opens a gap.','A8','A9:65,50 B5:70,44 A11:69,23 A8:57.500,61',1.7),
 st('8 lifts the eyes, and 11 runs. The run starts before the pass, but behind the last defender.','A11','A11:84,34 B2:80,28 B5:78,41 B4:80,52 B1:93,48',2.9),
 st('First touch towards goal.','A11','A11:90,40 B1:94,45 B2:85,31 B5:85,41',1.5),
 st('Low into the far corner.',[100,52],'B1:96,47',1.2)]},
{title:'Pressing trap at the line',about:'Leave one pass open on purpose. The touchline helps you to win the ball.',you:pl('2:40,86 7:48,80 8:46,64 9:58,56 6:40,50'),them:pl('5:72,62 3:66,90 8:60,70 11:52,93 4:78,40 1:96,50'),ball:'B5',steps:[
 st('9 runs in a curve and closes the way to the middle.','B5','A9:68,56 A7:53,82 A8:52,67 A6:46,54',2.1),
 st('Only the pass to the side is open. That is the trap.','B3','A7:60,85 A9:69,64 A8:57,72 A2:46,90 A6:51,60',1.8),
 st('Now everybody closes. 7 presses, 8 and 2 take the short passes.','B3','A7:64.300,87 A9:69.500,73 A8:59,74 A2:51,91 B3:66.500,91',1.6),
 st('There is no way out, and 7 wins it.','A7','A7:66,89 B3:67.800,92',1.2),
 st('Play forward at once, while they are open.','A9','A9:80,65 A8:68,72 B5:77,57 B4:82,45',2.1)]},
{title:'Defend a cross',about:'Stop it if you can. If not: ball, opponent, space, in this order.',you:pl('1:3,50 2:22,84 4:12,56 5:12,45 3:14,33 6:22,58 7:34,70'),them:pl('11:26,90 9:20,51 10:24,40 8:32,56'),ball:'B11',steps:[
 st('2 goes to the winger. The others run back towards their own goal.','B11','B11:18,92 A2:16.500,87 A4:8,57 A5:8,48 A3:9,38 A6:14,60 B9:12,53 B10:14,43 B8:24,56 A7:28,72',2.1),
 st('Stand so that you see the ball and your opponent at the same time.','B11','B11:14,92 A2:16.300,88 A4:6.500,56 A5:6.500,48 B9:9.500,53 B10:10,44 A3:7.500,40 A6:12,62',1.4),
 st('2 is a step too late and the low cross comes. 4 steps in front of the attacker.','A4','A4:8,58 A1:3,51 B9:9,54',1.5),
 st('Clear it to the side, never across the middle.','A7','A7:36,77 A4:9,58 B11:20,90 B8:28,60',2),
 st('Out of the box together. Attackers who stay behind are offside.','A7','A7:44,80 A4:20,57 A5:20,48 A3:20,38 A2:22,82 A6:26,62 B9:14,53 B10:15,45',2.7)]}
];
// size: how much smaller the drill is in reality than on the board. The 3D view uses it.
const DRILLS={
 dribble:{title:'Cone slalom',size:0.2,you:pl('10:22,50'),them:[],cones:[[32,50],[40,50],[48,50],[56,50],[64,50],[72,50]],ball:'A10',steps:[st('Small touches, one with every step. Go around each cone, the ball close to your foot.','A10','A10:80,50~',6),st('Past the last cone, push the ball ahead and sprint.','A10','A10:100,50',1.8),st('Turn with the sole of your foot and come back.','A10','A10:80,50',2.5),st('Again, now with the other foot. Bend your knees and lift your eyes between the cones.','A10','A10:22,50~',6)]},
 passing:{title:'Pass and follow triangle',size:0.35,you:pl('6:30,70 8:50,25 10:70,70'),them:[],cones:[[30,74],[50,20],[70,74]],ball:'A6',steps:[st('Inside of the foot, ankle locked, pass to 8.','A8','',1.3),st('Follow your pass. 8 opens his body and plays to 10.','A10','A6:46,30',1.3),st('Everybody moves after passing.','A6','A8:67,64 A6:49,28',1.4),st('Change direction and use the weaker foot.','A8','A10:46,34',1.4)]},
 touch:{title:'First touch through the gate',size:0.35,you:pl('8:30,50 10:60,50'),them:pl('6:70,50'),cones:[[62,30],[68,30],[62,70],[68,70]],ball:'A8',steps:[st('Before the ball comes, look over both shoulders.','A8','A10:58,50',1.4),st('The pass arrives. The defender closes from behind.','A10','A10:56,50 B6:62,50',1.4),st('First touch goes away from him, through a gate.','A10','A10:66,72 B6:62,56',1.4),st('Second touch: accelerate.','A10','A10:84,74 B6:70,66',1.4)]},
 shoot:{title:'Turn and finish',you:pl('9:70,50 8:55,60'),them:pl('1:97,50'),cones:[[76,42]],ball:'A8',steps:[st('Check away, then come to meet the ball.','A9','A9:68,52',1.5),st('Turn across your body in one movement.','A9','A9:78,46',1.4),st('Standing foot beside the ball, head over it, aim low for the corner.',[100,54],'A9:84,46 B1:96,49',1.1)]},
 defend:{title:'One against one',size:0.5,you:pl('4:62,50'),them:pl('11:40,50'),cones:[[30,30],[30,70],[80,30],[80,70]],ball:'B11',steps:[st('Close the distance fast, then slow down before you arrive.','B11','A4:50,50 B11:43,50',1.6),st('Side-on and low. Show him to one side.','B11','A4:54,56 B11:50,60',1.6),st('Be patient. Watch the ball, not his feet.','B11','A4:61,62 B11:57,66',1.6),st('He takes a big touch: now step in and win it.','A4','A4:62,65 B11:60,68',1.1)]},
 speed:{title:'Sprint with the ball',size:0.28,you:pl('7:15,40 11:15,60'),them:[],cones:[[15,34],[15,66],[45,34],[45,66],[80,34],[80,66]],ball:'A7',steps:[st('Start with short fast steps, leaning forward.','A7','A7:45,40 A11:45,60',1.9),st('Longer touches in open space, using the laces.','A7','A7:80,40 A11:80,60',1.9),st('Walk back. Full recovery makes the next sprint fast.','A7','A7:50,40 A11:50,60',6)]},
 brain:{title:'Rondo, 4 against 1',size:0.35,you:pl('6:36,50 8:50,25 10:64,50 4:50,75'),them:pl('9:50,50'),cones:[[36,24],[64,24],[36,76],[64,76]],ball:'A6',steps:[st('Keep the ball away from the player in the middle.','A8','B9:44,40',1.2),st('Decide before it reaches you. Look first.','A10','B9:54,36',1.1),st('Always give two passing options.','A4','B9:58,56',1.1),st('One touch when you can, two when you must.','A6','B9:46,62',1.1)]}
};
const FOCUS={dribble:['Dribbling','Dribble through cones, then the same against a slow defender','Dribble races with stops, turns and fakes'],passing:['Passing','Pass and follow in a triangle, both feet','Wall passes: 20 right, 20 left, then two-touch'],touch:['First touch','First touch through a gate, away from pressure','Throw the ball up and control it with foot, thigh, then foot'],shoot:['Shooting','Turn and finish low into the corners','Pass-and-shoot from different angles, both feet'],defend:['Defending','One against one in a small channel','Shadow a partner without touching the ball'],speed:['Speed and agility','Short sprints with the ball, full rest between','Tag and reaction games over 5 to 10 metres'],brain:['Game understanding','Rondo, 4 against 1 or 3 against 1','Small game where you must scan before every touch']};
// Training alone: [main exercise, ball time] for each skill with what the player has.
const SOLO={
wall:{
 dribble:['Dribble towards the wall, turn before you touch it and burst away. Use stones or shoes as cones','Pass to the wall, control it and dribble away in a new direction'],
 passing:['Two-touch passes against the wall: 20 right, 20 left. Then choose a small target on the wall','Pass and move two steps to the side before it comes back'],
 touch:['Pass to the wall and take your first touch to the side, away from an imagined defender','Throw the ball at the wall and control it with foot or thigh'],
 shoot:['Mark a low target in each corner of the wall. Aim first, power later, both feet','Roll the ball in front of you and strike it on the move, low'],
 defend:['Pass to the wall, then close the ball down fast and stop side-on before it','Move sideways, low and balanced, as the ball comes back'],
 speed:['Pass to the wall, sprint to the ball and stop it. Rest fully between sprints','Quick small touches for 20 seconds, then rest for 40'],
 brain:['Before the ball comes back, look over your shoulder and say out loud what you see','Pass, look away, look back and control. Change your next move every time']},
ball:{
 dribble:['Slalom around stones or shoes. Then pretend a defender comes: fake, turn and burst away','Sole rolls, inside and outside touches, both feet'],
 passing:['Pass at a stone or tree from 5 steps, then 10. Count your hits with each foot','Short passes between your own feet, slowly then fast'],
 touch:['Throw the ball up, control it and take it away in one movement','Juggle with one bounce between touches, then without'],
 shoot:['Put down two shoes as a small goal. Place the ball low between them from different angles','Strike the ball softly with the laces from your hands and catch it'],
 defend:['Roll the ball away, chase it and get your body between it and an imagined attacker','Shuffle sideways around the ball, low and side-on'],
 speed:['Push the ball ahead, sprint after it and stop it. Walk back and rest fully','Fast small touches for 20 seconds, then rest for 40'],
 brain:['Dribble with your head up. Every few touches look at something and name it','Play a short match in your head: where is the space, what do you do?']},
none:{
 dribble:['Run a zigzag between stones with fakes: drop a shoulder, step over, change speed','Copy your favourite turns slowly without a ball, then faster'],
 passing:['Balance on one leg and swing the passing foot slowly, ankle locked. Change legs','Check to one side, then run to the other, as if asking for a pass'],
 touch:['Hop, land softly on one foot and hold for 3 seconds. Then turn as you land','Practise opening your body: look over both shoulders, then half-turn'],
 shoot:['Slow shooting movement: last step beside an imagined ball, body over it, follow through','Balance on the standing foot, eyes closed for a few seconds'],
 defend:['Mirror game: follow a partner or an imagined attacker sideways, low and side-on','Step forward fast, stop in balance, move back'],
 speed:['Short sprints of 5 to 10 metres from different starts. Walk back and rest fully','Quick feet over a line, forwards and sideways'],
 brain:['Watch part of a match, stop it and say what you would do next','Use the Decide tab, then act out the best choice']}};
const STAGES=[[6,'Fall in love with the ball','Play games and tag. Every child has a ball. No positions, no lectures.'],[9,'Master the ball','Hundreds of touches with both feet. Dribble a lot, copy tricks, try every position.'],[12,'Golden years for skill','Technique under light pressure, small games, simple decisions. Keep other sports too.'],[15,'Understand the game','Tactics and positions begin. Growth spurts can upset coordination, so lower the load when that happens.'],[18,'Prepare to perform','Position detail, strength taught by a qualified coach, match analysis and good sleep habits.'],[99,'Sharpen and maintain','Match-speed work, strength, recovery and tactical detail.']];

/* ---------- CHECKING SCENES FROM AI ---------- */
// The coach gives small exercises in real metres: area [length, width], and every place in metres from the far left corner. Here they become pitch numbers with a real size.
function fromMetres(o){
  const[a,b]=Array.isArray(o.area)?o.area.map(Number):[];if(!(a>=4&&a<=70&&b>=3&&b<=50))return o;
  const size=Math.round(cl(Math.max(a/1.05,b/.68)/94,.04,1)*1000)/1000,x=v=>Math.round((50+(v-a/2)/1.05/size)*100)/100,y=v=>Math.round((50+(v-b/2)/.68/size)*100)/100,xy=p=>Array.isArray(p)?[x(+p[0]),y(+p[1])]:p,team=l=>Array.isArray(l)?l.map(p=>Array.isArray(p)?[p[0],x(+p[1]),y(+p[2])]:[]):l;
  return{...o,size,you:team(o.you),them:team(o.them),cones:Array.isArray(o.cones)?o.cones.map(xy):[],ball:xy(o.ball),steps:Array.isArray(o.steps)?o.steps.map(s=>s&&({...s,ball:xy(s.ball),moves:Array.isArray(s.moves)?s.moves.map(m=>m&&({...m,x:x(+m.x),y:y(+m.y),...(Array.isArray(m.via)&&{via:m.via.map(xy)})})):[]})):o.steps};
}
// A slalom that was drawn on the whole pitch has metres of empty grass between the cones. Make it as small as a real one.
function coneSize(cones,men,steps){
  if(cones.length<3||men.length>6||men.some(p=>p[0]==1)||steps.some(s=>Array.isArray(s.ball)))return 1;
  const gaps=cones.map((c,i)=>Math.min(...cones.filter((_,j)=>j!=i).map(d=>hyp((c[0]-d[0])*1.05,(c[1]-d[1])*.68)))).sort((a,b)=>a-b),gap=gaps[gaps.length>>1],line=cones.every(c=>Math.abs(c[1]-cones[0][1])<4)||cones.every(c=>Math.abs(c[0]-cones[0][0])<3);
  return line&&gap>2.6?Math.round(1.7/gap*100)/100:1;
}
function clean(o){
  o=fromMetres(o);
  const n=v=>cl(Number(v)||0,0,100),team=a=>{const s=new Set();return(Array.isArray(a)?a:[]).slice(0,11).map(p=>[Math.round(+p[0])||0,n(p[1]),n(p[2])]).filter(p=>p[0]>0&&p[0]<100&&!s.has(p[0])&&s.add(p[0]))};
  const you=team(o.you),them=team(o.them),ids=new Set([...you.map(p=>'A'+p[0]),...them.map(p=>'B'+p[0])]),bl=b=>Array.isArray(b)&&b.length==2?[n(b[0]),n(b[1])]:ids.has(b)?b:undefined;
  const steps=(Array.isArray(o.steps)?o.steps:[]).slice(0,8).map(s=>({say:String(s.say||'').slice(0,220),sec:cl(+s.sec||2.5,1,10),ball:bl(s.ball),moves:(Array.isArray(s.moves)?s.moves:[]).filter(m=>m&&ids.has(m.p)).map(m=>{const via=(Array.isArray(m.via)?m.via:[]).filter(Array.isArray).slice(0,12).map(v=>[n(v[0]),n(v[1])]);return{p:m.p,x:n(m.x),y:n(m.y),...(['weave','feint'].includes(m.do)&&{do:m.do}),...(via.length&&{via})}})}));
  if(!you.length||!steps.length)throw 0;
  const cones=(Array.isArray(o.cones)?o.cones:[]).filter(Array.isArray).slice(0,20).map(c=>[n(c[0]),n(c[1])]);o={...o,size:o.size||coneSize(cones,you.concat(them),steps)};
  return{title:String(o.title||'Coach’s idea').slice(0,30),you,them,cones,ball:bl(o.ball)||'A'+you[0][0],steps,...(o.size>0&&o.size<1&&{size:cl(+o.size,.04,1)})};
}
