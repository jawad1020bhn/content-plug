// A fictional watershed. Terrain, relief layers and water are built from the same height field.
export type P = [number,number];
export type UV = [number,number];
const rad = 296;
const nx = 40;
const step = 2*rad/nx;
const g = (x:number,y:number,cx:number,cy:number,sx:number,sy:number) =>
  Math.exp(-(((x-cx)/sx)**2+((y-cy)/sy)**2));
export const height = (u:number,v:number) => {
  const land= 238*g(u,v,-142,-122,108,120)+156*g(u,v,-213,71,89,143)
    +206*g(u,v,81,-188,134,82)+139*g(u,v,164,4,118,163)
    +76*g(u,v,-20,189,112,71)+56*g(u,v,204,161,69,88);
  const jag=14*Math.sin(u*.052+v*.033)+9*Math.cos(v*.063-u*.036)+5*Math.sin(u*.133)*Math.cos(v*.091);
  return 15+Math.max(0, land+jag-9);
};
export const project = (u:number,v:number,z=height(u,v)):P => [540+(u-v)*.775,721+(u+v)*.367-z];
export const path = (pts:P[],close=false) => pts.map(([x,y],i)=>`${i?'L':'M'}${x.toFixed(1)} ${y.toFixed(1)}`).join(' ')+(close?'Z':'');
const lerp = (a:number,b:number,u:number) => a+(b-a)*u;
const color = (a:number[], b:number[],t:number) => `rgb(${a.map((x,i)=>Math.round(lerp(x,b[i],t))).join(',')})`;
const line = (u:number,v:number,alongU:boolean,n=nx) => Array.from({length:n+1},(_,i)=> {
  const p=alongU?u+i*2*rad/n:u;
  const q=alongU?v:v+i*2*rad/n;
  return [p,q] as UV;
});

const cliffR=line(rad,-rad,false);
const cliffL=line(-rad,rad,true);
const slab = (edge:UV[], top:number, bottom:number) => path([
  ...edge.map(([u,v])=>project(u,v,lerp(-116,height(u,v),top))),
  ...[...edge].reverse().map(([u,v])=>project(u,v,lerp(-116,height(u,v),bottom))),
],true);
export const strata=Array.from({length:9},(_,i)=>{
  const hi=1-i/9, lo=hi-1/9;
  return {right:slab(cliffR,hi,lo),left:slab(cliffL,hi,lo),
    rightInk:color([66,107,91],[18,45,41],i/9),leftInk:color([38,77,69],[9,33,32],i/9),top:hi};
});
export const rockLines=[cliffL,cliffR].map((edge)=>[.26,.49,.82].map((l)=>
  path(edge.map(([u,v],i)=>project(u,v,lerp(-116,height(u,v),l)+4*Math.sin(i*.75))))));
const zcol=(u:number,v:number)=> {
  const z=height(u,v); const sideways=height(u+5,v)-height(u,v+5);
  const exposure=(height(u-6,v-3)-z)*.023;
  const light=Math.max(0,Math.min(1,.18+z/360+exposure+sideways*.009));
  // A quantized jade-to-stone spectrum makes facet texture read as an engraving.
  return Math.floor(light*13);
};
const mesh=[] as {d:string;cor:number;rank:number}[];
for(let v=0;v<nx;v++) for(let u=0;u<nx;u++) {
  const x=-rad+u*step, y=-rad+v*step;
  const p=project(x,y), a=project(x+step,y), b=project(x,y+step), c=project(x+step,y+step);
  mesh.push({d:path([p,a,b],true),cor:zcol(x+step*.27,y+step*.27),rank:u+v},
    {d:path([a,c,b],true),cor:zcol(x+step*.71,y+step*.71),rank:u+v+.3});
}
mesh.sort((a,b)=>a.rank-b.rank);
// Keep painter order but coalesce consecutive faces with the same material.
export const faces=mesh.reduce<{d:string;ink:string;cor:number}[]>((acc,f)=>{
  const p=acc.at(-1); if(p?.cor===f.cor){p.d+=f.d;return acc;}
  acc.push({d:f.d,ink:color([18,62,59],[149,174,137],f.cor/13),cor:f.cor});return acc;
},[]);

// Marching squares: thin, true elevation contours drawn through the triangulated surface.
export const contours=Array.from({length:13},(_,h)=>{
  const z=29+h*15;
  let result='';
  for(let j=0;j<nx;j++)for(let i=0;i<nx;i++){
    const u=-rad+i*step, v=-rad+j*step;
    const corners:UV[]=[[u,v],[u+step,v],[u+step,v+step],[u,v+step]];
    const zt=corners.map(([x,y])=>height(x,y)); const crossings:P[]=[];
    for(let k=0;k<4;k++){
      const next=(k+1)%4;
      if((zt[k]<z)===(zt[next]<z))continue;
      const a=corners[k],b=corners[next]; const p=(z-zt[k])/(zt[next]-zt[k]);
      crossings.push(project(lerp(a[0],b[0],p),lerp(a[1],b[1],p),z));
    }
    if(crossings.length>=2)result+=path(crossings.slice(0,2));
    if(crossings.length===4)result+=path(crossings.slice(2));
  }
  return result;
});

export const river=path(Array.from({length:54},(_,i)=>{
  const t=i/53;
  const u= -12+34*Math.sin(t*8)+t*91, v=-rad+t*2*rad;
  return project(u,v,height(u,v)+3);
}));
export const hash=(i:number)=>{const x=Math.sin(419.2+i*83.41)*68187.238;return x-Math.floor(x);};
