import { useState } from 'react';
import { toca } from '../musica';

/** Onde o Lá fica em cada instrumento, e a altura que soa. */
const LISTA: [string, string, string, number][] = [
  ['Violino', 'No violino', 'Corda Lá, solta', 69], ['Viola', 'Na viola', 'Corda Lá, solta', 69], ['Violoncelo', 'No violoncelo', 'Corda Lá, solta', 57], ['Piano', 'No piano', 'Na oitava do Dó central', 69],
  ['Flauta', 'Na flauta', 'No registro grave', 69], ['Trompete', 'No trompete', 'Pistos 1 e 2', 67], ['Trombone', 'No trombone', '2ª posição da vara', 57], ['Fagote', 'No fagote', 'No registro médio', 57],
];
export function Instrumentos() {
  const [i, poe] = useState(5), [, no, onde] = LISTA[i];
  return (
    <section className="ins" id="instrumento">
      <div className="w">
        <div style={{ display: 'grid', gap: 22 }}>
          <h2>Fala a língua do seu instrumento</h2><p>Depois de cada resposta, o app mostra onde a nota fica nele. Escolha um e veja o mesmo Lá.</p>
          <div className="lis" role="group" aria-label="Instrumento">{LISTA.map(([nome, , , m], j) => <button key={nome} aria-pressed={j === i} onClick={() => { poe(j); toca(m); }}>{nome}</button>)}</div>
        </div>
        <div className="res" aria-live="polite"><p>{no}, o Lá fica em:</p><strong>{onde}</strong></div>
      </div>
    </section>
  );
}
