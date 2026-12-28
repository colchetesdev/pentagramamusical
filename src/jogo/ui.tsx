import { memo, useMemo, type CSSProperties, type ReactNode } from 'react';
import { LARGURA, X_FORMULA, desenhoArmadura, desenhoClave, desenhoFeixes, desenhoFormula, desenhoNota, geometria, glifo, linhas, ret, type Feixe, type NotaPauta } from './musica/pauta';
import { CLAVES, LISTA_CLAVES, type Clave } from './musica/teoria';
import { vai, type Tela } from './estado/navega';

export const TINTA = '#2A0718', CERTO = '#1B7F5A', ERRADO = '#C2321C', TREINO = '#A85A00', NOVO = '#8F6B7D';
export const cor = (c: string) => ({ '--c': c }) as CSSProperties;
export const milhar = (n: number) => n.toLocaleString('pt-BR');
export const Botao = ({ children, onClick, leve, auto }: { children: ReactNode; onClick: () => void; leve?: boolean; auto?: boolean }) => <button className={leve ? 'bt b2' : 'bt'} onClick={onClick} autoFocus={auto}>{children}</button>;

const ICONES = { fecha: 'M4 4L16 16M16 4L4 16', pausa: 'M7 4V16M13 4V16', som: 'M3 8H6L10 4.5V15.5L6 12H3ZM13 7.5C14.3 9 14.3 11 13 12.5M15.5 5C18 8 18 12 15.5 15', mudo: 'M3 8H6L10 4.5V15.5L6 12H3ZM13.5 8L17.5 12M17.5 8L13.5 12', mais: 'M10 4V16M4 10H16', menos: 'M4 10H16' };
export const Redondo = ({ icone, rotulo, onClick, escuro }: { icone: keyof typeof ICONES; rotulo: string; onClick: () => void; escuro?: boolean }) => (
  <button className="red" aria-label={rotulo} onClick={onClick} style={escuro ? { background: 'var(--v)' } : undefined}><svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true"><path d={ICONES[icone]} fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" /></svg></button>
);
export const PilulasClave = ({ ligadas, onClick }: { ligadas: Clave[]; onClick: (c: Clave) => void }) => (
  <div className="pil">{LISTA_CLAVES.map((c) => <button key={c} style={cor(CLAVES[c].cor)} aria-pressed={ligadas.includes(c)} onClick={() => onClick(c)}>{CLAVES[c].nome}</button>)}</div>
);
const ABAS: [Tela, string][] = [['jogar', 'Trilha'], ['treino', 'Treino'], ['progresso', 'Progresso'], ['ajustes', 'Ajustes']];
export const Abas = ({ atual }: { atual: Tela }) => <nav aria-label="Jogo"><div className="w">{ABAS.map(([t, n]) => <button key={t} aria-current={t === atual ? 'page' : undefined} onClick={() => vai(t)}>{n}</button>)}</div></nav>;
export const Faixa = ({ fundo, titulo, children }: { fundo: string; titulo: string; children: ReactNode }) => <div style={{ background: fundo }}><header className="w fimh"><h1>{titulo}</h1><p>{children}</p></header></div>;

type P = {
  clave: Clave; s?: number; lo?: number; hi?: number; notas?: NotaPauta[]; feixes?: Feixe[]; armadura?: number; formula?: string; barra?: boolean; interroga?: boolean; corSinal?: string; alt: string;
  vivas?: boolean; atraso?: number; estado?: 'sim' | 'nao'; pulando?: number; chave?: string | number;
};
const SEM: NotaPauta[] = [];
export const Pauta = memo(function Pauta({ clave, s = 18, lo = -5, hi = 11, notas = SEM, feixes, armadura = 0, formula, barra, interroga, corSinal, alt, vivas, atraso = 0, estado, pulando, chave }: P) {
  const rot = notas.some((n) => n.rotulo);
  const g = useMemo(() => geometria(s, Math.min(lo, ...notas.map((n) => n.p - 1)), Math.max(hi, ...notas.map((n) => n.p + 1)), rot), [s, lo, hi, notas, rot]);
  return (
    <svg viewBox={`0 0 ${LARGURA} ${g.altura.toFixed(1)}`} role="img" aria-label={alt}>
      <path d={linhas(g)} fill={NOVO} /><path d={desenhoClave(g, clave) + (feixes ? desenhoFeixes(g, feixes) : '') + (barra ? ret(376, g.y(8), 2, 4 * s) : '')} fill={TINTA} />
      <path d={desenhoArmadura(g, clave, armadura) + (formula ? desenhoFormula(formula, X_FORMULA + 11, g.y(4), s) : '')} fill={corSinal ?? TINTA} />
      {interroga ? <><rect x="66" y={g.y(8) - 6} width="38" height={4 * s + 12} rx="10" fill="#FFC53D" /><text x="85" y={g.y(4) + 10} textAnchor="middle" fontSize="30" fontWeight="800" fill={TINTA}>?</text></> : null}
      {notas.map((n, i) => (
        <g key={`${chave}-${i}`}>
          <path key={`${estado}${pulando === i}`} className={vivas ? `nv ${estado ?? ''} ${pulando === i ? 'pula' : ''}` : undefined} style={{ animationDelay: estado || pulando != null ? undefined : `${i * atraso}ms` }} d={desenhoNota(n, s, n.x, g.y(n.p))} fill={n.cor ?? TINTA} />
          {n.rotulo ? <text x={n.x + s * 0.6} y={g.altura - 10} textAnchor="middle" fontWeight="700" fontSize={notas.length > 6 ? 14 : 17} fill={n.cor ?? TINTA}>{n.rotulo}</text> : null}
        </g>
      ))}
    </svg>
  );
});
export const Glifo = ({ d, w, h }: { d: string; w: number; h: number }) => <svg viewBox={`0 0 ${w} ${h}`} aria-hidden="true"><path d={d} fill="currentColor" /></svg>;
export { desenhoFormula, glifo };
