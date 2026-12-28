import { useState, type CSSProperties } from 'react';
import { NOTAS, SIMBOLO, midi, toca } from '../musica';

const CLAVES = {
  sol: { nome: 'Sol', cor: '#6CC5FF', linha: 2, base: 30, texto: 'A de quem lê violino, flauta, trompete e a mão direita do piano. Toque as notas.' },
  do: { nome: 'Dó', cor: '#FF8A6B', linha: 4, base: 24, texto: 'A da viola, com cinco lições só dela. Toque as notas.' },
  fa: { nome: 'Fá', cor: '#FFFFFF', linha: 6, base: 18, texto: 'A dos graves: violoncelo, trombone, fagote e a mão esquerda do piano. Toque as notas.' },
};
type Id = keyof typeof CLAVES;
const y = (p: number) => 203 - p * 13;

export function Claves() {
  const [id, poe] = useState<Id>('sol'), c = CLAVES[id];
  return (
    <section className="claves" id="claves" style={{ '--cor': c.cor } as CSSProperties}>
      <div className="w">
        <div style={{ display: 'grid', gap: 22 }}>
          <h2>As três claves, uma de cada vez</h2><p>{c.texto}</p>
          <div className="tr" role="group" aria-label="Clave">{(Object.keys(CLAVES) as Id[]).map((k) => <button key={k} aria-pressed={k === id} onClick={() => poe(k)}>{CLAVES[k].nome}</button>)}</div>
        </div>
        <div className="gig">
          <div className="ln" /><span className="nota" style={{ top: y(c.linha) }} aria-hidden="true">{SIMBOLO[id]}</span>
          {[1, 3, 5, 6, 8].map((p, j) => <Nota key={`${id}${p}`} grau={c.base + p} baixo={p >= 4} left={`${37 + j * 13.6}%`} top={y(p)} />)}
        </div>
      </div>
    </section>
  );
}
function Nota({ grau, baixo, left, top }: { grau: number; baixo: boolean; left: string; top: number }) {
  const [pula, poe] = useState(false);
  return (
    <button className={`${baixo ? 'bx' : ''} ${pula ? 'pula' : ''}`} style={{ left, top }} onAnimationEnd={() => poe(false)} onClick={() => { toca(midi(grau)); poe(true); }}>
      <span className="nm">{NOTAS[grau % 7]}</span>
    </button>
  );
}
