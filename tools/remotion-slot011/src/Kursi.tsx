import React from 'react';
import {AbsoluteFill, Audio, interpolate, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {KursiArt, clamp01, smooth} from './KursiArt';

export type KursiBeat = { n: number; frame: number; arabic: string[]; english: string[] };
export type KursiProps = { beats: KursiBeat[]; envelope: number[] };

const ivory = '#f3ead8', gold = '#e8c877', dim = '#9aa7cf', brass = '#c9a24a';
const chapterOf = (n: number) => n <= 1 ? 0 : n <= 3 ? 1 : n <= 6 ? 2 : 3;
const chapterTitles = ['THE EVER-LIVING', 'THE NIGHT WATCH', 'KNOWLEDGE & INTERCESSION', 'THE KURSI & PRESERVATION'];

const grain = 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="140" height="140"><filter id="n"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2"/></filter><rect width="140" height="140" filter="url(#n)" opacity="0.05"/></svg>`);

function Rosette({ size = 26, color = brass }: { size?: number; color?: string }) {
  return <svg width={size} height={size} viewBox="0 0 40 40" fill="none" stroke={color} aria-hidden>
    <circle cx="20" cy="20" r="15" /><circle cx="20" cy="20" r="6" />
    <path d="M20 2v8M20 30v8M2 20h8M30 20h8M7 7l6 6M27 27l6 6M33 7l-6 6M13 27l-6 6" />
  </svg>;
}

export const Kursi: React.FC<KursiProps> = ({ beats, envelope }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const t = frame / fps;
  const duration = durationInFrames / fps;
  const beat = beats.reduce((c, b) => (b.frame <= frame ? b : c), beats[0]);
  const n = beat.n;
  const chapter = chapterOf(n);
  const voice = envelope[Math.min(frame, envelope.length - 1)] ?? 0;
  const chapterStarts = [beats[0].frame, beats[1].frame, beats[3].frame, beats[6].frame];
  const elapsed = Math.max(0, (frame - beat.frame) / fps);
  const reveal = smooth((frame - beat.frame + 2) / 8);
  const ending = smooth((frame - (durationInFrames - fps * 1.6)) / (fps * 1.4));

  const arSize = n === 6 ? 52 : n === 5 ? 56 : 62;
  const enSize = n === 6 ? 36 : 40;

  return <AbsoluteFill style={{ background: '#0a0e1a', color: ivory, fontFamily: 'Cormorant, Georgia, serif', backgroundImage: `url("${grain}")` }}>
    <style>{`
      @font-face{font-family:UthmanicHafs;src:url('${staticFile('UthmanicHafs1Ver18.ttf')}')}
      @font-face{font-family:Amiri;src:url('${staticFile('Amiri-Regular.ttf')}')}
      @font-face{font-family:Cormorant;src:url('${staticFile('CormorantGaramond-wght.ttf')}');font-weight:300 700}
    `}</style>
    <Audio src={staticFile('kursi-master.m4a')} />

    {/* ambient radial wash */}
    <AbsoluteFill style={{ background: 'radial-gradient(120% 70% at 50% 30%, #141b33 0%, #0a0e1a 70%)' }} />

    {/* header */}
    <div style={{ position: 'absolute', top: 122, left: 87, width: 906, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
      <div style={{ width: 280 }}>
        <div style={{ font: '500 15px Cormorant', letterSpacing: 5, color: brass, marginBottom: 12 }}>QUR’AN &nbsp;/&nbsp; 002</div>
        <div style={{ fontSize: 44, fontWeight: 600, lineHeight: .98 }}>Al-Baqarah</div>
      </div>
      <Rosette size={30} />
      <div style={{ width: 280, textAlign: 'right' }}>
        <div lang="ar" dir="rtl" style={{ fontFamily: 'Amiri', fontSize: 40, lineHeight: 1.05 }}>البقرة</div>
        <div style={{ font: '500 15px Cormorant', letterSpacing: 4.5, color: dim, marginTop: 10 }}>ALI JABER</div>
      </div>
    </div>

    {/* art panel */}
    <div style={{ position: 'absolute', top: 280, left: 73, width: 934, height: 934, overflow: 'hidden', boxShadow: '0 30px 60px #00000099', background: '#080b18' }}>
      <KursiArt frame={frame} fps={fps} t={t} duration={duration} beat={n} chapter={chapter} voice={voice} chapterStarts={chapterStarts} />
      <div style={{ position: 'absolute', inset: 11, border: '1px solid #e8c87755', pointerEvents: 'none' }} />
      <div style={{ position: 'absolute', left: 28, right: 28, bottom: 26, display: 'flex', justifyContent: 'space-between', alignItems: 'center', color: '#f3ead8', font: '500 15px Cormorant', letterSpacing: 4 }}>
        <div style={{ background: '#0a0e1acc', padding: '11px 15px' }}>0{chapter + 1} &nbsp;/&nbsp; {chapterTitles[chapter]}</div>
        <div style={{ background: '#0a0e1acc', padding: '11px 15px', letterSpacing: 2.5 }}>2:255</div>
      </div>
    </div>

    {/* progress rail: nine waqf beats */}
    <div style={{ position: 'absolute', top: 1252, left: 88, right: 88, height: 12, display: 'flex', gap: 7, alignItems: 'center' }}>
      {beats.map((b, j) => {
        const end = beats[j + 1]?.frame ?? durationInFrames;
        const amount = clamp01((frame - b.frame) / (end - b.frame));
        return <div key={b.n} style={{ flex: 1, height: b.n === n ? 4 : 2, background: b.n < n ? brass : '#3a4266', position: 'relative' }}>
          {b.n === n && <div style={{ width: `${100 * amount}%`, height: '100%', background: gold }} />}
        </div>;
      })}
    </div>
    <div style={{ position: 'absolute', top: 1292, left: 87, right: 87, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 15, color: dim, font: '500 15px Cormorant', letterSpacing: 4 }}>
      <span style={{ background: brass, width: 34, height: 1, opacity: .6 }} />
      AYAH 255 &nbsp;·&nbsp; AYAT AL-KURSI
      <span style={{ background: brass, width: 34, height: 1, opacity: .6 }} />
    </div>

    {/* captions */}
    <div style={{ position: 'absolute', top: 1342, left: 80, right: 80, height: 400, textAlign: 'center', display: 'flex', flexDirection: 'column', justifyContent: 'flex-start', opacity: .4 + .6 * reveal, transform: `translateY(${5 * (1 - reveal)}px)` }}>
      <div lang="ar" dir="rtl" style={{ fontFamily: 'UthmanicHafs', fontSize: arSize, lineHeight: 1.5, fontWeight: 400, color: '#fae8bf' }}>
        {beat.arabic.map((line, k) => <div key={k} style={{ whiteSpace: 'nowrap' }}>{line}</div>)}
      </div>
      <div style={{ width: 30, height: 1, flexShrink: 0, background: brass, margin: '18px auto 14px', opacity: .8 }} />
      <div lang="en" style={{ fontSize: enSize, lineHeight: 1.12, fontWeight: 500, color: ivory }}>
        {beat.english.map((line, k) => <div key={k} style={{ whiteSpace: 'nowrap' }}>{line}</div>)}
      </div>
    </div>

    {/* footer */}
    <div style={{ position: 'absolute', left: 88, right: 88, bottom: 128, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: .7 + .3 * ending }}>
      <span style={{ width: 75, height: 1, background: '#3a4266', marginRight: 13 }} /><Rosette size={17} /><span style={{ width: 75, height: 1, background: '#3a4266', marginLeft: 13 }} />
    </div>
  </AbsoluteFill>;
};
