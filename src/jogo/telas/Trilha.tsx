import { useMemo } from 'react';
import { abreLicao, vai } from '../estado/navega';
import { diasSeguidos, useProgresso } from '../estado/progresso';
import { UNIDADES, corUnidade, paraRever, type Unidade } from '../musica/perguntas';
import { INSTRUMENTOS } from '../musica/teoria';
import { Abas, Glifo, cor, desenhoFormula, glifo, milhar } from '../ui';

const TOPO = 34, y = (p: number) => TOPO + 56 - p * 7;
const DEGRAUS: Record<Unidade, number[]> = { sol: [1, 3, 4, 6, 7], fa: [6, 5, 3, 2, 4], do: [2, 4, 3, 5, 6], comp: [3, 3, 5, 4, 6], ton: [2, 3, 5, 6, 4] };
const SINAL: Record<Unidade, string> = { sol: glifo('sol', 20, y(2), 14), fa: glifo('fa', 20, y(6), 14), do: glifo('do', 20, y(4), 14), comp: desenhoFormula('6/8', 40, y(4), 14), ton: [8, 5, 9].map((p, i) => glifo('sustenido', 20 + i * 15, y(p), 14)).join('') };

export function Trilha() {
  const inst = useProgresso((s) => s.aj.inst)!, trilha = useProgresso((s) => s.trilha), mem = useProgresso((s) => s.mem), dias = useProgresso((s) => s.dias), pontos = useProgresso((s) => s.pontos);
  const erros = useMemo(() => paraRever(mem).length, [mem]), seguidos = diasSeguidos(dias), ordem = [...new Set<Unidade>([...INSTRUMENTOS[inst].claves, 'sol', 'fa', 'do', 'comp', 'ton'])];
  const forte = { fontSize: 28, color: 'var(--am)' };
  return (
    <>
      <header className="w" style={{ paddingBlock: 18, display: 'grid', gap: 12, maxWidth: 1160 }}>
        <div className="lin"><a href="#inicio" style={{ fontSize: 22, fontWeight: 800, color: 'inherit', textDecoration: 'none', minHeight: 44, display: 'flex', alignItems: 'center' }}>Pentagrama</a><button onClick={() => vai('instrumento')} style={{ minHeight: 44, padding: '0 16px', borderRadius: 22, background: 'var(--v2)', fontSize: 15 }}>{INSTRUMENTOS[inst].curto}</button></div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px 28px', alignItems: 'baseline' }}><span><strong style={forte}>{seguidos}</strong> {seguidos === 1 ? 'dia seguido' : 'dias seguidos'}</span><span><strong style={forte}>{milhar(pontos)}</strong> pontos</span></div>
        {erros ? <button className="lin" onClick={() => vai('revisao')} style={{ minHeight: 48, borderRadius: 16, background: 'var(--az)', color: 'var(--ink)', padding: '0 16px', fontWeight: 700 }}><span>Rever meus erros</span><span>{erros}</span></button> : null}
      </header>
      <main className="folha"><div className="uns">{ordem.map((u) => <Linha key={u} u={u} feitas={trilha[u]} />)}</div></main>
      <Abas atual="jogar" />
    </>
  );
}
const Linha = ({ u, feitas }: { u: Unidade; feitas: number }) => (
  <section>
    <div className="lin" style={{ paddingInline: 20 }}><h2>{UNIDADES[u]}</h2><span style={{ fontSize: 14, color: 'var(--sub)' }}>{feitas > 4 ? 'Completa' : feitas ? `${feitas} de 5 lições` : '5 lições'}</span></div>
    <div className="un">
      {[0, 1, 2, 3, 4].map((i) => <i key={i} style={{ top: TOPO + i * 14 }} />)}<Glifo d={SINAL[u]} w={110} h={116} />
      {DEGRAUS[u].map((p, i) => (
        <button key={i} className={`nt ${p < 4 ? '' : 'bx'} ${i < feitas ? 'fe' : i === feitas ? 'at' : ''}`} disabled={i > feitas} onClick={() => abreLicao(u, i)} style={{ ...cor(corUnidade(u)), left: `${22 + i * 15.2}%`, top: y(p) - 22 }}
          aria-label={`${UNIDADES[u]}, lição ${i + 1}, ${i < feitas ? 'feita' : i === feitas ? 'atual' : 'bloqueada'}`}><u /><b /><span>{i + 1}</span></button>
      ))}
    </div>
  </section>
);
