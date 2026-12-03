import {between,enter,travel,mix} from './easing.js';
const CENTER=540;
let edit;
export async function init() {
  const res=await fetch('/assets/edit.json');if(!res.ok) throw Error('Missing checked text');
  edit=await res.json();
  const fonts=[new FontFace('FilmHafs','url(/assets/fonts/UthmanicHafs1Ver18.ttf)'),
    new FontFace('FilmSerif','url(/assets/fonts/CormorantGaramond-wght.ttf)',{weight:'300 700'})];
  await Promise.all(fonts.map(async f=>document.fonts.add(await f.load())));
}
function spaced(ctx,text,x,y,tracking,align='left') {
  const chars=Array.from(text), widths=chars.map(c=>ctx.measureText(c).width);
  const w=widths.reduce((a,b)=>a+b,0)+tracking*(chars.length-1);
  if(align==='right') x-=w;
  ctx.textAlign='left';
  for(let i=0;i<chars.length;i++){ctx.fillText(chars[i],x,y);x+=widths[i]+tracking;}
}
function folio(ctx,act,y,ink,alpha,night) {
  if(alpha<.002) return;
  ctx.save();ctx.globalAlpha=alpha;ctx.fillStyle=ink;ctx.direction='ltr';ctx.textBaseline='alphabetic';
  ctx.font='600 26px FilmSerif';
  spaced(ctx,'AL-BAQARAH  /  2:257',91,177,2.6);
  spaced(ctx,act.nr,989,177,2.6,'right');
  ctx.font='600 27px FilmSerif';spaced(ctx,act.label,92,258,5);
  ctx.beginPath();ctx.rect(78,292,934,226);ctx.clip();
  ctx.font=`${act.italic?'italic ':''}550 ${act.size}px FilmSerif`;
  ctx.textAlign='left';ctx.fillStyle=act.accent?(night?'#F8DF9A':'#824C2F'):ink;
  ctx.fillText(act.big,83,y,913);
  ctx.restore();
}
const ACTS=[{nr:'I / IV',label:'THE PASSAGE',big:'DARKNESS',size:184},
            {nr:'II / IV',label:'THE REVEAL',big:'LIGHT',size:232,italic:true,accent:true},
            {nr:'III / IV',label:'THE REVERSAL',big:'SHADOW',size:202,italic:true},
            {nr:'IV / IV',label:'THE WARNING',big:'THE FIRE',size:192,accent:true}];
function english(ctx,line,beat,y,ink,accent,em) {
  ctx.font='560 54px FilmSerif';ctx.textAlign='left';ctx.direction='ltr';
  const w=ctx.measureText(line).width;const x=CENTER-w/2;
  ctx.fillStyle=ink;ctx.fillText(line,x,y);
  const i=line.indexOf(beat.emphasis);
  if(i>=0&&em>0) {
    const a=x+ctx.measureText(line.slice(0,i)).width;
    const b=x+ctx.measureText(line.slice(0,i+beat.emphasis.length)).width;
    ctx.save();ctx.beginPath();ctx.rect(a-1,y-48,b-a+2,64);ctx.clip();
    ctx.globalAlpha*=em;ctx.fillStyle=accent;ctx.fillText(line,x,y);ctx.restore();
  }
}
export function draw(ctx,t) {
  const light=edit.beats[1].emphasis_at;
  const startTimes=[0,light,7.94,19];
  const i=startTimes.findLastIndex(a=>a<=t), prev=Math.max(0,i-1);
  const actProgress=i===0?1:enter(between(t,startTimes[i],startTimes[i]+.48));
  const paperEnd=travel(between(t,19,19.72));
  const join=travel(between(t,light-.015,light+.83));
  const night=join>.61&&paperEnd<.46;
  const ink=night?'#FCF3DB':'#202D24';
  const loop=travel(between(t,25.01,25.5-1/30));
  folio(ctx,ACTS[prev],478-38*actProgress,ink,(1-actProgress)*(1-loop),night);
  folio(ctx,ACTS[i],478+49*(1-actProgress),ink,actProgress*(1-loop),night);
  if(loop>0) folio(ctx,ACTS[0],478,'#202D24',loop,false);

  const index=edit.beats.findIndex((b,k)=>t>=(k?b.start:0)&&t<b.end);
  if(index<0) return;
  const beat=edit.beats[index], start=index?beat.start:0;
  const a=enter(between(t,start,start+.26)), e=enter(between(t,start+.07,start+.33));
  const out=1-between(t,beat.end-.105,beat.end);
  const ar=beat.arabic.split('\\N'),en=beat.english.split('\\N');
  ctx.textBaseline='alphabetic';
  ctx.save();ctx.globalAlpha=a*out;ctx.direction='rtl';ctx.textAlign='center';
  ctx.font='69px FilmHafs';ctx.fillStyle=ink;
  for(let j=0;j<ar.length;j++) ctx.fillText(ar[j],CENTER,1300+(j-(ar.length-1)/2)*68+9*(1-a),805);
  ctx.restore();
  ctx.save();ctx.globalAlpha=e*out;
  const em=enter(between(t,beat.emphasis_at,beat.emphasis_at+.24));
  for(let j=0;j<en.length;j++) english(ctx,en[j],beat,1430+j*51+8*(1-e),ink,night?'#F3CA7E':'#8A4825',em);
  ctx.restore();
}
