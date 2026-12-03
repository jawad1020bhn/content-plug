import {readFileSync,writeFileSync} from 'node:fs';
const asset=new URL('../../../assets/quran/012_ash-shams_91-1-15_ali-jaber/',import.meta.url);
const json=(name)=>JSON.parse(readFileSync(new URL(name,asset),'utf8'));
const {verses}=json('qf_91.json');
const {result}=json('rowwad_91.json');
const api=json('mp3quran_timing.json');
const timing=json('cues.json');
const pad=(s)=>s.toString().padStart(2,'0');
const wrap={
  8:['then inspired it [to know] its wickedness','and righteousness,'],
  9:['Indeed, he who purifies his soul','will attain success,'],
  11:['Thamūd rejected [the messenger]','because of their transgression,'],
  13:['Although the messenger of Allah warned them,','“Hands off the she-camel of Allah and her drink!”'],
  14:['Yet they rejected him and hamstrung her.','So their Lord destroyed them for their sin','and leveled them to the ground.'],
  15:['And He has no fear','of the consequences thereof.'],
};
const arabicWrap={
  14:['فَكَذَّبُوهُ فَعَقَرُوهَا فَدَمۡدَمَ عَلَيۡهِمۡ','رَبُّهُم بِذَنۢبِهِمۡ فَسَوَّىٰهَا'],
};
if ([verses,result,api,timing.starts_s].some(a=>a.length!==15)) throw Error('Expected exactly 15 ayahs');
const beats=verses.map(({verse_key,text_qpc_hafs},i)=>{
  const n=i+1;
  if(verse_key!==`91:${n}`||Number(result[i].aya)!==n||api[i].ayah!==n) throw Error(`Wrong verse order at ${n}`);
  const en=result[i].translation.replace(/\[\d+\]/g,'');
  const ar=text_qpc_hafs.replace(/\s+[٠-٩]+\s*$/u,'');
  const english=wrap[n]??[en],arabic=arabicWrap[n]??[ar];
  if(english.join(' ')!==en||arabic.join(' ')!==ar) throw Error(`Line wrapping changed text at ${n}`);
  return {n,label:`91:${pad(n)}`,frame:Math.round(timing.starts_s[i]*30),english,arabic};
});
if(beats.some((beat,i)=>i>0&&beats[i-1].frame>=beat.frame)) throw Error('Cue starts must increase');
writeFileSync(new URL('edit.json',asset),JSON.stringify({fps:30,frames:2322,
  opening:{n:0,label:'بِسْمِ ٱللَّهِ',frame:14,english:['In the name of Allah, the Most Compassionate,','the Most Merciful.'],arabic:['بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ']},beats},null,2)+'\n');
