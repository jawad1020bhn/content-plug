import json, shutil, subprocess
from pathlib import Path
ROOT=Path('/home/user/content-plug')
JOB=ROOT/'jobs/016_ad-duha_93-6-11_yasser-ad-dussary'
FILM=JOB/'film'
(FILM/'assets').mkdir(parents=True,exist_ok=True)
(FILM/'runtime').mkdir(parents=True,exist_ok=True)
shutil.copy(JOB/'framewright/picture/AdDuha-World.mp4', FILM/'assets/world.mp4')
# Frame-accurate match cut into the final verse: 805 frames, then 206 frames.
FF=ROOT/'.venv/bin/ffmpeg'
subprocess.run([FF,'-y','-v','error','-i',str(FILM/'assets/world.mp4'),'-frames:v','805','-c:v','libx264','-preset','fast','-crf','14','-an',str(FILM/'assets/world_a.mp4')],check=True)
subprocess.run([FF,'-y','-v','error','-ss','26.833333','-i',str(FILM/'assets/world.mp4'),'-frames:v','206','-c:v','libx264','-preset','fast','-crf','14','-an',str(FILM/'assets/world_b.mp4')],check=True)
rt=ROOT/'plug-ins/motionmaxxing/runtime'
for name in ['motion.js','vendor/gsap.min.js']:
    shutil.copy(rt/name, FILM/'runtime'/Path(name).name)
for p in (ROOT/'clip-desk/skills/quran-subtitles/fonts').glob('*.ttf'):
    shutil.copy(p, FILM/'assets'/p.name)
timings=json.loads((JOB/'timings.json').read_text())['timestamps']
lines=[
 ["Did He not find you an orphan","and give [you] refuge?"],
 ["And He found you lost","and guided [you],"],
 ["And He found you poor","and made [you] self-sufficient."],
 ["So as for the orphan,","do not oppress [him]."],
 ["And as for the petitioner,","do not repel [him]."],
 ["But as for the favor of your Lord,","report [it]."],
]
beats=[]
for row,wrap in zip(timings,lines,strict=True):
    beats.append({'key':row['verse_key'],'start':row['start_ms']/1000,'end':row['end_ms']/1000,'lines':wrap})
sections=[]
for i,b in enumerate(beats):
    ls=''.join(f'<div class="line" id="line{i}-{j}">{x}</div>' for j,x in enumerate(b['lines']))
    sections.append(f'<section class="caption" id="beat{i}"><div class="text" id="text{i}">{ls}<div class="rule" id="rule{i}"></div></div></section>')
html='''<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Slot 016 · Ad-Duha</title>
<style>
@font-face{font-family:Film;src:url(assets/CormorantGaramond-wght.ttf);font-weight:300 700}
*{box-sizing:border-box}html,body{margin:0;background:#02040c}#main{width:1080px;height:1920px;position:relative;overflow:hidden}
#plate{position:absolute;inset:0;width:1080px;height:1920px;object-fit:fill;z-index:1}
#topshade{position:absolute;inset:0;z-index:1;background:linear-gradient(180deg,rgba(2,4,12,.58) 0%,rgba(2,4,12,.18) 20%,transparent 34%);pointer-events:none}
#scrim{position:absolute;inset:0;z-index:1;background:linear-gradient(180deg,transparent 56%,rgba(4,7,15,.24) 67%,rgba(4,7,15,.74) 80%,rgba(4,7,15,.86) 100%);pointer-events:none}
#bloom{position:absolute;inset:0;z-index:1;pointer-events:none;opacity:0;background:radial-gradient(circle at 50% 38%,rgba(255,244,215,.96) 0%,rgba(255,214,150,.72) 32%,rgba(255,180,100,.28) 62%,transparent 100%)}
.caption{position:absolute;inset:0;z-index:2;pointer-events:none}
.text{position:absolute;top:1228px;left:80px;width:920px;text-align:center;opacity:0}
.line{height:84px;overflow:hidden;padding:0 6px 4px;font:500 69px/1.12 Film,serif;letter-spacing:-1.2px;color:#f8f1df;text-shadow:0 3px 16px rgba(0,0,0,.72)}
.rule{width:132px;height:2px;margin:20px auto 0;background:linear-gradient(90deg,transparent,#e9bd72,transparent);transform-origin:50% 50%}
</style></head><body><main id="main" data-composition-id="main" data-width="1080" data-height="1920" data-start="0" data-duration="33.68" data-fps="30">
<video id="plateA" class="clip plate" data-start="0" data-duration="26.833333" data-track-index="0" src="assets/world_a.mp4" muted playsinline></video>
<video id="plateB" class="clip plate" data-start="26.833333" data-duration="6.846667" data-track-index="0" src="assets/world_b.mp4" muted playsinline style="transform:scale(1.18);transform-origin:50% 38%"></video>
<div id="topshade" aria-hidden="true"></div><div id="scrim" aria-hidden="true"></div><div id="bloom" aria-hidden="true"></div>
<!--CAPTIONS-->
</main><script src="runtime/gsap.min.js"></script><script src="runtime/motion.js"></script><script src="edit.js"></script><script src="motion.js"></script></body></html>'''.replace('<!--CAPTIONS-->','\n'.join(sections))
(FILM/'index.html').write_text(html)
(FILM/'edit.js').write_text('window.SLOT_EDIT='+json.dumps({'beats':beats},ensure_ascii=False)+';\n')
motion='''const M=Motion.film({fps:30,duration:33.68,width:1080,height:1920,clock:'smooth'});
const beats=window.SLOT_EDIT.beats;
for(const [i,b] of beats.entries()){
  const start=Math.round(b.start*30), end=Math.round(b.end*30);
  const section=document.getElementById('beat'+i), text=document.getElementById('text'+i), rule=document.getElementById('rule'+i);
  M.kf(text,'opacity',[[0,0],[start,0],[start,1],[end-5,1],[end,0,'accelExit']]);
  for(const [j,node] of [...section.querySelectorAll('.line')].entries()){
    const onset=start+3+j*9;
    M.words(node,{at:onset,mech:'rise',gaps:4,dist:74,frames:13,ease:'softLand',
      accent:(i===3||i===4||j===0)?false:{color:'#f0c678',frames:22,word:-1}});
  }
  M.kf(rule,'scaleX',[[0,0],[start+8,0],[start+26,1,'softLand'],[end-5,1],[end,0,'accelExit']]);
}
M.mark(Math.round(11.66*30),'dawn','The sun enters the valley');
M.mark(Math.round(26.82*30),'grace','The shelter becomes the sun halo');
window.__timelines["main"]=M.tl;
'''
(FILM/'motion.js').write_text(motion)
print('staged', len(beats), 'beats ->', FILM)
