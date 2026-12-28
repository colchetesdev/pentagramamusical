import './jogo.css';
import { useEffect, useMemo, type ComponentType } from 'react';
import { licao, vai, type Tela } from './estado/navega';
import { useProgresso } from './estado/progresso';
import { useJogo } from './estado/rodada';
import { Resultado, SemVidas } from './telas/Fim';
import { Ajustes, Progresso } from './telas/Perfil';
import { Aula, Instrumento, Revisao, Treino } from './telas/Preparo';
import { Rodada } from './telas/Rodada';
import { Trilha } from './telas/Trilha';

const COMPONENTE: Record<Tela, ComponentType> = { jogar: Trilha, treino: Treino, progresso: Progresso, ajustes: Ajustes, instrumento: Instrumento, aula: Aula, rodada: Rodada, resultado: Resultado, semvidas: SemVidas, revisao: Revisao };
export default function Jogo({ tela }: { tela: Tela }) {
  const inst = useProgresso((s) => s.aj.inst);
  // Telas que dependem de uma partida não abrem sozinhas (link salvo, página recarregada).
  // Vale só na chegada: começar outra rodada no resultado não pode mandar a pessoa embora.
  const pode = useMemo(() => {
    const s = useJogo.getState();
    return tela === 'aula' ? !!licao : tela === 'rodada' ? s.perguntas.length > 0 : tela === 'resultado' || tela === 'semvidas' ? s.acertos.length > 0 : true;
  }, [tela]);
  const mostra: Tela = inst ? (pode ? tela : 'jogar') : 'instrumento';
  useEffect(() => { if (mostra !== tela) vai(mostra, true); }, [mostra, tela]);
  useEffect(() => { document.body.style.background = '#4B0F2E'; return () => { document.body.style.background = ''; }; }, []);
  useEffect(() => { scrollTo({ top: 0, behavior: 'instant' }); }, [mostra]);
  const T = COMPONENTE[mostra];
  return <div className="pg"><T /></div>;
}
