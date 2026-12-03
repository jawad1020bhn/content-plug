import React from 'react';
import {Easing,interpolateColors} from 'remotion';

export const clamp=(x:number)=>Math.min(1,Math.max(0,x));
const ease=Easing.bezier(.24,.73,.23,1);
export const step=(v:number)=>ease(clamp(v));
const r=(i:number)=>{const x=Math.sin(78.109*i+12.1)*11581.89;return x-Math.floor(x);};
const P='#f5dfb3', I='#302822', N='#171c2b', C='#1f3843';
const cuts=[
  'M0 674Q121 655 264 582Q385 517 516 585Q637 650 757 607Q907 559 1080 620V1040H0Z',
  'M0 772Q164 690 324 731Q470 772 625 718Q834 638 1080 702V1040H0Z',
  'M0 895Q183 825 340 858Q593 924 788 841Q938 782 1080 805V1040H0Z',
];

const SVGDefs=()=> <defs>
  <pattern id="shams-grain" width="97" height="89" patternUnits="userSpaceOnUse">
    {Array.from({length:48},(_,i)=><path key={i} d={`M${r(i+20)*97} ${r(i+91)*89}l${.7+r(i+110)*2.4} ${r(i+52)*.7}`} stroke={I}
      strokeWidth={.37+r(i)*.65} opacity={.19+r(i+1)*.43} />)}
  </pattern>
  <pattern id="shams-hatch" width="7" height="8" patternTransform="rotate(-29)" patternUnits="userSpaceOnUse">
    <path d="M2 0V8m2-8v8" stroke={I} strokeWidth=".8" opacity=".69" />
  </pattern>
  <pattern id="shams-stars" width="149" height="141" patternUnits="userSpaceOnUse">
    {Array.from({length:13},(_,i)=><circle key={i} cx={r(i+22)*149} cy={r(i+98)*141} r={.65+r(i+44)*1.2} fill={P}/>)}
  </pattern>
  <clipPath id="shams-artClip"><rect x="0" y="0" width="1080" height="1040" rx="4"/></clipPath>
  <mask id="shams-moon"><rect width="1080" height="1040" fill="white"/><circle cx="611" cy="222" r="134" fill="black" /></mask>
  <linearGradient id="shams-water" x1="0" x2="0" y1="0" y2="1" gradientUnits="objectBoundingBox">
    <stop stopColor="#62828a"/><stop offset="1" stopColor={C}/>
  </linearGradient>
</defs>;

function SkyLines({t,color,cy=335}:{t:number;color:string;cy?:number}){
  return <g fill="none" stroke={color}>
    {[178,218,256,314,378].map((radius,i)=><circle key={radius} cx="540" cy={cy} r={radius} strokeWidth={i===1?1.8:.7} opacity={.24+i*.054}
      strokeDasharray={i%2===0?'2 7':undefined} />)}
    <circle cx="540" cy={cy} r="256" strokeWidth="2.4" strokeDasharray="386 1222" opacity=".7" transform={`rotate(${-124+t*4} 540 ${cy})`} />
    {Array.from({length:24},(_,i)=>{const a=(i/24)*2*Math.PI, rr=i%3===0?367:372;
      return <line key={i} x1={540+rr*Math.cos(a)} y1={cy+rr*Math.sin(a)} x2={540+383*Math.cos(a)} y2={cy+383*Math.sin(a)} opacity={.51}/>;
    })}
  </g>;
}

function EtchedHills({night=0,t=0,scale=1}:{night?:number;t?:number;scale?:number}){
 const palettes=[['#a76650','#743e37'],['#bd7546','#30394a'],['#d6985a','#232838']];
 return <g transform={`translate(540 ${740+Math.sin(t*.57)*8}) scale(${scale}) translate(-540 -740)`}>
   {cuts.map((d,i)=><g key={d}>
     <path d={d} fill={interpolateColors(night,[0,1],palettes[i])} stroke={I} strokeWidth="2.3"/>
     <path d={d} fill="url(#shams-hatch)" opacity={.32+i*.16}/>
   </g>)}
   {Array.from({length:12},(_,i)=><path key={i} d={`M-20 ${763+i*20}Q212 ${712+i*19} 402 ${771+i*19}T1120 ${720+i*21}`}
     fill="none" stroke={night>.5?'#bca990':'#532e22'} opacity={.16+(i%2)*.08} strokeWidth="1.5"/>)}
 </g>;
}

export function OrbitPrint({t,n,elapsed,night}:{t:number;n:number;elapsed:number;night:number}){
  const p=step(elapsed/.7);
  const moon=n===2?p:0;
  const open=n===3?p:0;
  const dark=n===4?p:0;
  const light=interpolateColors(night,[0,1],['#8a513a','#e4aa73']);
  const glow=interpolateColors(night,[0,1],['#a43b22','#e9b174']);
  return <g>
    <rect width="1080" height="1040" fill={interpolateColors(night,[0,1],['#edc68a',N])}/>
    {Array.from({length:29},(_,i)=> <path key={i} d={`M-5 ${34+i*23}Q${321+r(i+90)*112} ${-36+i*23} 1090 ${60+i*22}`} fill="none" stroke={light} strokeWidth={.7+r(i+30)*.55} opacity={.09+.09*r(i+120)} />)}
    <rect width="1080" height="780" fill="url(#shams-stars)" opacity={night*.74}/>
    <SkyLines t={t} color={light}/>
    <g transform={`translate(${(moon-.3)*90 + dark*40} ${18*Math.sin(t*.32)+dark*160-open*52})`}>
      <g opacity={1-moon}>
        {Array.from({length:36},(_,i)=>{
          const a=2*Math.PI*i/36+t*.025; const inner=159;const outer=177+(16+r(i+500)*28)*(0.85+.20*Math.sin(t*.63+i));
          return <line key={i} x1={540+inner*Math.cos(a)} y1={335+inner*Math.sin(a)} x2={540+outer*Math.cos(a)} y2={335+outer*Math.sin(a)}
              stroke={glow} strokeWidth={i%3===0?2.4:1.2} opacity={.51+open*.29}/>;
        })}
        <circle cx="540" cy="335" r={136+9*open} fill={glow} stroke={I} strokeWidth="2.4" />
        <circle cx="540" cy="335" r={136+9*open} fill="url(#shams-hatch)" opacity={.65}/>
        <circle cx="540" cy="335" r="114" fill="none" stroke={P} strokeWidth="1.7" opacity=".38" />
      </g>
      <g mask="url(#shams-moon)" opacity={moon}>
        <circle cx="540" cy="335" r="138" fill="#f3db9f" />
        <circle cx="540" cy="335" r="138" fill="url(#shams-hatch)" opacity=".51" />
      </g>
    </g>
    <EtchedHills night={night} t={t} scale={1+open*.08} />
    {dark>0&&<path d={`M0 ${504-116*dark}Q455 ${498+69*dark} 1080 ${469-49*dark}V1040H0Z`} fill={N} opacity={.27*dark}/>}
  </g>;
}

const foldFaces=[
  ['M148 772L538 319L417 788Z','#9d4c30'],['M538 319L818 757L417 788Z','#d89958'],
  ['M300 751L678 422L589 818Z','#ae653c'],['M678 422L1006 791L589 818Z','#e4b87a'],
  ['M50 832L285 548L440 845Z','#a85e41'],['M285 548L520 861L440 845Z','#dca065'],
  ['M173 829L501 738L590 894Z','#b76438'],['M501 738L876 842L590 894Z','#efc082'],
];
export function FoldPrint({t,n,elapsed}:{t:number;n:number;elapsed:number}){
  const fac=step(elapsed/.94);const spread=n===6?fac:0;
  return <g>
    <rect width="1080" height="1040" fill="#ddaf7e"/>
    <SkyLines t={t} color="#745040" cy={407} />
    <g opacity={1-spread*.58} transform={`translate(0 ${spread*-64})`}>
      {Array.from({length:12},(_,i)=>{
        const u=i/12; const a=Math.PI+u*Math.PI,b=a+Math.PI/12;const x=(a:number)=>540+420*Math.cos(a);const y=(a:number)=>592+420*Math.sin(a);
        return <path key={i} d={`M540 608L${x(a)} ${y(a)}L${x(b)} ${y(b)}Z`} fill={i%3===0?'#ac5638':i%3===1?'#f1cb91':'#d89255'}
          stroke="#7a4a36" strokeWidth="1.4" opacity={step(fac*1.25-i*.026)} />;
      })}
      <path d="M120 592a420 420 0 0 1 840 0" fill="none" stroke="#522f29" strokeWidth="3"/>
    </g>
    <g transform={`translate(540 ${-49*spread}) scale(${.93+spread*.16} 1) translate(-540 0)`}>
      {foldFaces.map(([d,c],i)=><g key={d} transform={`translate(0 ${(1-step((fac+i*.021)))*(i%2?-26:38)})`}>
        <path d={d} fill={c} stroke="#623e30" strokeWidth="1.7"/>
        {i%2===0&&<path d={d} fill="url(#shams-hatch)" opacity=".45" />}
      </g>)}
      <path d="M0 885L174 811L518 882L843 804L1080 851V1040H0Z" fill="#be7543" stroke="#503027" strokeWidth="2.8" />
      <path d="M0 885L174 811L518 882L843 804L1080 851V1040H0Z" fill="url(#shams-hatch)" opacity=".6" />
    </g>
  </g>;
}

export function ForkPrint({t,n,elapsed}:{t:number;n:number;elapsed:number}){
  const p=step(elapsed/.89); const bad=n===10?p:0; const grow=n===9?p:n===10?1:0;const fork=n>8?1:n===8?step(elapsed/1.1):.04;
  return <g>
    <rect width="1080" height="1040" fill="#d7b493"/>
    <g transform={`translate(${bad*-44+grow*23} ${14*Math.sin(t*.41)})`}>
      <SkyLines t={t} color="#715347" cy={451} />
      <path d="M540 128L892 464L540 839L188 464Z" fill="#e7c799" stroke="#51392c" strokeWidth="2.4"/>
      <path d="M540 128L892 464L540 839L540 464Z" fill="#af7157" opacity={.58+bad*.21} />
      <path d="M540 128L892 464L540 839L540 464Z" fill="url(#shams-hatch)" opacity={.39+bad*.34}/>
      <path d="M540 788Q529 601 537 482" fill="none" stroke="#66452f" strokeWidth="20"/>
      <g strokeLinecap="round" fill="none">
        <path d="M539 489Q465 452 411 376T317 297" pathLength={1} stroke="#456e59" strokeWidth={13+grow*4}
            strokeDasharray="1" strokeDashoffset={1-fork}/>
        <path d="M540 489Q601 464 664 411T779 331" pathLength={1} stroke="#822f29" strokeWidth={13+bad*4}
            strokeDasharray="1" strokeDashoffset={1-fork}/>
      </g>
      {Array.from({length:7},(_,i)=>{
        const s=step(grow*1.67-i*.12), x=290-i%3*11+i*15, y=345-i*21;
        return <g key={i} transform={`translate(${x} ${y}) rotate(${i*32}) scale(${s})`}>
          <path d="M0 0Q-35 -42 -77 -27Q-37 11 0 0Z" fill={i%2?'#a2a473':'#668366'} stroke="#433a27" strokeWidth="1.6" />
          <path d="M0 0L-68 -24" stroke="#ded2a5" strokeWidth="1.1" />
        </g>;
      })}
      {Array.from({length:7},(_,i)=><path key={i} d={`M${719+i*13} ${394+i*11}L${736+i*10} ${370+i*5}L${731+i*22} ${387+i*8}`}
         fill="none" stroke="#76372f" strokeWidth="2.8" opacity={step(bad*1.7-i*.1)} />)}
      <circle cx="540" cy="489" r="32" fill="#e7c799" stroke="#593a2e" strokeWidth="2"/>
      <circle cx="540" cy="489" r="12" fill="#8a4734"/>
    </g>
    <EtchedHills t={t} night={.27} scale={1.06}/>
  </g>;
}

export function StonePrint({t,n,elapsed}:{t:number;n:number;elapsed:number}){
  const q=step(elapsed/.92), collapse=n===14?step((elapsed-3.2)/2.1):n===15?1:0;
  const water=n===13?q:n===14?1-step(elapsed/1.1):0;
  const menace=n===12?q:n===13?1-q:n===14?step(elapsed/.55)*(1-collapse):0;
  return <g>
    <rect width="1080" height="1040" fill={interpolateColors(collapse,[0,1],['#c98557','#5a514c'])}/>
    <SkyLines t={t} color="#ecbd87" cy={356} />
    <path d={`M0 234L${806*menace} 666L${917*menace} 889L0 1040Z`} fill="#593139" opacity={.32*menace}/>
    <path d="M540 803H742L802 859L735 855L675 897L639 893L558 962" fill="none" stroke="#573741" strokeWidth="3" pathLength={1} strokeDasharray="1" strokeDashoffset={1-menace} opacity={.6*menace}/>
    <circle cx="540" cy="318" r="105" fill="#eab375" opacity={.75-collapse*.43}/>
    <path d="M0 182L189 265L254 480L290 544L327 740L0 1040ZM1080 207L889 252L835 441L783 553L746 735L1080 1040Z" fill="#673837" stroke="#493231" strokeWidth="4" />
    <path d="M0 182L189 265L254 480L290 544L327 740L0 1040ZM1080 207L889 252L835 441L783 553L746 735L1080 1040Z" fill="url(#shams-hatch)" opacity=".73"/>
    {Array.from({length:9},(_,i)=><path key={i} d={`M0 ${302+i*64}L${155+i*14} ${339+i*61}M1080 ${304+i*64}L${920-i*14} ${342+i*61}`} stroke="#eec297" opacity={.40-i*.022} strokeWidth="1.7" />)}
    {[[-204,707,.78],[0,670,1],[183,711,.70]].map(([x,y,s],i)=><g key={i} opacity={1-.58*collapse}
      transform={`translate(${540+x+(i-1)*collapse*42} ${y+collapse*82}) rotate(${collapse*(i-1)*12}) scale(${s})`}>
      <path d="M-114 100V-96L-66-96V-128H66V-96H114V100Z" fill="#c38962" stroke="#3b2b29" strokeWidth="3"/>
      <path d="M-114 100V-96L-66-96V-128H66V-96H114V100Z" fill="url(#shams-hatch)" opacity=".52"/>
      <path d="M-43 100V-13Q0-105 43-13V100Z" fill="#3a2f2c" stroke="#ead3a6" strokeWidth="2"/>
      <path d="M-114 -74H114M-91 -51H91" stroke="#4f342d" strokeWidth="2.5"/>
    </g>)}
    <path d="M0 864Q213 779 429 858Q626 933 1080 851V1040H0Z" fill="#98583f" stroke="#4a322d" strokeWidth="3.3" />
    <path d="M0 864Q213 779 429 858Q626 933 1080 851V1040H0Z" fill="url(#shams-hatch)" opacity=".65" />
    {water>0&&<g opacity={water}>
      <ellipse cx="568" cy="918" rx="239" ry="51" fill="url(#shams-water)" stroke={P} strokeWidth="1.5" />
      {Array.from({length:6},(_,i)=>{const z=(t*.77+i/6)%1;
        return <ellipse key={i} cx="568" cy="918" rx={22+214*z} ry={5+43*z} fill="none" stroke="#d1ebdc" strokeWidth="1.8" opacity={(1-z)*.67}/>;
      })}
    </g>}
    {collapse>0&&<g opacity={(n===15?.26:.56)*collapse}>
      {Array.from({length:58},(_,i)=>{
        const x=1080*r(i+550)+(Math.sin(i)*110)*collapse, y=428+r(i+12)*512-(1-collapse)*65;
        return <path key={i} d={`M${x} ${y}l${4+12*r(i+54)} -1`} stroke={P} strokeWidth={1+1.7*r(i+88)} opacity={.62*r(i+40)} />;
      })}
    </g>}
  </g>;
}

export const printWork=[OrbitPrint,FoldPrint,ForkPrint,StonePrint];
export const PrintScene=({t,n,elapsed,night,chapter,fold,priorN}:{t:number;n:number;elapsed:number;night:number;chapter:number;fold:number;priorN:number})=>{
  const Art=printWork[chapter]; const Prev=printWork[Math.max(0,chapter-1)];
  const w=1080*fold;
  return <svg viewBox="0 0 1080 1040" width="1080" height="1040" style={{display:'block'}}>
    <SVGDefs/>
    <clipPath id="shams-page"><rect x={1080-w} y="0" width={w} height="1040" /></clipPath>
    <g clipPath="url(#shams-artClip)">
      {fold<.999&&<Prev t={t} n={priorN} elapsed={2} night={chapter===1?1:0}/>}
      <g clipPath="url(#shams-page)">
        <Art t={t} n={n} elapsed={elapsed} night={night}/>
        {(n===3||n===4)&&elapsed<.58&&<g opacity={1-step(elapsed/.58)}>
          <OrbitPrint t={t} n={n-1} elapsed={3} night={0}/>
        </g>}
      </g>
      {fold<.999&&<g opacity={Math.sin(Math.PI*fold)**.43}>
        <path d={`M${1080-w} 0l${-80*Math.sin(fold*Math.PI)} 31v978l${80*Math.sin(fold*Math.PI)} 31Z`} fill="#e9c89e"/>
        <path d={`M${1080-w} 0V1040`} stroke="#513127" strokeWidth="4" opacity=".56"/>
      </g>}
      <rect width="1080" height="1040" fill="url(#shams-grain)" opacity=".73" />
      <rect x="15" y="15" width="1050" height="1010" fill="none" stroke="#eacc93" strokeWidth="1.7" opacity=".65" />
    </g>
  </svg>;
};
