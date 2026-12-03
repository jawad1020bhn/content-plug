// Original procedural 3D optical shutters for the MotionSmith canvas renderer.
const W=1080,H=1920,F=930;
const clamp=x=>Math.min(1,Math.max(0,x));
const smooth=x=>{x=clamp(x);return x*x*(3-2*x)};
const lerp=(a,b,u)=>a+(b-a)*u;
function project([x,y,z]) {const s=F/(F+z);return [W/2+x*s,H*.47+y*s];}
function path(ctx,pts) {ctx.beginPath();for(const [i,p] of pts.entries()) i?ctx.lineTo(...p):ctx.moveTo(...p);ctx.closePath();}
function blade(ctx,j,angle,depth,shift,opacity,gold,t) {
  if(opacity<.004) return;
  const width=165, slant=420, x=(j-4)*161+shift, y=1040;
  const s=Math.sin(angle), c=Math.cos(angle);
  const vertex=(u,v,edge=0)=>project([x+u*c+slant*v/y, v, depth+u*s+edge]);
  const pts=[vertex(-width/2,-y),vertex(width/2,-y),vertex(width/2,y),vertex(-width/2,y)];
  ctx.save();ctx.globalAlpha=opacity;
  path(ctx,pts);
  const p0=vertex(-width/2,0),p1=vertex(width/2,0);
  if(Math.hypot(p0[0]-p1[0],p0[1]-p1[1])<.5) {ctx.restore();return;}
  const grad=ctx.createLinearGradient(...p0,...p1);
  grad.addColorStop(0,gold?'rgba(123,69,23,.82)':'rgba(4,15,26,.91)');
  grad.addColorStop(.12,gold?'rgba(244,193,103,.54)':'rgba(65,120,153,.64)');
  grad.addColorStop(.27,gold?'rgba(82,77,51,.35)':'rgba(8,28,44,.71)');
  grad.addColorStop(.76,gold?'rgba(9,53,58,.78)':'rgba(7,16,28,.93)');
  grad.addColorStop(1,gold?'rgba(238,173,73,.64)':'rgba(49,101,137,.75)');
  ctx.fillStyle=grad;ctx.fill();ctx.clip();
  // Off-axis caustic ribbons travel over the planes, not the caption field.
  let cy=280+((j*157+t*415)%1030);
  const beam=ctx.createLinearGradient(0,cy-170,180,cy+155);
  beam.addColorStop(0,'transparent');beam.addColorStop(.47,gold?'rgba(255,225,156,.38)':'rgba(170,229,249,.24)');beam.addColorStop(.72,'transparent');
  ctx.fillStyle=beam;ctx.fillRect(0,0,W,H);
  ctx.restore();
  ctx.save();ctx.globalAlpha=opacity;
  const tail=vertex(-width/2,y), head=vertex(-width/2,-y);
  const glow=ctx.createLinearGradient(head[0],180,tail[0],1480);
  glow.addColorStop(0,'transparent');glow.addColorStop(.32,gold?'#efb95d':'#aed8ed');glow.addColorStop(.65,gold?'#ffedb3':'#56a9d0');glow.addColorStop(1,'transparent');
  ctx.strokeStyle=glow;ctx.lineWidth=gold?3.3:2.5;ctx.beginPath();ctx.moveTo(...head);ctx.lineTo(...tail);ctx.stroke();
  ctx.restore();
}
export function draw(ctx,t) {
  // Each of the three events samples the same mechanical shutter in a different direction.
  const event=t<1.34?0:t>=5.02&&t<7.00?1:t>=16.94&&t<19.36?2:-1;
  if(event<0) return;
  for(let j=0;j<9;j++) {
    const lag=j*.041, back=(8-j)*.047;
    let p,op,z,shift,gold=event===1;
    if(event===0) {
      p=smooth((t-lag)/.76);op=(1-smooth((t-.29-lag)/.57))*.92;z=lerp(-72,235,p);shift=p*345;
    } else if(event===1) {
      const close=smooth((t-5.02-lag)/.39), release=smooth((t-5.86-lag)/.63);
      p=1-close*(1-release);op=close*(1-smooth((t-6.04-lag)/.50));z=lerp(-125,225,p);shift=-320*(1-close)+release*370;
    } else {
      const close=smooth((t-16.94-back)/.55), release=smooth((t-17.95-back)/.88);
      p=1-close*(1-release);op=close*(1-smooth((t-18.22-back)/.70));z=lerp(-112,240,p);shift=295*(1-close)-379*release;
    }
    blade(ctx,j,p*(event===2?-1:1)*1.42,z,shift,op,gold,t);
  }
}
