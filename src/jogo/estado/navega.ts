/** As telas do jogo são endereços com #: o botão voltar do celular funciona sem esforço. */
import type { Origem, Unidade } from '../musica/perguntas';
import type { Tela } from '../../rotas';
import { useProgresso } from './progresso';
import { comeca } from './rodada';

export type { Tela };
export function vai(t: Tela, troca = false) { if (troca) location.replace(`#${t}`); else location.hash = t; }
export let licao: { u: Unidade; l: number } | null = null;
export function joga(o: Origem, troca = false) { comeca(o); vai('rodada', troca); }
export function abreLicao(u: Unidade, l: number, troca = false, revendo = false) {
  if (!revendo && useProgresso.getState().aulas[u + l]) return joga({ de: 'trilha', u, l }, troca);
  licao = { u, l };
  vai('aula', troca);
}
