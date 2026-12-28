import { useMemo } from 'react';
import { useProgresso } from './estado/progresso';
import type { NotaPauta } from './musica/pauta';
import { falaFormula, type Pergunta } from './musica/perguntas';
import { CLAVES, grauDe, nomeGrau } from './musica/teoria';
import { CERTO, ERRADO, Pauta, TREINO } from './ui';

const rotulo = (q: Pergunta) => (q.tipo === 'n' ? `${q.rotulo}, clave de ${CLAVES[q.clave].nome}` : q.tipo === 'l' ? `${falaFormula(q.formula)}: ${q.rotulo}` : q.tipo === 's' ? (q.formula === 'C' ? 'C' : 'C cortado') : q.rotulo);
/** As perguntas de uma rodada: na pauta, se forem notas da mesma clave; senão, em etiquetas. */
export function RodadaPauta({ ps, acertos, pulando }: { ps: Pergunta[]; acertos?: boolean[]; pulando?: number }) {
  const letras = useProgresso((s) => s.aj.letras);
  const { notas, clave, ac } = useMemo(() => {
    const ns = ps.flatMap((q) => (q.tipo === 'n' ? [q] : []));
    if (!ps.length || ns.length < ps.length || ns.some((q) => q.clave !== ns[0].clave)) return { notas: null, clave: 'sol' as const, ac: false };
    const ac = ns.some((q) => q.ac !== 0), v = ns.length > 1 ? Math.min(ac ? 40 : 60, 262 / (ns.length - 1)) : 0;
    return { ac, clave: ns[0].clave, notas: ns.map((q, i): NotaPauta => ({ p: q.p, ac: q.ac, d: 'q', x: 86 + i * v, cor: !acertos ? TREINO : acertos[i] ? CERTO : ERRADO, rotulo: nomeGrau(grauDe(q.clave, q.p), letras) })) };
  }, [ps, acertos, letras]);
  return (
    <div className="pauta">{notas ? <div style={{ height: 210 }}><Pauta clave={clave} s={ac ? 13 : 16} lo={-4} hi={12} notas={notas} vivas atraso={70} pulando={pulando} alt={`Notas: ${ps.map((q) => q.rotulo).join(', ')}`} /></div>
      : <div className="w lst">{ps.map((q, i) => <span key={i} className={acertos && !acertos[i] ? 'x' : ''} style={acertos ? undefined : { background: TREINO }}>{rotulo(q)}{acertos && !acertos[i] ? ' (errou)' : ''}</span>)}</div>}</div>
  );
}
