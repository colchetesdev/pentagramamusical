/** Mesma síntese do app, tocada com Web Audio. Cada trecho é gerado uma vez e reaproveitado. */
import { INSTRUMENTOS, type IdInstrumento } from '../musica/teoria';
import type { Som } from '../musica/perguntas';
import { TAXA, sintetiza, tique as onda } from './sintese';

let ac: AudioContext | undefined, atual: AudioBufferSourceNode | undefined;
const prontos = new Map<string, AudioBuffer>();
const ctx = () => { ac ??= new AudioContext(); if (ac.state !== 'running') void ac.resume(); return ac; };
function pega(nome: string, faz: () => Uint8Array<ArrayBuffer>): AudioBuffer {
  let b = prontos.get(nome);
  if (!b) {
    const pcm = new Int16Array(faz().buffer, 44);
    b = new AudioBuffer({ length: pcm.length, sampleRate: TAXA });
    const c = b.getChannelData(0);
    for (let i = 0; i < pcm.length; i++) c[i] = pcm[i] / 32768;
    if (prontos.size > 40) prontos.delete(prontos.keys().next().value!);
    prontos.set(nome, b);
  }
  return b;
}
const doSom = (som: Som[], inst: IdInstrumento) => {
  const I = INSTRUMENTOS[inst];
  return pega(`${I.timbre}${I.transpoe ?? 0}${som.map((s) => [s.m, s.t.toFixed(3), s.d.toFixed(3), s.f ?? 1].join()).join(';')}`, () => sintetiza(som, I.timbre, I.transpoe));
};
function solta(b: AudioBuffer, volume: number) {
  const a = ctx(), n = a.createBufferSource(), g = a.createGain();
  n.buffer = b; g.gain.value = volume; n.connect(g).connect(a.destination); n.start();
  return n;
}
export const prepara = (som: Som[], inst: IdInstrumento) => { try { doSom(som, inst); } catch { /* sem áudio */ } };
export function toca(som: Som[], inst: IdInstrumento, volume: number): boolean {
  cala();
  if (!volume || !som.length) return false;
  try { atual = solta(doSom(som, inst), volume); return true; } catch { return false; }
}
export function cala() { try { atual?.stop(); } catch { /* já parou */ } atual = undefined; }

const relogio = (a: boolean) => pega(`tique${a}`, () => onda(a)), aviso = () => pega('fim', () => sintetiza([{ m: 50, t: 0, d: 0.18 }, { m: 44, t: 0.2, d: 0.4 }], 'palheta'));
export const preparaRelogio = () => { try { relogio(true); relogio(false); aviso(); } catch { /* sem áudio */ } };
export const tique = (par: boolean, forte: boolean, volume: number) => { if (volume) try { solta(relogio(par), volume * (forte ? 0.7 : 0.3)); } catch { /* segue */ } };
export const tempoEsgotado = (volume: number) => { if (volume) try { solta(aviso(), volume); } catch { /* segue */ } };
