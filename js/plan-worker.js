// Plays test matches in the background, so the screen stays smooth. Started by js/plan-tab.js.
self.document={getElementById:()=>({})}; // the match engine writes its advice on the page; here is no page
importScripts('base.js','match.js','plan-match.js');
onmessage=e=>{const{plan,c,from,n}=e.data;postMessage({plan,list:Array.from({length:n},(_,i)=>testMatch(c,from+i))})};
