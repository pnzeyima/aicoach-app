/* ---------- MORE SITUATIONS (Decide tab), each made around one common mistake ----------
   more(id, level, type, plan, title, mistake, who decides, yellow, blue, ball, run-up, choices). plan: 1 opens with Playmaker, 2 with Captain (js/plans.js).
   run-up and steps: [words, ball, moves, seconds]. choices: {key: [2 best | 1 can work | 0 not good, step, step?]}; the words on the buttons are in SAYS, and to7 is “Pass to 7”.
   These answers still need checking by a qualified coach. */
const more=(id,level,type,plan,title,miss,me,you,them,ball,lead,ways)=>{const q={id,level,type,plan,title,miss,me,you:pl(you),them:pl(them),ball,lead:st(...lead),opts:Object.keys(ways)};for(const[k,[n,...s]]of Object.entries(ways))q[k]={q:n,steps:s.map(x=>st(...x))};SITUATIONS.push(q)};

/* ----- in front of goal ----- */
more('rebound',1,'finish',1,'The goalkeeper drops the ball','Taking an extra touch when the goal is open.','A9','9:86,44 7:82,72','1:95,54 4:88,62 5:83,34','B1',
 ['The goalkeeper cannot hold a shot. The ball rolls to 9.','A9','A9:89,46 B1:95,57 B4:89,61 B5:85,38',1.5],{
 shoot:[2,['The goalkeeper is still on the ground. Shoot at once.',[100,47],'A9:90,46 B1:95,54',.8]],
 hold:[0,['One touch more, and the goalkeeper is back.','B1','B1:91,48 A9:89,44',1.2]],
 dribble:[1,['You may get round, but a defender is coming.','A9','A9:94,41 B5:90,43 B1:95,49',1.4]],
 pass:[0,['The defender in the middle takes this pass.','B4','B4:87,62',1]]});
more('impatient',1,'finish',2,'The goal is far away','Shooting from too far because you are impatient.','A8','8:58,42 9:74,54 7:66,82','6:66,36 4:82,46 5:82,62 1:97,50','A8',
 ['8 has the ball and sees the goal.','A8','A8:64,44 B6:69,39 A9:76,55 A7:73,82',1.8],{
 pass:[2,['9 is free between the lines. Play the ball to 9.','A9','A9:77,54 A8:72,46 B4:82,49',1.4],['Now the shot comes from a good place.',[100,53],'A9:80,53 B1:97,51 B4:83,52',1.3]],
 shoot:[0,['From here the goalkeeper has all the time.','B1','B1:97,49',1.7]],
 dribble:[1,['Not bad, but 9 was already free.','A8','A8:70,47 B6:70,43 B4:80,49',1.4]],
 hold:[0,['The midfielder reaches you.','B6','B6:65,43 A8:64,46',1.1]]});
more('chip',2,'finish',2,'The goalkeeper has come far out','Not looking where the goalkeeper stands.','A9','9:62,50 11:66,20','4:60,58 5:58,40 1:88,50','A9',
 ['9 breaks away. The goalkeeper runs out.','A9','A9:74,50 B4:69,56 B5:68,43 B1:84,50 A11:76,22',2.2],{
 shoot:[2,['Lift the ball over the goalkeeper. The goal is empty.',[100,50],'A9:76,50 B1:82,50',1.6]],
 dribble:[1,['You can go round, but a defender comes back to help.','A9','A9:82,58 B1:81,53 B4:78,56',1.6]],
 hold:[0,['The defenders come back and the chance is gone.','B4','B4:73,52 A9:74,48',1.2]],
 pass:[0,['A defender is in the way of this pass.','B5','B5:73,40',1]]});
more('legs',2,'finish',2,'A wall of legs','Shooting into a group of defenders.','A10','10:72,48 7:76,74 9:86,44','4:84,52 5:86,46 6:78,40 2:88,62 1:97,50','A10',
 ['10 arrives in front of the box. Many defenders stand there.','A10','A10:77,49 B4:82,51 B5:83,46 A7:83,72 B6:77,43 A9:86,42 B2:88,62',1.8],{
 pass:[2,['7 stands free on the side and sees more of the goal.','A7','A7:85,70 B2:86.500,64',1.2],['A clear shot across the goalkeeper.',[100,46.6],'A7:87,68 B1:97,54.500 B2:87,64.500',1.1]],
 shoot:[0,['The ball hits a leg and bounces away.','B4','B4:81,50',.8]],
 dribble:[0,['There is no gap to go through.','B5','A10:79,48 B5:81,47',1]],
 hold:[1,['You keep the ball, but the free player is soon marked.','A10','B2:86,68 B6:75,46 A10:76,51',1.4]]});
more('slide',2,'finish',2,'A defender slides in','Shooting when a defender is already sliding in.','A11','11:74,24 9:80,56','2:80,38 4:84,58 1:97,48','A11',
 ['11 comes inside to shoot. A defender slides in.','A11','A11:83,33 B2:86,37 B4:87,56 A9:86,60 B1:96,47',2],{
 dribble:[2,['Pretend to shoot. The defender slides past you.','A11','A11:86,42 B2:85,33',1.3],['Now the way to the goal is open.',[100,53],'A11:88,43 B1:96,49 B4:89,53',1]],
 shoot:[0,['The sliding defender blocks the shot.','B2','B2:84.5,35',.8]],
 pass:[0,['The other defender is closer to the ball than 9.','B4','B4:87,54',1]],
 hold:[1,['You still have the ball, but the chance is smaller.','A11','A11:81,32 B2:83,35 B4:86,48',1.3]]});
more('firsttime',3,'finish',2,'A low ball across the goal','Stopping the ball when one touch is enough.','A11','11:83,28 7:88,82 9:86,54','2:84,30 4:86,62 5:87,48 1:97,60','A7',
 ['7 passes low across the goal. 11 arrives at the far side.','A11','A11:92,38 B2:89,33 B5:89,51 B4:88,65 B1:97,55 A9:88,58',2],{
 shoot:[2,['Meet the ball with the inside of the foot. One touch.',[100,46.5],'A11:93,39 B1:97,52',.7]],
 hold:[0,['You stop the ball, and everybody is back.','B2','B2:91,37 B1:96,48 A11:92,40',1.1]],
 dribble:[0,['The goalkeeper is already in front of you.','B1','A11:94,40 B1:95,44',1.1]],
 pass:[0,['You were closer to the goal than anybody else.','B5','B5:90,50',.9]]});
more('nobody',3,'finish',2,'Nobody is in the box yet','Crossing before a teammate has arrived.','A7','7:78,88 9:66,52 8:62,66','3:82,80 4:86,56 5:85,44 1:97,50','A7',
 ['7 is fast and first near the goal line.','A7','A7:90,86 B3:88,80 B4:89,60 B5:89,49 A9:76,52 A8:73,64',2.2],{
 hold:[2,['Slow down and protect the ball. Your teammates need a moment.','A7','A7:88,90 B3:90,86 A9:86,54 A8:83,66',1.6],['8 has arrived. Now the pass makes sense.','A8','A8:84,67 B4:90,59',1.2]],
 pass:[0,['Only defenders are in the box. They take the ball.','B4','B4:89,58',1.2]],
 shoot:[0,['The angle is almost zero.','B1','B1:97,55',1]],
 dribble:[0,['You run into the defender and lose the ball.','B3','A7:91,83 B3:90,81',.9]]});
more('timetogo',3,'finish',2,'More time than you think','Shooting early although nobody is near.','A9','9:58,46 10:52,60','4:56,38 5:52,52 1:96,50','A9',
 ['9 runs away from everybody. The goalkeeper stays on the line.','A9','A9:72,47 B4:65,40 B5:63,51 B1:97,50',2],{
 dribble:[2,['You have time. Take the ball closer.','A9','A9:84,48 B4:77,43 B5:75,51 B1:95,50',1.7],['Now place it low into the corner.',[100,45.5],'A9:86,48 B1:95,49',.9]],
 shoot:[0,['Too early. From here it is easy for the goalkeeper.','B1','B1:97,49',1.4]],
 hold:[0,['The defenders catch you.','B5','B5:71,49 B4:73,43 A9:72,46',1.3]],
 pass:[0,['A pass back helps only the defenders.','B5','B5:64,52',1.1]]});

/* ----- one against one ----- */
more('twocome',1,'duel',1,'Two opponents close you down','Dribbling into two opponents.','A7','7:62,86 2:44,90 8:50,66','3:72,84 6:66,70 4:80,58 1:97,50','A7',
 ['7 gets no space. Two opponents come.','A7','A7:65,88 B3:69,87 B6:66,77 A2:52,92 A8:54,68',1.6],{
 pass:[2,['2 is free behind you. Give the ball back.','A2','A2:54,91 B3:67,89 B6:64,80',1.2],['Two opponents are on your side, so the middle is open.','A8','A8:62,62 B6:63,72',1.4]],
 dribble:[0,['Two against one is too many here.','B3','A7:67,86 B3:68.3,86 B6:65,82',.9]],
 shoot:[0,['Too far and too wide.','B1','B1:97,53',1.7]],
 hold:[0,['They take the ball from both sides.','B6','B6:65,84 B3:67,89',1]]});
more('lastman',1,'duel',2,'You are the last defender','Dribbling when nobody is behind you.','A4','4:20,48 3:28,16 1:4,50','9:32,50 10:40,36 4:74,50 1:97,50','A4',
 ['4 has the ball. Behind 4 there is only the goalkeeper.','A4','A4:22,46 B9:26,49 A3:32,12 B10:35,34',1.5],{
 pass:[2,['3 is free near the line. Play it simple.','A3','A3:35,12 B9:23,45 B10:37,25',1.3],['Now your team can go forward.','A3','A3:46,13 B10:44,23 A4:24,42',1.7]],
 dribble:[0,['You lose the ball, and nobody can help.','B9','A4:24,50 B9:23.500,47',.8],['The way to your goal is open.',[0,48],'B9:13,49 A1:5,50 A4:19,50',1.8]],
 shoot:[1,['Safe for a moment, but the other team has the ball.','B4','B4:70,48',2.1]],
 hold:[0,['The attacker is quicker than you think.','B9','B9:22.500,48 A4:21,45',.9]]});
more('shoulder',1,'duel',2,'Shoulder to shoulder at the line','Turning the ball towards the defender.','A11','11:56,8 3:38,12 10:46,34','2:62,14 8:56,34 4:78,42 1:97,50','A11',
 ['11 stops the ball near the line. A defender leans in.','A11','A11:60,6 B2:62,9 A3:46,10 B8:56,26 A10:50,32',1.7],{
 hold:[2,['Stand sideways, with your body between defender and ball.','A11','A11:58.500,5 B2:60.500,7 A3:51,8 B8:56,20',1.5],['3 has come to help. Give the easy pass.','A3','A3:53,8 A10:55,32',.9]],
 dribble:[0,['You turn into the defender.','B2','A11:62,6 B2:61,8',.8]],
 pass:[0,['8 of Blue is waiting for the pass inside.','B8','B8:55,24',1]],
 shoot:[0,['There is no shot from here.','B1','B1:97,48',1.8]]});
more('retreat',2,'duel',2,'The defender runs backwards','Slowing down when the defender is afraid.','A10','10:52,46 9:70,24','4:66,48 5:74,36 1:97,50','A10',
 ['10 runs with the ball. The defender goes back and back.','A10','A10:62,47 B4:72,49 B5:77,36 A9:74,24',1.8],{
 dribble:[2,['Keep your speed. The defender must decide first.','A10','A10:75,51 B4:79,48 B5:81,38',1.9],['Close enough. Shoot past the defender.',[100,54],'A10:77,53 B1:97,51 B4:81,49',1.1]],
 hold:[0,['You stop, and the others come back.','A10','B4:67,48 B5:72,41 A10:62,46',1.8]],
 pass:[1,['Possible, but the defender had a bigger problem with you.','A9','A9:77,23 B5:80,30',1.4]],
 shoot:[0,['Too far. Two steps more would be better.','B1','B1:97,49',1.5]]});
more('inside',2,'duel',2,'The outside is closed','Always going past on the same side.','A11','11:64,12 3:50,6 9:80,52','2:74,12 5:84,46 6:64,38 1:97,50','A11',
 ['The defender closes the line. Look at the other side.','A11','A11:70,14 B2:74,10 B5:85,47 B6:67,37 A9:82,55',1.6],{
 dribble:[2,['Cut inside with the other foot.','A11','A11:77,27 B2:76,17 B6:71,36',1.6],['Now you can shoot at the far corner.',[100,54],'A11:80,30 B1:97,47 B5:86,44',1.2]],
 pass:[0,['Two opponents stand near the way to 9.','B5','B5:83,45',1.3]],
 hold:[1,['You keep the ball, and the gap closes.','A11','A11:69,13 B6:71,24 B2:73,12',1.4]],
 shoot:[0,['The angle is too small from the side.','B1','B1:97,48',1.4]]});
more('trap',3,'duel',2,'They push you to the line','Waiting until the trap is closed.','A2','2:44,88 6:36,64 7:62,92','11:52,80 10:48,64 3:66,86 4:76,50 1:97,50','A2',
 ['Blue leaves only the way to the line open.','A2','A2:50,92 B11:53,86 B3:60,91 B10:47,72 A6:38,66 A7:66,93',1.7],{
 pass:[2,['Play back to 6 now, before the trap closes.','A6','A6:37,68 B11:51,89 B10:44,71',1.2],['The other side is open, so 6 carries the ball away.','A6','A6:43,54 B10:46,63',1.7]],
 dribble:[0,['You go where they want you to go.','B3','A2:56,94 B3:57.500,93 B11:54,91',1.1]],
 hold:[0,['Now three opponents stand around you.','B11','B11:51,89 B3:55,92 B10:47,82',1.1]],
 shoot:[0,['A blind kick forward. The ball is lost.','B4','B4:72,54',1.9]]});
more('beside',3,'duel',2,'A defender runs beside you','Running in a straight line with a defender at your side.','A9','9:54,56 10:44,40','4:56,46 5:50,64 1:97,50','A9',
 ['9 is through, but a defender runs beside 9.','A9','A9:68,55 B4:69,50 B5:62,62 B1:95,50',2],{
 dribble:[2,['Step across, in front of the defender. Now the defender is behind you.','A9','A9:80,49 B4:77,50 B5:73,58 B1:93,50',1.8],['Nobody can reach the ball. Finish low.',[100,46],'A9:83,48 B1:94,49 B4:80,50',1]],
 shoot:[0,['The defender gets a foot in.','B4','B4:69.500,53',.8]],
 hold:[0,['You stop, and two defenders win the ball.','B5','B5:67,57 B4:69,52 A9:68,54',1]],
 pass:[0,['10 is too far behind.','B4','B4:66,49',1]]});
more('standoff',3,'duel',2,'The defender gives you room','Looking for a pass when the shot is free.','A10','10:66,42 7:72,80 9:84,60','6:74,46 4:86,57 3:80,76 1:97,51','A10',
 ['10 comes to the edge of the box. The defender stays away.','A10','A10:78,44 B6:84,44 B4:88,58 A9:87,61 B3:84,76 A7:81,81',2.1],{
 shoot:[2,['There is room, so shoot around the defender.',[100,54.5],'A10:79,46 B1:97,50 B6:85,45',1.1]],
 pass:[0,['9 is marked, and the free shot is gone.','B4','B4:86,59',1]],
 dribble:[1,['It can work, but you bring the ball to the defender.','A10','A10:81,48 B6:83,47 B4:87,54',1]],
 hold:[0,['Others come back while you wait.','B3','B3:80.500,49 A10:78,43',2.4]]});

/* ----- playing together ----- */
more('reallyfree',1,'combine',1,'Who is really free?','Passing to the first shirt you see.','A8','8:46,50 7:60,80 9:68,50 11:62,18','3:62,76 5:71,50 6:54,42 2:74,26 1:97,50','A8',
 ['8 has three teammates in front.','A8','A8:49,52 B6:55,47 A7:63,81 B3:64,78 A9:68,52 B5:70,51 A11:64,14 B2:74,25',1.7],{
 to11:[2,['11 has the most space. Good eyes.','A11','A11:68,14 B2:74,20 B6:56,44',1.6],['11 can turn and run at the defence.','A11','A11:79,15 B2:80,20 B5:78,42',1.7]],
 to7:[0,['A defender stands right beside 7.','B3','B3:62,79',1.2]],
 to9:[0,['The defender behind 9 steps in front.','B5','B5:66,52',1.1]],
 hold:[0,['The midfielder comes, and you must hurry.','B6','B6:50,51 A8:48,52',1]]});
more('layoff',1,'combine',2,'Your back is to the goal','Trying to turn when a teammate sees the goal.','A9','9:78,50 8:58,56 4:46,44','5:84,50 4:85,60 6:66,40 1:97,50','A4',
 ['4 passes to 9. 8 is coming from behind.','A9','A9:75,50 B5:78,50 A8:66,57 B6:70,42 B4:83,59',2.1],{
 pass:[2,['One touch back to 8, who can see the goal.','A8','A8:72,55 B5:77,51 B6:72,46',1],['8 shoots with speed.',[100,46],'A8:75,54 B1:97,49 B4:82,57',1.2]],
 dribble:[0,['You turn, and the defender is there.','B5','A9:76,52 B5:77,50.500',.9]],
 shoot:[0,['You cannot see the goal, so you hit the defender.','B5','B5:77,50',.8]],
 hold:[1,['You keep the ball, but 8 gets marked.','A9','B6:69,53 A8:68,58 B5:77,50',1.3]]});
more('passgo',1,'combine',2,'A teammate very close','Standing still after a pass.','A7','7:58,80 10:62,62 9:78,50','3:68,80 6:70,58 4:80,58 1:97,50','A7',
 ['7 meets a defender. 10 is close.','A7','A7:62,81 B3:66,80 A10:64,66 B6:69,62 B4:81,60',1.5],{
 pass:[2,['Pass to 10 and run at once behind the defender.','A10','A7:71,86 A10:65,66 B3:68,77 B6:68,64',1.4],['The ball comes back into your run.','A7','A7:81,86 B3:75,80 B4:83,66',1.5]],
 dribble:[1,['It can work, but with 10 it is much easier.','A7','A7:65,86 B3:67,84',1.2]],
 shoot:[0,['Far too wide for a shot.','B1','B1:97,53',1.7]],
 hold:[0,['The defender comes closer and the help is gone.','B3','B3:63,81 A7:61,82',1]]});
more('decoy',2,'combine',2,'9 pulls the defender away','Passing to the runner who already helped you.','A8','8:58,48 9:74,48 11:70,18','4:78,48 5:80,60 6:58,60 1:97,50','A8',
 ['9 runs to the side, and a defender follows.','A8','A8:65,48 A9:80,32 B4:81,36 B5:82,60 B6:64,57 A11:74,12',1.9],{
 dribble:[2,['The middle is open now. Go into it.','A8','A8:77,49 B5:83,54 B6:71,55',1.7],['Shoot before they close it.',[100,46],'A8:79,49 B1:97,49 B5:84,52',1]],
 pass:[0,['9 took a defender along. That was the help.','B4','B4:80,34',1.2]],
 hold:[0,['The space is open only for a moment.','B6','B6:66,49.500 A8:65,47',1.1]],
 shoot:[1,['Not wrong, but closer is better.','B1','B1:97,49',1.5]]});
more('lines',2,'combine',2,'A teammate between the lines','Playing sideways when a pass can beat four opponents.','A4','4:26,48 10:54,44 9:74,50 2:36,86','9:36,54 10:40,36 8:44,52 6:46,30 4:78,49 1:97,50','A4',
 ['4 lifts the head and looks forward.','A4','A4:30,45 B9:35,51 B10:39,35 A10:56,40 B8:46,52 B6:47,29 A2:42,88 B4:77,48',1.7],{
 to10:[2,['The gap is open. 10 gets the ball behind four opponents.','A10','A10:55,39 B8:47,48 B6:48,33',1.5],['10 turns and attacks.','A10','A10:67,42 B8:56,45 B4:77,46',1.7]],
 to2:[1,['Safe, but nobody is beaten.','A2','A2:45,88 B8:46,62',1.6]],
 to9:[0,['Too long and too easy to read.','B4','B4:72,49',1.6]],
 hold:[0,['The gap closes, and the attacker comes.','B9','B9:31.500,46 B8:45,44 A4:29,44',1.1]]});
more('intorun',2,'combine',2,'A fast teammate starts to run','Passing to the feet of a player who is sprinting.','A10','10:52,50 11:62,20','2:68,24 5:70,48 6:58,58 1:97,50','A10',
 ['11 sprints. The defenders are still turning.','A10','A10:56,48 A11:66,18 B2:69,23 B5:71,45 B6:59,54',1.3],{
 space:[2,['Play the ball into the space in front of 11.','A11','A11:82,22 B2:79,24 B5:80,40',2.2],['11 did not have to slow down.','A11','A11:90,34 B2:86,31 B5:88,43 B1:94,46',1.6]],
 feet:[1,['11 must stop for this pass, and the defender is back.','A11','A11:67,16 B2:69,19 B5:74,42',1.4]],
 dribble:[0,['You run into a defender, and 11 waits offside.','B5','A10:65,47 B5:67,46.500',1.4]],
 hold:[0,['11 is offside a second later.','A10','A11:77,20 B2:71,24 B6:58,51 A10:55,47',1.6]]});
more('earlycross',3,'combine',2,'The defence runs to its own goal','Waiting with the cross until everybody is back.','A7','7:66,84 9:64,56 11:62,30 2:52,90','3:66,72 4:70,56 5:70,42 1:96,50','A7',
 ['Everybody runs. There is a gap in front of the goalkeeper.','A7','A7:78,84 B3:76,75 A9:75,55 B4:78,56 A11:74,34 B5:78,43 A2:63,90',2],{
 low:[2,['Play it low and early between goalkeeper and defenders.','A9','A9:89,54 B4:87,58 B5:87,45 A11:86,38 B1:96,52',1.8],['9 only has to touch it.',[100,48],'A9:90,54 B1:96,51',.7]],
 to2:[1,['Safe, but the defence can breathe again.','A2','A2:66,90 B3:77,78 B4:83,57 B5:83,46',1.4]],
 dribble:[0,['You wait, and the defenders are in place.','B3','A7:83,82 B3:82,80 B4:88,57 B5:88,46',1.6]],
 shoot:[0,['From the side this is easy for the goalkeeper.','B1','B1:97,53',1.3]]});
more('onetouch',3,'combine',2,'No time for a second touch','Stopping the ball in the middle of opponents.','A6','6:44,50 5:26,42 8:58,66 4:28,62','10:54,46 8:52,58 9:40,38 4:74,52 1:97,50','A5',
 ['5 passes into the middle. Two opponents jump forward.','A6','A6:42,51 B10:46,48 B8:47,53 A8:56,71 B9:36,41 A4:30,65',1.6],{
 to8:[2,['One touch around the corner to 8. Both opponents are out of the game.','A8','A8:55,74 B8:45,57 B10:44,50',1.1],['8 has time to look up.','A8','A8:66,72 B8:54,64 B4:74,58',1.6]],
 hold:[0,['The second touch is one too many.','B10','B10:43.500,50 B8:44,54 A6:41.500,52',.8]],
 dribble:[0,['You try to turn between two opponents.','B8','A6:43,53 B8:44.500,54 B10:44.500,49',.8]],
 to4:[1,['Safe, but you can beat two opponents here.','A4','A4:29,66 B10:40,51',1.2]]});

/* ----- under pressure ----- */
more('canturn',1,'pressure',1,'Is somebody behind you?','Always playing back without looking first.','A6','6:40,48 4:24,50 7:62,84','10:54,42 6:60,56 9:30,38 4:76,50 1:97,50','A4',
 ['6 looks over the shoulder before the ball comes.','A6','A6:39,50 B10:52,44 A4:22,51 B9:29,41 A7:64,84 B6:60,57',1.7],{
 turn:[2,['Nobody is near. Turn and go forward.','A6','A6:49,54 B10:52,49 B6:58,57',1.6],['Now you can use the free side.','A7','A7:70,84 B6:59,64',1.6]],
 back:[1,['Safe, but you had time to turn.','A4','A4:21,53 B9:25,47 B10:46,46',1.2]],
 shoot:[0,['A long kick gives the ball away for nothing.','B4','B4:72,50',2]],
 hold:[0,['You wait, and an opponent arrives.','B10','B10:40.500,49 A6:38.500,50.500',1.7]]});
more('usekeeper',1,'pressure',2,'Your goalkeeper is free','Forgetting that the goalkeeper can help.','A5','5:18,34 1:5,48 3:30,12 6:32,48','9:28,38 7:36,18 10:36,46 4:74,50 1:97,50','A5',
 ['5 is chased towards the own goal.','A5','A5:14,31 B9:17,34 A1:5,52 B7:29,16 B10:31,46 A3:30,9 A6:30,51',1.7],{
 to1:[2,['Play back to the goalkeeper, beside the goal and not in front of it.','A1','A1:4,56 B9:12,38 A5:12,24',1.2],['The goalkeeper has time and finds the free side.','A6','A6:27,62 B10:31,54 B9:9,46',1.9]],
 to3:[0,['An opponent waits for this pass.','B7','B7:28,13',1.1]],
 dribble:[0,['Losing the ball here is a gift.','B9','A5:15,36 B9:16,35',.7]],
 hold:[0,['The attacker is already there.','B9','B9:15,32.500 A5:13.500,30',.8]]});
more('acrossgoal',1,'pressure',2,'In front of your own goal','Passing across your own goal.','A3','3:20,18 4:14,58 1:4,48 11:46,12','9:20,44 7:30,20 8:36,30 4:72,50 1:97,50','A3',
 ['3 has the ball near the own box. An attacker watches the middle.','A3','A3:16,20 B7:20,23 B9:15,46 A4:12,66 A11:46,8 B8:33,27',1.6],{
 line:[2,['Play it up the line, away from your goal.','A11','A11:45,8 B7:18,21 B8:36,20',1.8],['Everybody can move up.','A11','A11:52,10 B8:46,17 A3:24,18',1.5]],
 to4:[0,['The attacker was waiting for this.','B9','B9:14.500,49',1],['An easy goal for Blue.',[0,47],'B9:11,49 A1:4,49 A4:10,56',1.2]],
 dribble:[0,['Too many opponents for a dribble here.','B7','A3:18,20 B7:19,21',.7]],
 to1:[1,['Possible, but only when you are sure.','A1','A1:4,45 B9:10,46',1.1]]});
more('danger',2,'pressure',2,'Chaos in your box','Trying to play nicely in front of your own goal.','A4','4:10,54 1:2,50 5:9,40 2:14,72','9:14,48 10:18,58 8:18,42 11:12,66 4:70,50 1:97,50','B10',
 ['The ball jumps to 4. Blue shirts are everywhere.','A4','A4:9,55 B9:11.500,50 B10:14,57 B11:11,63 B8:15,44 A5:8,42 A2:16,73',1.2],{
 clear:[2,['Kick it high and far to the side. First safety, then football.',[48,94],'B9:12,51 B10:16,60 A4:10,56 A2:24,78',1.9]],
 dribble:[0,['One touch, and the ball is gone.','B10','A4:11,57 B10:12.500,56',.6],['Goal for Blue.',[0,52],'B10:10,55 A1:2,51',.9]],
 to1:[0,['A pass to a goalkeeper so near is dangerous.','B9','B9:7.500,52',.9]],
 hold:[0,['Nobody has time here.','B9','B9:10,53.500 B10:11.500,57',.7]]});
more('oneside',2,'pressure',2,'Pressed from one side','Turning towards the opponent who presses.','A8','8:46,38 7:60,72 5:30,44','6:58,26 10:42,22 4:74,48 3:68,70 1:97,50','A8',
 ['An opponent runs at 8 from one side.','A8','A8:48,40 B6:52,34 B10:43,30 A7:62,74 B3:68,72',1.4],{
 dribble:[2,['Take the ball away to the free side with one touch.','A8','A8:54,53 B6:52,42 B10:46,38',1.6],['Now you have time and see everything.','A7','A7:66,77 B3:69,73 B6:54,50',1.4]],
 hold:[0,['Standing still helps only the opponent.','B6','B6:49.500,39 B10:46,37 A8:47.500,41',.9]],
 pass:[1,['Works, but the space in front of you was free.','A7','A7:63,75 B3:66,74',1.6]],
 shoot:[0,['No chance from here.','B1','B1:97,50',2]]});
more('offthem',2,'pressure',2,'No pass is open','Kicking the ball away without a plan.','A2','2:32,92 7:50,94 6:28,66','11:42,86 3:52,88 10:34,72 4:74,50 1:97,50','A2',
 ['2 stands at the line. Every teammate is marked.','A2','A2:35,96 B11:39.200,94.500 B10:35,82 B3:49,91 A6:30,70 A7:50,95',1.4],{
 out:[2,['Play the ball against the opponent and out. The throw-in is yours.',[40,100],'B11:38,95 B10:35,85',.9],['Your team has time to find its places.',[40,100],'A6:32,76 A7:48,92 B10:37,82',1.4]],
 pass:[0,['The pass to 6 goes straight to Blue.','B10','B10:34,80',.9]],
 dribble:[0,['There is no room between the line and the opponent.','B11','A2:37,97.500 B11:37.500,95',.8]],
 shoot:[1,['Safe, but you give the ball away.','B4','B4:60,52',2.4]]});
more('bait',3,'pressure',2,'Nobody attacks you','Hurrying a pass when you have time.','A5','5:22,40 6:36,48 4:22,64 3:34,12','9:42,46 10:44,56 7:42,20 4:74,50 1:97,50','A5',
 ['5 has the ball. Blue waits and closes every pass.','A5','A5:25,41 B9:37,44 A6:39,50 B10:41,54 B7:39,16 A4:23,66 A3:37,11',1.6],{
 hold:[2,['Wait with the foot on the ball. Somebody must come.','A5','A5:25.500,41 B9:29,42 A6:38,46 B10:42,54',1.7],['Now the way behind that attacker is open.','A6','A6:38,54 B9:27,42 B10:42,59',1.2]],
 to6:[0,['6 has an opponent on each side.','B9','B9:36,46',1]],
 to3:[0,['The winger of Blue reads it.','B7','B7:35,13.500',1.1]],
 to4:[1,['Safe, but nothing changes.','A4','A4:24,66 B9:36,50 B10:40,59',1.3]]});
more('leading',3,'pressure',2,'One goal ahead, two minutes left','Attacking with two players when you only need the ball.','A8','8:62,60 9:74,54 6:46,48 2:48,86','4:80,50 5:82,60 6:70,66 3:74,76 10:54,40 1:97,50','A8',
 ['Your team leads. Only 9 is in front, against four.','A8','A8:66,62 B6:69,65 A9:77,55 B4:80,52 B5:81,59 A2:55,88 A6:50,50 B10:55,42 B3:73,78',1.7],{
 to2:[2,['Keep the ball. 2 is free, and the time runs for you.','A2','A2:54,89 B6:66,69 B3:69,81',1.3],['Blue must run now, and you pass again.','A6','A6:47,54 B3:62,85 B10:52,45',1.6]],
 to9:[0,['9 is alone against two and loses the ball.','B4','B4:78,53.500',1.1]],
 dribble:[0,['You lose the ball, and Blue gets one more attack.','B6','A8:68,60 B6:67.500,62',.8]],
 shoot:[0,['The goalkeeper has the ball and kicks it forward.','B1','B1:97,51',1.4]]});

/* ----- finding space ----- */
more('freewide',1,'space',1,'The middle is full','Forcing the ball through the middle.','A6','6:36,50 2:42,86 10:54,50','10:46,48 8:48,56 6:58,48 11:56,76 4:74,50 1:97,50','A6',
 ['6 looks up. Blue stands close together in the middle.','A6','A6:39,50 B10:45,47 B8:46,55 A10:55,51 B6:57,49 A2:49,90 B11:56,77',1.6],{
 to2:[2,['2 is free on the side. Go around them.','A2','A2:53,91 B11:57,83 B8:47,62',1.6],['2 has room to run.','A2','A2:63,90 B11:62,85 B6:62,60',1.6]],
 to10:[0,['Three opponents stand near this pass.','B8','B8:47,53',.9]],
 dribble:[0,['You run into the crowd.','B10','A6:43,50 B10:44,48.500',.9]],
 hold:[0,['The first opponent presses you.','B10','B10:40.500,49 A6:38.500,51',1]]});
more('forwardfirst',1,'space',2,'Near pass or forward pass?','Never looking forward first.','A4','4:28,54 5:26,32 8:48,62','9:40,40 8:54,48 6:62,66 4:76,50 1:97,50','A4',
 ['4 has time. One teammate is beside, one in front.','A4','A4:32,55 B9:38,43 A5:28,31 A8:50,66 B8:54,53 B6:61,66',1.5],{
 to8:[2,['Forward and to a free player. The best kind of pass.','A8','A8:50,67 B8:54,60 B6:59,67',1.4],['8 is already on the way to the goal.','A8','A8:59,74 B6:62,70 B8:57,64',1.4]],
 to5:[1,['Safe, but the ball does not go forward.','A5','A5:29,31 B9:34,36',1.3]],
 shoot:[0,['A long kick to nobody.','B4','B4:71,51',2]],
 hold:[0,['Too much time makes it difficult again.','B9','B9:33.500,53 A4:31,56',1.3]]});
more('pocket',1,'space',2,'A free place in front of the defence','Standing still with the ball in free space.','A10','10:52,44 9:74,50 7:66,84','8:46,54 6:48,36 4:78,46 5:78,58 1:97,50','A10',
 ['10 is behind the midfield of Blue.','A10','A10:56,46 B8:51,54 B6:52,38 A9:76,53 B4:79,48 B5:80,58 A7:71,84',1.5],{
 dribble:[2,['Go at the last line. One of them must come out.','A10','A10:68,49 B4:74,49 B8:60,53 B6:61,42 A9:78,56 A7:77,82',1.8],['One came, so 7 is free on the side.','A7','A7:83,79 B5:83,63 B4:76,51',1.6]],
 hold:[0,['The midfielders catch you from behind.','B6','B6:55,44 B8:54,51 A10:56.500,46',1]],
 pass:[1,['9 is marked and must play back.','A9','A9:74.500,53 B5:77,56 B4:77,49',1.3]],
 shoot:[0,['Too far away.','B1','B1:97,50',1.8]]});
more('highline',2,'space',2,'The defence stands very high','Playing short when there is grass behind the defence.','A6','6:36,48 9:54,50 11:56,16 5:24,40','4:58,46 5:58,58 2:60,22 10:46,42 1:92,50','A6',
 ['The defenders of Blue stand near the halfway line.','A6','A6:40,49 B10:46,44 A9:56,52 B4:58,46 B5:58,58 A11:57,15 B2:59,22 B1:91,50',1.4],{
 behind:[2,['Over the defence, into the space. 9 is already running.','A9','A9:75,50 B4:70,48 B5:70,55 B1:88,50',2.5],['9 is alone with the goalkeeper.',[100,46],'A9:80,49 B1:88,50 B4:76,49',1.3]],
 to5:[1,['Safe, but the space behind them was the gift.','A5','A5:24,41 B10:36,45',1.4]],
 dribble:[0,['You run into the opponent.','B10','A6:43,47 B10:44,46',.8]],
 hold:[0,['The attackers wait, and you get pressed.','B10','B10:41.500,48 A6:39.500,50',.9]]});
more('viacentre',2,'space',2,'The other side is open, but far','A long risky pass when two short ones are safe.','A2','2:44,90 5:28,56 3:46,12 8:54,72','11:52,84 8:50,66 10:42,58 7:56,28 4:74,50 1:97,50','A2',
 ['Blue moves to your side. The far side is empty.','A2','A2:46,92 B11:50,88 B8:49,75 B10:41,66 A5:29,62 A3:50,9 B7:55,34 A8:57,76',1.6],{
 to5:[2,['Back to 5 first. 5 sees the whole pitch.','A5','A5:29,64 B10:38,68 B11:48,90',1.4],['And now to the empty side.','A3','A3:55,9 B7:57,24 B10:35,64',2.3]],
 far:[0,['The ball is in the air too long. Blue steps in.','B7','B7:51,28',2]],
 to8:[0,['Two opponents are waiting there.','B8','B8:51,82',1]],
 dribble:[0,['Blue wanted you to do this.','B11','A2:49,94 B11:49.500,91.500',.8]]});
more('narrow',3,'space',2,'Six opponents close together','Attacking where most opponents are.','A8','8:64,46 9:80,50 7:72,88 11:74,18','6:72,46 8:72,56 4:84,46 5:84,56 3:82,66 2:83,34 1:97,50','A8',
 ['All of Blue stands in the middle, in front of the box.','A8','A8:67,49 B6:72,47 B8:72,55 A7:77,90 B3:83,68 A9:81,51 A11:78,16',1.5],{
 to7:[2,['7 has a whole side alone.','A7','A7:81,88 B3:85,74 B8:74,62',1.7],['Now the defence is stretched. Cut it back.','A8','A8:78,64 B8:76,57 B3:85,79 B5:88,55',1.8]],
 shoot:[0,['Six players stand between you and the goal.','B6','B6:71,48.500',.7]],
 to9:[0,['No way through the middle.','B4','B4:81,49',1]],
 dribble:[0,['Two opponents close the gap.','B8','A8:70,51 B8:71,52.500 B6:71,49',.7]]});
more('channel',3,'space',2,'A gap beside the defender','Looking only at the player on the side.','A7','7:66,86 8:58,64 2:52,92 9:80,50','3:72,82 5:84,52 4:84,60 6:64,58 1:97,50','A7',
 ['The defender comes out to 7. Look at the space behind.','A7','A7:70,88 B3:71.5,91 A8:66,68 B6:66,62 B4:84,62 A2:60,93 A9:82,48 B5:85,51',1.6],{
 to8:[2,['8 runs into the gap between the two defenders.','A8','A8:79,77 B3:75,86 B6:74,68 B4:82,60',1.6],['8 is in the box. Pass across the goal.','A9','A9:92,50 B5:88.500,50 B4:86,68 A8:81,76 B1:97,53',1.4]],
 to2:[1,['Safe, but the gap was open.','A2','A2:62,93 B3:71.5,89.5',1.1]],
 dribble:[0,['The defender is ready for that.','B3','A7:72,91 B3:73,89',.8]],
 shoot:[0,['Not from there.','B1','B1:97,53',1.5]]});
more('splitthem',3,'space',2,'A gap between two attackers','Passing sideways again and again.','A5','5:24,42 4:24,64 6:40,50 8:50,70','9:36,36 10:36,58 6:50,46 8:52,58 4:76,50 1:97,50','A5',
 ['The two attackers of Blue stand far apart.','A5','A5:27,45 B9:35,34 B10:35,62 A6:42,38 B6:48,42 A4:25,68 A8:52,74 B8:53,63',1.5],{
 dribble:[2,['Carry the ball between them. Two opponents are beaten.','A5','A5:41,49 B9:38,42 B10:38,56 B6:47,47 B8:50,60',2],['A midfielder must come, so 8 is free.','A8','A8:56,76 B8:51,62 B6:44,48',1.4]],
 to4:[1,['Safe, but the attackers just move across.','A4','A4:26,68 B10:32,64 B9:34,44',1.3]],
 to6:[0,['6 is marked from behind.','B6','B6:43.500,39.500',1.1]],
 hold:[0,['The gap closes.','B9','B9:28.500,43 B10:33,54 A5:26.500,46',1.2]]});

/* ----- defending ----- */
more('divein',1,'press',1,'A winger runs at you','Jumping in too early.','A2','2:24,82 4:16,60 1:4,50','11:46,86 9:30,56 1:97,50','B11',
 ['11 of Blue comes at you with the ball.','B11','B11:34,85 A2:27,83 B9:23,58 A4:15,61',1.9],{
 tackle:[0,['You jump in, and the winger is past you.','B11','A2:32,85 B11:29,91',.9],['Now they are two against one.','B9','B11:17,86 B9:12,56 A4:12,61 A2:26,85',1.8]],
 delay:[2,['Stay on your toes and go back slowly. Make the winger slow.','B11','B11:28,88 A2:23,85 A4:17,68 B9:19,58',1.6],['Help has come. Now you can win the ball.','A2','A2:24,87 B11:26,89 A4:20,76',1]],
 cover:[0,['You go too far away. The winger can cross without trouble.','B9','A2:16,72 B9:11,53 B11:22,87 A4:12,58',1.8]]});
more('heavytouch',1,'press',1,'The ball is too far from the foot','Waiting when you can win the ball.','A6','6:34,48 4:20,50 8:42,66 1:4,50','10:52,46 9:26,42 1:97,50','B10',
 ['10 of Blue touches the ball too far.',[41,47],'B10:47,46 A6:37,48 A4:19,49 B9:25,43',1.3],{
 tackle:[2,['You are closer to the ball. Go now.','A6','A6:41,47.500 B10:44,46',.8],['Yours. And Blue is not ready.','A8','A8:51,65 B10:44,50 A6:45,45',1.5]],
 delay:[0,['You wait, and the opponent has it again.','B10','B10:41,46.500 A6:36,48',.9]],
 cover:[0,['You go back and give away an easy ball.','B10','B10:39,47 A6:29,49',1.2]]});
more('ballwatch',1,'press',1,'A runner behind your back','Looking only at the ball.','A4','4:18,48 5:18,32 1:4,50 6:32,52','8:42,52 9:27,42 1:97,50','B8',
 ['Everybody looks at the ball. 9 of Blue starts to run.','B8','B8:38,51 B9:22,41 A4:19,48 A6:33,52 A5:20,31',1.2],{
 track:[2,['Go with the runner and stay on the goal side.','B8','A4:12,45 B9:14,41 B8:36,51 A6:34,57',1.3],['The pass comes, but you are there first.','A4','A4:10,43 B9:12,41 B8:37,52',1.1]],
 tackle:[0,['You run to the ball, and 9 is free behind you.','B9','A4:28,50 B9:12,44 A5:17,36',1.5],['Alone in front of your goal.',[0,47],'B9:9,46 A1:4,49 A4:20,48',.9]],
 cover:[0,['You guard empty space, and the runner is alone.','B9','A4:17,56 B9:12,43 A5:15,34',1.7]]});
more('shirt',2,'press',1,'An opponent has passed you','Pulling a shirt, or giving up.','A6','6:44,52 4:20,56 5:20,40 1:4,50','10:50,50 9:28,48 1:97,50','B10',
 ['10 of Blue gets past you in the middle.','B10','B10:41,48 A6:44,51 A4:19,55 A5:19,41 B9:26,48',1.6],{
 back:[2,['Turn and sprint back. Your defenders win time for you.','B10','A6:33,50 B10:31,46 A4:20,51 A5:21,44',1.6],['You are back, and now it is three against two.','A6','A6:28.500,47 B10:28,44 A5:22,43',.9]],
 foul:[0,['A foul: a free kick for Blue, and a card for you.','B10','A6:42,49.500 B10:41,46.500',.7]],
 stand:[0,['You stop. Blue attacks with one player more.','B9','B10:30,44 B9:16,49 A4:18,53 A5:18,42 A6:43,51',1.7]]});
more('twoonone',3,'press',1,'Two attackers, and only you','Running straight at the ball when you are alone.','A4','4:20,50 1:4,50 6:46,58','10:44,38 9:44,64 1:97,50','B10',
 ['Two attackers come. Behind you is only the goalkeeper.','B10','B10:33,41 B9:33,61 A4:19,50 A6:38,56',1.6],{
 cover:[2,['Stay between them and go back. Close the pass, and win time.','B10','B10:22,42 A4:13,48 B9:22,60 A6:26,53 A1:5,48',1.6],['Now 6 is back, and the attacker has no good way.','A6','A6:20,45 B10:19.500,42 A4:12,48',1.1]],
 tackle:[0,['One pass, and you are out of the game.','B9','A4:29,44 B10:31,40 B9:21,58',1.8],['Nobody can stop this.',[0,53],'B9:12,55 A1:5,53 A4:22,47',1.4]],
 track:[1,['You take one away, but the other can shoot.','B10','A4:17,58 B9:20,60 B10:18,44 A1:6,47',1.9]]});
more('tuckin',2,'press',2,'The ball is on the far side','Staying at the line when the danger is in the middle.','A3','3:26,14 5:20,36 4:18,56 2:24,82 1:4,50','11:40,86 9:26,50 7:38,12 10:42,56 1:97,50','B11',
 ['Blue attacks on the other side. You are the left defender.','B11','B11:34,88 A2:27,85 B9:24,52 A3:25,16 B7:34,12 A4:17,62 A5:18,46 B10:37,58',1.5],{
 cover:[2,['Come inside and close the middle. Your winger is far from the ball.','B11','A3:19,32 A5:16,50 A4:17,66 B11:31,89 A2:26,87',1.6],['The ball comes into the middle, and you are there.','A3','A3:16,37 B9:18,45 B11:30,88',1.3]],
 track:[1,['The far winger is marked, but the gap in the middle is big.','B9','A3:27,14 B9:16,42 B7:31,12 A5:15,48',1.6]],
 tackle:[0,['You run across the pitch and leave your side empty.','B7','A3:24,42 B7:24,14 A5:18,50',2.2]]});
more('noturn',2,'press',2,'The striker gets the ball with the back to you','Letting a striker turn.','A5','5:18,42 4:18,58 1:4,50 6:32,46','9:26,46 10:40,50 1:97,50','B10',
 ['9 of Blue gets the ball, back to your goal.','B9','B9:26,47 A5:22,45 A4:18,57 A6:33,47 B10:39,50',1.3],{
 delay:[2,['Stay close, one arm away. The striker cannot turn.','B9','A5:24,46.500 B9:26,47.500 A6:29,43',1.1],['The striker must play back. Good defending.','B10','A5:24,47 B10:38,51 A6:31,45',1.1]],
 tackle:[0,['You go through the striker. Free kick near your box.','B9','A5:25,48.500 B9:26,46',.7]],
 cover:[0,['You go back, and the striker turns and shoots.','B9','A5:15,46 B9:22,49',1.2],['A free shot at your goal.',[0,54],'B9:20,50 A1:4,51 A4:16,55',1.1]]});
more('stepup',3,'press',2,'Blue plays the ball back','Staying deep when the ball goes backwards.','A5','5:18,42 4:18,58 2:19,78 3:19,24 6:28,50 1:4,50','9:19.500,50 10:34,48 8:46,58 1:97,50','B10',
 ['10 of Blue must play back to 8.','B8','B8:47,58 B10:36,50 B9:19,50 A6:31,51 A4:19,57 A5:19,43',1.4],{
 up:[2,['Step up together. The striker is offside now.','B8','A5:28,42 A4:28,58 A2:28,78 A3:28,24 A6:38,53 B8:46,58 B9:21,50',1.5],['Blue has little room, and you press.','A6','A6:43,56 B8:44.500,57.500 A4:30,58 A5:30,42',1]],
 stay:[0,['You stay, and Blue has the whole midfield.','B8','B8:37,57 A6:32,54 B10:30,46',1.6]],
 back:[0,['You go back to your goal and invite them.','B8','A5:11,43 A4:11,57 A2:12,76 A3:12,26 B8:35,57 B9:13,50',1.7]]});

/* ----- moving without the ball ----- */
more('shadow',1,'runs',1,'You stand behind an opponent','Hiding behind an opponent.','A8','8:52,54 4:28,50 2:40,88','10:42,52 6:62,50 1:97,50 4:76,50','A4',
 ['4 wants to pass to you, but an opponent is in between.','A4','A4:31,50 B10:42,52 A8:53,54.500 B6:61,51 A2:43,88',1.4],{
 side:[2,['Two steps to the side, and 4 can see you.','A8','A8:49,66 B10:42,56 B6:59,56',1.6],['You get the ball and can turn.','A8','A8:57,68 B6:60,62 B10:46,60',1.2]],
 come:[1,['You get the ball, but with your back to the goal.','A8','A8:36,58 B10:39,55 B6:56,52',2.1]],
 behind:[0,['Now you are even further away.','B4','A8:64,56 B4:72,54 B6:62,52',1.8]],
 stay:[0,['4 cannot reach you, and is pressed.','B10','B10:33,50 A4:30,49',1.3]]});
more('gobehind',1,'runs',1,'Your teammate looks up','Asking for the ball only to the feet.','A9','9:66,48 10:48,50 7:58,84','4:70,44 5:70,56 6:50,40 1:96,50','A10',
 ['10 has time and looks at you.','A10','A10:52,50 A9:67,50 B4:69,45 B5:69,56 B6:51,43 A7:62,84',1.3],{
 behind:[2,['Run between the defenders now.','A9','A9:83,50 B4:78,46 B5:78,55 B1:93,50',2],['You are through. Finish.',[100,46],'A9:86,49 B1:93,49 B4:82,48',1]],
 come:[1,['You get the ball, but the defender comes along.','A9','A9:60,51 B4:63,49 B6:54,45',1.2]],
 wide:[0,['You leave the middle, and nobody is there.','B5','A9:70,68 B5:67,58 A10:54,50',1.8]],
 stay:[0,['Standing still is easy to defend.','B4','B4:66,48.500 A9:68,50',1.1]]});
more('tooclose',1,'runs',1,'Everybody runs to the ball','Running to the ball like a swarm of bees.','A7','7:44,64 8:42,56 6:34,50 9:62,50','6:48,56 8:47,48 10:40,44 3:64,70 4:72,50 1:97,50','A8',
 ['8 has the ball. Many players are around it.','A8','A8:43,55 A7:44,64 B6:47,57 B8:46,50 B10:40,46 A6:35,52 B3:62,70',1.2],{
 wide:[2,['Go away from the crowd to the side.','A8','A7:49,86 A8:42,57 B6:46,58 B3:61,75',2.2],['8 finds you, and you have a lot of room.','A7','A7:55,90 B3:61,83 B6:46,64',1.6]],
 come:[0,['Now even more players are in the same place.','B6','A7:42,59 B6:44.500,57 A8:42,54.500',1]],
 stay:[1,['Not wrong, but you are easy to cover here.','A8','B6:46,60 A8:42,54 B10:39,48',1.2]],
 behind:[0,['Good idea, but too early. 8 cannot kick so far now.','B4','A7:58,66 B4:68,55 B3:64,68',2]]});
more('holdrun',2,'runs',1,'If you start now, it is offside','Starting the run too early.','A9','9:70,44 8:46,56 6:36,48','4:72,48 5:72,36 8:50,50 1:96,50','A6',
 ['6 has the ball and must first control it.','A6','A9:71,43 A6:37,49 B4:72,48 B5:72,37 B8:46,51 A8:47,59',1.2],{
 stay:[2,['Stay in line with the defenders and wait for the pass to 8.','A8','A8:48,61 A9:71,44 B8:46,56',1.2],['Now 8 can see you. Go!','A9','A9:85,46 B4:80,48 B5:80,40 B1:92,50 A8:50,60',2]],
 behind:[0,['You are offside before the ball comes.','B1','A9:86,45 B4:74,48 B5:74,38 B1:92,48',2.2]],
 come:[1,['You can help, but nobody is behind the defence now.','A9','A9:55,46 B4:60,46 B8:45,50',2]],
 wide:[0,['Too far away from the goal.','A6','A9:71,18 B5:72,26 B8:42,50',2.6]]});
more('postrun',2,'runs',1,'A cross is coming','Everybody running to the near post.','A11','11:72,34 7:82,88 9:78,54','4:86,62 5:86,52 2:78,38 1:97,54','A7',
 ['7 is ready to cross. 9 runs to the near post with two defenders.','A7','A7:88,87 A9:86.5,60 B4:87.5,63 B5:88,57 A11:80,36 B2:83,40 B1:97,57',1.8],{
 far:[2,['Go to the far post, behind everybody.','A11','A11:93,39 B2:89,43 A9:88,59.5 B5:89,54',1.7],['The whole goal is open.',[100,47],'A11:94,40 B1:97,54',.7]],
 near:[0,['Three players in one place, and all of them marked.','B5','A11:90,53 B5:91.5,55 B2:88,46',1.8]],
 stay:[0,['You only watch. The ball rolls through and nobody is there.','B2','B2:88,36 A11:81,37',1.6]],
 edge:[1,['Useful for a second ball, but the far post was free.','A7','A11:82,46 B2:85,47 A7:89,86',1.4]]});
more('helpback',2,'runs',2,'Your teammate is in trouble','Running away when a teammate needs you.','A6','6:40,48 7:58,86 2:40,92 9:76,48','3:64,84 11:52,78 8:50,60 4:80,50 1:97,50','A7',
 ['7 has the back to the goal, and an opponent behind.','A7','A7:56,88 B3:59,87 B11:51,90 A6:42,54 B8:50,63 A2:38,92',1.5],{
 come:[2,['Come close, behind the ball, where 7 can see you.','A6','A6:47,81 B11:50,88 B8:50,67 A7:55,90',2.2],['Good help. Now you can change the side.','A6','A6:43,72 B11:49,79 B8:47,65',1.2]],
 behind:[0,['A long run, but 7 cannot turn.','B3','A6:57,55 B3:57,88.500 A7:55.500,90',1.9]],
 stay:[0,['7 has nobody and loses the ball.','B11','B11:54.500,86 B3:58,89',1]],
 wide:[1,['It gives some room, but 7 needs help near the ball.','A7','A6:44,38 B8:49,58 A7:54,91',1.7]]});
more('makeroom',3,'runs',2,'Your teammate runs with the ball','Standing in the way of your own teammate.','A9','9:78,48 10:58,48 11:74,16','5:82,47 4:83,58 2:80,24 6:58,58 1:97,50','A10',
 ['10 runs at the defence. You are right in the way.','A10','A10:66,48 A9:79,49 B5:81.500,48 B4:83,58 B6:63,55 A11:78,15',1.5],{
 wide:[2,['Run to the side and take the defender with you.','A10','A9:84,33 B5:84,37 A10:75,48 B4:83,55 B6:70,53',1.7],['The middle is open for 10.',[100,54],'A10:78,48 B1:97,51 B4:84,53',1.1]],
 stay:[0,['10 has no way through.','B5','A10:73,49 B5:75,48.500 A9:80,50',1.2]],
 come:[0,['You bring one more opponent to the ball.','B5','A9:72,51.500 B5:71.500,48.500 A10:69.500,47.800',1.3]],
 behind:[1,['Possible, but the defender stays in the middle.','A10','A9:84,52 B5:84,49 A10:73,46 B6:69,51 B4:84,58',1.3]]});
more('secondwave',3,'runs',2,'Everybody runs into the box','Leaving the edge of the box empty.','A8','8:70,56 7:84,86 9:82,50 11:82,30','4:88,58 5:88,48 2:87,34 6:80,58 3:87,80 1:97,53','A7',
 ['7 is near the goal line. All teammates run to the goal.','A7','A7:92,86 A9:91,52 B4:93,58 B5:92,48 A11:91,34 B2:91,38 A8:77,54 B6:88,62 B3:94.300,79 B1:98,55',1.9],{
 edge:[2,['Stop at the edge of the box. Nobody watches you.','A8','A8:82,56 B4:93,62 B6:90,65 A7:92.500,86',1],['Time for a clean shot.',[100,46],'A8:83,55 B1:98,52',.9]],
 near:[0,['One more player in the crowd.','B6','A8:89,65 B6:90,68 A7:93,87',1.6]],
 far:[1,['It can work, but 11 is there already.','B2','A8:90,42 B2:92,41 A11:93,33',1.8]],
 back:[0,['Too far away to help.','B4','A8:66,52 B4:93,64',1.6]]});

/* ----- after winning or losing the ball ----- */
more('justlost',1,'change',1,'You have just lost the ball','Stopping, or complaining, after a mistake.','A10','10:64,50 8:56,60 9:74,42 6:48,46','6:70,50 8:62,38 5:78,48 1:97,50','A10',
 ['6 of Blue takes the ball from you.','B6','B6:66,51 A10:64,52.500 A8:58,58 B8:62,41 A9:73,45 A6:51,48',1.2],{
 press:[2,['Go at once. The opponent has not looked up yet.','B6','A10:65.500,53 B6:67,50 A8:63,55 A9:70,48',.9],['Won back, close to their goal.','A10','A10:67,51.500 B6:67.500,49 A9:75,46',.8]],
 stand:[0,['You stand still, and Blue is away.','B8','B8:52,38 B6:62,48 A10:63.500,53',1.6]],
 back:[1,['Better than nothing, but the ball was one step away.','B6','A10:55,50 B6:62,48 A8:55,56',1.4]]});
more('lookforward',1,'change',1,'You win the ball. What now?','Playing back when the opponent is not ready.','A6','6:44,50 9:62,54 5:26,44','10:48,52 4:72,60 5:74,38 8:36,56 1:97,50','B10',
 ['You take the ball away. Many Blue players are too far forward.','A6','A6:46,51 B10:44,53 A9:64,52 B4:73,60 B5:74,39 B8:38,55 A5:27,45',1.2],{
 to9:[2,['Forward at once, before they are back.','A9','A9:68,51 B4:75,57 B5:76,42 A6:53,51 B10:48,53',1.4],['9 can run at only two defenders, and you follow.','A9','A9:79,51 B4:83,55 B5:84,45 A6:67,56',1.8]],
 to5:[0,['Now all of them have time to come back.','A5','A5:26,45 B10:47,52 B4:66,56 B5:67,42 A6:45,49',1.7]],
 hold:[0,['The first opponent wins it back.','B10','B10:45,52.500 A6:46.500,50',.8]],
 dribble:[1,['Good and direct, but a pass is faster.','A6','A6:56,50 B10:50,52 B4:72,57 B5:73,42',1.6]]});
more('wonintrouble',1,'change',1,'You win the ball in your box','Attacking through the middle from your own box.','A5','5:12,44 3:20,16 1:4,50 6:20,52','9:16,43 10:20,60 8:24,46 4:70,50 1:97,50','B9',
 ['You win the ball near your goal. Blue is still close.','A5','A5:11,42 B9:15,39 B8:21,45 B10:18,58 A3:24,10 A6:21,54',1.1],{
 to3:[2,['Away from the middle, to the free side.','A3','A3:28,9 B9:14,41 B8:24,36',1.5],['The first pressure is over.','A3','A3:39,11 B8:32,24 A5:14,36',1.7]],
 to6:[0,['The middle in front of your goal is the worst place to lose it.','B8','B8:18,48',.8],['A quick shot.',[0,53],'B8:14,50 A1:4,51 A5:9,46',1.2]],
 dribble:[0,['Three opponents are waiting.','B9','A5:13,42 B9:13.500,43.800',.6]],
 clear:[1,['Safe, but the ball goes to Blue.','B4','B4:66,46',2.1]]});
more('runback',2,'change',1,'The ball is lost, far from you','Walking back after losing the ball.','A7','7:78,80 6:48,50 4:26,54 5:26,40 1:4,50','6:66,52 10:52,40 9:36,46 11:54,72 1:97,50','B6',
 ['Blue has the ball and plays forward quickly.','B10','B10:48,41 A7:77,79 A6:42,48 B9:32,46 B11:48,72 A4:24,55 A5:24,41 B6:62,51',1.3],{
 back:[2,['Sprint back at once, towards your own goal.','B11','A7:59,72 B11:39,74 B10:42,43 A6:38,50 A4:22,62 A5:21,46 B9:28,48',2.6],['You are back in time, and Blue has no free player.','A7','A7:41,76 B11:38,76 A4:23,67 A5:19,50',2.6]],
 walk:[0,['You walk, and Blue has one player more.','B11','A7:73,78 B11:35,74 B10:40,43 A4:20,58 A5:20,45',2.2],['A free cross, and a big chance.','B9','B9:14,49 B11:29,75 A4:15,56 A5:15,43 A7:70,78',2.2]],
 press:[0,['You run at a player who already passed.','B11','A7:66,58 B11:40,74 B10:44,42 B6:61,50',2]]});
more('openroad',2,'change',1,'You win the ball, and the way is open','Stopping when nobody can stop you.','A8','8:46,42 9:60,66','10:50,44 5:66,56 4:40,60 1:97,50','B10',
 ['You take the ball. In front of you is only one defender, far to the side.','A8','A8:50,42 B10:47,46 A9:64,68 B5:68,58 B4:44,56',1.2],{
 dribble:[2,['Run with the ball, with big touches.','A8','A8:68,43 B5:75,46 A9:73,68 B10:61,46',2.7],['The defender comes, so 9 is free.','A9','A9:85,62 B5:77,49 B1:95,52 A8:73,44',1.5]],
 pass:[1,['Not bad, but nobody was near you.','A9','A9:68,69 B5:71,63',1.4]],
 hold:[0,['You wait, and Blue comes back.','B10','B10:49,43.500 B4:50,52 A8:50.500,41',1.1]],
 shoot:[0,['From the middle of the pitch the goalkeeper only smiles.','B1','B1:97,49',2.2]]});
more('alonefour',2,'change',2,'Alone against four','Attacking alone when nobody can follow.','A9','9:58,44 8:36,52 7:34,76 11:36,20','4:72,40 5:72,52 6:62,58 2:70,26 1:97,50','A9',
 ['9 gets a long ball. Your team is far behind.','A9','A9:64,42 B4:70,42 B5:71,51 B6:65,53 B2:69,30 A8:46,52 A7:46,78 A11:47,18',1.7],{
 hold:[2,['Protect the ball and go away from the goal. Win time.','A9','A9:60,30 B4:63,33 B2:64,26 A8:56,46 A11:57,15 A7:58,78 B6:62,48',2.1],['Now your team is here.','A8','A8:56,45 B6:59,48 A9:59,28',1]],
 dribble:[0,['One against four is not brave, it is a gift.','B4','A9:68,45 B4:69,43.500 B5:69,48',.9]],
 shoot:[0,['Too far, and they stand in front of you.','B5','B5:69,46',.9]],
 pass:[0,['Nobody is near enough.','B6','B6:60,48',1]]});
more('staybehind',3,'change',2,'Your team attacks with everybody','Leaving nobody behind the attack.','A6','6:52,50 7:80,84 8:72,60 9:84,50 4:40,44','9:56,44 10:60,60 3:84,80 4:88,54 5:88,44 1:97,50','A7',
 ['Six yellow players attack. Two fast Blue players wait.','A7','A7:84,86 A8:78,62 A9:88,49 A6:58,51 B9:56,43 B10:60,62 B4:90,56 B5:91,46 A4:45,46 B3:87,82',1.5],{
 keep:[2,['Stay between the two and watch them.','A7','A6:56,52 A4:51,45 B9:57,42 B10:60,62 A7:85,87',1.2],['Blue clears the ball, and you are first.','A6','A6:58,54 B10:59,58.500 A4:52,45 B4:90,60',1.4]],
 join:[0,['You run into the box too. Look what is behind you.','B10','A6:80,54 B10:55,58 B4:90,58 B9:50,44',2.7],['Two fast players against one defender.','B9','B9:33,45 B10:38,58 A4:34,48 A6:68,54',2.9]],
 walk:[0,['You look at the ball and forget your opponent.','B9','B9:51,40 A6:62,53 A4:44,46 B5:90,43',1.6]]});
more('winchange',3,'change',2,'You win the ball in a crowd','Staying on the side where you won the ball.','A3','3:34,16 5:24,36 7:46,84 6:32,40 11:46,10','7:38,14 8:42,24 10:40,34 3:58,66 2:54,14 1:97,50','B7',
 ['You win the ball on the left. Everybody is here.','A3','A3:35,17 B7:37.500,13 B8:41,25 B10:39,32 A6:31,39 A7:50,86 B3:58,69 A5:22,40 A11:47,9 B2:51,12',1.2],{
 to6:[2,['Out of the crowd first, to 6.','A6','A6:30,41 B10:36,36 B7:35.500,14',1.1],['And at once to the other side, where 7 is alone.','A7','A7:60,87 B3:62,76 B10:33,40',2.4]],
 to11:[0,['They wait for you on this side.','B2','B2:48,11',1]],
 dribble:[0,['Three opponents are around you.','B8','A3:38,19 B8:39,21.500',.8]],
 far:[1,['Brave. It can work, but the ball is long in the air.','A7','A7:55,87 B3:58,79',2.5]]});

/* ----- goalkeeper ----- */
more('bigtouch',1,'keeper',1,'An attacker comes alone','Waiting on the line when the ball is free.','A1','1:4,50 4:26,58 5:26,42','9:29,50 1:97,50','B9',
 ['The attacker touches the ball too far.',[15,50],'B9:22,50 A1:6,50 A4:25,56 A5:25,44',1.8],{
 rush:[2,['The ball is closer to you. Go out fast and take it.','A1','A1:14,50 B9:18,51 A4:21,55',1.1]],
 step:[0,['Small steps are too slow now. The attacker has the ball again.','B9','A1:8,50 B9:15,50.500',.9],['Close to the goal, with all the room.',[0,54],'B9:12,51 A1:8,51',.8]],
 line:[0,['You wait, and the attacker can choose a corner.','B9','A1:3,50 B9:13,50',1.1],['Goal for Blue.',[0,46],'B9:11,50 A1:3,49',.7]]});
more('smallsteps',1,'keeper',1,'A shot from the edge of the box','Standing on the line for every shot.','A1','1:3,50 4:15,56 5:14,42','10:34,50 9:18,48 1:97,50','B10',
 ['10 of Blue is free and gets ready to shoot.','B10','B10:25,51 A4:16,57 A5:15,44 B9:18,48 A1:3,50',1.5],{
 step:[2,['A few small steps out make the goal smaller. Then stand still.','B10','A1:6.500,50.200 B10:24,51 A4:17,56',.8],['Ready, and in the middle of the goal: saved.','A1','A1:6.500,49 B10:23.500,51',.9]],
 rush:[0,['You run far out, and the goal behind you is empty.','B10','A1:14.500,50.500 B10:24,51 A5:15,43',1.3],['Over you, into the goal.',[0,50],'B10:23,51 A1:13,50.500',1.2]],
 line:[1,['You can still save it, but the corners are far away.','B10','A1:2.500,50 B10:23,51',.8]]});
more('goalpass',1,'keeper',1,'You have the ball in your hands','Kicking far without looking.','A1','1:6,50 4:18,58 2:24,84 5:18,38 9:54,50','9:26,54 10:28,40 11:42,74 4:58,48 5:60,56 1:97,50','A1',
 ['Look first. Who is free?','A1','A1:9,51 B9:21,55 A4:16,59 B10:22,40 A5:16,38 A2:27,90 B11:41,79 B4:57,48',1.6],{
 to2:[2,['Roll or throw it to 2, who is free on the side.','A2','A2:29,90 B9:20,62 B11:39,83',1.5],['Your team starts with the ball.','A2','A2:36,90 B11:41,87 A4:20,66',1.2]],
 to4:[0,['The attacker is right beside 4.','B9','B9:17.500,58',.9]],
 long:[1,['Safe, but now it is a fight for the ball.','B4','B4:56,49',2.4]]});
more('throughpass',2,'keeper',1,'A ball behind your defence','Coming out late.','A1','1:7,50 4:34,54 5:34,42','10:52,48 9:38,48 1:97,50','B10',
 ['A long pass comes behind your defenders.',[21,49],'B9:33,48 A4:32,54 A5:32,43 A1:8,50 B10:51,48',2],{
 rush:[2,['You start at once and are first at the ball.','A1','A1:20,49 B9:25,49.500 A4:26,53',1.8]],
 step:[0,['Half way is the worst place to be.','B9','A1:13,49.500 B9:21,48.500 A4:25,53',1.5],['The ball goes past you.',[0,48],'B9:18,47 A1:13,49 A4:21,52',1]],
 line:[0,['You wait, and the attacker comes alone.','B9','A1:4,50 B9:19,49 A4:24,53 A5:24,45',1.7],['A big chance for Blue.',[0,54],'B9:12,50 A1:4,51 A4:17,52',1.2]]});
more('nearcorner',3,'keeper',1,'An attacker near the goal line','Leaving the near corner too early.','A1','1:3,50 4:10,56 5:10,42','11:14,78 9:16,46 1:97,50','B11',
 ['The winger comes along the goal line.','B11','B11:7,69 A1:2.500,53 B9:11,48 A4:9.500,58 A5:9,44',1.5],{
 line:[2,['Guard the near corner and stay on your feet.','B11','A1:2,54.500 B11:5.500,66 A4:6,59',.9],['The way to the goal is closed. You hold the ball.','A1','A1:2.500,56 B11:5,65 A4:6,60',.7]],
 rush:[0,['You run out, and one pass beats you.','B9','A1:5,62 B9:7,48 B11:7,68 A5:8,45',1],['An empty goal.',[0,50],'B9:5.500,48.500 A1:5,59',.6]],
 middle:[0,['You leave for the middle, and the near corner is open.',[0,54.800],'A1:3,49 B11:6,67',.9]]});
more('hotpass',2,'keeper',2,'A pass back, and an attacker behind it','Taking too many touches as a goalkeeper.','A1','1:5,50 4:20,56 3:24,14 5:18,36','9:26,52 7:30,18 10:30,42 4:62,50 1:97,50','A4',
 ['4 plays back to you. The attacker runs after the ball.','A1','A1:5,53 B9:14,54 A4:19,60 B7:26,18 A3:22,12 B10:22,40 A5:15,34',1.7],{
 clear:[2,['No risk. Kick it far and wide with one touch.',[58,8],'B9:8,54 A1:5.500,52 A3:28,12 B7:30,16',2]],
 dribble:[0,['Never try to beat an attacker in your own goal area.','B9','A1:7,50.500 B9:8,53',.8],['An empty goal.',[0,53],'B9:7,53 A1:4,48',.7]],
 to5:[0,['Another attacker is near, and the goal is open.','B10','B10:14.500,37',1]],
 hold:[0,['The attacker takes it from your feet.','B9','B9:6.500,53.500 A1:5,51.500',.9]]});
more('quickthrow',3,'keeper',2,'You catch a corner','Keeping the ball when a fast attack is possible.','A1','1:4,50 7:22,78 9:34,54 4:9,50 5:9,42','4:11,53 5:12,44 9:9,58 8:20,56 2:44,60 1:96,50 7:1,1','B7',
 ['You catch the ball. Most of Blue is in your box.','A1','A1:8,52 A7:28,84 A9:38,52 B2:46,60 B4:12,55 B5:13,45 B9:10,60 B8:21,57 A4:7,45 A5:9,40',2.4],{
 to7:[2,['Throw it quickly to 7, who already runs.','A7','A7:42,84 B8:29,66 B2:49,65 B4:20,56 B5:21,47 A9:49,48',2.1],['Two against one, and the rest of Blue is far behind.','A9','A9:66,46 B2:60,60 B4:35,56 B5:36,47 A7:56,80 B8:43,62',2.6]],
 hold:[0,['You wait, and Blue runs back.','A1','B4:26,54 B5:28,46 B8:36,58 B9:24,58 B2:54,56 A1:9,52',2.3]],
 long:[1,['Fast, but hard to reach for 9.','B2','B2:43.500,54 A9:42,52',2.2]]});
more('sweeper',3,'keeper',2,'Your team attacks','Sleeping on the goal line when your team is far forward.','A1','1:6,50 4:46,58 5:46,42 10:72,50','9:52,50 10:64,46 6:76,52 1:97,50','A10',
 ['Your defenders stand near the halfway line. Where do you stand?','A10','A10:75,48 B6:77,50 A4:49,57 A5:49,43 B9:50,50 A1:6,50 B10:66,45',1.4],{
 up:[2,['Stand outside your box, ready to run.','B6','A1:19,50 B6:74,49.500 A10:73,47',2],['A long ball? You are there first.','A1','A1:28,50 B9:35,50 A4:38,54 A5:38,46 B6:73,50',2.1]],
 line:[0,['You stay at home, and the space is huge.','B6','A1:4,50 B6:74,49.500 A10:73,47',1.4],['The long ball comes, and nobody is there.','B9','B9:26,50 A4:33,54 A5:33,46 A1:6,50',2.8]],
 join:[0,['Too far. One long shot, and the goal is empty.','B6','A1:36,50 B6:74,49.500 A10:73,47',3.7],['Over you.',[0,50],'A1:29,50 B6:73,50',2.6]]});

/* ----- throw-ins, corners and free kicks ----- */
more('throwfree',1,'restart',1,'A throw-in for you','Throwing to a player who is marked.','A2','2:48,100 7:62,92 6:42,78 10:58,76','3:64,90 8:56,80 11:52,88 4:76,50 1:97,50','A2',
 ['You throw. Look at everybody before you do it.','A2','A7:60,91 B3:62,89 A10:58,77 B8:57,80 A6:40,76 B11:51,86 B4:75,52',1.5],{
 to6:[2,['6 is free. A throw backwards is a good throw.','A6','A6:39,78 B11:47,84 A2:47,97',1.2],['Now your team really has the ball.','A6','A6:38,66 B11:43,76 B8:50,74',1.5]],
 to7:[0,['The defender is right behind 7.','B3','B3:59,92.500',.9]],
 to10:[0,['An opponent stands in the way.','B8','B8:55.500,82',1]],
 long:[1,['Along the line is safe, but it is a fifty-fifty ball.','B3','B3:68,95 A7:66,94',1.5]]});
more('fastfree',1,'restart',1,'A free kick, and nobody of Blue looks','Always waiting for everybody at a free kick.','A8','8:54,46 9:68,58 11:66,20','6:58,44 4:74,50 5:76,60 2:72,26 1:97,50','A8',
 ['Free kick for you. Blue talks to the referee.','A8','B6:60,40 B4:70,42 A9:70,60 B5:76,61 A8:54,46 B2:72,27',1.4],{
 to9:[2,['The ball lies still, so play it quickly. 9 is ready.','A9','A9:74,55 B5:77,60 B4:73,45',1.5],['Blue is still asleep.',[100,46],'A9:81,53 B1:97,49 B5:81,58 B4:79,48',1.6]],
 wait:[0,['Now all of Blue is in place.','A8','B6:63,47 B4:78,47 B5:79,57 B2:76,32',2]],
 shoot:[0,['Too far away for a shot.','B1','B1:97,49',1.9]],
 long:[1,['It can work, but 11 has a defender near.','A11','A11:67,18 B2:70,21',1.6]]});
more('goalkick',1,'restart',1,'Goal kick','Kicking every goal kick far away.','A1','1:5,46 4:14,72 5:14,24 9:54,50 6:30,50','9:30,42 10:32,58 4:56,48 5:58,56 1:97,50','A1',
 ['Goal kick. Only two opponents are near.','A1','A5:13,20 A4:13,78 B9:26,43 B10:28,55 A6:31,50 B4:55.500,49 A1:5,46',1.4],{
 to4:[2,['4 is free beside the box. Start with the ball.','A4','A4:13,80 B10:21,66 B9:23,47',1.6],['4 has time and goes forward.','A4','A4:23,84 B10:25,75 A6:32,58',1.5]],
 to6:[0,['Between two opponents, in front of your goal.','B9','B9:26.500,46.500',1.2]],
 long:[1,['Not dangerous, but the ball is lost half of the time.','B4','B4:55.5,49',2.4]]});
more('shortcorner',2,'restart',1,'Corner: two against one','Always kicking the corner into the crowd.','A7','7:99,99 8:92,88 9:90,50 5:88,56','3:92,80 4:94,52 5:93,46 6:92,58 1:98,50','A7',
 ['Only one opponent watches you and 8.','A7','A8:91,89 B3:91.500,83 B4:94,53 B6:92,60 A9:89,48 A5:87,55',1.2],{
 to8:[2,['Play it short to 8 and go with it.','A8','A8:89,90 A7:93.5,93 B3:90,86',1.2],['Two against one. Now you cross from a better place.','A7','A7:96,82 B3:91.500,87 B4:95,58',1.2]],
 cross:[1,['It can work, but Blue has more players there.','B4','B4:94,56',1.5]],
 shoot:[0,['From here there is no angle at all.','B1','B1:98,53',1.1]]});
more('markman',3,'restart',1,'Corner for Blue','Looking only at the ball, not at your opponent.','A5','5:8,50 4:8,42 1:2,50 6:12,56','7:1,1 9:13,48 4:14,42 8:18,56 1:97,50','B7',
 ['The corner comes soon. 9 of Blue is your player.','B7','A5:8.500,49.500 B9:12,49 A4:9,43 B4:13,42 B8:17,56',1.2],{
 track:[2,['Touch distance, goal side, and see both: ball and player.','B7','A5:8,46 B9:10,45.500 A4:7,41 B4:10,40',.9],['You move first and clear the ball.',[36,18],'A5:6.500,43 B9:8.500,42.500 A1:2,48',1.3]],
 watch:[0,['You look at the ball, and your player is gone.','B9','B9:6.500,42 A5:8,50 A4:8,39 B4:10,37',1.3],['A free shot in front of the goal.',[0,47],'B9:5,43 A1:2,49',.6]],
 leave:[0,['Everybody goes to the ball, and the middle is empty.','B9','A5:5,36 B9:7,46 A4:5,39',1.4],['Too easy.',[0,52],'B9:5,47.500 A1:2,49',.6]]});
more('closefree',2,'restart',2,'Free kick in front of the box','Everybody touching the ball without an idea.','A10','10:76,46 8:75,50 7:80,76 9:86,58','6:84.500,48 8:84.500,50 4:86,60 3:86,74 2:84.500,52 1:97,46','A10',
 ['Free kick, 22 metres. The wall covers one side, the goalkeeper the other.','A10','B1:98,45 A7:82,77 B3:87,75 A9:86,60.500 B4:87.500,60 A8:74.500,51 A10:76,45',1.4],{
 shoot:[2,['Over the wall, into the side of the wall.',[100,54.500],'B1:98,49 A10:77,46 B6:84.500,47.500',1.2]],
 to7:[1,['An idea too, but the defender is with 7.','A7','A7:81,78 B3:84,77',1.4]],
 dribble:[0,['You must not touch it twice. Free kick for Blue.','B6','A10:78,46 B6:81,47',.9]],
 to9:[0,['Straight to a defender.','B4','B4:85.500,58',1]]});
more('lastback',3,'restart',2,'Your corner, and two fast opponents','Sending everybody forward at a corner.','A3','3:58,40 7:99,99 9:90,50 5:88,61 6:56,58','9:54,44 11:56,62 4:93,52 5:94,46 1:98,50','A7',
 ['Your team has a corner. Two fast Blue players wait at the halfway line.','A7','A3:58,43 B9:55,46 A6:57,59 B11:55,64 A9:90,49 B4:93,53',1.2],{
 keep:[2,['Stay with 6. Two of you against two of them.','B4','A3:52,45 A6:52,60 B9:54,46.500 B11:53,65 B4:92,56',1.5],['Blue clears far, and you are first.','A3','A3:48,47 B9:50.500,48.500 A6:46,59 B11:48,66',1.4]],
 join:[0,['You want to score too. Now 6 is alone.','B4','A3:80,50 B4:92,56 A6:55,58',2.6],['Two against one, on the way to your goal.','B9','B9:34,46 B11:36,60 A6:37,55 A3:64,50',2.8]],
 press:[0,['You stand in front of them, and the ball goes over you.','B9','A3:63,46 B9:47,46 B4:92,55 A6:53,58',2.4]]});
more('penalty',3,'restart',2,'Penalty for your team','Only watching when a teammate takes a penalty.','A8','8:82,62 10:86,50 7:82,42','4:82.500,58 5:82.500,46 6:82,36 1:99,50','A10',
 ['10 takes the penalty. You wait outside the box.','A10','A10:88,50 A8:82.500,63 B4:82.500,57',1],{
 run:[2,['Start when the foot hits the ball. The goalkeeper can only push it away.',[93,58],'A8:89,60 B1:98.500,54 B4:87,56 A7:86,44 A10:89,50',1.3],['You are first at the second ball.',[100,48],'A8:92,57.500 B4:91,55 B1:98.500,54',.8]],
 early:[0,['You ran in before the kick. The referee can take the goal away.','A10','A8:89,60 A10:87.500,50 B4:83,57',1.1]],
 watch:[0,['The ball comes back, and a defender is faster.','B4','B4:92,57 A8:82.500,62 B1:98.500,54 A10:89,50',1.4]]});

/* What the mistake is in the first 20 situations. */
const MISS={alone:'Not shooting when you are free in front of goal.',openwing:'Passing back when there is one defender and lots of grass.',twovone:'Keeping the ball until the defender reaches you.',back2goal:'Turning into the defender behind you.',crowded:'Staying on the side where everybody is.',freegrass:'Passing although nobody attacks you.',square:'Shooting when a teammate has an open goal.',
  wall:'Passing and then standing still.',overlap:'Not waiting for the player who runs past you.',gap:'One touch too many in front of goal.',buildup:'Dribbling near your own goal.',threetwo:'Passing before a defender has come to you.',rushing:'Standing still when a defender comes very fast.',cutback:'Shooting from the goal line without an angle.',
  blockedpass:'Passing where the defender is waiting.',backwards:'Thinking that a pass back is always bad.',lastminute:'Attacking when you only need to keep the ball.',covered:'Waiting for a pass when the way is open.',thirdman:'Not seeing the player behind the first one.',offside:'Not looking at the last defender’s line.'};
for(const q of SITUATIONS){q.opts??=CHOICES;q.plan??=1;q.miss??=MISS[q.id]}
SITUATIONS.find(q=>q.id=='closefree').shoot.steps[0].over=1; // the free kick flies over the wall
