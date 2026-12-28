import { useEffect, useMemo, useRef, useState } from 'react';
import { abreLicao, joga, vai } from '../estado/navega';
import { useProgresso } from '../estado/progresso';
import { errosDaRodada, origemRevisao, tocaSe, useJogo } from '../estado/rodada';
import { NIVEIS, UNIDADES, somDaRodada, type Origem } from '../musica/perguntas';
import { RodadaPauta } from '../RodadaPauta';
import { cala } from '../som/tocador';
import { Botao, Faixa } from '../ui';

const volta = (o: Origem) => vai(o.de === 'treino' ? 'treino' : 'jogar', true);
export function Resultado() {
  const [s] = useState(useJogo.getState), trilha = useProgresso((x) => x.trilha), [pula, poe] = useState<number>(), ts = useRef<number[]>([]), melodia = useMemo(() => somDaRodada(s.perguntas), [s]);
  const para = () => { ts.current.forEach(clearTimeout); ts.current = []; };
  useEffect(() => () => { para(); cala(); }, []);
  const o = s.origem!, n = s.perguntas.length, certas = s.acertos.filter(Boolean).length, erros = errosDaRodada(), media = s.tempos.reduce((a, b) => a + b, 0) / s.tempos.length / 1000;
  const onde = o.de === 'revisao' ? 'Revisão dos erros.' : o.de === 'trilha' ? `${UNIDADES[o.u]}, lição ${o.l + 1}.` : `Treino livre, em ${NIVEIS[o.nivel]}.`;
  const recado = o.de === 'trilha' ? (s.liberou ? (o.l === 4 ? 'Unidade completa!' : 'A próxima lição está liberada.') : s.passou ? 'Lição que você já tinha vencido.' : `Com ${Math.ceil(n * 0.7)} de ${n} a próxima lição abre.`) : erros.length ? 'Os erros entram na sua revisão.' : 'Nenhum erro nesta rodada.';
  const ouve = () => { para(); poe(undefined); if (tocaSe(melodia.som)) melodia.inicios.forEach((t, i) => ts.current.push(window.setTimeout(() => poe(i), t * 1000))); };
  return (
    <div className="cheia">
      <Faixa fundo="var(--am)" titulo={`${certas} de ${n} ${s.perguntas.every((q) => q.tipo === 'n') ? 'notas' : 'respostas'} certas`}>{onde} {recado}</Faixa>
      <RodadaPauta ps={s.perguntas} acertos={s.acertos} pulando={pula} />
      <div className="w fund">
        <div className="num"><div><strong>+{s.pontos}</strong>pontos{s.bonus ? `, ${s.bonus} pela rapidez` : ''}</div><div><strong>{s.melhor}</strong>seguidas</div><div><strong>{media.toFixed(1).replace('.', ',')} s</strong>por resposta</div></div>
        <div className="col">
          {o.de === 'trilha' && o.l < 4 && trilha[o.u] > o.l ? <Botao onClick={() => abreLicao(o.u, o.l + 1, true)}>Próxima lição</Botao> : o.de === 'revisao' ? <Botao onClick={() => vai('jogar', true)}>Voltar à trilha</Botao> : <Botao onClick={() => joga(o, true)}>Jogar de novo</Botao>}
          {erros.length && o.de !== 'revisao' ? <Botao leve onClick={() => joga(origemRevisao(erros), true)}>Rever os erros desta rodada</Botao> : null}
          <Botao leve onClick={ouve}>Ouvir a rodada</Botao>{o.de === 'revisao' ? null : <Botao leve onClick={() => volta(o)}>Voltar</Botao>}
        </div>
      </div>
    </div>
  );
}
export function SemVidas() {
  const [s] = useState(useJogo.getState), o = s.origem!, errados = useMemo(() => s.perguntas.filter((_, i) => s.acertos[i] === false), [s]), marcas = useMemo(() => errados.map(() => false), [errados]);
  return (
    <div className="cheia">
      <Faixa fundo="var(--co)" titulo="Acabaram as vidas">Você chegou até a pergunta {s.i + 1} de {s.perguntas.length}.</Faixa><RodadaPauta ps={errados} acertos={marcas} />
      <div className="w fund"><p>{s.pontos ? `Os ${s.pontos} pontos que você fez continuam valendo. ` : ''}Rever os erros agora, sem relógio, ajuda mais do que repetir correndo.</p>
        <div className="col"><Botao onClick={() => joga(origemRevisao(errosDaRodada()), true)}>Rever estes erros</Botao><Botao leve onClick={() => joga(o, true)}>Tentar de novo</Botao>{o.de === 'trilha' ? <Botao leve onClick={() => abreLicao(o.u, o.l, true, true)}>Rever a aula</Botao> : null}<Botao leve onClick={() => volta(o)}>Voltar</Botao></div></div>
    </div>
  );
}
