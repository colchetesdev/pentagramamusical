/** Endereços com #: os do jogo abrem o jogo, o resto é a página de divulgação. */
import { useSyncExternalStore } from 'react';

export const TELAS = ['jogar', 'treino', 'progresso', 'ajustes', 'instrumento', 'aula', 'rodada', 'resultado', 'semvidas', 'revisao'] as const;
export type Tela = (typeof TELAS)[number];
const hash = () => location.hash.slice(1);
export const ehTela = (h: string): h is Tela => (TELAS as readonly string[]).includes(h);
export const useHash = () => useSyncExternalStore((f) => { addEventListener('hashchange', f); return () => removeEventListener('hashchange', f); }, hash);

