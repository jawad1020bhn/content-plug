import {between,clamp,mix,travel,decel} from './easing.js';
const W=1080,H=1920,FIRST=23,LAST=378;
const cache=new Map();
let edit, opening;
function frame(n) {
  if(!cache.has(n)) {
    const img=new Image();img.src=`/assets/frames/seek-${String(n).padStart(4,'0')}.jpg`;
    cache.set(n,img.decode().then(()=>img));
    if(cache.size>12) cache.delete(cache.keys().next().value);
  }
  return cache.get(n);
}
export async function init() {
  const r=await fetch('/assets/edit.json');if(!r.ok) throw Error('Missing read timings');
  edit=await r.json();opening=await frame(FIRST);
}
function moveCamera(ctx,img,t) {
  // A 3.7% move, opening into the source at the word “light”; keep the 720p plate near native framing.
  const open=travel(between(t,5.67,6.91)), lock=travel(between(t,16.79,18.28));
  const z=1.039-.037*open+.022*lock;
  const padX=W*(z-1)/2,padY=H*(z-1)/2;
  ctx.drawImage(img,-padX*(.7+.45*open),-padY*(1.18-.24*lock),W*z,H*z);
}
function tint(ctx,t) {
  const intoLight=travel(between(t,5.64,6.18));
  const reversal=travel(between(t,7.62,9.28));
  const lastShadow=travel(between(t,17.31,18.36));
  const settle=travel(between(t,19.0,20.07));
  const dark=clamp((1-intoLight)*.19+reversal*.27+lastShadow*.22-settle*.12);
  ctx.fillStyle=`rgba(4,16,22,${dark})`;ctx.fillRect(0,0,W,H);
  // Feathered, travelling highlights/shadows read as light passing the carriage glass.
  for(const [at,len,direction,col,power] of [[-.17,.78,1,'227,244,222',.095],
      [5.78,1.28,1,'255,226,165',.22],[7.50,.86,1,'1,14,23',.22],
      [17.25,1.02,1,'4,13,20',.34],[19.0,1.24,1,'244,176,99',.13]]) {
    if(t<at||t>=at+len) continue;
    const u=between(t,at,at+len), x=mix(-300,W+300,direction>0?travel(u):1-travel(u));
    const g=ctx.createLinearGradient(x-220,0,x+190,H*.16);
    g.addColorStop(0,`rgba(${col},0)`);g.addColorStop(.46,`rgba(${col},${power*Math.sin(Math.PI*u)})`);
    g.addColorStop(.64,`rgba(${col},${power*.62*Math.sin(Math.PI*u)})`);g.addColorStop(1,`rgba(${col},0)`);
    ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
  }
  // The caption field is a continuous photographic exposure rolloff, never a rectangle/card.
  const lower=ctx.createLinearGradient(0,695,0,1756);
  lower.addColorStop(0,'rgba(6,13,17,0)');lower.addColorStop(.36,'rgba(6,13,17,.20)');
  lower.addColorStop(.56,'rgba(6,13,17,.64)');lower.addColorStop(.76,'rgba(6,13,17,.82)');
  lower.addColorStop(1,'rgba(6,13,17,.96)');ctx.fillStyle=lower;ctx.fillRect(0,695,W,H-695);
  const edges=ctx.createRadialGradient(540,794,330,540,845,1150);
  edges.addColorStop(0,'transparent');edges.addColorStop(1,'rgba(7,16,22,.24)');
  ctx.fillStyle=edges;ctx.fillRect(0,0,W,H);
}
function shot(ctx,img,t,adjacent,blend=0) {
  moveCamera(ctx,img,t);
  // Brief subframe blending only at the seam between neighbouring samples, not a speed-ramp cut.
  if(adjacent&&blend>.03) {ctx.save();ctx.globalAlpha*=blend;moveCamera(ctx,adjacent,t);ctx.restore();}
  tint(ctx,t);
}
export async function draw(ctx,t) {
  const u=between(t,0,24.88);
  // Front-loaded gently: the passing tree reveals the meadow early, then takes a steady pace.
  const q=FIRST+(LAST-FIRST)*(.90*u+.10*decel(u));
  const i=Math.floor(q), part=q-i;
  const img=await frame(i), next=part>.03?await frame(Math.min(i+1,LAST)):null;
  const loop=travel(between(t,25.02,edit.duration-1/30));
  shot(ctx,img,t,next,part);
  if(loop>0) {ctx.save();ctx.globalAlpha=loop;shot(ctx,opening,0);ctx.restore();}
}
