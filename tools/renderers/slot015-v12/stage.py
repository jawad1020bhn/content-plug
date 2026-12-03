import html,json,shutil,sys
from pathlib import Path

here=Path(__file__).resolve().parent
root=here.parents[2]
job=root/'jobs/slot015-v12'
src=job/'src'
project=job/'film'
for p in [src/'scenes',project/'assets',project/'runtime']:
    p.mkdir(parents=True,exist_ok=True)
(job/'package.json').write_text('{"private":true,"type":"module"}\n')
helper=root/'plug-ins/motionsmith-extract/engine/bundle/templates/render'
if not helper.is_dir():
    raise SystemExit('Install your private MotionSmith bundle first; see plug-ins/README.md.')
for name in ['render.js','main.js','gpu.js','index.html']:
    shutil.copyfile(helper/name, src/name)
(src/'data.js').write_text("export const W=1080,H=1920,DURATION=25.5; export const scenes=[{id:'blades',start:0,end:DURATION}];\n")
shutil.copy(here/'blades.js',src/'scenes/blades.js')
rt=root/'plug-ins/motionmaxxing/runtime'
if not rt.is_dir():
    raise SystemExit('Install MotionMaxxing with bash plug-ins/install.sh.')
for name in ['motion.js','vendor/gsap.min.js']:
    shutil.copy(rt/name,project/'runtime'/Path(name).name)
for p in (root/'clip-desk/skills/quran-subtitles/fonts').glob('*.ttf'):
    shutil.copy(p,project/'assets'/p.name)
sys.path.insert(0,str(root/'tools/renderers/quran_v2'))
import build_slot015 as slot
edit=json.loads((slot.ASSET/'edit.json').read_text());slot.validate(edit)
lines=[['Allāh is the Ally','of those who believe.'],['He brings them out','from darknesses','into the light.'],
       ['And those who disbelieve -','their allies are ṭāghūt.'],['They take them out','of the light into','darknesses.'],
       ['Those are the companions','of the Fire; they will abide','eternally therein.']]
rows=[]
for i,(b,wrap) in enumerate(zip(edit['beats'],lines,strict=True)):
    assert ' '.join(wrap)==b['english'].replace(r'\N',' ')
    ar=html.escape(b['arabic'].replace(r'\N',' '))
    stack=[]
    for j,text in enumerate(wrap):
        body=html.escape(text); key=html.escape(b['emphasis']); body=body.replace(key,f'<em>{key}</em>',1)
        stack.append(f'<div class="line"><span id="line{i}-{j}">{body}</span></div>')
    rows.append(f'<section id="beat{i}" class="caption"><div id="text{i}" class="text"><div class="ar" lang="ar" dir="rtl">{ar}</div><div class="en">{"".join(stack)}</div></div></section>')
(project/'index.html').write_text((here/'index.html').read_text().replace('<!--CAPTIONS-->','\n'.join(rows)))
shutil.copy(here/'motion.js',project/'motion.js')
(project/'edit.js').write_text('window.SLOT_EDIT='+json.dumps(edit,ensure_ascii=False)+';\n')
