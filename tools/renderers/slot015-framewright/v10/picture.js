import {between,clamp,enter,mix,travel} from './easing.js';
const W=1080,H=1920, FIRST=25,LAST=379;
let edit, paper, first;
const cache=new Map();
async function fetchFrame(n) {
  n=Math.max(0,Math.min(382,n));
  if(!cache.has(n)) {
    const image=new Image();image.src=`/assets/frames/seek-${String(n).padStart(4,'0')}.jpg`;
    cache.set(n,image.decode().then(()=>image));
    if(cache.size>15) cache.delete(cache.keys().next().value);
  }
  return cache.get(n);
}
function grain() {
  const el=document.createElement('canvas');el.width=W;el.height=H;
  const c=el.getContext('2d');c.fillStyle='#E9DFC8';c.fillRect(0,0,W,H);
  let seed=257;
  const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  for(let i=0;i<21000;i++) {
    c.fillStyle=i%3?'rgba(65,47,26,.045)':'rgba(255,253,245,.18)';
    const x=rand()*W,y=rand()*H;c.fillRect(x,y,1.5+rand()*2,1);
  }
  return el;
}
export async function init() {
  const r=await fetch('/assets/edit.json');if(!r.ok) throw Error('Missing verified timing');
  edit=await r.json();first=await fetchFrame(FIRST);paper=grain();
}
function fill(ctx,x,y,w,h,ink) {ctx.fillStyle=ink;ctx.fillRect(x,y,w,h);}
function image(ctx,img,x,y,w,h,offset=0) {
  const fit=Math.max(w/img.width,h/img.height);
  const dw=img.width*fit,dh=img.height*fit;
  ctx.save();ctx.beginPath();ctx.rect(x,y,w,h);ctx.clip();
  ctx.drawImage(img,x+(w-dw)/2,y+(h-dh)/2+offset,dw,dh);
  ctx.restore();
}
function paperSpread(ctx,images,t,join,closing) {
  ctx.drawImage(paper,0,0);
  const cols=[0,343,712,1080];
  const top=mix(555,0,join), bottom=mix(1184,H,join);
  const slips=[-36,24,-17];
  for(let j=0;j<3;j++) {
    const appear=enter(between(t,-.22+j*.066,.42+j*.075));
    const gap=6*(1-join), x=cols[j]+(j===0?0:gap), right=cols[j+1]-(j===2?0:gap);
    const dy=(1-join)*(slips[j]+(1-appear)*92);
    ctx.save();ctx.beginPath();ctx.rect(x,top+dy,right-x,bottom-top-2*Math.abs(dy));ctx.clip();
    const img=images[j];
    image(ctx,img,0,top,W,bottom-top,dy*.48);
    if(closing) fill(ctx,x,top,right-x,bottom-top,'rgba(229,181,114,.055)');
    ctx.restore();
  }
  const alpha=1-join;
  if(alpha>.005) {
    fill(ctx,80,192,920,2,`rgba(41,58,45,${.49*alpha})`);
    fill(ctx,80,1531,920,1,`rgba(41,58,45,${.42*alpha})`);
    for(const x of [80,999]) fill(ctx,x,1471,1,60,`rgba(41,58,45,${.17*alpha})`);
  }
}
function fullBleed(ctx,img,t,dark,release) {
  image(ctx,img,0,0,W,H);
  if(dark>0) fill(ctx,0,0,W,H,`rgba(7,27,28,${.66*dark})`);
  const shade=ctx.createLinearGradient(0,0,0,H);
  shade.addColorStop(0,'rgba(5,17,16,.62)');shade.addColorStop(.33,'rgba(5,17,16,.14)');
  shade.addColorStop(.47,'rgba(5,17,16,0)');shade.addColorStop(.56,'rgba(5,17,16,.15)');
  shade.addColorStop(.65,'rgba(5,17,16,.58)');shade.addColorStop(.74,'rgba(5,17,16,.85)');shade.addColorStop(1,'rgba(5,17,16,.95)');
  fill(ctx,0,0,W,H,shade);
  if(release>0&&release<1) {
    let x=mix(-90,W+90,travel(release));
    const shine=ctx.createLinearGradient(x-110,0,x+110,0);
    shine.addColorStop(0,'transparent');shine.addColorStop(.5,`rgba(255,242,184,${.16*Math.sin(Math.PI*release)})`);shine.addColorStop(1,'transparent');
    fill(ctx,0,0,W,H,shine);
  }
  // Black ink shutters are a translation of the verse's contrast, not a flash or blackout.
  const swallow=travel(between(t,17.31,17.98));
  if(swallow>0) {
    for(let i=0;i<4;i++) {
      const p=travel(clamp(swallow*1.35-i*.115));
      fill(ctx,i*270,0,270,485*p,'rgba(8,18,17,.75)');
    }
  }
}
export async function draw(ctx,t) {
  const pos=between(t,0,24.95);
  const n=FIRST+Math.round((LAST-FIRST)*(.92*pos+.08*(1-Math.exp(-4*pos))/(1-Math.exp(-4))));
  const light=edit.beats[1].emphasis_at, returnCue=edit.beats[4].start;
  const join=travel(between(t,light-.015,light+.83));
  const release=between(t,light,light+1.28);
  const dark=travel(between(t,7.45,9.1))*.67+travel(between(t,17.31,18.18))*.33;
  const closing=travel(between(t,returnCue,returnCue+.72));
  const loop=travel(between(t,25.01,25.5-1/30));
  const img=await fetchFrame(n);
  if(t<light+.83) {
    const stagger=Math.round(9*(1-join));
    const panels=await Promise.all([fetchFrame(n),fetchFrame(n+stagger),fetchFrame(n-stagger)]);
    paperSpread(ctx,panels,t,join,false);
    if(join>0){ctx.save();ctx.globalAlpha=join;fullBleed(ctx,img,t,dark,release);ctx.restore();}
  } else {
    fullBleed(ctx,img,t,dark,release);
  }
  if(closing>0) {
    ctx.save();ctx.globalAlpha=closing;
    paperSpread(ctx,[img,img,img],1,0,true);
    ctx.restore();
  }
  if(loop>0) {
    const startup=await Promise.all([Promise.resolve(first),fetchFrame(FIRST+9),fetchFrame(FIRST-9)]);
    ctx.save();ctx.globalAlpha=loop;paperSpread(ctx,startup,0,0,false);ctx.restore();
  }
}
