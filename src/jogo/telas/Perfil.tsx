import { useMemo, useState } from 'react';
import { vai } from '../estado/navega';
import { ajusta, apagaTudo, dataLocal, diasSeguidos, useProgresso, type Chaves } from '../estado/progresso';
import { tocaSe } from '../estado/rodada';
import type { NotaPauta } from '../musica/pauta';
import { UNIDADES, dominado, paraRever, type Faixa, type Unidade } from '../musica/perguntas';
import { CLAVES, INSTRUMENTOS, grauDe, lugarNaPauta, midi, nomeGrau, type Clave } from '../musica/teoria';
import { Abas, Botao, CERTO, ERRADO, NOVO, Pauta, PilulasClave, Redondo, TREINO, milhar } from '../ui';

export function Progresso() {
  const { mem, dias, trilha, pontos, perfeitas, aj } = useProgresso(), [escolhida, poe] = useState<Clave>(), k = escolhida ?? INSTRUMENTOS[aj.inst!].claves[0];
  const { notas, d } = useMemo(() => {
    const es = Array.from({ length: 13 }, (_, i) => { const c = `n:${k}:${i - 2}:0`; return dominado(mem[c]) ? 2 : mem[c] ? 1 : 0; });
    return { d: es.filter((x) => x === 2).length, notas: es.map((x, i): NotaPauta => ({ p: i - 2, x: 70 + i * 23.5, d: x ? 'q' : 'h', cor: [NOVO, TREINO, CERTO][x] })) };
  }, [mem, k]);
  const hoje = (new Date().getDay() + 6) % 7, semana = ['S', 'T', 'Q', 'Q', 'S', 'S', 'D'].map((n, i) => ({ n, v: i > hoje ? null : dias[dataLocal(i - hoje)] ?? 0 })), topo = Math.max(50, ...semana.map((x) => x.v ?? 0)), erros = paraRever(mem).length, seguidos = diasSeguidos(dias);
  const conquistas: [string, number, number][] = [...(['sol', 'fa', 'do', 'comp', 'ton'] as Unidade[]).map((u): [string, number, number] => [UNIDADES[u], trilha[u], 5]), ['7 dias seguidos', seguidos, 7], ['30 dias seguidos', seguidos, 30], ['1.000 pontos', pontos, 1000],
    ['As 15 armaduras dominadas', Array.from({ length: 15 }, (_, i) => i - 7).filter((n) => dominado(mem[`t:${n}`])).length, 15], ['5 notas superagudas dominadas', Object.keys(mem).filter((c) => c[0] === 'n' && Number(c.split(':')[2]) >= 16 && dominado(mem[c])).length, 5], ['Rodada perfeita em Presto', perfeitas, 1]];
  return (
    <>
      <div className="w" style={{ paddingBlock: '26px 14px', display: 'grid', gap: 14 }}><h1>{d ? `Você domina ${d} de 13 notas` : 'Suas notas aparecem aqui'}</h1><PilulasClave ligadas={[k]} onClick={poe} /></div>
      <div className="pauta"><div style={{ height: 180 }}><Pauta clave={k} s={14} lo={-4} hi={12} notas={notas} alt={`${d} de 13 notas dominadas`} /></div><div className="w lin" style={{ fontSize: 15, fontWeight: 600, paddingBottom: 12 }}><span style={{ color: CERTO }}>● Dominada</span><span style={{ color: TREINO }}>● Treinando</span><span style={{ color: 'var(--sub)' }}>○ Nova</span></div></div>
      <div className="w" style={{ flex: 1, paddingBlock: '20px 26px', display: 'grid', gap: 22, alignContent: 'start' }}>
        <section><h2 style={{ marginBottom: 8 }}>Pontos na semana</h2><div className="sem">{semana.map((x, i) => <div key={i} className={i === hoje ? 'hj' : ''}>{x.v ?? ''}<div style={{ height: Math.round((x.v ?? 0) / topo * 76) }} />{x.n}</div>)}</div></section>
        <section><h2>Conquistas</h2>{conquistas.map(([n, v, m]) => <div key={n} className="lin cq"><span>{n}</span><strong>{v >= m ? 'Feita' : `${milhar(Math.min(v, m))} de ${milhar(m)}`}</strong></div>)}</section>
        {erros ? <Botao onClick={() => vai('revisao')}>Rever meus erros ({erros})</Botao> : null}
      </div>
      <Abas atual="progresso" />
    </>
  );
}
const FAIXAS: [string, Faixa | null][] = [['Automática', null], ['Na pauta', [0, 8]], ['Média', [-2, 11]], ['Aguda', [4, 16]], ['Superaguda', [8, 21]]];
const CHAVES: [Chaves, string][] = [['somNota', 'Tocar o som da nota'], ['tempo', 'Limite de tempo na trilha'], ['tique', 'Tique-taque do relógio'], ['posicao', 'Mostrar onde fica no instrumento'], ['avancar', 'Avançar sozinho quando acertar']];
export function Ajustes() {
  const aj = useProgresso((s) => s.aj), I = INSTRUMENTOS[aj.inst!], [escolhida, poe] = useState<Clave>(), [certeza, poeCerteza] = useState(false), k = escolhida ?? I.claves[0], faixa = aj.tessitura[k], [a, b] = faixa ?? [-4, 12];
  const notas = useMemo((): NotaPauta[] => [{ p: a, x: 140, d: 'w' }, { p: b, x: 270, d: 'w', cor: ERRADO }], [a, b]);
  const muda = (f: Faixa | null) => { const t = { ...aj.tessitura }; if (f) t[k] = [...f]; else delete t[k]; ajusta('tessitura', t); };
  const passo = (q: 0 | 1, d: number) => { const n: Faixa = q ? [a, Math.min(21, Math.max(a + 3, b + d))] : [Math.max(-5, Math.min(b - 3, a + d)), b]; muda(n); tocaSe([{ m: midi(grauDe(k, n[q])), t: 0, d: 0.5 }]); };
  const linha = (t: string, p: number, q: 0 | 1) => <div className="lin"><span style={{ flex: 1 }}><strong style={{ fontSize: 17 }}>{t}: {nomeGrau(grauDe(k, p), aj.letras)}</strong><br /><span style={{ fontSize: 14, color: 'var(--sub)' }}>{lugarNaPauta(p)}</span></span><Redondo escuro icone="menos" rotulo={`${t}: descer uma nota`} onClick={() => passo(q, -1)} /><Redondo escuro icone="mais" rotulo={`${t}: subir uma nota`} onClick={() => passo(q, 1)} /></div>;
  const rot = { fontSize: 17, fontWeight: 600 };
  return (
    <>
      <div className="w" style={{ paddingBlock: '26px 16px', display: 'grid', gap: 14 }}><h1>Ajustes</h1><PilulasClave ligadas={[k]} onClick={poe} /></div>
      <main className="folha" style={{ paddingBottom: 20 }}>
        <div className="w lin"><h2 style={{ fontSize: 22 }}>Tessitura</h2><strong style={{ fontSize: 15 }}>{faixa ? `${b - a + 1} notas` : 'Segue a dificuldade'}</strong></div>
        <div className="pauta" style={{ height: 190 }}><Pauta clave={k} s={10} lo={-6} hi={22} notas={notas} alt="Nota mais grave e nota mais aguda" /></div>
        <div className="w" style={{ display: 'grid', gap: 14, paddingTop: 12 }}>
          <div className="fx">{FAIXAS.map(([n, f]) => <button key={n} aria-pressed={f ? !!faixa && faixa[0] === f[0] && faixa[1] === f[1] : !faixa} onClick={() => muda(f)}>{n}</button>)}</div>{linha('Mais grave', a, 0)}{linha('Mais aguda', b, 1)}
          <p style={{ fontSize: 14, color: 'var(--sub)' }}>Vale para a clave de {CLAVES[k].nome}, no treino e na trilha a partir da lição 3. Notas que {I.artigo} não alcança ficam de fora.</p>
        </div>
        <div style={{ borderTop: '1.5px solid var(--ln)', marginTop: 16, paddingTop: 8 }}><div className="w">
          <div className="lin" style={{ minHeight: 56 }}><span style={rot}>Nome das notas</span><div className="fx"><button aria-pressed={!aj.letras} onClick={() => ajusta('letras', false)}>Dó Ré Mi</button><button aria-pressed={aj.letras} onClick={() => ajusta('letras', true)}>C D E</button></div></div>
          <div className="lin"><label htmlFor="vol" style={rot}>Volume</label><input type="range" id="vol" min="0" max="100" value={Math.round(aj.volume * 100)} onChange={(e) => ajusta('volume', Number(e.target.value) / 100)} onPointerUp={() => tocaSe([{ m: 69, t: 0, d: 0.5 }])} /></div>
          {CHAVES.map(([c, n]) => <button key={c} className="sw lin" role="switch" aria-checked={aj[c]} onClick={() => ajusta(c, !aj[c])}>{n}<i /></button>)}
          <div className="lin" style={{ minHeight: 56 }}><span style={rot}>{I.nome}</span><div className="fx"><button onClick={() => vai('instrumento')}>Trocar instrumento</button></div></div>
          <p style={{ fontSize: 14, color: 'var(--sub)', paddingBlock: 6 }}>O progresso fica salvo neste navegador.</p>
          <div className="fx">{certeza ? <><span style={{ width: '100%', fontWeight: 600 }}>Apagar pontos, lições e notas dominadas? Não dá para desfazer.</span><button style={{ background: 'var(--er)', borderColor: 'var(--er)', color: '#fff' }} onClick={() => { apagaTudo(); vai('jogar'); }}>Apagar tudo</button><button autoFocus onClick={() => poeCerteza(false)}>Cancelar</button></> : <button onClick={() => poeCerteza(true)}>Apagar meu progresso</button>}</div>
        </div></div>
      </main>
      <Abas atual="ajustes" />
    </>
  );
}
