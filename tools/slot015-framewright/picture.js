import {between,clamp,mix,travel,enter,decel} from './easing.js';
const W=1080,H=1920;
const first=22,last=378;
const cool=[175,205,209], warm=[249,207,131];
let edit,firstImage;
const cache = new Map();
const rgba=(c,a)=>`rgba(${c.map(Math.round).join(',')},${clamp(a)})`;
async function source(index) {
  if(!cache.has(index)) {
    const img=new Image();
    img.src=`/assets/frames/seek-${String(index).padStart(4,'0')}.jpg`;
    const promise=img.decode().then(()=>img);
    cache.set(index,promise);
    if(cache.size>9) cache.delete(cache.keys().next().value);
  }
  return cache.get(index);
}
export async function init() {
  const response=await fetch('/assets/edit.json');
  if(!response.ok) throw Error('Missing staged motion edit');
  edit=await response.json(); firstImage=await source(first);
}
function line(ctx,x,y,x2,y2,color,width=1) {
  ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x2,y2);ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke();
}
function glass(ctx,img,t,env) {
  const onset=edit.beats[1].emphasis_at, returnCue=edit.beats[3].emphasis_at;
  const gate=enter(between(t,-.1,.38));
  const warmMix=travel(between(t,onset-.10,onset+.92))*(1-travel(between(t,returnCue-.06,returnCue+.87)));
  const openingHeight=mix(466,774,gate), panelWidth=mix(826,920,warmMix), panelHeight=openingHeight+44*warmMix;
  const px=(W-panelWidth)/2, py=729-panelHeight/2, radius=mix(42,52,warmMix);
  const tint=cool.map((v,i)=>mix(v,warm[i],warmMix));
  ctx.fillStyle='#090c0c';ctx.fillRect(0,0,W,H);
  const bloom=ctx.createRadialGradient(540,710,30,540,725,690);
  bloom.addColorStop(0,rgba(tint,.135+.035*warmMix));bloom.addColorStop(1,rgba(tint,0));
  ctx.fillStyle=bloom;ctx.fillRect(0,155,W,1190);

  // Match the physical train window: open a matte around the view rather than push into it.
  ctx.save();ctx.beginPath();ctx.roundRect(px,py,panelWidth,panelHeight,radius);ctx.clip();
  const dstH=818, cropH=img.width*dstH/panelWidth;
  ctx.drawImage(img,0,(img.height-cropH)/2,img.width,cropH,px,729-dstH/2,panelWidth,dstH);
  const shade=ctx.createLinearGradient(0,py,0,py+panelHeight);
  shade.addColorStop(0,'rgba(8,13,14,.15)');shade.addColorStop(.23,'rgba(8,13,14,0)');
  shade.addColorStop(.8,'rgba(8,13,14,0)');shade.addColorStop(1,'rgba(8,13,14,.12)');
  ctx.fillStyle=shade;ctx.fillRect(px,py,panelWidth,panelHeight);
  for(const [at,dur,power,reverse] of [[-.09,.77,.067,false],[onset,1.22,.105,false],[returnCue,.9,.041,true]]) {
    if(t<at||t>=at+dur) continue;
    const u=between(t,at,at+dur), f=travel(u), cx=mix(-230,W+230,reverse?1-f:f);
    const beam=ctx.createLinearGradient(cx-175,py+panelHeight*.58,cx+175,py+panelHeight*.43);
    const opacity=power*Math.sin(Math.PI*u);
    beam.addColorStop(0,rgba(tint,0));beam.addColorStop(.5,rgba(tint,opacity));beam.addColorStop(1,rgba(tint,0));
    ctx.fillStyle=beam;ctx.fillRect(px,py,panelWidth,panelHeight);
  }
  ctx.restore();

  ctx.beginPath();ctx.roundRect(px-7,py-7,panelWidth+14,panelHeight+14,radius+7);
  ctx.lineWidth=1;ctx.strokeStyle=rgba(tint,.38);ctx.stroke();
  // A travelling reflection on the frame, rather than extra elements over the footage.
  const q=between(t,onset,onset+1.22), u=t<.84?decel(between(t,-.13,.84)):travel(q);
  const power=t<.84?.5*(1-u):.84*Math.sin(Math.PI*q);
  if(power>.005) {
    const gx=mix(px-70,px+panelWidth+70,u), edge=ctx.createLinearGradient(gx-116,0,gx+116,0);
    edge.addColorStop(0,rgba(tint,0));edge.addColorStop(.52,rgba(tint,power));edge.addColorStop(1,rgba(tint,0));
    ctx.strokeStyle=edge;ctx.lineWidth=2;ctx.stroke();
  }
  // A small, word-driven trace. During the opening its vertical position follows the matte.
  const y=Math.min(1153,py+panelHeight+38), words=edit.wordStarts;
  const word=words.findLast(v=>v<=t), age=word===undefined?1:t-word;
  const packet=travel(between(age,0,.53)), amp=(1-between(age,0,.57))*(4+8*env);
  ctx.beginPath();
  for(let x=320;x<=760;x+=3) {
    const p=(x-320)/440;
    const displacement=Math.sin(Math.PI*p)**2*(Math.sin(p*18-t*5)*(1+env*1.9)+amp*Math.exp(-((p-packet)**2)/.018)*Math.sin(p*33-t*8));
    if(x===320) ctx.moveTo(x,y+displacement); else ctx.lineTo(x,y+displacement);
  }
  ctx.strokeStyle=rgba(tint,.55);ctx.lineWidth=1.35;ctx.stroke();
  for(const x of [302,778]) {ctx.beginPath();ctx.arc(x,y,1.8,0,Math.PI*2);ctx.fillStyle=rgba(tint,.58);ctx.fill();}

  const bounds=edit.beats.map(b=>b.start).concat(edit.beats.at(-1).end);
  for(let i=0;i<bounds.length-1;i++) {
    const x=300+480*between(bounds[i],bounds[0],bounds.at(-1));
    const x2=300+480*between(bounds[i+1],bounds[0],bounds.at(-1));
    line(ctx,x+4,1507,x2-4,1507,rgba(tint,.26));
    if(t>bounds[i]) line(ctx,x+4,1507,mix(x+4,x2-4,between(t,bounds[i],bounds[i+1])),1507,rgba(tint,.78),1.7);
  }
}
export async function draw(ctx,t) {
  const progress=between(t,0,24.9);
  const sourceIndex=first+Math.round((last-first)*(.88*progress+.12*(1-Math.exp(-5*progress))/(1-Math.exp(-5))));
  const frame=await source(sourceIndex);
  const replay=travel(between(t,24.96,edit.duration-1/30));
  glass(ctx,frame,t,edit.envelope[Math.min(764,Math.round(t*30))]);
  if(replay>0) {ctx.save();ctx.globalAlpha=replay;glass(ctx,firstImage,0,edit.envelope[0]);ctx.restore();}
}
