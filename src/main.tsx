import '@fontsource/gabarito/latin-500.css';
import '@fontsource/gabarito/latin-600.css';
import '@fontsource/gabarito/latin-700.css';
import '@fontsource/gabarito/latin-800.css';
import '@fontsource/gabarito/latin-900.css';
import './estilo.css';
import { StrictMode, Suspense, lazy } from 'react';
import { createRoot } from 'react-dom/client';
import { BaixarProvider } from './Baixar';
import { ehTela, useHash } from './rotas';
import { Andamento } from './secoes/Andamento';
import { Claves } from './secoes/Claves';
import { Final, Perguntas, Revisao } from './secoes/Finais';
import { Hero } from './secoes/Hero';
import { Instrumentos } from './secoes/Instrumentos';

/** O jogo só é baixado quando alguém resolve jogar. */
const Jogo = lazy(() => import('./jogo/Jogo'));
const Site = () => <div className="site"><BaixarProvider><Hero /><Claves /><Andamento /><Instrumentos /><Revisao /><Perguntas /><Final /></BaixarProvider></div>;
function Raiz() {
  const h = useHash();
  return ehTela(h) ? <Suspense fallback={<div style={{ minHeight: '100dvh', background: '#4B0F2E' }} />}><Jogo tela={h} /></Suspense> : <Site />;
}
createRoot(document.getElementById('root')!).render(<StrictMode><Raiz /></StrictMode>);
