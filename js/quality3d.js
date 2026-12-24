/* ---------- HOW GOOD CAN THE PICTURE BE ON THIS PHONE? ----------
   Level 0 is the best picture, level 4 the lightest. Every picture reports how long it took; add() answers with what to do:
   'change' (level is new), 'stop' (even the lightest is too slow) or nothing. No drawing here, so it can be tested alone. */
// ratio: how many dots for each point of the page. It is never below 2 (HD): a slow phone first loses shadows and fine shapes, never the sharp picture.
export const LEVELS=[{ratio:4,shadow:true},{ratio:2.5,shadow:true},{ratio:2.5,shadow:true,simple:true},{ratio:2,simple:true},{ratio:2,simple:true,flat:true}];
const LAST=LEVELS.length-1,WEEK=7*864e5;
export function makeQuality(saved,now=Date.now()){
  const old=saved&&now-saved.day<WEEK&&now>=saved.day&&Number.isInteger(saved.level)&&saved.level>=0&&saved.level<=LAST; // after a week it tries again from the start
  return{level:old?saved.level:0,best:old?Math.min(saved.level,Math.max(0,saved.best|0)):0,day:old?saved.day:now,fixed:false,fps:0,n:0,time:0,warm:1,low:0,bad:0,good:0,since:0,up:false,stopped:false,
    save(){return{level:this.level,best:this.best,day:this.day}},
    to(l){this.up=l<this.level;this.level=l;this.n=this.time=this.low=this.bad=this.good=this.since=0;this.warm=1;return'change'},
    add(s){
      if(!(s>0))return;
      if(s>.5){this.n=this.time=0;this.warm=Math.max(this.warm,.5);return} // a pause, or the app was in the background
      if(this.warm>0){this.warm-=s;return} // the first pictures after a change are always slow
      this.n++;this.time+=s;if(this.time<2)return;
      const f=this.fps=this.n/this.time;this.n=this.time=0;this.since++;if(this.fixed)return;
      this.low=f<27?this.low+1:0;this.bad=f<15?this.bad+1:0;this.good=f>50?this.good+1:0;
      if(this.level<LAST&&(this.low>1||this.bad)){if(this.up&&this.since<=5)this.best=this.level+1;return this.to(Math.min(LAST,this.level+(this.bad?2:1)))} // went up too early: do not try that level again this week
      if(this.level==LAST&&this.bad>2&&!this.stopped){this.stopped=true;return'stop'}
      if(this.level>this.best&&this.good>9)return this.to(this.level-1);
    }};
}
