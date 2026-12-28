/** Síntese aditiva em PCM: cada trecho vira um único WAV, então o ritmo sai exato em qualquer aparelho. */
import type { Som } from '../musica/perguntas';
import type { Timbre } from '../musica/teoria';

export const TAXA = 22050;
const TABELA = 1024;
const HARMONICOS: Record<Timbre, number[]> = {
  arco: [1, 0.62, 0.48, 0.3, 0.22, 0.14, 0.09, 0.05],
  piano: [1, 0.5, 0.22, 0.14, 0.08, 0.05],
  flauta: [1, 0.24, 0.08, 0.03],
  metal: [0.7, 1, 0.9, 0.7, 0.5, 0.36, 0.25, 0.16, 0.1],
  palheta: [0.5, 1, 0.85, 0.4, 0.45, 0.25, 0.12, 0.08],
};
const tabelas = new Map<string, Float32Array>();
/** Um ciclo da onda, sem harmônicos acima da metade da taxa (evita chiado nos agudos). */
function onda(timbre: Timbre, freq: number): Float32Array {
  const hs = HARMONICOS[timbre], cabem = Math.max(1, Math.min(hs.length, Math.floor(TAXA * 0.45 / freq)));
  const k = `${timbre}${cabem}`, pronta = tabelas.get(k);
  if (pronta) return pronta;
  const t = new Float32Array(TABELA + 1);
  let pico = 0;
  for (let i = 0; i <= TABELA; i++) {
    let v = 0;
    for (let h = 0; h < cabem; h++) v += hs[h] * Math.sin(2 * Math.PI * (h + 1) * i / TABELA);
    t[i] = v; pico = Math.max(pico, Math.abs(v));
  }
  for (let i = 0; i <= TABELA; i++) t[i] /= pico;
  tabelas.set(k, t);
  return t;
}

export function sintetiza(notas: Som[], timbre: Timbre, transpoe = 0): Uint8Array<ArrayBuffer> {
  const cauda = timbre === 'piano' ? 0.45 : 0.08;
  const total = Math.ceil((notas.reduce((a, n) => Math.max(a, n.t + n.d), 0) + cauda) * TAXA);
  const mix = new Float32Array(total);
  for (const n of notas) {
    const freq = 440 * 2 ** ((n.m + transpoe - 69) / 12), tab = onda(timbre, freq), passo = freq * TABELA / TAXA;
    const ini = Math.floor(n.t * TAXA), dur = n.d * TAXA, fim = Math.min(total - ini, Math.floor(dur + cauda * TAXA));
    const ataque = (timbre === 'piano' ? 0.006 : Math.min(0.06, n.d / 4)) * TAXA, soltura = Math.min(0.12 * TAXA, dur * 0.35), forca = (n.f ?? 1) * 0.6;
    const vibra = timbre !== 'piano' && n.d > 0.6, queda = Math.log(0.004) / (dur + cauda * TAXA);
    let fase = 0;
    for (let i = 0; i < fim; i++) {
      let env = i < ataque ? i / ataque : 1;
      if (timbre === 'piano') env *= Math.exp(queda * i);
      else if (i > dur - soltura) env *= Math.max(0, (dur - i) / soltura);
      const j = fase | 0, resto = fase - j;
      mix[ini + i] += (tab[j] + (tab[j + 1] - tab[j]) * resto) * env * forca;
      fase += vibra ? passo * (1 + 0.006 * Math.min(1, i / (0.4 * TAXA)) * Math.sin(2 * Math.PI * 5.5 * i / TAXA)) : passo;
      if (fase >= TABELA) fase -= TABELA;
    }
  }
  return wav(mix);
}

/** Estalo de madeira do relógio. */
export function tique(agudo: boolean): Uint8Array<ArrayBuffer> {
  const mix = new Float32Array(Math.floor(TAXA * 0.05)), a = agudo ? 1900 : 1400, b = agudo ? 1100 : 800;
  let fase = 0;
  for (let i = 0; i < mix.length; i++) {
    const t = i / TAXA;
    fase += 2 * Math.PI * (a + (b - a) * Math.min(1, t / 0.03)) / TAXA;
    mix[i] = (Math.sin(fase) + 0.33 * Math.sin(3 * fase)) * Math.exp(-t * 110) * 0.6;
  }
  return wav(mix);
}

function wav(mix: Float32Array): Uint8Array<ArrayBuffer> {
  let pico = 0.75; // só reduz se o acorde estourar
  for (let i = 0; i < mix.length; i++) { const v = Math.abs(mix[i]); if (v > pico) pico = v; }
  const buf = new ArrayBuffer(44 + mix.length * 2), v = new DataView(buf), g = 0.75 / pico;
  const txt = (o: number, s: string) => { for (let i = 0; i < s.length; i++) v.setUint8(o + i, s.charCodeAt(i)); };
  txt(0, 'RIFF'); v.setUint32(4, 36 + mix.length * 2, true); txt(8, 'WAVEfmt '); v.setUint32(16, 16, true);
  v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, TAXA, true); v.setUint32(28, TAXA * 2, true);
  v.setUint16(32, 2, true); v.setUint16(34, 16, true); txt(36, 'data'); v.setUint32(40, mix.length * 2, true);
  const pcm = new Int16Array(buf, 44);
  for (let i = 0; i < mix.length; i++) pcm[i] = mix[i] * g * 32767;
  return new Uint8Array(buf);
}
