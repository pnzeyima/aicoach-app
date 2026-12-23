let dice=null; // set only while a repeatable match takes a step, see js/plan-match.js
const $=id=>document.getElementById(id),chance=Math.random,R=()=>dice?dice():chance(),cl=(v,a,b)=>Math.max(a,Math.min(b,v)),hyp=(x,y)=>Math.sqrt(x*x+y*y);
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const ls={get(k,d){try{return JSON.parse(localStorage.getItem('fac-'+k))??d}catch{return d}},set(k,v){try{localStorage.setItem('fac-'+k,JSON.stringify(v))}catch{}}};


/* ---------- SHARED STATE ---------- */
let G=null;            // running match
let scene=null;        // running lesson
let mode='lesson',playing=true,speed=1,board=false;
