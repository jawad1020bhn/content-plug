import json
from pathlib import Path
ROOT=Path(__file__).resolve().parents[3]
J=ROOT/'jobs/016_ad-duha_93-6-11_yasser-ad-dussary'
# Exact QPC Hafs word strings copied from api.quran.com by_chapter/93 (text_qpc_hafs).
verses={
 "93:6": [("أَلَمۡ",1),("يَجِدۡكَ",2),("يَتِيمٗا",3),("فَـَٔاوَىٰ",4),("٦",5)],
 "93:7": [("وَوَجَدَكَ",1),("ضَآلّٗا",2),("فَهَدَىٰ",3),("٧",4)],
 "93:8": [("وَوَجَدَكَ",1),("عَآئِلٗا",2),("فَأَغۡنَىٰ",3),("٨",4)],
 "93:9": [("فَأَمَّا",1),("ٱلۡيَتِيمَ",2),("فَلَا",3),("تَقۡهَرۡ",4),("٩",5)],
 "93:10": [("وَأَمَّا",1),("ٱلسَّآئِلَ",2),("فَلَا",3),("تَنۡهَرۡ",4),("١٠",5)],
 "93:11": [("وَأَمَّا",1),("بِنِعۡمَةِ",2),("رَبِّكَ",3),("فَحَدِّثۡ",4),("١١",5)],
}
endmarks={"93:6","93:7","93:8","93:9","93:10","93:11"}
out=[]
for key,words in verses.items():
    ws=[]
    for text,pos in words:
        is_end = pos==len(words)
        ws.append({"position":pos,"char_type_name":"end" if is_end else "word","text_qpc_hafs":text})
    out.append({"verse_key":key,"words":ws})
(J/'verses.json').write_text(json.dumps({"verses":out},ensure_ascii=False,indent=1)+'\n')
# QF chapter_recitations/97/93 timestamps, shifted into film time:
# film = 0.8 s lead + (source - 15.62 s trim start)
timings=[
 ("93:6",15620,20140),("93:7",20270,26360),("93:8",26480,32550),
 ("93:9",32690,36500),("93:10",36610,41490),("93:11",41640,46310),
]
rows=[{"verse_key":k,"start_ms":round(800+(a-15620)),"end_ms":round(800+(b-15620))} for k,a,b in timings]
(J/'timings.json').write_text(json.dumps({"reciter":"Yasser Al-Dosari (Yasser ad-Dussary), Murattal, QF chapter-reciter 97",
 "source_url":"https://api.quran.com/api/v4/chapter_recitations/97/93?segments=true",
 "audio_url":"https://download.quranicaudio.com/quran/yasser_ad-dussary//093.mp3",
 "note":"Film time: 0.8 s lead + (QF source time - 15.62 s trim). Verified against waveform.",
 "timestamps":rows},ensure_ascii=False,indent=1)+'\n')
tr={
 "_meta":{"translation_name":"Saheeh International","source_url":"https://api.quran.com/api/v4/quran/translations/20?chapter_number=93"},
 "93:6":"Did He not find you an orphan and give [you] refuge?",
 "93:7":"And He found you lost and guided [you],",
 "93:8":"And He found you poor and made [you] self-sufficient.",
 "93:9":"So as for the orphan, do not oppress [him].",
 "93:10":"And as for the petitioner, do not repel [him].",
 "93:11":"But as for the favor of your Lord, report [it].",
}
(J/'translation.json').write_text(json.dumps(tr,ensure_ascii=False,indent=1)+'\n')
print((J/'timings.json').read_text())
