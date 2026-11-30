import io,json,subprocess,sys
from pathlib import Path
from concurrent.futures import ThreadPoolExecutor
import requests
from PIL import Image,ImageDraw,ImageOps
board='https://www.pinterest.com/jawed1025t/k/'
place=Path(sys.argv[1]); p=subprocess.run(['yt-dlp','--flat-playlist','--ignore-errors','--socket-timeout','10','--playlist-end','36','-J',board],capture_output=True,text=True,timeout=90)
(place/'board_scout.log').write_text(p.stderr[-4000:])
result=json.loads(p.stdout)
clips=[]
for row in result.get('entries',[]):
 if not row or not row.get('id') or not row.get('thumbnails'): continue
 clips.append({'id':row['id'],'url':row.get('webpage_url') or row.get('url'),'title':row.get('title'),'thumb':row['thumbnails'][0]['url'],'duration':row.get('duration')})
(place/'board_scout.json').write_text(json.dumps(dict(board=board,clips=clips),indent=2,ensure_ascii=False)+'\n')
def get(r):
 try:
  q=requests.get(r['thumb'],timeout=8);q.raise_for_status(); return Image.open(io.BytesIO(q.content)).convert('RGB')
 except Exception: return None
with ThreadPoolExecutor(max_workers=10) as pool: pics=list(pool.map(get,clips))
if not clips: sys.exit('No Board K entries')
sheet=Image.new('RGB',(6*180,((len(pics)+5)//6)*152),'#202020'); d=ImageDraw.Draw(sheet)
for i,(img,row) in enumerate(zip(pics,clips)):
 x,y=(i%6)*180,(i//6)*152
 if img: sheet.paste(ImageOps.contain(img,(176,128)),(x+2,y+2))
 d.text((x+4,y+132),f'{i+1} / {row["id"][-8:]} / {row["duration"] or "?"}s',fill='white')
sheet.save(place/'board_scout.jpg',quality=83)
