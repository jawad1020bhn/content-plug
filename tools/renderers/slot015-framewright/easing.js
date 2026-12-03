export const clamp = (v) => Math.max(0,Math.min(1,v));
export const between = (t,a,b) => clamp((t-a)/(b-a));
export const mix = (a,b,u) => a+(b-a)*u;
function curve(t, x1, y1, x2, y2) {
  if(t<=0||t>=1) return clamp(t);
  const at=(u,a,b)=>3*(1-u)**2*u*a+3*(1-u)*u*u*b+u**3;
  let lo=0,hi=1;
  for(let n=0;n<17;n++) {
    const u=(lo+hi)/2;
    if(at(u,x1,x2)<t) lo=u; else hi=u;
  }
  return at((lo+hi)/2,y1,y2);
}
export const travel = (u) => curve(u,.65,0,.35,1);
export const enter = (u) => curve(u,.05,.7,.1,1);
export const decel = (u) => curve(u,.2,0,0,1);
