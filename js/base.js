let dice=null; // set only while a repeatable match takes a step, see js/plan-match.js
const $=id=>document.getElementById(id),chance=Math.random,R=()=>dice?dice():chance(),cl=(v,a,b)=>Math.max(a,Math.min(b,v)),hyp=(x,y)=>Math.sqrt(x*x+y*y);
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const ls={get(k,d){try{return JSON.parse(localStorage.getItem('fac-'+k))??d}catch{return d}},set(k,v){try{localStorage.setItem('fac-'+k,JSON.stringify(v))}catch{}},drop(k){try{localStorage.removeItem('fac-'+k)}catch{}}};
let whose=''; // the id of the chosen player of an account; empty: this phone, without an account
const my=k=>whose?k+'-'+whose:k; // the name under which something of this player is kept on the phone


/* ---------- SHARED STATE ---------- */
let G=null;            // running match
let scene=null;        // running lesson
let mode='lesson',playing=true,speed=1,board=false;
