import { useEffect, useMemo, useState } from 'react';
import { joga, licao, vai } from '../estado/navega';
import { ajusta, escolheInstrumento, useProgresso, viuAula } from '../estado/progresso';
import { origemRevisao, tocaSe } from '../estado/rodada';
import { aula } from '../musica/aulas';
import { DESCRICAO, NIVEIS, TEMPO_NOTA, TEMPO_OPCAO, UNIDADES, montaPergunta, paraRever, type Unidade } from '../musica/perguntas';
import { CLAVES, INSTRUMENTOS, LISTA_CLAVES, LISTA_INSTRUMENTOS, midi, type Clave } from '../musica/teoria';
import { RodadaPauta } from '../RodadaPauta';
import { cala, prepara, toca } from '../som/tocador';
import { Abas, Botao, Faixa, Glifo, Pauta, PilulasClave, Redondo, cor, desenhoFormula, glifo } from '../ui';

const CLAVE_Y = { sol: 78, do: 72, fa: 56 };
export function Instrumento() {
  const atual = useProgresso((s) => s.aj.inst), [id, poe] = useState(atual ?? 'violino');
  return (
    <div className="cheia">
      <div className="w" style={{ paddingBlock: '28px 16px' }}><h1>Qual é o seu instrumento?</h1><p style={{ marginTop: 8, color: 'var(--cl)' }}>Ele define as claves iniciais, o som e a dica de posição.</p></div>
      <div className="w ins">{LISTA_INSTRUMENTOS.map((k) => {
        const I = INSTRUMENTOS[k], c = I.claves[0];
        return <button key={k} aria-pressed={k === id} style={cor(CLAVES[c].cor)} onClick={() => { poe(k); toca([{ m: midi(I.cordas?.[2] ?? (c === 'fa' ? 22 : 33)), t: 0, d: 0.8 }], k, useProgresso.getState().aj.volume); }}><strong>{I.curto}</strong><small>{I.transpoe ? 'Si bemol. ' : ''}{I.claves.map((x) => CLAVES[x].nome).join(' e ')}</small><Glifo d={glifo(c, 16, CLAVE_Y[c], 16)} w={80} h={130} /></button>;
      })}</div>
      <div className="w" style={{ paddingBlock: '18px 24px' }}><Botao onClick={() => { escolheInstrumento(id); vai('jogar', true); }}>Continuar com {INSTRUMENTOS[id].curto.toLowerCase()}</Botao></div>
    </div>
  );
}
export function Aula() { return licao ? <Passos {...licao} /> : null; }
function Passos({ u, l }: { u: Unidade; l: number }) {
  const letras = useProgresso((s) => s.aj.letras), inst = useProgresso((s) => s.aj.inst)!, passos = useMemo(() => aula(u, l, letras), [u, l, letras]), [i, poe] = useState(0), x = passos[i], fim = i === passos.length - 1;
  useEffect(() => { if (x.som) prepara(x.som, inst); return cala; }, [x, inst]);
  const comeca = () => { viuAula(u + l); joga({ de: 'trilha', u, l }, true); };
  return (
    <div className="cheia aula">
      <header className="w lin" style={{ paddingBlock: 14 }}><Redondo icone="fecha" rotulo="Sair da aula" onClick={() => vai('jogar', true)} /><strong style={{ flex: 1, fontSize: 17 }}>{UNIDADES[u]}, lição {l + 1}</strong><span>{i + 1} de {passos.length}</span></header>
      <div className="pauta"><Pauta key={i} chave={i} s={x.pauta.barra ? 17 : 20} {...x.pauta} alt={x.titulo} vivas atraso={90} /></div>
      <div className="w" style={{ flex: 1, paddingBlock: 22, display: 'grid', gap: 10, alignContent: 'start' }}><h1>{x.titulo}</h1><p style={{ fontSize: 18, color: 'var(--cl)' }}>{x.texto}</p>{x.som ? <button onClick={() => tocaSe(x.som!)} style={{ justifySelf: 'start', minHeight: 44, borderRadius: 22, background: 'var(--v2)', padding: '0 22px' }}>Ouvir</button> : null}</div>
      <div className="w" style={{ paddingBlock: '0 24px', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}><Botao leve onClick={() => (i ? poe(i - 1) : comeca())}>{i ? 'Voltar' : 'Pular aula'}</Botao><Botao onClick={() => (fim ? comeca() : poe(i + 1))}>{fim ? 'Começar' : 'Continuar'}</Botao></div>
    </div>
  );
}
const JOGOS = [['Notas', glifo('seminimaCima', 23, 60, 12)], ['Compasso', desenhoFormula('C', 30, 38, 13)], ['Tonalidade', glifo('sustenido', 16, 40, 12) + glifo('bemol', 32, 40, 12)]];
export function Treino() {
  const t = useProgresso((s) => s.aj.treino), tess = useProgresso((s) => s.aj.tessitura), presto = t.nivel === 4, minha = !t.jogo && t.claves.some((c) => tess[c]), tempos = t.jogo ? TEMPO_OPCAO : TEMPO_NOTA;
  const clave = (c: Clave) => { if (presto) return; const claves = t.claves.includes(c) ? t.claves.filter((x) => x !== c) : LISTA_CLAVES.filter((x) => x === c || t.claves.includes(x)); if (claves.length) ajusta('treino', { ...t, claves }); };
  return (
    <>
      <div className="w" style={{ paddingBlock: '26px 18px', display: 'grid', gap: 14 }}>
        <h1>Treino livre</h1>
        <div className="pil jgs">{JOGOS.map(([n, d], i) => <button key={n} aria-pressed={t.jogo === i} style={cor('#FFC53D')} onClick={() => ajusta('treino', { ...t, jogo: i as 0 | 1 | 2 })}><Glifo d={d} w={60} h={72} />{n}</button>)}</div>
        {t.jogo === 1 ? null : <><h2>Claves na rodada</h2><PilulasClave ligadas={presto ? LISTA_CLAVES : t.claves} onClick={clave} /></>}
      </div>
      <main className="folha" style={{ paddingBottom: 14 }}><div className="w">
        <h2>Dificuldade</h2>{minha ? <p style={{ fontSize: 14, color: 'var(--sub)' }}>As notas seguem a tessitura que você escolheu nos Ajustes.</p> : null}
        {NIVEIS.map((n, i) => <button key={n} className="niv" aria-pressed={t.nivel === i} onClick={() => ajusta('treino', { ...t, nivel: i })}><i /><span><strong>{n}</strong><small>{minha && i < 3 ? 'Sua tessitura' : DESCRICAO[t.jogo][i]}</small></span><span>{tempos[i] ? `${tempos[i]} s` : 'Sem tempo'}</span></button>)}
        <div style={{ paddingTop: 16 }}><Botao onClick={() => joga({ de: 'treino', ...t })}>Começar em {NIVEIS[t.nivel]}</Botao></div>
      </div></main>
      <Abas atual="treino" />
    </>
  );
}
export function Revisao() {
  const mem = useProgresso((s) => s.mem), letras = useProgresso((s) => s.aj.letras), todas = useMemo(() => paraRever(mem), [mem]), oito = todas.slice(0, 8), n = todas.length;
  const ps = useMemo(() => todas.slice(0, 8).map((k) => montaPergunta(k, { letras }, ['sol'], true)), [todas, letras]);
  return (
    <div className="cheia">
      <Faixa fundo="var(--az)" titulo={n ? `${n} ${n > 1 ? 'itens' : 'item'} para rever` : 'Nada para rever'}>{n ? 'São os que você mais errou nas últimas vezes.' : 'Quando você errar algo, ele aparece aqui.'}</Faixa>
      {n ? <RodadaPauta ps={ps} /> : null}
      <div className="w fund">{n ? <p>Sem relógio e sem perder vidas. Um item sai da lista quando você acerta quatro das últimas cinco vezes.</p> : null}
        <div className="col">{n ? <Botao onClick={() => joga(origemRevisao(oito), true)}>Começar a revisão</Botao> : null}<Botao leve={n > 0} onClick={() => vai('jogar', true)}>{n ? 'Agora não' : 'Voltar à trilha'}</Botao></div></div>
    </div>
  );
}
