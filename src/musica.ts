export const NOTAS = ['Dó', 'Ré', 'Mi', 'Fá', 'Sol', 'Lá', 'Si'];
const SEMITONS = [0, 2, 4, 5, 7, 9, 11];
/** `grau` = oitava * 7 + nota. O Dó central é 28. */
export const midi = (grau: number) => SEMITONS[grau % 7] + 12 * (Math.floor(grau / 7) + 1);

let ac: AudioContext | undefined;
/** Toca uma nota curta de piano. Só chame dentro de um toque ou clique. */
export function toca(m: number, dur = 0.9) {
  try {
    ac ??= new AudioContext();
    if (ac.state !== 'running') void ac.resume();
    const t = ac.currentTime + 0.01, o = ac.createOscillator(), v = ac.createGain();
    o.setPeriodicWave(ac.createPeriodicWave(new Float32Array(7), new Float32Array([0, 1, 0.5, 0.22, 0.14, 0.08, 0.05])));
    o.frequency.value = 440 * 2 ** ((m - 69) / 12);
    v.gain.setValueAtTime(0.0001, t);
    v.gain.linearRampToValueAtTime(0.3, t + 0.008);
    v.gain.exponentialRampToValueAtTime(0.0008, t + dur);
    o.connect(v).connect(ac.destination);
    o.start(t); o.stop(t + dur + 0.05);
  } catch { /* sem áudio, o site continua */ }
}
/** Símbolos da fonte de notação. */
export const SIMBOLO = { sol: '\uE050', do: '\uE05C', fa: '\uE062', seminimaCima: '\uE1D5', seminimaBaixo: '\uE1D6' };
