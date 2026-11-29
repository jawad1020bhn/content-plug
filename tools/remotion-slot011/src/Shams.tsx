import React from 'react';
import {AbsoluteFill,Audio,interpolateColors,staticFile,useCurrentFrame,useVideoConfig} from 'remotion';
import {PrintScene,clamp,step} from './ShamsArt';

export type ShamsBeat={n:number;label:string;frame:number;english:string[];arabic:string[]};
export type ShamsProps={beats:ShamsBeat[];opening:ShamsBeat};
const paper='#eddbb0', secondary='#c5ab83', emboss='#d99156';
const titles=['THE CELESTIAL OATHS','THE SKY AND EARTH','THE SOUL','THAMŪD'];
const chapterOf=(n:number)=>n<5?0:n<7?1:n<11?2:3;
const chapterStart=[1,5,7,11];
const chapterProgress=[1,5,7,11,16];
const dots='data:image/svg+xml,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="122" height="128"><path d="${Array.from({length:74},(_,i)=>`M${(i*83)%122} ${(i*i*61)%128}h${i%3===0?2:1}`).join('')}" stroke="#ead3a8" stroke-width=".7" opacity=".12"/></svg>`);
function Rosette({size=30,color=emboss}:{size?:number;color?:string}) {
  return <svg width={size} height={size} viewBox="0 0 40 40" fill="none" stroke={color} aria-hidden>
    <path d="M20 1l5 14 14 5-14 5-5 14-5-14-14-5 14-5Z"/><path d="m20 12 8 8-8 8-8-8Z"/><circle cx="20" cy="20" r="2"/>
  </svg>;
}

export const Shams:React.FC<ShamsProps>=({beats,opening})=>{
  const frame=useCurrentFrame(); const {fps,durationInFrames}=useVideoConfig();
  const t=frame/fps;
  const b=beats.reduce((current,cue)=>cue.frame<=frame?cue:current,opening);
  const n=b.n, chapter=chapterOf(n), old=chapterStart[chapter]-1;
  const elapsed=Math.max(0,(frame-b.frame)/fps);
  const night=n===4?step(elapsed/1.4):0;
  const turn=chapter>0&&n===chapterStart[chapter]?step(elapsed/.83):1;
  const ending=n===15?step((elapsed-.3)/4):0;
  const press=step(t/1.33);
  const reveal=step((frame-b.frame+2)/7);
  const canvas=interpolateColors(night,[0,1],['#231912','#171726']);
  const artHeight=1001, scale=.97+press*.03-ending*.056;
  const arSize=n===14?54:n===13?60:70;
  const enSize=n===13?38:n===14?40:43;
  return <AbsoluteFill style={{background:canvas,color:paper,
    fontFamily:'Cormorant, Georgia, serif',backgroundImage:`url("${dots}")`}}>
    <style>{`@font-face{font-family:Amiri;src:url('${staticFile('Amiri-Regular.ttf')}')} @font-face{font-family:Cormorant;src:url('${staticFile('CormorantGaramond-wght.ttf')}');font-weight:300 700}`}</style>
    <Audio src={staticFile('shams-master.m4a')} />
    <div style={{position:'absolute',top:142,left:87,width:906,display:'flex',alignItems:'center',justifyContent:'space-between'}}>
      <div style={{width:277}}>
        <div style={{font:'500 15px Arial',letterSpacing:5,color:emboss,marginBottom:13}}>QUR’AN &nbsp; / &nbsp; 091</div>
        <div style={{fontSize:43,fontWeight:600,lineHeight:.98}}>Ash-Shams</div>
      </div>
      <Rosette size={29}/>
      <div style={{width:277,textAlign:'right'}}>
        <div lang="ar" dir="rtl" style={{fontFamily:'Amiri',fontSize:39,lineHeight:1.05}}>الشَّمْس</div>
        <div style={{font:'500 15px Arial',letterSpacing:4.5,color:secondary,marginTop:11}}>ALI JABER</div>
      </div>
    </div>
    <div style={{position:'absolute',top:268,left:73,width:934,height:artHeight,overflow:'hidden',
      boxShadow:'0 24px 45px #100b08aa',background:'#ab754d',transform:`scale(${scale})`,transformOrigin:'50% 45%'}}>
      <div style={{position:'absolute',left:-73,top:-19}}>
        <PrintScene t={t} n={n} elapsed={elapsed} night={night} chapter={chapter} fold={turn} priorN={old}/>
      </div>
      <div style={{position:'absolute',inset:'11px',border:'1px solid #ffe6ab80',pointerEvents:'none'}}/>
      <div style={{position:'absolute',left:30,right:30,bottom:30,display:'flex',justifyContent:'space-between',alignItems:'center',color:'#fbe6b9',font:'500 15px Arial',letterSpacing:4}}>
        <div style={{background:'#39241eea',padding:'12px 15px'}}>0{chapter+1} &nbsp; / &nbsp; {titles[chapter]}</div>
        <div style={{background:'#39241eea',padding:'12px 15px',letterSpacing:2.5}}>{n===0?'OPENING':`${chapterProgress[chapter].toString().padStart(2,'0')}–${(chapterProgress[chapter+1]-1).toString().padStart(2,'0')}`}</div>
      </div>
    </div>
    <div style={{position:'absolute',top:1303,left:88,right:88,height:12,display:'flex',gap:7,alignItems:'center'}}>
      {beats.map(({n:i,frame:start},j)=>{
        const end=beats[j+1]?.frame??durationInFrames;
        const amount=clamp((frame-start)/(end-start));
        return <div key={i} style={{flex:1,height:i===n?4:2,background:i<n?'#a6744b':'#785538',position:'relative'}}>
          {i===n&&<div style={{width:`${100*amount}%`,height:'100%',background:'#f4c487'}}/>}
        </div>;
      })}
    </div>
    <div style={{position:'absolute',top:1344,left:87,right:87,display:'flex',alignItems:'center',justifyContent:'center',gap:15,color:secondary,
      font:'500 15px Arial',letterSpacing:4}}>
      <span style={{background:'#94734d',width:34,height:1}} />{n===0?'BASMALAH':`AYAH ${String(n).padStart(2,'0')} / 15`}<span style={{background:'#94734d',width:34,height:1}} />
    </div>
    <div style={{position:'absolute',top:1388,left:87,right:87,height:374,textAlign:'center',display:'flex',flexDirection:'column',justifyContent:'flex-start',
      opacity:.42+.58*reveal,transform:`translateY(${4*(1-reveal)}px)`}}>
      <div lang="ar" dir="rtl" style={{fontFamily:'Amiri',fontSize:arSize,lineHeight:1.11,fontWeight:400,color:'#fae8bf'}}>
        {b.arabic.map((line,k)=><div key={k} style={{whiteSpace:'nowrap'}}>{line}</div>)}
      </div>
      <div style={{width:30,height:1,flexShrink:0,background:'#ad7650',margin:'20px auto 15px'}} />
      <div lang="en" style={{fontSize:enSize,lineHeight:1.05,fontWeight:600,color:paper}}>
        {b.english.map((line,k)=><div key={k} style={{whiteSpace:'nowrap'}}>{line}</div>)}
      </div>
    </div>
    <div style={{position:'absolute',left:88,right:88,bottom:140,display:'flex',alignItems:'center',justifyContent:'center',opacity:.74+.26*ending}}>
      <span style={{width:75,height:1,background:'#705039',marginRight:13}}/><Rosette size={17}/><span style={{width:75,height:1,background:'#705039',marginLeft:13}}/>
    </div>
  </AbsoluteFill>;
};
