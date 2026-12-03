import {between,enter,travel} from './easing.js';
const CX=540;
const BOX=810;
// Reflow the actual Saheeh resource; check below that each line break preserves the full original text.
const EN=[['Allāh is the Ally','of those who believe.'],
  ['He brings them out','from darknesses','into the light.'],
  ['And those who disbelieve -','their allies are ṭāghūt.'],
  ['They take them out','of the light into','darknesses.'],
  ['Those are the companions','of the Fire; they will abide','eternally therein.']];
let edit;
const layout=[];
export async function init() {
  const response=await fetch('/assets/edit.json');if(!response.ok) throw Error('Missing canonical captions');
  edit=await response.json();
  const fonts=[new FontFace('MadaniHafs','url(/assets/fonts/UthmanicHafs1Ver18.ttf)'),
    new FontFace('SubtitleSerif','url(/assets/fonts/CormorantGaramond-wght.ttf)',{weight:'300 700'})];
  await Promise.all(fonts.map(async f=>document.fonts.add(await f.load())));
  const ctx=document.createElement('canvas').getContext('2d');
  for(let i=0;i<edit.beats.length;i++) {
    const beat=edit.beats[i];
    if(EN[i].join(' ')!==beat.english.replaceAll('\\N',' ')) throw Error(`Changed wording in caption ${i}`);
    const ar=beat.arabic.replaceAll('\\N',' ');
    // Use the connected KFGQPC Mushaf font at normal spacing, preserving all signs and marks.
    ctx.direction='rtl';ctx.font='55px MadaniHafs';
    const arabicSize=Math.min(55, Math.floor(55*792/ctx.measureText(ar).width));
    ctx.direction='ltr';ctx.font='620 90px SubtitleSerif';
    const max=Math.max(...EN[i].map(line=>ctx.measureText(line).width));
    const englishSize=Math.min(90,Math.floor(90*BOX/max));
    if(arabicSize<42||englishSize<65) throw Error(`Caption ${i} cannot fit the safe area`);
    layout.push({ar,arabicSize,englishSize});
  }
}
const shadow=(ctx,alpha)=>{
  ctx.shadowColor=`rgba(0,0,0,${alpha})`;ctx.shadowBlur=10;ctx.shadowOffsetY=3;
};
function english(ctx,line,beat,size,emphasis,y) {
  ctx.direction='ltr';ctx.textAlign='left';ctx.font=`620 ${size}px SubtitleSerif`;
  const x=CX-ctx.measureText(line).width/2;
  ctx.fillStyle='#FFF9ED';shadow(ctx,.71);ctx.fillText(line,x,y);
  const k=line.indexOf(beat.emphasis);
  if(k<0||emphasis<=0) return;
  const a=x+ctx.measureText(line.slice(0,k)).width;
  const b=x+ctx.measureText(line.slice(0,k+beat.emphasis.length)).width;
  ctx.save();ctx.beginPath();ctx.rect(a-2,y-size,b-a+4,size*1.25);ctx.clip();
  ctx.globalAlpha*=emphasis;ctx.shadowBlur=0;ctx.shadowOffsetY=0;ctx.fillStyle='#FFE0A0';ctx.fillText(line,x,y);ctx.restore();
}
export function draw(ctx,t) {
  const index=edit.beats.findIndex((b,i)=>t>=(i?b.start:.10)&&t<b.end);
  if(index<0) return;
  const beat=edit.beats[index], start=index?beat.start:.10;
  const {ar,arabicSize,englishSize}=layout[index];
  const lines=EN[index], three=lines.length===3;
  const arIn=enter(between(t,start+.055,start+.31));
  const out=1-travel(between(t,beat.end-.16,beat.end));
  ctx.textBaseline='alphabetic';
  ctx.save();ctx.globalAlpha=arIn*out*.92;ctx.textAlign='center';ctx.direction='rtl';
  ctx.font=`${arabicSize}px MadaniHafs`;ctx.fillStyle='#F2F2DD';shadow(ctx,.56);
  ctx.fillText(ar,CX,1214);
  ctx.restore();

  const base=three?1323:1355, leading=three?84:92;
  for(let j=0;j<lines.length;j++) {
    const lineStart=start+j*.061;
    const e=enter(between(t,lineStart,lineStart+.36));
    const key=(index===1||index===3)&&j===2;
    const delayed=key ? .62+.38*enter(between(t,beat.emphasis_at-.16,beat.emphasis_at+.16)) : 1;
    const emphasis=enter(between(t,beat.emphasis_at,beat.emphasis_at+.30));
    ctx.save();ctx.globalAlpha=e*out*delayed;
    english(ctx,lines[j],beat,englishSize,emphasis,base+j*leading+21*(1-e));
    ctx.restore();
  }
}
