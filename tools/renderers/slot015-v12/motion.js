const M=Motion.film({fps:30,duration:25.5,width:1080,height:1920,clock:'smooth'});
const beats=window.SLOT_EDIT.beats;
for(const [i,b] of beats.entries()) {
  const start=Math.round((i?b.start:.18)*30), end=Math.round(b.end*30);
  const section=document.getElementById('beat'+i), text=document.getElementById('text'+i);
  M.kf(text,'opacity',[[0,0],[start,0],[start,1],[end-5,1],[end,0,'accelExit']]);
  M.kf(section.querySelector('.ar'),'opacity',[[0,0],[start+2,0],[start+10,1,'glide']]);
  for(const [j,node] of [...section.querySelectorAll('.line span')].entries()) {
    const onset=start+j*2;
    M.kf(node,'y',[[0,77],[onset,77],[onset+11,0,'softLand']]);
    M.kf(node,'opacity',[[0,0],[onset,0],[onset+7,1,'softLand']]);
  }
  const key=section.querySelector('em'), hit=Math.round(b.emphasis_at*30);
  if(key) M.tl.fromTo(key,{color:'#fff8e9'},{color:i===3?'#adcbe1':'#ffcf7a',duration:.29,ease:M.ease.softLand,immediateRender:false},hit/30);
}
M.mark(176,'reveal','Glass shutters open');
M.mark(519,'reversal','Glass shutters counter-rotate');

window.__timelines["main"] = M.tl;
