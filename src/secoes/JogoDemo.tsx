import { useEffect, useState } from 'react';
import { NOTAS, SIMBOLO, midi, toca } from '../musica';

/** Degraus da pauta (0 = 1ª linha), na clave de Sol, cuja 1ª linha é o Mi de grau 30. */
const DEGRAUS = [2, 4, 1, 5, 3], TOTAL = DEGRAUS.length;
const y = (p: number) => 143 - p * 8;
const lugar = (p: number) => (p % 2 ? `Fica no ${(p + 1) / 2}º espaço da pauta.` : `Fica na ${p / 2 + 1}ª linha da pauta.`);

/** O celular da abertura: cinco perguntas que dão para responder ali mesmo. */
export function JogoDemo() {
  const [i, poeI] = useState(0), [resposta, responde] = useState<number | null>(null), [acertos, poeAcertos] = useState(0);
  const fim = i >= TOTAL, p = DEGRAUS[Math.min(i, TOTAL - 1)], grau = 30 + p, certa = grau % 7, respondida = resposta !== null, ok = resposta === certa;

  useEffect(() => {
    if (!respondida) return;
    const t = setTimeout(() => { poeI((n) => n + 1); responde(null); }, ok ? 1300 : 2000);
    return () => clearTimeout(t);
  }, [respondida, ok]);

  const tecla = (n: number) => {
    if (respondida) return;
    if (fim) { poeI(0); poeAcertos(0); return; }
    toca(midi(grau)); responde(n);
    if (n === certa) poeAcertos((a) => a + 1);
  };
  const [titulo, apoio] = respondida ? [ok ? `Isso, ${NOTAS[certa]}!` : `Era ${NOTAS[certa]}`, lugar(p)]
    : fim ? [`Você leu ${acertos} de ${TOTAL}`, 'No app são 25 lições. Toque para repetir.']
      : ['Que nota é esta?', i ? 'Conte a partir da última.' : 'Vale tentar: toque uma tecla.'];
  const feitas = Math.min(TOTAL, i + (respondida ? 1 : 0)), verde = respondida || fim;
  return (
    <div className="cel" role="group" aria-label="Experimente o jogo">
      <div className="cab"><div><div className="feito" style={{ width: `${feitas / TOTAL * 100}%` }} /></div><span className="cont">{feitas} de {TOTAL}</span></div>
      <div className="papel">
        <svg role="img" aria-label="Uma nota na clave de Sol">
          {[0, 1, 2, 3, 4].map((k) => <rect key={k} x="0" y={78 + k * 16} width="100%" height="2" fill="#2A0718" />)}
          <text x="14" y={y(2)} fontFamily="PentaNotas" fontSize="64" fill="#2A0718">{SIMBOLO.sol}</text>
          <svg x="56%" overflow="visible">
            <g key={`${i}${respondida}`} className={`fig ${respondida ? (ok ? 'sim' : 'nao') : fim ? '' : 'cai'}`}>
              <text y={y(p)} fontFamily="PentaNotas" fontSize="64" fill={verde ? '#1B7F5A' : '#2A0718'}>{p < 4 ? SIMBOLO.seminimaCima : SIMBOLO.seminimaBaixo}</text>
            </g>
          </svg>
        </svg>
      </div>
      <div className="fala" aria-live="polite"><strong>{titulo}</strong><span>{apoio}</span></div>
      <div className="tec">
        {NOTAS.map((n, j) => <button key={n} className={respondida ? (j === certa ? 's' : j === resposta ? 'e' : undefined) : undefined} onClick={() => tecla(j)}>{n}</button>)}
        {[1, 2, 4, 5, 6].map((k) => <i key={k} style={{ left: `${k / 7 * 100}%` }} />)}
      </div>
    </div>
  );
}
