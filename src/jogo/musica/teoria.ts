/** Regras musicais puras: nomes, alturas, claves, instrumentos e posições. */
export type Clave = 'sol' | 'do' | 'fa';
export type Acidente = -1 | 0 | 1;
export type Timbre = 'arco' | 'piano' | 'flauta' | 'metal' | 'palheta';

export const NOMES = ['Dó', 'Ré', 'Mi', 'Fá', 'Sol', 'Lá', 'Si'] as const;
export const LETRAS = ['C', 'D', 'E', 'F', 'G', 'A', 'B'] as const;
/** Semitons de cada nota natural a partir do Dó. */
export const SEMITONS = [0, 2, 4, 5, 7, 9, 11] as const;

/** `base`: grau diatônico (oitava * 7 + nota) da 1ª linha. `linha`: degrau onde a clave se apoia. */
export const CLAVES: Record<Clave, { nome: string; base: number; linha: number; desloca: number; cor: string }> = {
  sol: { nome: 'Sol', base: 30, linha: 2, desloca: 0, cor: '#FFC53D' },
  do: { nome: 'Dó', base: 24, linha: 4, desloca: -1, cor: '#FF8A6B' },
  fa: { nome: 'Fá', base: 18, linha: 6, desloca: -2, cor: '#6CC5FF' },
};
export const LISTA_CLAVES: Clave[] = ['sol', 'do', 'fa'];

export type IdInstrumento = 'violino' | 'viola' | 'violoncelo' | 'piano' | 'flauta' | 'trompete' | 'trombone' | 'fagote';
type Instrumento = {
  nome: string; curto: string; claves: Clave[]; extensao: [number, number]; timbre: Timbre;
  cordas?: number[]; transpoe?: number; no: string; artigo: string;
};
export const INSTRUMENTOS: Record<IdInstrumento, Instrumento> = {
  violino: { nome: 'Violino', curto: 'Violino', claves: ['sol'], extensao: [25, 51], timbre: 'arco', cordas: [25, 29, 33, 37], no: 'No violino', artigo: 'o violino' },
  viola: { nome: 'Viola', curto: 'Viola', claves: ['do', 'sol'], extensao: [21, 44], timbre: 'arco', cordas: [21, 25, 29, 33], no: 'Na viola', artigo: 'a viola' },
  violoncelo: { nome: 'Violoncelo', curto: 'Violoncelo', claves: ['fa', 'sol'], extensao: [14, 42], timbre: 'arco', cordas: [14, 18, 22, 26], no: 'No violoncelo', artigo: 'o violoncelo' },
  piano: { nome: 'Piano', curto: 'Piano', claves: ['sol', 'fa'], extensao: [5, 56], timbre: 'piano', no: 'No piano', artigo: 'o piano' },
  flauta: { nome: 'Flauta', curto: 'Flauta', claves: ['sol'], extensao: [28, 49], timbre: 'flauta', no: 'Na flauta', artigo: 'a flauta' },
  trompete: { nome: 'Trompete em Si bemol', curto: 'Trompete', claves: ['sol'], extensao: [25, 42], timbre: 'metal', transpoe: -2, no: 'No trompete', artigo: 'o trompete' },
  trombone: { nome: 'Trombone', curto: 'Trombone', claves: ['fa'], extensao: [16, 34], timbre: 'metal', no: 'No trombone', artigo: 'o trombone' },
  fagote: { nome: 'Fagote', curto: 'Fagote', claves: ['fa'], extensao: [13, 35], timbre: 'palheta', no: 'No fagote', artigo: 'o fagote' },
};
export const LISTA_INSTRUMENTOS = Object.keys(INSTRUMENTOS) as IdInstrumento[];

const mod = (n: number, m: number) => ((n % m) + m) % m;
export const grauDe = (clave: Clave, degrau: number) => CLAVES[clave].base + degrau;
export const midi = (grau: number, ac = 0) => SEMITONS[mod(grau, 7)] + 12 * (Math.floor(grau / 7) + 1) + ac;

/** Troca o nome por letra quando a pessoa prefere C D E. */
export const nome = (s: string, letras: boolean) =>
  letras ? s.replace(/^(Dó|Ré|Mi|Fá|Sol|Lá|Si)(?=$|[ ,.])/, (m) => LETRAS[NOMES.indexOf(m as (typeof NOMES)[number])]) : s;
export const nomeGrau = (grau: number, letras: boolean) => nome(NOMES[mod(grau, 7)], letras);
export const nomeNota = (grau: number, ac: number, letras: boolean) =>
  nomeGrau(grau, letras) + (ac > 0 ? ' sustenido' : ac < 0 ? ' bemol' : '');

const TON_SUST = ['Dó', 'Sol', 'Ré', 'Lá', 'Mi', 'Si', 'Fá sustenido', 'Dó sustenido'];
const TON_BEM = ['Dó', 'Fá', 'Si bemol', 'Mi bemol', 'Lá bemol', 'Ré bemol', 'Sol bemol', 'Dó bemol'];
export const ORDEM_SUST = ['Fá', 'Dó', 'Sol', 'Ré', 'Lá', 'Mi', 'Si'];
/** `n`: positivo = sustenidos, negativo = bemóis. */
export const tonica = (n: number, letras: boolean) => nome(n < 0 ? TON_BEM[-n] : TON_SUST[n], letras);
export const tonalidade = (n: number, letras: boolean) => `${tonica(n, letras)} maior`;
export const midiTonica = (n: number) => { const pc = mod(n * 7, 12); return (pc > 7 ? 48 : 60) + pc; };

const PISTOS: Record<number, string> = {
  54: '1, 2 e 3', 55: '1 e 3', 56: '2 e 3', 57: '1 e 2', 58: '1', 59: '2', 60: '', 61: '1, 2 e 3', 62: '1 e 3', 63: '2 e 3',
  64: '1 e 2', 65: '1', 66: '2', 67: '', 68: '2 e 3', 69: '1 e 2', 70: '1', 71: '2', 72: '', 73: '1 e 2', 74: '1', 75: '2',
  76: '', 77: '1', 78: '2', 79: '', 80: '2 e 3', 81: '1 e 2', 82: '1', 83: '2', 84: '',
};
/** Posições da vara de Mi (40) a Fá (65). */
const VARA = [7, 6, 5, 4, 3, 2, 1, 7, 6, 5, 4, 3, 2, 1, 5, 4, 3, 2, 1, 4, 3, 2, 1, 3, 2, 1];

/** Onde a nota fica no instrumento, em uma frase. */
export function ondeFica(id: IdInstrumento, grau: number, ac: number, letras: boolean): string {
  const I = INSTRUMENTOS[id], m = midi(grau, ac);
  if (I.cordas) {
    let j = -1;
    I.cordas.forEach((c, i) => { if (midi(c) <= m) j = i; });
    if (j < 0) return `${I.no} esta nota fica abaixo da extensão.`;
    const solta = I.cordas[j], corda = `${I.no}: corda ${nomeGrau(solta, letras)}`, semi = m - midi(solta);
    if (!semi) return `${corda} solta.`;
    if (id === 'violoncelo') return semi > 6 ? `${corda}, em posição mais alta.` : `${corda}, ${[0, 1, 1, 2, 3, 4, 4][semi]}º dedo.`;
    const dedo = Math.max(1, grau - solta);
    return dedo > 4 ? `${corda}, com mudança de posição.` : `${corda}, ${dedo}º dedo.`;
  }
  if (id === 'trompete') {
    const v = PISTOS[m];
    if (v === undefined) return 'Fora da extensão usual do trompete.';
    return `${I.no}: ${v ? `${v.length > 1 ? 'pistos' : 'pisto'} ${v}` : 'sem apertar pistos'}.`;
  }
  if (id === 'trombone') { const p = VARA[m - 40]; return p ? `${I.no}: ${p}ª posição da vara.` : 'Fora da extensão usual do trombone.'; }
  if (id === 'piano') {
    const o = Math.floor(grau / 7) - 4, n = Math.abs(o), doCentral = `${nome('Dó', letras)} central`;
    return o ? `${I.no}: ${n} ${n > 1 ? 'oitavas' : 'oitava'} ${o > 0 ? 'acima' : 'abaixo'} da oitava do ${doCentral}.` : `${I.no}: na oitava do ${doCentral}.`;
  }
  if (grau < I.extensao[0] || grau > I.extensao[1]) return `${I.no} esta nota fica fora da extensão usual.`;
  const [medio, agudo] = id === 'flauta' ? [35, 42] : [24, 29];
  return `${I.no}: registro ${grau < medio ? 'grave' : grau < agudo ? 'médio' : 'agudo'}.`;
}

/** Descreve um degrau da pauta: "3ª linha", "2 linhas suplementares acima". */
export function lugarNaPauta(p: number): string {
  const n = p > 8 ? Math.floor((p - 8) / 2) : p < 0 ? Math.floor(-p / 2) : 0;
  if (n) return `${n} ${n > 1 ? 'linhas suplementares' : 'linha suplementar'} ${p > 8 ? 'acima' : 'abaixo'}`;
  return p > 8 ? 'logo acima da pauta' : p < 0 ? 'logo abaixo da pauta' : p % 2 ? `${(p + 1) / 2}º espaço` : `${p / 2 + 1}ª linha`;
}
