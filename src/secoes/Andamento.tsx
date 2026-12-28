import { useState, type CSSProperties } from 'react';

const NIVEIS: [string, string, number][] = [['Largo', 'sem relógio', 50], ['Andante', '8 s por nota', 76], ['Moderato', '5 s por nota', 108], ['Allegro', '3 s por nota', 138], ['Presto', '2 s por nota', 184]];

export function Andamento() {
  const [n, poe] = useState(1);
  return (
    <section className="and" id="andamento">
      <div className="w">
        <div className="a" style={{ display: 'grid', gap: 22 }}>
          <h2>Do Largo ao Presto</h2><p>Comece sem relógio. Quando ficar fácil, suba o andamento: cada nota vem com menos tempo e mais surpresa.</p>
          <div className="niv" role="group" aria-label="Dificuldade">{NIVEIS.map(([nome, tempo], i) => <button key={nome} aria-pressed={i === n} onClick={() => poe(i)}>{nome}<span>{tempo}</span></button>)}</div>
        </div>
        <Metronomo bpm={NIVEIS[n][2]} peso={-30 + n * 30} />
      </div>
    </section>
  );
}
const Metronomo = ({ bpm, peso }: { bpm: number; peso: number }) => (
  <div className="met" aria-hidden="true">
    <svg viewBox="0 0 430 330" preserveAspectRatio="xMidYMax meet">
      <path d="M150 34h130l72 296H78z" fill="#FF8A6B" /><path d="M280 34l72 296h-60L240 34z" fill="#E06A4C" /><path d="M168 62h94l36 170H132z" fill="#2A0718" />
      <g stroke="#FFC53D" strokeWidth="3">{Array.from({ length: 8 }, (_, i) => <path key={i} d={`M${i % 2 ? 203 : 196} ${82 + i * 18}h${i % 2 ? 24 : 38}`} />)}</g>
      <g className="pend" style={{ '--d': `${60 / bpm}s` } as CSSProperties}><path d="M212 292V20h6v272z" fill="#fff" /><path d="M196 96h38l-7 34h-24z" fill="#FFC53D" transform={`translate(0 ${peso})`} /></g>
      <path d="M100 240h230l22 90H78z" fill="#FF8A6B" /><path d="M286 240h44l22 90h-60z" fill="#E06A4C" /><path d="M100 240h230l6 26H94z" fill="#FF9F84" /><path d="M291 240h39l6 26h-40z" fill="#EC7A5C" />
    </svg>
  </div>
);
