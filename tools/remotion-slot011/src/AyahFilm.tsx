import React from 'react';
import {AbsoluteFill, Audio, Easing, Img, OffthreadVideo, Sequence, getRemotionEnvironment, interpolate,
  staticFile, useCurrentFrame, useVideoConfig} from 'remotion';

export type Beat = {ref: string; start: number; end: number; stage: number;
  arabic: string; english: string; emphasis: string; emphasis_at: number};
const clamped = {extrapolateLeft:'clamp',extrapolateRight:'clamp'} as const;
const silk = Easing.bezier(0.23, 1, 0.32, 1);
const hues = ['#efdbab','#bad6e2','#c9dabc','#f1d8a6'];
const photoStops = [1.015,1.095,1.020,1.078];

const Photo = ({beats}: {beats: Beat[]}) => {
  const frame = useCurrentFrame();
  const {fps,durationInFrames} = useVideoConfig();
  const t = frame / fps;
  const last = (durationInFrames - 1) / fps;
  const loop = interpolate(t,[last-.68,last],[0,1],{...clamped,easing:Easing.inOut(Easing.cubic)});
  const keys = [0, .95, ...beats.slice(1).flatMap((b) => [b.start, b.start+1.04])];
  const zoom = interpolate(t,keys,[1.145, photoStops[0], ...photoStops.slice(1).flatMap((z,i) => [photoStops[i],z])],{...clamped,easing:silk});
  const shift = interpolate(t,keys,[2,0,0,30,30,9,9,17],{...clamped,easing:silk});
  const imageStyle: React.CSSProperties = {width:'100%', height:'100%', objectFit:'cover', objectPosition:'50% 53%'};
  const compositionStyle: React.CSSProperties = {position:'absolute', inset:0, overflow:'hidden', height:1440};
  return <div style={compositionStyle}>
    <AbsoluteFill style={{transform:`translateY(${shift}px) scale(${zoom})`,transformOrigin:'50% 52%'}}>
      {getRemotionEnvironment().isRendering
        ? <Img src={staticFile(`frames/${String(frame).padStart(4, '0')}.jpg`)} style={imageStyle} />
        : <OffthreadVideo src={staticFile('valley.mp4')} muted style={imageStyle} />}
    </AbsoluteFill>
    {loop > 0 && <AbsoluteFill style={{opacity:loop,transform:'translateY(2px) scale(1.145)',transformOrigin:'50% 52%'}}>
      <Img src={staticFile('opening.png')} style={imageStyle} />
    </AbsoluteFill>}
  </div>;
};

const Phrase = ({beat}: {beat: Beat}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = f / fps;
  const span = beat.end-beat.start;
  const settle = (delay: number) => interpolate(t,[delay, delay+.34],[0,1],{...clamped,easing:silk});
  const leaving = interpolate(t,[span-.17,span-.022],[1,0],clamped);
  const emphasis = interpolate(t,[Math.max(.23,beat.emphasis_at-beat.start),Math.max(.23,beat.emphasis_at-beat.start)+.40],[0,1],clamped);
  const accent = hues[beat.stage];
  const reveal = (p: number): React.CSSProperties => ({
    opacity:leaving * interpolate(p,[0,.55,1],[0,1,1],clamped),
    transform:`translateY(${(1-p)*25}px)`, clipPath:`inset(0 0 ${(1-p)*34}% 0)`,
  });
  // Explicit wraps keep the full canonical wording on balanced, mobile-safe lines.
  const arabic=beat.stage===2 ? beat.arabic.replace(' ٱلثَّمَرَٰتِ','\\Nٱلثَّمَرَٰتِ') : beat.arabic;
  const english=beat.stage===0 ? beat.english.replace(' and the sky a ceiling','\\Nand the sky a ceiling') : beat.english;
  return <AbsoluteFill style={{color:'#f9f3e7', textAlign:'center', pointerEvents:'none'}}>
    <div dir="rtl" style={{position:'absolute',left:90,right:90,top:1195,height:247,
        display:'flex',flexDirection:'column',justifyContent:'center',alignItems:'stretch',
        fontFamily:'Mushaf',fontSize:93,lineHeight:'117px', textShadow:'0 3px 16px #0009'}}>
      {arabic.split('\\N').map((line,i) => <div key={i} style={reveal(settle(i*.065))}>{line}</div>)}
    </div>
    <div style={{position:'absolute',left:86,right:86,top:1470,height:222, display:'flex',
      flexDirection:'column',justifyContent:'center', fontFamily:'Editorial',fontWeight:550,
      fontSize:61,lineHeight:'67px', color:'#f1ebde',textShadow:'0 2px 12px #0008'}}>
      {english.split('\\N').map((line,i) => {
        const at=line.indexOf(beat.emphasis);
        return <div key={i} style={reveal(settle(.07+i*.065))}>
          {at<0?line:<>{line.slice(0,at)}<span style={{color:`color-mix(in srgb, #f1ebde ${100-100*emphasis}%, ${accent})`}}>{beat.emphasis}</span>{line.slice(at+beat.emphasis.length)}</>}
        </div>;
      })}
    </div>
  </AbsoluteFill>;
};

const EditorialChrome = ({beats}: {beats: Beat[]}) => {
  const f=useCurrentFrame(); const {fps,durationInFrames}=useVideoConfig(); const t=f/fps;
  const last = (durationInFrames-1)/fps;
  const outro=interpolate(t,[last-.64,last],[1,0],clamped);
  const start=beats[0].start, end=beats[beats.length-1].end;
  const x=interpolate(t,[start,end],[0,1],clamped);
  const i=beats.reduce((j,b,k)=>t>=b.start?k:j,0);
  const a=interpolate(t,[beats[i].start,beats[i].start+.55],[0,1],{...clamped,easing:silk});
  const tone=`color-mix(in srgb, ${hues[Math.max(i-1,0)]} ${100-100*a}%, ${hues[i]})`;
  return <AbsoluteFill>
    <div style={{position:'absolute',top:86,left:92,right:92,display:'flex',alignItems:'center',gap:30,
      color:'#fff3dd',fontFamily:'Editorial',fontWeight:650,fontSize:38,letterSpacing:4,textShadow:'0 2px 20px #071319'}}>
      <span>AL-BAQARAH</span><span style={{flex:1, height:1,background:'#fff7d88c'}} />
      <span style={{letterSpacing:3}}>02:22</span>
    </div>
    <div style={{position:'absolute',left:94,right:94,top:1770,height:2,background:'#eee6ce37'}}>
      <div style={{height:2, width:`${x*100}%`,background:tone,opacity:outro}} />
      {beats.slice(1).map((b) => <div key={b.start} style={{position:'absolute',
        left:`${100*(b.start-start)/(end-start)}%`, width:2,height:9,top:-3.5,background:'#e5d6b2a0'}} />)}
    </div>
  </AbsoluteFill>;
};

export const AyahFilm: React.FC<{beats: Beat[]}> = ({beats}) => {
  const {fps} = useVideoConfig();
  return <AbsoluteFill style={{background:'#080b0c'}}>
    <style>{`@font-face{font-family:Mushaf;src:url("${staticFile('UthmanicHafs1Ver18.ttf')}")} @font-face{font-family:Editorial;src:url("${staticFile('CormorantGaramond-wght.ttf')}");font-weight:300 700;}`}</style>
    <Photo beats={beats} />
    <AbsoluteFill style={{background:'linear-gradient(180deg, rgba(7,12,15,.52) 0%, transparent 21%, transparent 47%, rgba(8,11,12,.18) 54%, #080b0c 73%)'}} />
    <EditorialChrome beats={beats} />
    {beats.map((b,i) => <Sequence key={b.start} name={`Phrase ${i+1}`} from={Math.round(b.start*fps)}
      durationInFrames={Math.round(b.end*fps)-Math.round(b.start*fps)}><Phrase beat={b}/></Sequence>)}
    <Audio src={staticFile('ali-jaber.m4a')} />
  </AbsoluteFill>;
};
