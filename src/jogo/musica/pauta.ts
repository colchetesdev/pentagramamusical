/** Geometria da pauta. Tudo vira uma string de Path por cor, para o SVG ter pouquíssimos nós. */
import { GLIFOS, type NomeGlifo } from './glifos';
import { CLAVES, type Clave } from './teoria';

export const LARGURA = 390;
export const X_FORMULA = 74;
export type Figura = 'w' | 'h' | 'q' | 'o' | 'f';
export type Pausa = 'H' | 'Q' | 'E';
export type NotaPauta = { p: number; x: number; d?: Figura; pausa?: Pausa; ac?: number; ponto?: boolean; cor?: string; rotulo?: string };
export type Feixe = { a: number; b: number };

const cache = new Map<string, string>();
const n2 = (v: number) => Math.round(v * 100) / 100;

export function glifo(g: NomeGlifo, x: number, y: number, s: number): string {
  const k = `${g}|${x}|${y}|${s}`;
  const pronto = cache.get(k);
  if (pronto) return pronto;
  const d = GLIFOS[g].d as readonly number[];
  let r = '';
  for (let i = 0; i < d.length;) {
    const c = d[i++];
    if (c === 3) { r += 'Z'; continue; }
    const pares = c === 2 ? 3 : 1;
    r += c === 0 ? 'M' : c === 1 ? 'L' : 'C';
    for (let j = 0; j < pares; j++) { r += `${j ? ' ' : ''}${n2(x + d[i] * s)} ${n2(y + d[i + 1] * s)}`; i += 2; }
  }
  if (cache.size > 600) cache.clear();
  cache.set(k, r);
  return r;
}
/** Mesmo sentido de giro dos glifos: se fosse o contrário, um recortaria o outro ao se cruzarem. */
export const ret = (x: number, y: number, w: number, h: number) => `M${n2(x)} ${n2(y)}v${n2(h)}h${n2(w)}v${n2(-h)}Z`;

export type Geometria = { s: number; altura: number; y: (p: number) => number };
/** Reserva espaço do degrau `lo` ao `hi`. */
export function geometria(s: number, lo: number, hi: number, rotulos = false): Geometria {
  const y0 = (hi + 1) * s / 2 + s * 0.6;
  return { s, altura: y0 - lo * s / 2 + s * 0.8 + (rotulos ? 36 : 0), y: (p) => y0 - p * s / 2 };
}

export function linhas(g: Geometria): string {
  let r = '';
  for (let i = 0; i < 5; i++) r += ret(-1500, g.y(i * 2) - 0.75, 3400, 1.5);
  return r;
}
export const desenhoClave = (g: Geometria, c: Clave, x = 16) => glifo(c, x, g.y(CLAVES[c].linha), g.s);

const POS_SUST = [8, 5, 9, 6, 3, 7, 4], POS_BEM = [4, 7, 3, 6, 2, 5, 1];
export function desenhoArmadura(g: Geometria, c: Clave, n: number): string {
  let r = '';
  for (let i = 0; i < Math.abs(n); i++)
    r += glifo(n > 0 ? 'sustenido' : 'bemol', 16 + g.s * 3.4 + i * g.s * 1.08, g.y((n > 0 ? POS_SUST : POS_BEM)[i] + CLAVES[c].desloca), g.s);
  return r;
}

const numero = (t: string, cx: number, y: number, s: number) => {
  const ds = [...t].map((c) => `n${c}` as NomeGlifo), w = ds.reduce((a, d) => a + GLIFOS[d].a * s, 0);
  let x = cx - w / 2, r = '';
  for (const d of ds) { r += glifo(d, n2(x), y, s); x += GLIFOS[d].a * s; }
  return r;
};
/** Fórmula de compasso centrada em `cx`; `folga` separa os números fora da pauta. */
export function desenhoFormula(f: string, cx: number, yMeio: number, s: number, folga = 0): string {
  if (f === 'C' || f === 'X') { const k = f === 'C' ? 'comum' : 'cortado'; return glifo(k, n2(cx - GLIFOS[k].a * s / 2), yMeio, s); }
  const [a, b] = f.split('/');
  return numero(a, cx, yMeio - s - folga, s) + numero(b, cx, yMeio + s + folga, s);
}

/** Desenho de uma nota com a cabeça em (x, y). Em (0, 0), serve para animar cada nota em separado. */
export function desenhoNota(m: NotaPauta, s: number, x = 0, y = 0): string {
  if (m.pausa) return glifo(m.pausa === 'Q' ? 'pausaSeminima' : m.pausa === 'H' ? 'pausaMinima' : 'pausaColcheia', x, y + (m.p - 4) * s / 2, s);
  let r = '';
  const larg = m.d === 'w' ? 2.5 : 2;
  for (let p = 10; p <= m.p; p += 2) r += ret(x - s * 0.4, y + (m.p - p) * s / 2 - 1, s * larg, 2);
  for (let p = -2; p >= m.p; p -= 2) r += ret(x - s * 0.4, y + (m.p - p) * s / 2 - 1, s * larg, 2);
  if (m.ac) r += glifo(m.ac > 0 ? 'sustenido' : 'bemol', n2(x - s * (m.p > 9 || m.p < -1 ? 1.75 : 1.35)), y, s);
  const cima = m.p < 4;
  if (m.d === 'f') r += glifo('cabeca', x, y, s) + ret(x + 1.06 * s, y - 3.5 * s, 0.12 * s, 3.4 * s);
  else if (m.d === 'w') r += glifo('semibreve', x, y, s);
  else {
    const tipo = m.d === 'h' ? 'minima' : m.d === 'o' ? 'colcheia' : 'seminima';
    r += glifo(`${tipo}${cima ? 'Cima' : 'Baixo'}` as NomeGlifo, x, y, s);
  }
  if (m.ponto) r += glifo('ponto', n2(x + 1.55 * s), y, s);
  return r;
}
export const desenhoFeixes = (g: Geometria, fs: Feixe[]) =>
  fs.map((f) => ret(f.a + 1.06 * g.s, g.y(3) - 3.5 * g.s, f.b - f.a + 0.12 * g.s, 0.5 * g.s)).join('');

/** Duração de cada símbolo, em colcheias. Maiúsculas são pausas; `g` e `j` são pontuadas. */
export const DURACAO: Record<string, number> = { w: 8, g: 6, h: 4, H: 4, j: 3, q: 2, Q: 2, f: 1, E: 1 };
export const ehPausa = (c: string) => c === 'Q' || c === 'H' || c === 'E';

/** Espalha um ritmo ("q ff q") pela pauta e junta colcheias seguidas do mesmo grupo. */
export function espalhaRitmo(r: string, ini = 128, fim = 366): { notas: NotaPauta[]; feixes: Feixe[] } {
  const grupos = r.split(' '), simbolos = [...r.replace(/ /g, '')];
  const pesos = simbolos.map((t) => DURACAO[t] ** 0.65), soma = pesos.reduce((a, b) => a + b, 0);
  let x = ini, k = 0;
  const xs = pesos.map((w) => { const v = x; x += w / soma * (fim - ini); return v; });
  const notas: NotaPauta[] = [], feixes: Feixe[] = [];
  for (const g of grupos) {
    for (let i = 0; i < g.length;) {
      const t = g[i];
      if (t === 'f') {
        let j = i;
        while (g[j + 1] === 'f') j++;
        for (let z = i; z <= j; z++) notas.push({ p: 3, x: xs[k + z], d: i === j ? 'o' : 'f' });
        if (j > i) feixes.push({ a: xs[k + i], b: xs[k + j] });
        i = j + 1;
      } else {
        if (ehPausa(t)) notas.push({ p: 3, x: xs[k + i], pausa: t as Pausa });
        else notas.push({ p: 3, x: xs[k + i], d: t === 'g' ? 'h' : t === 'j' ? 'q' : (t as Figura), ponto: t === 'g' || t === 'j' });
        i++;
      }
    }
    k += g.length;
  }
  return { notas, feixes };
}
