/* The guide's recorded voice: one short and one full recording per feature, downloaded when a demo is played. */
import { by } from '@waio/core';

let muted = false, speed = 1;
const sound = new Audio(); sound.preload = 'none';
/* The demo follows the voice. The file is loaded whole, so jumping to a step always works.
   If the browser cannot play it, the same clock runs without sound. */

const voiceOf = (id, detail) => by(id).voice?.[detail ? 'full' : 'quick'] || '';
const clock = { id: '', session:0, free:false, base:0, from:0, run:false, wait:false, goal:0,
  now() { return this.free ? this.base + (this.run ? (performance.now()-this.from)/1000*speed : 0) : Math.max(sound.currentTime || 0,this.goal || 0); },
  start(id,detail) { this.session++; sound.pause(); this.id=id; this.free=false; this.base=0; this.goal=0; this.run=true; sound.src=voiceOf(id,detail); this.play(); },
  silent() { if(this.free)return; this.base=this.now(); this.free=true; this.from=performance.now(); sound.pause(); },
  play() { this.run=true; sound.muted=muted; sound.defaultPlaybackRate=sound.playbackRate=speed; if(this.free){this.from=performance.now();return;} const g=this.session; const p=sound.play(); if(p)p.catch(e=>{if(this.session===g&&this.run&&e.name!=='AbortError')this.silent();}); },
  pause() { if(this.free&&this.run)this.base=this.now(); this.run=false; sound.pause(); },
  rate(n) { if(this.free){this.base=this.now();this.from=performance.now();}speed=n;sound.defaultPlaybackRate=sound.playbackRate=n; },
  seek(t) { this.base=t;this.from=performance.now(); if(!this.free){this.goal=t;try{sound.currentTime=t;}catch(e){this.silent();}} }
};
sound.onerror=()=>{if(clock.run)clock.silent();};
sound.onseeked=()=>{clock.goal=0;};


export const setMuted = value => { muted = value; sound.muted = value; };
export { clock, muted, sound, speed };
