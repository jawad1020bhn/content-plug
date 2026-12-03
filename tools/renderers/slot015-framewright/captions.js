import {between,enter} from './easing.js';
const CENTER=540;
const split=(text)=>text.split('\\N');
let edit;
export async function init() {
  const data=await fetch('/assets/edit.json');
  if(!data.ok) throw Error('Missing verified caption data');
  edit=await data.json();
  const fonts=[new FontFace('SlotHafs','url(/assets/fonts/UthmanicHafs1Ver18.ttf)'),
               new FontFace('SlotCormorant','url(/assets/fonts/CormorantGaramond-wght.ttf)',{weight:'300 700'}),
               new FontFace('SlotAmiri','url(/assets/fonts/Amiri-Regular.ttf)')];
  await Promise.all(fonts.map(async f=>document.fonts.add(await f.load())));
}

function spaced(ctx,text,y,spacing) {
  ctx.font='600 25px SlotCormorant';ctx.fillStyle='#BFC8C2';
  const pieces=Array.from(text), sizes=pieces.map(s=>ctx.measureText(s).width);
  let x=CENTER-(sizes.reduce((a,b)=>a+b,0)+(pieces.length-1)*spacing)/2;
  ctx.textAlign='left';
  for(let i=0;i<pieces.length;i++) {ctx.fillText(pieces[i],x,y);x+=sizes[i]+spacing;}
}

function english(ctx, text, beat, y, hot) {
  ctx.direction='ltr';ctx.textAlign='left';ctx.font='540 55px SlotCormorant';
  const key=text.indexOf(beat.emphasis), width=ctx.measureText(text).width;
  const start=CENTER-width/2;
  ctx.fillStyle='#F1EFE7';ctx.fillText(text,start,y);
  if(key>=0&&hot>0) {
    // Clip the colored duplicate; the word never jumps or changes tracking.
    const a=start+ctx.measureText(text.slice(0,key)).width;
    const b=start+ctx.measureText(text.slice(0,key+beat.emphasis.length)).width;
    ctx.save();ctx.beginPath();ctx.rect(a-1,y-45,b-a+2,65);ctx.clip();
    ctx.fillStyle=`rgba(250,211,139,${hot})`;ctx.fillText(text,start,y);ctx.restore();
  }
}

export function draw(ctx,t) {
  ctx.textBaseline='alphabetic';
  spaced(ctx,'AL-BAQARAH  /  2:257',194,3.1);
  const light=between(t,5.88,6.33)*(1-between(t,17.31,18.08));
  ctx.textAlign='left';ctx.direction='ltr';
  ctx.font='480 103px SlotCormorant';const a=ctx.measureText('Into the ').width;
  ctx.font='italic 480 103px SlotCormorant';const b=ctx.measureText('light').width;
  const x=CENTER-(a+b)/2;
  ctx.font='480 103px SlotCormorant';ctx.fillStyle='#F5F2E7';ctx.fillText('Into the ',x,288);
  ctx.font='italic 480 103px SlotCormorant';ctx.fillStyle=`rgb(${Math.round(230+20*light)},${Math.round(214+light)},${Math.round(174-28*light)})`; ctx.fillText('light',x+a,288);
  spaced(ctx,'SAUD ASH-SHURAIM',1552,2.5);

  let index=edit.beats.findIndex((b,i)=>t>=(i?b.start:0)&&t<b.end);
  if(index<0) return;
  const beat=edit.beats[index], start=index?beat.start:0;
  const inA=enter(between(t,start,start+.25));
  const inE=enter(between(t,start+.06,start+.32));
  const out=1-between(t,beat.end-.115,beat.end);
  const ar=split(beat.arabic), en=split(beat.english);
  ctx.save();ctx.globalAlpha=out*inA;ctx.direction='rtl';ctx.textAlign='center';
  ctx.font='70px SlotHafs';ctx.fillStyle='#F5F3ED';
  for(let i=0;i<ar.length;i++) ctx.fillText(ar[i],CENTER,1274+(i-(ar.length-1)/2)*72+10*(1-inA),820);
  ctx.restore();
  ctx.save();ctx.globalAlpha=out*inE;
  const hot=enter(between(t,beat.emphasis_at,beat.emphasis_at+.22));
  for(let i=0;i<en.length;i++) english(ctx,en[i],beat,1407+i*55+8*(1-inE),hot);
  ctx.restore();
}
