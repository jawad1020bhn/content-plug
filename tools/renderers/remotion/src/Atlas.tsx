import React from 'react';
import {AbsoluteFill, Audio, Easing, interpolate, Sequence, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import type {Beat} from './AyahFilm';
import {contours, faces, hash, height, path, project, river, rockLines, strata} from './terrain';

const clamp={extrapolateLeft:'clamp',extrapolateRight:'clamp'} as const;
const ease=Easing.bezier(.22,.80,.25,1);
const ramp=(t:number,l:number,r:number)=>interpolate(t,[l,r],[0,1],{...clamp,easing:ease});
const ink='#091b1b', gold='#e1ad71', pearl='#ebe4cb', rainInk='#a9dfda';
const terrainSVG='data:image/svg+xml,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1140" viewBox="0 0 1080 1140">${faces.map(({d,ink})=>`<path d="${d}" fill="${ink}" stroke="${ink}" stroke-width=".85"/>`).join('')}${contours.map((d,i)=>`<path d="${d}" fill="none" stroke="#ddf0c5" stroke-opacity="${i%3===0?.48:.24}" stroke-width="${i%3===0?1.35:.85}"/>`).join('')}</svg>`);
const rim=path(Array.from({length:41},(_,i)=>project(296,-296+i*592/40)).reverse().concat(Array.from({length:41},(_,i)=>project(296-i*592/40,296))));
const ticks=Array.from({length:60},(_,i)=>{
  const a=(i/60)*2*Math.PI; const r=i%5===0?318:326;
  return [540+r*Math.cos(a),534+r*Math.sin(a),540+333*Math.cos(a),534+333*Math.sin(a)];
});

function Dial({sky,t,close,rain}:{sky:number;t:number;close:number;rain:number}){
  const cursor=-129+t*6.4;
  return <g>
    <circle cx="540" cy="534" r="364" stroke="#689188" opacity={.26+.34*close} strokeWidth="1" fill="none" />
    <circle cx="540" cy="534" r="333" stroke="#699289" opacity=".35" strokeWidth="1" fill="none" />
    <circle cx="540" cy="534" r="259" stroke="#8eac96" opacity=".29" strokeWidth="1" strokeDasharray="3 7" fill="none" />
    <circle cx="540" cy="534" r="332" stroke={gold} opacity={.36+.45*sky} strokeWidth="2.1" fill="none"
      strokeDasharray="736 1351" transform={`rotate(${cursor} 540 534)`} />
    {ticks.map(([x1,y1,x2,y2],i)=><line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke={i%5===0?gold:'#708e88'} opacity={i%5===0?.68:.32} />)}
    <path d="M111 534H969M540 137V930" fill="none" stroke="#96b5a3" opacity=".18" strokeDasharray="2 9" />
    <g opacity={sky*.62} fill="none" stroke={gold} strokeWidth="1.5">
      <path pathLength={1} strokeDasharray="1" strokeDashoffset={1-sky}
        d="M190 512C190 340 346 196 540 196S890 340 890 512" />
      <path pathLength={1} strokeDasharray="1" strokeDashoffset={1-sky}
        d="M244 506C244 339 375 229 540 229S836 339 836 506" opacity=".50" />
    </g>
    <g transform={`translate(${689+20*sky} ${373-33*sky})`}>
      <circle r="67" fill="#8f6742" opacity=".23" />
      <circle r="52" fill={gold} opacity={(.81+.18*sky)*(1-rain*.45)} />
      <circle r="62" stroke={gold} opacity=".59" fill="none" strokeWidth="1.4" />
      <path d="M-74 0H74 M0 -74V74" stroke="#f2c38a" strokeWidth=".8" opacity=".48" />
    </g>
  </g>;
}

function CloudBank({rain,t}:{rain:number;t:number}){
  const drift=18*Math.sin(t*.64);
  const lines=[
    'M184 429C211 394 238 392 271 399C294 354 338 335 378 346C399 312 432 303 469 316C500 294 546 304 568 324C610 309 652 334 676 363C733 347 783 366 808 393C855 388 877 409 898 435',
    'M220 421C256 400 280 417 311 388C340 356 363 365 390 368C422 339 459 340 485 350C526 332 553 350 579 367C616 346 650 368 674 385C723 370 769 397 799 413',
    'M259 437C291 425 326 433 351 411C389 387 413 410 444 386C480 368 520 372 547 394C586 381 625 398 652 421C691 420 745 414 773 437'];
  return <g opacity={rain} transform={`translate(${drift} -34)`}>
    <path d={lines[0]+' L898 474H184Z'} fill="#1c4b49" opacity=".78"/>
    {lines.map((d,i)=><path key={i} d={d} fill="none" stroke={rainInk} opacity={.57-.13*i} strokeWidth={i===0?2.5:1.4} />)}
  </g>;
}

function Weather({t,rain,growth,dropAt}:{t:number;rain:number;growth:number;dropAt:number}){
  return <g opacity={rain}>
    {Array.from({length:48},(_,i)=>{
      const x=-258+516*hash(i+150), y=-248+500*hash(i+281);
      const [p,q]=project(x,y); const length=190+239*hash(i+490);
      const pace=.91+hash(i+400)*.64;
      const tick=(Math.max(0,t-dropAt)*pace+hash(i+20))%1;
      const yDrop=q-length*(1-tick**1.42); const xDrop=p+23*(1-tick);
      const show=Math.sin(Math.PI*tick); const hit=Math.max(0,(tick-.83)/.17);
      return <g key={i}>
        <path d={`M${xDrop.toFixed(2)} ${(yDrop-29-24*hash(i+91)).toFixed(2)}l-3 ${(18+24*show).toFixed(2)}`}
          stroke={rainInk} opacity={show*(i%4===0?.93:.63)*(1-growth*.54)} strokeWidth={i%4===0?2.8:1.5} strokeLinecap="round"/>
        {hit>0&&<ellipse cx={p} cy={q} rx={4+hit*23} ry={1.8+hit*9} stroke={rainInk} strokeWidth="1.2"
          opacity={(1-hit)*.72} fill="none" />}
      </g>;
    })}
  </g>;
}

const limbs=[{d:'M0 0 Q-16 -45 3 -109 Q37 -168 21 -219', w:5, e:0},
  {d:'M-4 -45 Q-33 -63 -62 -103', w:3.5, e:.13}, {d:'M-1 -66 Q37 -79 67 -123',w:3.3,e:.19},
  {d:'M7 -105 Q-20 -129 -40 -165',w:2.9,e:.27},{d:'M22 -139 Q61 -155 77 -181',w:2.7,e:.31},
  {d:'M27 -174 Q9 -193 -14 -204',w:2.4,e:.43}];
const leaves=[[-59,-99,-122,38],[-51,-87,143,34],[-34,-66,-78,30],[63,-119,-46,41],[50,-104,21,30],
  [38,-94,-61,36],[-39,-164,-128,38],[-31,-150,150,30],[-12,-127,-97,34],[72,-178,-38,35],[59,-163,17,31],
  [-13,-203,-159,32],[14,-200,-106,35],[20,-218,-64,33],[28,-188,-17,31]];
function Plant({u,v,g,row,fr}:{u:number;v:number;g:number;row:number;fr:number}){
  const [x,y]=project(u,v); const flip=row===1?-1:1; const s=row===0?1:row===1?.74:.60;
  return <g transform={`translate(${x} ${y}) scale(${flip*s} ${s})`} opacity={Math.min(1,g*6)}>
    {limbs.map(({d,w,e},i)=><path key={i} d={d} pathLength={1} stroke={i===0?'#dbc785':'#b8c98b'} strokeWidth={w}
      strokeDasharray="1" strokeDashoffset={1-ramp(g,e,Math.min(1,e+.52))} strokeLinecap="round" fill="none"/>)}
    {leaves.map(([x,y,r,l],i)=>{
      const a=ramp(g,.34+i*.022,.66+i*.019);
      return <g key={i} transform={`translate(${x} ${y}) rotate(${r}) scale(${a})`} opacity={a}>
        <path d={`M0 0 Q${l*.46} ${-l*.43} ${l} 0 Q${l*.46} ${l*.34} 0 0Z`}
          fill={['#c6cf91','#91b483','#aec58f','#e0ce91'][i%4]} stroke="#254a3e" strokeWidth="1.1"/>
        <path d={`M0 0H${l*.83}`} stroke="#436551" opacity=".68" strokeWidth="1.3" />
      </g>;
    })}
    {[[-43,-103,10],[56,-116,12],[-23,-158,10],[64,-177,9]].map(([x,y,r],i)=>{
      const a=ramp(fr,.06+i*.13,.51+i*.12);
      return <g key={i} transform={`translate(${x} ${y+6}) scale(${a})`} opacity={a}>
        <circle r={r+3} fill="#0b2921"/><circle r={r} fill={gold}/>
        <path d={`M-${r*.43} -${r*.22}q${r*.26} -${r*.48} ${r*.71} -${r*.39}`} fill="none" stroke="#ffdea2" strokeWidth="1.5" />
      </g>;
    })}
  </g>;
}

function TerrainStage({beats}:{beats:Beat[]}){
  const frame=useCurrentFrame();const {fps,durationInFrames}=useVideoConfig();const t=frame/fps;
  const last=(durationInFrames-1)/fps;
  const land=ramp(t,-.35,2.15), sky=ramp(t,beats[0].emphasis_at-.33,beats[0].emphasis_at+1.48);
  const rainStart=beats[1].start, gStart=beats[2].start, cStart=beats[3].start;
  const rain=ramp(t,rainStart,rainStart+1.4)*(1-ramp(t,gStart-.4,gStart+1.5));
  const wet=ramp(t,rainStart+.25,beats[1].emphasis_at+1.2);
  const growth=ramp(t,gStart-.12,gStart+3.3);
  const fruit=ramp(t,beats[2].emphasis_at-.08,beats[2].emphasis_at+2.40);
  const close=ramp(t,cStart,cStart+1.72);
  const reset=ramp(t,last-.80,last);
  const scale=interpolate(t,[0,2.3,rainStart,rainStart+1.65,gStart,gStart+1.67,cStart,cStart+2.3],
    [.93,1.022,1.022,1.095,1.095,1.026,1.026,.90],{...clamp,easing:ease});
  const lift=interpolate(t,[0,2.1,rainStart,rainStart+1.4,gStart,cStart,cStart+2.1],[42,0,0,-11,-11,-11,-21],{...clamp,easing:ease});
  const mix=(v:number,a:number)=>v*(1-reset)+a*reset;
  // Artwork shifts as one parent between the four beats: no independent card swaps.
  const drift=7*Math.sin(t*1.64)*Math.sin(Math.PI*t/last);
  const camera=`translate(540 ${672+mix(lift+drift,42)}) scale(${mix(scale,.93)}) translate(-540 -672)`;
  return <svg width="1080" height="1110" viewBox="0 0 1080 1110" style={{position:'absolute',top:126,left:0}}>
    <defs><pattern id="atlas-grid" width="27" height="27" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r=".9" fill="#80a99b" opacity=".27"/></pattern></defs>
    <rect x="65" y="113" width="950" height="925" fill="url(#atlas-grid)" opacity=".53"/>
    <path d="M81 156h33m-33 0v33m918-33h-33m33 0v33M81 998v-33m0 33h33m885 0h-33m33 0v-33" fill="none" stroke="#7da798" strokeWidth="1.2" opacity=".51"/>
    <g transform={camera}>
      <Dial t={mix(t,0)} sky={mix(sky,0)} close={mix(close,0)} rain={rain*(1-reset)} />
      <CloudBank rain={rain*(1-reset)} t={t}/>
      <ellipse cx="540" cy="991" rx="337" ry="36" fill="#020d0d" opacity=".43" />
      {[...strata].reverse().map((s,i)=><g key={i} transform={`translate(0 ${mix((1-land)*(i+1)*5.8,(1-ramp(0,-.35,2.15))*(i+1)*5.8)})`}>
        <path d={s.left} fill={s.leftInk} stroke="#6a9b80" strokeOpacity=".46" strokeWidth="1.1"/>
        <path d={s.right} fill={s.rightInk} stroke="#8ab798" strokeOpacity=".45" strokeWidth="1.1"/>
      </g>)}
      {rockLines.flat().map((d,i)=><path key={i} d={d} fill="none" stroke={i%3===2?gold:'#9eba99'} opacity={i%3===2?.61:.38} strokeWidth={i%3===2?1.4:.95} />)}
      <g opacity={.58*(1-reset)} stroke={gold} strokeWidth="1.85" fill="none" strokeLinecap="round">
        {['M680 846Q638 891 621 936Q605 961 566 984', 'M638 906Q607 920 591 942Q558 952 546 972',
          'M614 945Q641 951 637 972', 'M551 875Q550 909 523 939Q506 957 505 986', 'M525 937Q496 949 462 954',
          'M602 851Q584 883 576 922Q574 947 549 964'].map((d,i)=><path key={i} d={d} pathLength={1}
            strokeDasharray="1" strokeDashoffset={1-ramp(growth,i*.055,.68+i*.055)} />)}
      </g>
      <image href={terrainSVG} x="0" y="0" width="1080" height="1140" />
      <path d={rim} fill="none" stroke="#c5cfa2" strokeWidth="2.3" opacity=".70" />
      <path d={river} pathLength={1} fill="none" stroke="#103936" strokeWidth="10" opacity=".66" />
      <path d={river} pathLength={1} fill="none" stroke={rainInk} strokeWidth="5" strokeLinecap="round"
        strokeDasharray="1" strokeDashoffset={1-mix(wet,0)} opacity={.86*(1-reset)} />
      {contours.map((d,i)=><path key={i} d={d} fill="none" stroke={i%4===0?gold:rainInk}
        opacity={(Math.max(0,Math.sin(t*2.60-i*.59))**5)*(.11+sky*.22)*(1-reset)} strokeWidth="1.95" />)}
      <Weather t={t} rain={rain*(1-reset)} growth={growth} dropAt={rainStart} />
      <Plant u={-52} v={-31} g={growth*(1-reset)} row={2} fr={fruit}/>
      <Plant u={-14} v={102} g={growth*(1-reset)} row={1} fr={fruit}/>
      <Plant u={153} v={19} g={growth*(1-reset)} row={2} fr={fruit}/>
      <Plant u={148} v={142} g={growth*(1-reset)} row={0} fr={fruit}/>
      {[351,398].map((r,i)=><circle key={r} cx="540" cy="534" r={r} pathLength={1} fill="none" stroke={gold} strokeWidth={i?1.15:1.5}
        strokeDasharray="1" strokeDashoffset={1-mix(close**(i+2),0)} opacity={.40*mix(close,0)} transform={`rotate(${i?90:-90} 540 534)`} />)}
      <circle cx="540" cy="534" r="380" pathLength={1} stroke={gold} strokeWidth="2.25" fill="none"
        strokeDasharray="1" strokeDashoffset={1-mix(close,0)} opacity={.68*mix(close,0)} transform="rotate(-90 540 534)" />
    </g>
  </svg>;
}

function Words({beat}:{beat:Beat}){
  const f=useCurrentFrame(),{fps}=useVideoConfig(),t=f/fps;
  const dur=beat.end-beat.start;
  const out=1-ramp(t,dur-.20,dur-.015);
  const enter=(n:number)=>ramp(t,n,n+.33), settle=(n:number)=>({opacity:enter(n)*out,transform:`translateY(${(1-enter(n))*18}px)`});
  const arabic=beat.stage===2?beat.arabic.replace(' ٱلثَّمَرَٰتِ','\\Nٱلثَّمَرَٰتِ'):beat.arabic;
  const english=beat.stage===0?beat.english.replace(' and the sky a ceiling','\\Nand the sky a ceiling'):beat.english;
  const emphasis=ramp(t,beat.emphasis_at-beat.start,beat.emphasis_at-beat.start+.45);
  return <AbsoluteFill style={{textAlign:'center'}}>
    <div dir="rtl" style={{position:'absolute',top:1183,left:112,right:112,height:207,display:'flex',flexDirection:'column',justifyContent:'center',
      fontFamily:'AtlasArabic',fontSize:83,lineHeight:'103px',color:'#f0e8d2'}}>
      {arabic.split('\\N').map((a,i)=><div key={i} style={settle(i*.052)}>{a}</div>)}
    </div>
    <div style={{position:'absolute',top:1412,left:104,right:104,height:185,display:'flex',flexDirection:'column',justifyContent:'center',
      color:pearl,fontFamily:'AtlasEditorial',fontSize:53,fontWeight:560,lineHeight:'59px'}}>
      {english.split('\\N').map((line,i)=>{
        const k=line.indexOf(beat.emphasis);
        return <div key={i} style={settle(.10+i*.06)}>{k<0?line:<>{line.slice(0,k)}<span style={{color:`color-mix(in srgb, ${pearl} ${100-100*emphasis}%, ${gold})`}}>{beat.emphasis}</span>{line.slice(k+beat.emphasis.length)}</>}</div>;
      })}
    </div>
  </AbsoluteFill>;
}

function Rail({beats}:{beats:Beat[]}){
  const f=useCurrentFrame();const {fps,durationInFrames}=useVideoConfig(); const t=f/fps;
  const end=(durationInFrames-1)/fps; const left=108,span=864;
  const a=beats[0].start,b=beats.at(-1)!.end;
  const x=(s:number)=>interpolate(s,[a,b],[0,span],clamp);
  const active=1-ramp(t,end-.64,end);
  return <svg width="1080" height="1753" style={{position:'absolute',inset:0,pointerEvents:'none'}}>
    <line x1={left} x2={left+span} y1="1682" y2="1682" stroke="#50746c" strokeWidth="1.4" />
    {t>a&&<line x1={left} x2={left+x(t)} opacity={active} y1="1682" y2="1682" stroke={gold} strokeWidth="2.3"/>}
    {beats.map((z,i)=><circle key={i} cx={left+x(z.start)} cy="1682" r="3.1" fill={t>=z.start&&active>.5?gold:'#8daf9b'}/>)}
  </svg>;
}

export const Atlas:React.FC<{beats:Beat[]}>=({beats})=>{
  const {fps}=useVideoConfig();
  return <AbsoluteFill style={{background:ink,overflow:'hidden'}}>
    <style>{`@font-face{font-family:AtlasArabic;src:url('${staticFile('atlas/UthmanicHafs1Ver18.ttf')}')} @font-face{font-family:AtlasEditorial;src:url('${staticFile('atlas/CormorantGaramond-wght.ttf')}');font-weight:300 700}`}</style>
    <AbsoluteFill style={{background:'radial-gradient(ellipse at 48% 40%, #16352f 0%, #091b1b 66%)'}}/>
    <div style={{position:'absolute',top:114,left:91,right:91,display:'flex',justifyContent:'space-between',alignItems:'end',
      fontFamily:'AtlasEditorial',color:pearl}}>
      <div><div style={{fontSize:24,letterSpacing:8,color:'#9ab8a7',fontWeight:650}}>SURAH 02</div>
        <div style={{fontSize:61,letterSpacing:1,lineHeight:1.05,fontWeight:610}}>Al-Baqarah</div></div>
      <div style={{fontSize:54,lineHeight:1,color:gold,fontWeight:640}}>02:22</div>
    </div>
    <div style={{position:'absolute',top:223,left:91,right:91,height:1,background:'#75988988'}}/>
    <TerrainStage beats={beats}/>
    {beats.map((b,i)=><Sequence key={b.start} name={['Earth and sky','Rain','Provision','Closing words'][i]} from={Math.round(b.start*fps)}
      durationInFrames={Math.round(b.end*fps)-Math.round(b.start*fps)}><Words beat={b}/></Sequence>)}
    <Rail beats={beats}/>
    <Audio src={staticFile('atlas/ali-jaber.m4a')}/>
  </AbsoluteFill>;
};
