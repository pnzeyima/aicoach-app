/* ---------- THE RECORDED VOICE: rules only, no screen ----------
   voice/ holds one small sound file for each text (made by tools/make-voice.py from the texts of tools/voice-texts.js), named after its words.
   A text is played when it can be put together from these files, cut only after a comma, colon or full stop. Tested by tests/clips.test.js. */
const CLIPS={
  // Words that a voice reads badly.
  aloud:t=>String(t).replace(/\b\d(?:-\d){2,}\b/g,f=>f.replace(/-/g,' ')).replace(/(\d+)\s*v\s*(\d+)/g,'$1 against $2').replace(/(\d+)\s*[–-]\s*(\d+)/g,'$1 to $2').replace(/(\d)\s*m\b/g,'$1 metres').replace(/https?:\S+/g,'').replace(/[*#_`“”]/g,'').replace(/′/g,' minutes').replace(/\s+/g,' ').trim(),
  name(t){let h=0xcbf29ce484222325n;for(const c of new TextEncoder().encode(t))h=BigInt.asUintN(64,(h^BigInt(c))*0x100000001b3n);return h.toString(16).padStart(16,'0').slice(0,12)},
  // The files for a text, as few as possible: [{t, id}], or null when a part was never recorded.
  cut(text,has){
    const a=CLIPS.aloud(text).match(/[^.!?:,]+(?:[.!?:,]+|$)/g);if(!a)return null;const out=[];
    for(let i=0;i<a.length;){let j=a.length,t,id;for(;j>i;j--){t=a.slice(i,j).join('').trim();id=CLIPS.name(t);if(has(id))break}if(j==i)return null;out.push({t,id});i=j}
    return out;
  },
  pause:t=>({',':.1,':':.14}[t.at(-1)]??.32) // seconds of silence after a part
};
