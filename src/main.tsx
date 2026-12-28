import '@fontsource/gabarito/latin-500.css';
import '@fontsource/gabarito/latin-600.css';
import '@fontsource/gabarito/latin-700.css';
import '@fontsource/gabarito/latin-800.css';
import '@fontsource/gabarito/latin-900.css';
import './estilo.css';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BaixarProvider } from './Baixar';
import { Andamento } from './secoes/Andamento';
import { Claves } from './secoes/Claves';
import { Final, Perguntas, Revisao } from './secoes/Finais';
import { Hero } from './secoes/Hero';
import { Instrumentos } from './secoes/Instrumentos';

createRoot(document.getElementById('root')!).render(
  <StrictMode><BaixarProvider><Hero /><Claves /><Andamento /><Instrumentos /><Revisao /><Perguntas /><Final /></BaixarProvider></StrictMode>,
);
