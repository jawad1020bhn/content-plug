// AD-DUHA · "The Quiet Dawn"
// One continuous procedural world: a lone light in a night valley is sheltered,
// guided and given dawn. Pure function of absolute time t. No footage, no text.
const TAU = Math.PI * 2;
const clamp = (v,a=0,b=1)=>Math.min(b,Math.max(a,v));
const lerp = (a,b,t)=>a+(b-a)*t;
const smooth = t=>{t=clamp(t);return t*t*(3-2*t);};
function bezier(x1,y1,x2,y2){return u=>{u=clamp(u);let x=u;for(let i=0;i<6;i++){const z=3*(1-u)*(1-u)*u*x1+3*(1-u)*u*u*x2+u*u*u;const d=3*(1-u)*(1-u)*x1+6*(1-u)*u*(x2-x1)+3*u*u*(1-x2);x-=(z-u)/(d||1e-4);}const cx=3*(1-x)*(1-x)*x*x1+3*(1-x)*x*x*x2+x*x*x;return 3*(1-cx)*(1-cx)*cx*y1+3*(1-cx)*cx*cx*y2+cx*cx*cx;};}
const ENTER=bezier(.05,.7,.1,1), TRAVEL=bezier(.65,0,.35,1), DECEL=bezier(.2,0,0,1);
function rng(seed){return()=>{seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
const R=rng(930611);
const stars=Array.from({length:190},()=>({x:R()*1080,y:R()*1050,r:R()<.08?1.7+R()*1.3:.45+R()*1.05,p:R()*TAU,s:.4+R()*1.4}));
const dust=Array.from({length:120},()=>({x:R()*1080,y:R()*1920,r:.7+R()*2.1,v:8+R()*20,p:R()*TAU,d:.35+R()*.65}));
const mist=Array.from({length:4},(_,i)=>({x:R()*1400,y:560+i*180+R()*80,rx:300+R()*220,ry:70+R()*70,v:5+R()*7,p:R()*TAU}));
// 1-D value noise, precomputed: deterministic ridges, never per-frame random.
function ridge(seed,n=257){const r=rng(seed),g=Array.from({length:18},()=>r()*2-1);const out=[];for(let i=0;i<n;i++){const x=i/(n-1)*17,k=Math.floor(x),f=x-k,u=f*f*(3-2*f);out.push(lerp(g[k],g[k+1],u));}return out;}
const ridges=[ridge(11),ridge(29),ridge(47),ridge(71),ridge(97)];
const hex=h=>[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)];
const mix=(a,b,t)=>{const A=hex(a),B=hex(b);return `rgb(${Math.round(lerp(A[0],B[0],t))},${Math.round(lerp(A[1],B[1],t))},${Math.round(lerp(A[2],B[2],t))})`;};
const rgba=(h,a)=>{const c=hex(h);return `rgba(${c[0]},${c[1]},${c[2]},${a})`;};
let grain=[];
function makeGrain(){for(let k=0;k<4;k++){const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d');const im=g.createImageData(256,256);const r=rng(500+k);for(let i=0;i<im.data.length;i+=4){const v=r()*255|0;im.data[i]=im.data[i+1]=im.data[i+2]=v;im.data[i+3]=255;}g.putImageData(im,0,0);grain.push(c);}}
function glow(ctx,x,y,r,inner,outer){const g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,inner);g.addColorStop(1,outer);ctx.fillStyle=g;ctx.fillRect(x-r,y-r,r*2,r*2);}
function bezierPoint(p0,p1,p2,p3,u){const v=1-u;return{x:v*v*v*p0.x+3*v*v*u*p1.x+3*v*u*u*p2.x+u*u*u*p3.x,y:v*v*v*p0.y+3*v*v*u*p1.y+3*v*u*u*p2.y+u*u*u*p3.y};}
function strokeBezier(ctx,p0,p1,p2,p3,prog,color,width){ctx.strokeStyle=color;ctx.lineWidth=width;ctx.lineCap='round';ctx.beginPath();const n=90,m=Math.max(1,Math.floor(n*clamp(prog)));for(let i=0;i<=m;i++){const p=bezierPoint(p0,p1,p2,p3,i/n);i?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y);}ctx.stroke();}
const BEATS=[ [0.8,5.32],[5.45,11.54],[11.66,17.73],[17.87,21.68],[21.79,26.67],[26.82,31.49] ];
export function draw(ctx,t,{W,H,dur}){
  if(!grain.length)makeGrain();
  const dawn=smooth((t-4.5)/23.5);
  const sun=DECEL(clamp((t-11.0)/16.4));
  const night=1-dawn;
  // resolved ending: all living motion settles into a designed still hold
  const tm=Math.min(t,32.4);
  // one slow camera, never reversing
  const cam=1.015+0.07*TRAVEL(clamp(tm/dur));
  const dx=10*Math.sin(tm*.11), dy=7*Math.sin(tm*.07+1);
  ctx.save();ctx.translate(W/2+dx,H/2+dy);ctx.scale(cam,cam);ctx.translate(-W/2,-H/2);
  // sky: three stops, night indigo -> dawn ember
  const sky=ctx.createLinearGradient(0,0,0,H);
  sky.addColorStop(0,mix('#02040c','#2b3557',dawn));
  sky.addColorStop(.52,mix('#081127','#9a5a56',dawn));
  sky.addColorStop(1,mix('#0c1630','#f2b268',dawn));
  ctx.fillStyle=sky;ctx.fillRect(-40,-40,W+80,H+80);
  // stars
  for(const s of stars){const a=night*(.35+.65*(.5+.5*Math.sin(t*s.s+s.p)))*clamp(1-s.y/1200);if(a<=.01)continue;ctx.fillStyle=`rgba(238,240,248,${a*.9})`;ctx.beginPath();ctx.arc(s.x,s.y,s.r,0,TAU);ctx.fill();}
  // guiding star (93:7)
  const guide=ENTER(clamp((t-5.45)/1.4))*(1-smooth((t-24)/5));
  if(guide>.001){const x=540,y=600;glow(ctx,x,y,150*guide,`rgba(255,238,196,${.5*guide})`,'rgba(255,220,160,0)');ctx.strokeStyle=`rgba(255,244,214,${.85*guide})`;ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(x-26*guide,y);ctx.lineTo(x+26*guide,y);ctx.moveTo(x,y-26*guide);ctx.lineTo(x,y+26*guide);ctx.stroke();ctx.fillStyle=`rgba(255,250,232,${guide})`;ctx.beginPath();ctx.arc(x,y,4.2,0,TAU);ctx.fill();}
  // sun: rises through 93:8-93:11
  const sunY=lerp(1270,716,sun), sunR=lerp(64,118,sun);
  if(sun>.001){glow(ctx,540,sunY,560,`rgba(255,196,116,${.62*sun})`,'rgba(255,160,80,0)');glow(ctx,540,sunY,280,`rgba(255,228,172,${.75*sun})`,'rgba(255,190,110,0)');
    if(dawn>.7)glow(ctx,540,sunY,760,`rgba(255,214,156,${.14*(dawn-.7)/.3})`,'rgba(255,190,120,0)');ctx.fillStyle=mix('#ffd9a0','#fff3d6',sun);ctx.globalAlpha=.92*sun;ctx.beginPath();ctx.arc(540,sunY,sunR,0,TAU);ctx.fill();ctx.globalAlpha=1;}
  // slow sea mist drifting through the valley: keeps every hold alive
  for(const m of mist){const x=((m.x+tm*m.v)%1500)-220;const y=m.y+Math.sin(tm*.13+m.p)*28;ctx.save();ctx.translate(x,y);ctx.scale(1,m.ry/m.rx);const mg=ctx.createRadialGradient(0,0,0,0,0,m.rx);mg.addColorStop(0,`rgba(226,214,206,${.05+.05*dawn})`);mg.addColorStop(1,'rgba(226,214,206,0)');ctx.fillStyle=mg;ctx.fillRect(-m.rx,-m.rx,m.rx*2,m.rx*2);ctx.restore();}
  // dune layers, far -> near, each with its own parallax depth
  const layers=[
    {y:1000,a:64,c0:'#131c38',c1:'#8a5354',d:.12,b:0},
    {y:1135,a:86,c0:'#0d1530',c1:'#6e4046',d:.26,b:1},
    {y:1300,a:112,c0:'#090f24',c1:'#4c2f3d',d:.45,b:2},
    {y:1490,a:128,c0:'#060a18',c1:'#332334',d:.7,b:3},
    {y:1720,a:150,c0:'#04060f',c1:'#221a28',d:1,b:4},
  ];
  for(const L of layers){
    const pts=ridges[L.b], shift=dx*L.d;
    ctx.fillStyle=mix(L.c0,L.c1,dawn);
    ctx.beginPath();ctx.moveTo(-80,H+80);
    for(let i=0;i<=256;i++){const x=i/256*(W+160)-80;const y=L.y+pts[i]*L.a-Math.abs(shift)*.15;ctx.lineTo(x+shift,y);}
    ctx.lineTo(W+80,H+80);ctx.closePath();ctx.fill();
  }
  // the lone light and its shelter (93:6, returns wider in 93:9)
  const orbIn=ENTER(clamp((t-.35)/1.5));
  const orbY=lerp(1160,1110,smooth((t-5)/12));
  const shelter=ENTER(clamp((t-1.1)/1.7));
  const shelter2=ENTER(clamp((t-18.0)/1.8));
  const orbFade=1-smooth((t-26.5)/4.5);
  if(orbFade>.001){
    glow(ctx,540,orbY,170,`rgba(255,228,170,${.34*orbIn*orbFade})`,'rgba(255,200,120,0)');
    ctx.fillStyle=`rgba(255,244,214,${.95*orbIn*orbFade})`;ctx.beginPath();ctx.arc(540,orbY,7.5+1.2*Math.sin(tm*1.7),0,TAU);ctx.fill();
    // protective arch, drawn on
    ctx.strokeStyle=`rgba(244,214,154,${.78*shelter*orbFade})`;ctx.lineWidth=3;ctx.lineCap='round';
    ctx.beginPath();ctx.arc(540,orbY+10,228,Math.PI*1.12,Math.PI*1.12+Math.PI*1.76*shelter);ctx.stroke();
    ctx.strokeStyle=`rgba(244,214,154,${.24*shelter*orbFade})`;ctx.lineWidth=12;ctx.beginPath();ctx.arc(540,orbY+10,228,Math.PI*1.12,Math.PI*1.12+Math.PI*1.76*shelter);ctx.stroke();
  }
  // guided path of light (93:7), widening into an open way (93:10)
  const path=DECEL(clamp((t-5.6)/4.6));
  if(path>0){strokeBezier(ctx,{x:540,y:orbY},{x:370,y:980},{x:720,y:800},{x:540,y:612},path,`rgba(255,226,164,${.5*night+.3})`,3.2);}
  const open=ENTER(clamp((t-21.9)/2.2));
  if(open>0){
    strokeBezier(ctx,{x:540,y:orbY},{x:250,y:1330},{x:120,y:1560},{x:40,y:1780},open,`rgba(255,205,130,${.34*open})`,5);
    strokeBezier(ctx,{x:540,y:orbY},{x:830,y:1330},{x:960,y:1560},{x:1040,y:1780},open,`rgba(255,205,130,${.34*open})`,5);
  }
  // the wider shelter of 93:9: two smaller lights under one arch
  if(shelter2>0){
    for(const [x,y,r] of [[408,1196,5],[672,1196,5]]){glow(ctx,x,y,90,`rgba(255,228,170,${.3*shelter2})`,'rgba(255,200,120,0)');ctx.fillStyle=`rgba(255,244,214,${.9*shelter2})`;ctx.beginPath();ctx.arc(x,y,r,0,TAU);ctx.fill();}
    ctx.strokeStyle=`rgba(244,214,154,${.6*shelter2})`;ctx.lineWidth=3;ctx.lineCap='round';ctx.beginPath();ctx.arc(540,1150,330,Math.PI*1.14,Math.PI*1.14+Math.PI*1.72*shelter2);ctx.stroke();
  }
  // rising dust in the new light (93:8+): slow, sparse, never a burst
  if(dawn>.15){for(const p of dust){const rise=(tm*p.v+p.p*90)%700;const y=1780-rise;const x=p.x+Math.sin(tm*.3+p.p)*26;const a=dawn*p.d*.32*clamp((1780-y)/180)*clamp(y/400);ctx.fillStyle=`rgba(255,222,164,${a})`;ctx.beginPath();ctx.arc(x,y,p.r,0,TAU);ctx.fill();}}
  // final halo: the shelter becomes the sun's own ring (93:11)
  const halo=ENTER(clamp((t-26.9)/2.4));
  if(halo>0){ctx.strokeStyle=`rgba(255,236,196,${.42*halo})`;ctx.lineWidth=2.5;ctx.beginPath();ctx.arc(540,sunY,sunR+44+10*Math.sin(t*.5),0,TAU);ctx.stroke();}
  ctx.restore();
  // vignette + film grain (screen space)
  const vg=ctx.createRadialGradient(540,900,500,540,900,1250);
  vg.addColorStop(0,'rgba(0,0,0,0)');vg.addColorStop(1,`rgba(0,0,0,${.42*night+.14})`);
  ctx.fillStyle=vg;ctx.fillRect(0,0,W,H);
  const tile=grain[Math.floor(tm*30)%4];
  ctx.globalAlpha=.038;ctx.fillStyle=ctx.createPattern(tile,'repeat');ctx.fillRect(0,0,W,H);ctx.globalAlpha=1;
}