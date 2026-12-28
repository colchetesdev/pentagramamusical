import { memo, useEffect, useMemo, useRef } from 'react';
import { abreLicao, vai } from '../estado/navega';
import { useProgresso } from '../estado/progresso';
import { TEMPO, abandona, comeca, continua, pausa, proxima, quandoTerminar, responde, tempoDe, trocaMudo, useJogo, type Resposta } from '../estado/rodada';
import { espalhaRitmo, type NotaPauta } from '../musica/pauta';
import { falaFormula, nomeTecla, type Pergunta } from '../musica/perguntas';
import { CLAVES, SEMITONS, grauDe, nome, ondeFica } from '../musica/teoria';
import { Botao, CERTO, Glifo, Pauta, Redondo, desenhoFormula } from '../ui';

export function Rodada() {
  const q = useJogo((s) => s.perguntas[s.i]), i = useJogo((s) => s.i), fase = useJogo((s) => s.fase), pouco = useJogo((s) => s.correndo && s.segundos <= 3);
  useEffect(() => quandoTerminar((d) => vai(d === 'fim' ? 'resultado' : 'semvidas', true)), []);
  useEffect(() => {
    const some = () => { if (document.hidden && useJogo.getState().fase === 'pergunta') pausa(); };
    const tecla = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const k = e.key.toLowerCase(), s = useJogo.getState(), x = s.perguntas[s.i], n = '1234567'.indexOf(k);
      if (k === 'escape') return s.fase === 'pausa' ? continua() : pausa();
      if (s.fase !== 'pergunta' || k.length > 1) return;
      if (x.tipo !== 'n') { if (n >= 0 && n < 4) responde(x.opcoes[n]); return; }
      const j = n >= 0 ? n : 'cdefgab'.indexOf(k);
      if (j >= 0) responde(SEMITONS[j] + (e.shiftKey && j !== 2 && j !== 6 && s.perguntas.some((y) => y.tipo === 'n' && y.ac) ? 1 : 0));
    };
    document.addEventListener('visibilitychange', some); addEventListener('keydown', tecla);
    // sair pelo botão voltar pausa: se a pessoa avançar de novo, a rodada continua de onde estava
    return () => { document.removeEventListener('visibilitychange', some); removeEventListener('keydown', tecla); const s = useJogo.getState(); if (s.fase === 'pergunta' && s.acertos.length) pausa(); };
  }, []);
  useEffect(() => useJogo.subscribe((s, a) => { if (s.acertos.length > a.acertos.length && useProgresso.getState().aj.vibrar) navigator.vibrate?.(s.acertos[s.acertos.length - 1] ? 15 : [40, 40, 40]); }), []);
  if (fase === 'pausa') return <Pausa />;
  return (
    <div className={`jogo ${pouco ? 'pouco' : ''}`}>
      <Cabecalho />
      {q.tipo === 'n' ? <><BarraTempo /><Palco key={i} /><Painel /><Teclado /></> : <><Painel /><BarraTempo /><Palco key={i} /><Opcoes q={q} /></>}
    </div>
  );
}
function Cabecalho() {
  const feitas = useJogo((s) => s.acertos.length), n = useJogo((s) => s.perguntas.length), i = useJogo((s) => s.i), vidas = useJogo((s) => s.vidas), mudo = useJogo((s) => s.mudo), rev = useJogo((s) => s.origem?.de === 'revisao');
  return (
    <header className="w"><Redondo icone="pausa" rotulo="Pausar" onClick={pausa} />
      <div className="pro" role="img" aria-label={`Pergunta ${i + 1} de ${n}`}><div style={{ width: `${feitas / n * 100}%` }} /></div>
      {rev ? null : <div className="vid" role="img" aria-label={`${vidas} de 3 vidas`}>{[0, 1, 2].map((k) => <span key={k} className={k < vidas ? 'c' : ''} />)}</div>}
      <Redondo icone={mudo ? 'mudo' : 'som'} rotulo={mudo ? 'Ligar o som' : 'Silenciar'} onClick={trocaMudo} /></header>
  );
}
/** Uma animação por pergunta, feita pelo navegador: o React não redesenha nada enquanto ela corre. */
const BarraTempo = memo(function BarraTempo() {
  const T = useJogo((s) => (s.origem ? tempoDe(s.origem, s.perguntas[s.i]) : 0)), corre = useJogo((s) => s.correndo), resta = useJogo((s) => s.restaMs), ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const de = `scaleX(${resta / (T * 1000)})`;
    el.style.transform = de;
    if (!corre) return;
    const a = el.animate([{ transform: de }, { transform: 'scaleX(0)' }], { duration: resta, fill: 'forwards' });
    return () => a.cancel();
  }, [T, corre, resta]);
  return T ? <div className="rel"><div ref={ref} /></div> : null;
});
const Palco = memo(function Palco() {
  const q = useJogo((s) => s.perguntas[s.i]), ps = useJogo((s) => s.perguntas), r = useJogo((s) => s.resposta), feita = r != null, sinal = feita ? CERTO : undefined;
  const [lo, hi] = useMemo(() => { const p = ps.flatMap((x) => (x.tipo === 'n' ? [x.p] : [])); return [Math.min(-5, ...p) - 1, Math.max(11, ...p) + 1]; }, [ps]);
  const notas = useMemo((): NotaPauta[] | undefined => (q.tipo === 'n' ? [{ p: q.p, ac: q.ac, x: 206, d: 'q', cor: feita ? CERTO : undefined }] : undefined), [q, feita]);
  const ritmo = useMemo(() => (q.tipo === 'c' && q.ritmo ? espalhaRitmo(q.ritmo) : null), [q]);
  return (
    <div className="pauta">
      {q.tipo === 'n' ? <Pauta s={20} clave={q.clave} lo={lo} hi={hi} notas={notas} vivas estado={feita ? (r === q.certa ? 'sim' : 'nao') : undefined} alt={`Clave de ${CLAVES[q.clave].nome}, uma nota na pauta`} />
        : q.tipo === 't' ? <Pauta s={22} clave={q.clave} armadura={q.n} alt={q.alt} />
          : q.tipo === 'c' ? <Pauta s={17} clave="sol" {...ritmo!} barra interroga={!feita} formula={feita ? q.certa : undefined} corSinal={sinal} alt="Um compasso sem a fórmula escrita" />
            : <Pauta s={20} clave="sol" formula={q.formula} corSinal={sinal} alt={`Fórmula ${falaFormula(q.formula)}`} />}
    </div>
  );
});
function textos(q: Pergunta, r: Resposta | null, i: number, T: number, acidentes: boolean): [string, string] {
  const { posicao, inst, letras } = useProgresso.getState().aj;
  if (r == null) {
    const espera = T && !i ? ' O relógio começa na próxima.' : '';
    if (q.tipo === 'n') return ['Que nota é esta?', T && !i ? `A primeira é sem pressa. Depois, ${T} s por nota.` : acidentes ? 'As teclas pretas também valem.' : 'Toque a tecla com o nome dela.'];
    if (q.tipo === 't') return ['Que tonalidade maior é esta?', `Leia só a armadura de clave.${espera}`];
    return [{ c: 'Qual fórmula cabe neste compasso?', l: 'O que cabe em cada compasso?', s: 'Este símbolo vale qual fórmula?' }[q.tipo], { c: 'Some as figuras e repare nos grupos.', l: 'Em cima: quantas. Embaixo: qual figura.', s: 'Ele é um atalho para dois números.' }[q.tipo] + espera];
  }
  return [r === q.certa ? `Isso, ${q.rotulo}!` : r === TEMPO ? 'Acabou o tempo' : `Era ${q.rotulo}`,
    (r === TEMPO ? `Era ${q.rotulo}. ` : '') + (q.tipo === 'n' ? (posicao ? ondeFica(inst ?? 'violino', grauDe(q.clave, q.p), q.ac, letras) : '') : q.explica)];
}
function Painel() {
  const s = useJogo(), q = s.perguntas[s.i], T = tempoDe(s.origem!, q), feita = s.resposta != null, [titulo, apoio] = textos(q, s.resposta, s.i, T, s.perguntas.some((x) => x.tipo === 'n' && x.ac !== 0));
  return (
    <div className="w pan">
      <div key={`${s.i}${feita}`} className="mostra" aria-live="polite"><div className="lin" style={{ alignItems: 'baseline' }}><h1>{titulo}</h1>{T && !feita ? <span className="seg" role="timer" aria-live="off">{s.segundos} s</span> : null}</div>{apoio ? <p style={{ color: 'var(--cl)' }}>{apoio}</p> : null}</div>
      {feita ? <div style={{ display: 'flex', alignItems: 'center', gap: 16, paddingTop: 6 }}><Botao auto onClick={proxima}>{!s.vidas || s.i === s.perguntas.length - 1 ? 'Ver resultado' : 'Próxima'}</Botao><strong style={{ color: 'var(--am)' }}>{s.ganho ? `+${s.ganho} pontos${s.ganhoBonus ? `, ${s.ganhoBonus} pela rapidez` : ''}` : ''}</strong></div> : null}
    </div>
  );
}
const PRETAS = [[1, 1, 'Dó', 'Ré'], [2, 3, 'Ré', 'Mi'], [4, 6, 'Fá', 'Sol'], [5, 8, 'Sol', 'Lá'], [6, 10, 'Lá', 'Si']] as const;
/** Responde no encostar do dedo; o clique cobre teclado e leitor de tela. */
const toque = (v: Resposta) => ({ onPointerDown: () => responde(v), onClick: (e: React.MouseEvent) => { if (e.detail === 0) responde(v); } });
const Teclado = memo(function Teclado() {
  const r = useJogo((s) => s.resposta), certa = useJogo((s) => s.perguntas[s.i].certa), acidentes = useJogo((s) => s.perguntas.some((x) => x.tipo === 'n' && x.ac !== 0)), letras = useProgresso((s) => s.aj.letras);
  const marca = (v: number) => (r == null ? '' : v === certa ? 'certo' : v === r ? 'errado' : '');
  return (
    <div className="tec"><div>
      {SEMITONS.map((v, j) => <button key={v} className={`br ${marca(v)}`} {...toque(v)}>{nomeTecla(j, letras)}</button>)}
      {PRETAS.map(([k, v, a, b]) => <button key={v} className={`pr ${marca(v)}`} disabled={!acidentes} style={{ left: `${k / 7 * 100}%` }} aria-label={`${nome(a, letras)} sustenido ou ${nome(b, letras)} bemol`} {...toque(v)} />)}
    </div></div>
  );
});
function Opcoes({ q }: { q: Exclude<Pergunta, { tipo: 'n' }> }) {
  const r = useJogo((s) => s.resposta), formula = q.tipo === 'c' || q.tipo === 's';
  return (
    <div className="ops"><div className="w">{q.opcoes.map((o) => (
      <button key={o} className={`op ${formula ? 'fo' : ''} ${r == null ? '' : o === q.certa ? 'certo' : o === r ? 'errado' : ''}`} aria-label={formula ? falaFormula(o) : undefined} {...toque(o)}>{formula ? <Glifo d={desenhoFormula(o, 45, 46, 18, 1.5)} w={90} h={92} /> : o}</button>
    ))}</div></div>
  );
}
function Pausa() {
  const o = useJogo((s) => s.origem)!, seg = useJogo((s) => (s.antesDaPausa === 'pergunta' && s.restaMs ? Math.ceil(s.restaMs / 1000) : 0));
  return (
    <div className="cheia" style={{ justifyContent: 'center' }}><div className="w">
      <h1 style={{ fontSize: 46, fontWeight: 900 }}>Pausa</h1><p style={{ margin: '10px 0 26px', fontSize: 18, color: 'var(--cl)' }}>{seg ? `O relógio parou em ${seg} s. A pergunta fica escondida até você voltar.` : 'Volte quando quiser.'}</p>
      <div className="col"><Botao auto onClick={continua}>Continuar</Botao>{o.de === 'trilha' ? <Botao leve onClick={() => { abandona(); abreLicao(o.u, o.l, true, true); }}>Rever a aula</Botao> : null}<Botao leve onClick={() => comeca(o)}>Recomeçar a rodada</Botao><Botao leve onClick={() => { abandona(); vai(o.de === 'treino' ? 'treino' : 'jogar', true); }}>Sair</Botao></div>
    </div></div>
  );
}
