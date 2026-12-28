/** Regras de uma rodada: relógio, vidas, pontos e sequência. As telas só leem fatias daqui. */
import { create } from 'zustand';
import { TEMPO_NOTA, TEMPO_OPCAO, chavesDaRodada, montaPergunta, type Origem, type Pergunta } from '../musica/perguntas';
import { INSTRUMENTOS, LISTA_CLAVES } from '../musica/teoria';
import * as audio from '../som/tocador';
import { contaPerfeita, registra, useProgresso, venceLicao } from './progresso';

export type Resposta = number | string;
export const TEMPO = 'tempo';
export type Fase = 'pergunta' | 'respondida' | 'pausa';
export type Jogo = {
  origem: Origem | null; perguntas: Pergunta[]; i: number; fase: Fase; antesDaPausa: Fase; resposta: Resposta | null;
  vidas: number; pontos: number; bonus: number; ganho: number; ganhoBonus: number; seguidas: number; melhor: number;
  /** Segundos inteiros que faltam. A barra anima sozinha na thread de interface. */
  segundos: number; correndo: boolean; restaMs: number;
  acertos: boolean[]; tempos: number[]; mudo: boolean; passou: boolean; liberou: boolean;
};
const ZERO: Omit<Jogo, 'mudo'> = {
  origem: null, perguntas: [], i: 0, fase: 'pergunta', antesDaPausa: 'pergunta', resposta: null, vidas: 3, pontos: 0, bonus: 0, ganho: 0, ganhoBonus: 0,
  seguidas: 0, melhor: 0, segundos: 0, correndo: false, restaMs: 0, acertos: [], tempos: [], passou: false, liberou: false,
};
export const useJogo = create<Jogo>(() => ({ ...ZERO, mudo: false }));
const { getState: le, setState: poe } = useJogo;

let relogio: ReturnType<typeof setTimeout> | undefined, auto: ReturnType<typeof setTimeout> | undefined;
let fimEm = 0, abertaEm = 0, pausadaEm = 0;

const cfg = () => useProgresso.getState().aj;
const inst = () => cfg().inst ?? 'violino';
const volume = (liga: boolean) => (le().mudo || !liga ? 0 : cfg().volume);

export function tempoDe(o: Origem, q: Pergunta): number {
  const nota = q.tipo === 'n';
  if (o.de === 'revisao') return 0;
  if (o.de === 'treino') return (nota ? TEMPO_NOTA : TEMPO_OPCAO)[o.nivel];
  if (!cfg().tempo) return 0;
  return (nota ? [10, 8, 8, 7, 6] : [15, 15, 14, 13, 12])[o.l];
}
const T = () => { const s = le(); return s.origem ? tempoDe(s.origem, s.perguntas[s.i]) : 0; };

export function comeca(o: Origem) {
  para(); audio.cala();
  const aj = cfg(), { mem } = useProgresso.getState();
  const pausas = o.de === 'revisao' || (o.de === 'trilha' ? o.l === 4 : o.nivel > 2);
  const claves = o.de === 'treino' ? (o.nivel === 4 ? LISTA_CLAVES : o.claves) : INSTRUMENTOS[inst()].claves;
  const perguntas = chavesDaRodada(o, { inst: inst(), letras: aj.letras, tessitura: aj.tessitura, mem }).map((k) => montaPergunta(k, aj, claves, pausas));
  poe({ ...ZERO, origem: o, perguntas });
  if (volume(aj.tique)) audio.preparaRelogio();
  abre(0);
}
function abre(i: number) {
  const s = le(), t = tempoDe(s.origem!, s.perguntas[i]);
  poe({ i, fase: 'pergunta', resposta: null, ganho: 0, ganhoBonus: 0, segundos: t, restaMs: t * 1000, correndo: false });
  abertaEm = Date.now();
  if (volume(cfg().somNota)) { audio.prepara(s.perguntas[i].som, inst()); if (s.perguntas[i + 1]) audio.prepara(s.perguntas[i + 1].som, inst()); }
  if (i > 0 && t) liga(t * 1000); // a primeira é sem pressa
}
function liga(ms: number) {
  fimEm = Date.now() + ms;
  poe({ correndo: true, restaMs: ms, segundos: Math.ceil(ms / 1000) });
  let par = false;
  const bate = () => {
    const resta = fimEm - Date.now();
    if (resta <= 15) return responde(TEMPO);
    par = !par;
    audio.tique(par, resta <= 3050, volume(cfg().tique));
    const seg = Math.ceil(resta / 1000 - 0.02);
    if (seg !== le().segundos) poe({ segundos: seg });
    const passo = resta <= 3050 ? 500 : 1000, prox = resta % passo;
    relogio = setTimeout(bate, prox < 30 ? prox + passo : prox); // sempre mira a próxima batida exata
  };
  bate();
}
function para() { clearTimeout(relogio); clearTimeout(auto); }

export function responde(r: Resposta) {
  const s = le();
  if (s.fase !== 'pergunta' || !s.origem) return;
  const t = T(), agora = Date.now(), resta = s.correndo ? Math.max(0, fimEm - agora) : s.restaMs;
  para();
  const q = s.perguntas[s.i], certa = r === q.certa;
  const ganhoBonus = certa && t && s.i > 0 ? Math.round(resta / (t * 1000) * 10) : 0, ganho = certa ? 10 + ganhoBonus : 0, seguidas = certa ? s.seguidas + 1 : 0;
  const ms = Math.min(30000, agora - abertaEm);
  poe({
    fase: 'respondida', resposta: r, correndo: false, restaMs: r === TEMPO ? 0 : resta, ganho, ganhoBonus, seguidas, melhor: Math.max(s.melhor, seguidas),
    pontos: s.pontos + ganho, bonus: s.bonus + ganhoBonus, vidas: certa || s.origem.de === 'revisao' ? s.vidas : s.vidas - 1,
    acertos: [...s.acertos, certa], tempos: [...s.tempos, ms],
  });
  if (r === TEMPO) { audio.tempoEsgotado(volume(cfg().tique)); setTimeout(() => { if (le().i === s.i && le().resposta === TEMPO) audio.toca(q.som, inst(), volume(cfg().somNota)); }, 750); }
  else audio.toca(q.som, inst(), volume(cfg().somNota));
  registra({ chave: q.chave, certa, pontos: ganho });
  if (certa && cfg().avancar) auto = setTimeout(() => { if (le().fase === 'respondida') proxima(); }, 1300);
}
export type Destino = 'segue' | 'fim' | 'semvidas';
let aoTerminar: (d: Destino) => void = () => {};
export const quandoTerminar = (f: (d: Destino) => void) => { aoTerminar = f; return () => { aoTerminar = () => {}; }; };
export function proxima() {
  const s = le();
  if (s.fase !== 'respondida' || !s.origem) return;
  para(); audio.cala();
  if (s.vidas > 0 && s.i < s.perguntas.length - 1) return abre(s.i + 1);
  const certas = s.acertos.filter(Boolean).length, completa = s.vidas > 0, o = s.origem, passou = completa && certas >= Math.ceil(s.perguntas.length * 0.7);
  const liberou = passou && o.de === 'trilha' && venceLicao(o.u, o.l);
  if (completa && o.de === 'treino' && o.nivel === 4 && certas === s.perguntas.length) contaPerfeita();
  poe({ passou, liberou });
  aoTerminar(completa ? 'fim' : 'semvidas');
}
export function pausa() {
  const s = le();
  if (s.fase === 'pausa' || !s.origem) return;
  para(); audio.cala(); pausadaEm = Date.now();
  const resta = s.correndo ? Math.max(0, fimEm - pausadaEm) : s.restaMs;
  poe({ fase: 'pausa', antesDaPausa: s.fase, restaMs: resta, correndo: false });
}
export function continua() {
  const s = le();
  if (s.fase !== 'pausa') return;
  abertaEm += Date.now() - pausadaEm;
  poe({ fase: s.antesDaPausa });
  if (s.antesDaPausa === 'pergunta' && s.i > 0 && T()) liga(s.restaMs);
}
export function abandona() { para(); audio.cala(); }
export function trocaMudo() { poe((s) => ({ mudo: !s.mudo })); if (le().mudo) audio.cala(); }
export const tocaSe = (som: Parameters<typeof audio.toca>[0]) => audio.toca(som, inst(), volume(cfg().somNota));
export const errosDaRodada = () => { const s = le(); return [...new Set(s.perguntas.filter((_, i) => s.acertos[i] === false).map((q) => q.chave))]; };
export const origemRevisao = (chaves: string[]): Origem => ({ de: 'revisao', chaves: chaves.length < 4 ? [...chaves, ...[...chaves].reverse()] : chaves });
