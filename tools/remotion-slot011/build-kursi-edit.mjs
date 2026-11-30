import {readFileSync,writeFileSync} from 'node:fs';
const asset=new URL('../../assets/quran/013_al-baqarah_2-255_ali-jaber/',import.meta.url);
const json=(n)=>JSON.parse(readFileSync(new URL(n,asset),'utf8'));
const {verse}=json('qf_2-255.json');
const {result}=json('saheeh_2-255.json');
const cues=json('cues.json');

// Split the canonical QPC words into beats at the Mushaf waqf marks (ۚ ۖ ۗ).
const words=verse.words.filter(w=>w.char_type_name==='word').map(w=>w.text_qpc_hafs);
const beatsAr=[]; let cur=[];
for(const w of words){ cur.push(w); if(/[\u06DA\u06D6\u06D7]$/.test(w)){ beatsAr.push(cur.join(' ')); cur=[]; } }
if(cur.length) beatsAr.push(cur.join(' '));
if(beatsAr.length!==9) throw Error(`Expected 9 waqf beats, got ${beatsAr.length}`);
if(beatsAr.join(' ')!==words.join(' ')) throw Error('Arabic regrouping changed the text');

// Verbatim Saheeh International, split to match the nine beats. Joining must reproduce it exactly.
const en=[
 'Allāh - there is no deity except Him, the Ever-Living, the Self-Sustaining.',
 'Neither drowsiness overtakes Him nor sleep.',
 'To Him belongs whatever is in the heavens and whatever is on the earth.',
 'Who is it that can intercede with Him except by His permission?',
 'He knows what is [presently] before them and what will be after them,',
 'and they encompass not a thing of His knowledge except for what He wills.',
 'His Kursī extends over the heavens and the earth,',
 'and their preservation tires Him not.',
 'And He is the Most High, the Most Great.',
];
const translation=result.translation.replace(/\[\d+\]/g,'');
if(en.join(' ')!==translation) throw Error('English split changed the verbatim translation');

// Display line wraps (join with a single space must equal the beat text).
const arWrap={
 0:['ٱللَّهُ لَآ إِلَٰهَ إِلَّا هُوَ','ٱلۡحَيُّ ٱلۡقَيُّومُۚ'],
 5:['وَلَا يُحِيطُونَ بِشَيۡءٖ مِّنۡ عِلۡمِهِۦٓ','إِلَّا بِمَا شَآءَۚ'],
};
const enWrap={
 0:['Allāh - there is no deity except Him,','the Ever-Living, the Self-Sustaining.'],
 2:['To Him belongs whatever is in the heavens','and whatever is on the earth.'],
 3:['Who is it that can intercede with Him','except by His permission?'],
 4:['He knows what is [presently] before them','and what will be after them,'],
 5:['and they encompass not a thing of His knowledge','except for what He wills.'],
 6:['His Kursī extends over the heavens','and the earth,'],
};
const fps=30;
const beats=beatsAr.map((ar,i)=>{
 const arabic=arWrap[i]??[ar];
 const english=enWrap[i]??[en[i]];
 if(arabic.join(' ')!==ar) throw Error(`Arabic wrap changed beat ${i+1}`);
 if(english.join(' ')!==en[i]) throw Error(`English wrap changed beat ${i+1}`);
 return {n:i+1,frame:Math.round(cues.starts_s[i]*fps),arabic,english};
});
if(beats.some((b,i)=>i>0&&beats[i-1].frame>=b.frame)) throw Error('Cue starts must increase');
const frames=cues.frames;
writeFileSync(new URL('edit.json',asset),JSON.stringify({fps,frames,beats},null,2)+'\n');
console.log('edit.json:',frames,'frames,',beats.length,'beats');
