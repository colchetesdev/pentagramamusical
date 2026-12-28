/** Sorteio e montagem das perguntas. Sem React e sem banco, para dar para testar. */
import { DURACAO } from './pauta';
import {
  CLAVES, INSTRUMENTOS, LISTA_CLAVES, NOMES, ORDEM_SUST, grauDe, midi, midiTonica, nome, nomeNota, tonalidade, tonica,
  type Acidente, type Clave, type IdInstrumento,
} from './teoria';

export type Unidade = Clave | 'comp' | 'ton';
export const UNIDADES: Record<Unidade, string> = {
  sol: 'Clave de Sol', fa: 'Clave de Fá', do: 'Clave de Dó', comp: 'Fórmula de compasso', ton: 'Tonalidades maiores',
};
export type Faixa = [number, number];
/** O que o SQLite guarda de cada item: acertos, tentativas e as últimas cinco ("10111"). */
export type Item = { acertos: number; total: number; ultimas: string };
export type Memoria = Record<string, Item>;
export type Origem =
  | { de: 'trilha'; u: Unidade; l: number }
  | { de: 'treino'; jogo: 0 | 1 | 2; nivel: number; claves: Clave[] }
  | { de: 'revisao'; chaves: string[] };

/** Trecho musical pronto para sintetizar. `t` e `d` em segundos. */
export type Som = { m: number; t: number; d: number; f?: number };
type Base = { chave: string; clave: Clave; rotulo: string; som: Som[] };
export type PerguntaNota = Base & { tipo: 'n'; p: number; ac: Acidente; certa: number };
export type PerguntaTom = Base & { tipo: 't'; n: number; certa: string; opcoes: string[]; explica: string; alt: string };
export type PerguntaFormula = Base & { tipo: 'c' | 'l' | 's'; formula: string; ritmo?: string; certa: string; opcoes: string[]; explica: string };
export type Pergunta = PerguntaNota | PerguntaTom | PerguntaFormula;

export const NIVEIS = ['Largo', 'Andante', 'Moderato', 'Allegro', 'Presto'];
export const DESCRICAO = [
  ['Só dentro da pauta', '1 linha suplementar', '2 linhas suplementares', 'Com sustenidos e bemóis', 'As três claves misturadas'],
  ['2/4, 3/4 e 4/4', 'C, C cortado e 2/2', '3/8 e 6/8', '9/8, 12/8 e pausas', 'Todas, com 5/4 e pausas'],
  ['Até 2 acidentes', 'Até 4 acidentes', 'Até 5 acidentes', 'As 15 tonalidades', 'As 15, contra o relógio'],
];
export const TEMPO_NOTA = [0, 8, 5, 3, 2];
export const TEMPO_OPCAO = [0, 15, 12, 9, 6];
export const FAIXA_NIVEL: Faixa[] = [[0, 8], [-2, 10], [-4, 12], [-4, 12], [-4, 12]];
const FAIXA_LICAO: Faixa[] = [[2, 6], [0, 8], [-2, 10], [-4, 12], [-4, 12]];

export const RITMOS: Record<string, string[]> = {
  '2/4': ['q q', 'q ff', 'ff q', 'ff ff', 'h', 'q Q', 'Q ff'],
  '3/4': ['q q q', 'h q', 'q h', 'q ff q', 'ff q q', 'g', 'q q Q', 'h Q'],
  '4/4': ['q q q q', 'h q q', 'q q ff q', 'h h', 'g q', 'q Q q q', 'H q q', 'ff q h'],
  '2/2': ['h h', 'h q q', 'q q h', 'H h'],
  '3/8': ['fff', 'qf', 'j', 'ffE'],
  '6/8': ['fff fff', 'j fff', 'qf qf', 'j j', 'fff j', 'qE fff'],
  '9/8': ['fff fff fff', 'j fff j', 'qf qf fff', 'j j fff'],
  '12/8': ['fff fff fff fff', 'j fff j fff', 'j j qf fff'],
  '5/4': ['q q q q q', 'h q h', 'g q q', 'h q ff q'],
};
export const colcheias = (f: string) => { const [a, b] = f.split('/').map(Number); return a * 8 / b; };
const FIGURA: Record<number, string> = { 2: 'mínima', 4: 'semínima', 8: 'colcheia' };
const COMPASSO = [
  ['c:2/4', 'c:3/4', 'c:4/4'],
  ['c:2/4', 'c:3/4', 'c:4/4', 'c:2/2', 's:C', 's:X', 'l:2/4', 'l:3/4', 'l:2/2'],
  ['c:2/4', 'c:3/4', 'c:4/4', 'c:3/8', 'c:6/8', 'l:3/8', 'l:6/8'],
  ['c:2/2', 'c:6/8', 'c:9/8', 'c:12/8', 'c:3/8', 'l:9/8', 'l:12/8', 's:X'],
  ['c:2/4', 'c:3/4', 'c:4/4', 'c:2/2', 'c:3/8', 'c:6/8', 'c:9/8', 'c:12/8', 'c:5/4', 's:C', 's:X'],
];
const ate = (m: number) => Array.from({ length: m * 2 + 1 }, (_, i) => i - m);
const TONS = [[0, 1, -1, 2], [0, 1, 2, 3, 4, 5], [0, -1, -2, -3, -4, -5], ate(5), ate(7)];

export const falaFormula = (f: string) => f === 'C' ? 'C, quatro por quatro' : f === 'X' ? 'C cortado, dois por dois' : f.replace('/', ' por ');
export const embaralha = <T,>(a: readonly T[]): T[] => {
  const r = [...a];
  for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [r[i], r[j]] = [r[j], r[i]]; }
  return r;
};
const um = <T,>(a: readonly T[]): T => a[Math.floor(Math.random() * a.length)];
const zeros = (u: string) => u.split('0').length - 1;
const uns = (u: string) => u.split('1').length - 1;

export const dominado = (i?: Item) => !!i && uns(i.ultimas) >= 4;
/** Itens com erro recente e ainda não dominados, do mais fraco para o mais forte. */
export function paraRever(mem: Memoria): string[] {
  const taxa = (k: string) => uns(mem[k].ultimas) / mem[k].ultimas.length;
  return Object.keys(mem).filter((k) => mem[k].ultimas.includes('0') && !dominado(mem[k])).sort((a, b) => taxa(a) - taxa(b));
}

/** Sorteio com peso: o que a pessoa erra aparece mais, e nada se repete em seguida. */
export function sorteia(chaves: string[], quantos: number, mem: Memoria): string[] {
  const peso = (k: string) => { const u = mem[k]?.ultimas; return u ? 1 + 3 * zeros(u) / u.length : 1.6; };
  const r: string[] = [];
  let sobra = [...chaves];
  while (r.length < quantos) {
    if (!sobra.length) sobra = chaves.filter((k) => chaves.length < 2 || k !== r[r.length - 1]);
    let alvo = sobra.reduce((a, k) => a + peso(k), 0) * Math.random(), i = 0;
    while (i < sobra.length - 1 && (alvo -= peso(sobra[i])) > 0) i++;
    r.push(sobra.splice(i, 1)[0]);
  }
  return r;
}

function chavesDeNota(c: Clave, [lo, hi]: Faixa, inst: IdInstrumento) {
  let ps: number[] = [];
  for (let p = lo; p <= hi; p++) ps.push(p);
  const I = INSTRUMENTOS[inst];
  if (I.claves.includes(c)) {
    const alcanca = ps.filter((p) => grauDe(c, p) >= I.extensao[0] && grauDe(c, p) <= I.extensao[1]);
    if (alcanca.length >= 5) ps = alcanca;
  }
  const alteradas: string[] = [];
  for (const p of ps) { // só acidentes que caem em tecla preta
    const g = grauDe(c, p) % 7;
    if (g !== 2 && g !== 6) alteradas.push(`n:${c}:${p}:1`);
    if (g !== 3 && g !== 0) alteradas.push(`n:${c}:${p}:-1`);
  }
  return { naturais: ps.map((p) => `n:${c}:${p}:0`), alteradas };
}
function sorteiaNotas(c: Clave, f: Faixa, n: number, comAcidentes: boolean, inst: IdInstrumento, mem: Memoria) {
  const { naturais, alteradas } = chavesDeNota(c, f, inst);
  if (!comAcidentes) return sorteia(naturais, n, mem);
  const m = Math.ceil(n * 0.6);
  return embaralha([...sorteia(alteradas, m, mem), ...sorteia(naturais, n - m, mem)]);
}

export type Contexto = { inst: IdInstrumento; letras: boolean; tessitura: Partial<Record<Clave, Faixa>>; mem: Memoria };
export function chavesDaRodada(o: Origem, cx: Contexto): string[] {
  const { inst, mem, tessitura } = cx;
  if (o.de === 'revisao') return o.chaves;
  if (o.de === 'trilha') {
    if (o.u === 'comp') return sorteia(COMPASSO[o.l], 8, mem);
    if (o.u === 'ton') return sorteia(TONS[o.l].map((n) => `t:${n}`), 8, mem);
    return sorteiaNotas(o.u, (o.l > 1 && tessitura[o.u]) || FAIXA_LICAO[o.l], 8, o.l === 4, inst, mem);
  }
  if (o.jogo === 1) return sorteia(COMPASSO[o.nivel], 8, mem);
  if (o.jogo === 2) return sorteia(ate([2, 4, 5, 7, 7][o.nivel]).map((n) => `t:${n}`), 8, mem);
  const presto = o.nivel === 4, claves = presto ? LISTA_CLAVES : o.claves, cada = [8, 4, 3][claves.length - 1];
  const r = claves.flatMap((c) => sorteiaNotas(c, tessitura[c] ?? FAIXA_NIVEL[o.nivel], cada, o.nivel > 2, inst, mem));
  return presto ? embaralha(r) : r;
}

const CHAVE = /^(n:(sol|do|fa):-?\d+:-?[01]|t:-?[0-7]|c:\d+\/\d|l:\d+\/\d|s:[CX])$/;
export const chaveValida = (k: string) => CHAVE.test(k);

const batida = (r: string, t0 = 0): Som[] => {
  let t = t0;
  const s: Som[] = [];
  for (const g of r.split(' ')) [...g].forEach((c, i) => {
    const d = DURACAO[c] * 0.27;
    if (!'QHE'.includes(c)) s.push({ m: 69, t, d: d * 0.9, f: i ? 0.5 : 1 });
    t += d;
  });
  return s;
};
export const somRitmo = batida;
export const somEscala = (n: number): Som[] =>
  [0, 2, 4, 5, 7, 9, 11, 12].map((x, i) => ({ m: midiTonica(n) + x, t: i * 0.24, d: i === 7 ? 0.9 : 0.23 }));

export function montaPergunta(chave: string, cx: Pick<Contexto, 'letras'>, claves: Clave[], comPausas: boolean): Pergunta {
  const [tipo, a, b, c] = chave.split(':'), L = cx.letras;
  if (tipo === 'n') {
    const clave = a as Clave, p = Number(b), ac = Number(c) as Acidente, g = grauDe(clave, p), m = midi(g, ac);
    return { chave, tipo: 'n', clave, p, ac, certa: m % 12, rotulo: nomeNota(g, ac, L), som: [{ m, t: 0, d: 1.3 }] };
  }
  if (tipo === 't') {
    const n = Number(a), q = Math.abs(n), ops = new Set([n]);
    for (const x of [...embaralha([n - 1, n + 1, -n, n + 2, n - 2]), 0, 1, -1, 3, -3]) if (ops.size < 4 && Math.abs(x) <= 7) ops.add(x);
    const certa = tonalidade(n, L);
    return {
      chave, tipo: 't', clave: um(claves), n, certa, rotulo: certa, opcoes: embaralha([...ops]).map((x) => tonalidade(x, L)), som: somEscala(n),
      explica: !n ? `Sem acidentes na armadura: ${certa}.`
        : n > 0 ? `O último sustenido é ${nome(ORDEM_SUST[n - 1], L)}. Meio tom acima está ${tonica(n, L)}.`
          : n === -1 ? `Um bemol só é sempre ${certa}. Vale decorar.` : `O penúltimo bemol dá o nome: ${tonica(n, L)}.`,
      alt: q ? `Armadura com ${q} ${n > 0 ? (q > 1 ? 'sustenidos' : 'sustenido') : q > 1 ? 'bemóis' : 'bemol'}` : 'Armadura sem acidentes',
    };
  }
  if (tipo === 's') {
    const comum = a === 'C';
    return {
      chave, tipo: 's', clave: 'sol', formula: a, certa: comum ? '4/4' : '2/2', opcoes: embaralha(['4/4', '2/2', '2/4', '3/4']), rotulo: comum ? '4 por 4' : '2 por 2',
      explica: comum ? 'O C vale 4 por 4: quatro semínimas.' : 'O C cortado vale 2 por 2: duas mínimas.', som: batida(comum ? 'q q q q' : 'h h'),
    };
  }
  const [x, y] = a.split('/').map(Number), pl = (n: number, f: string) => `${n} ${f}${n > 1 ? 's' : ''}`;
  if (tipo === 'l') {
    const outras = [2, 4, 8].filter((z) => z !== y), certa = pl(x, FIGURA[y]);
    return {
      chave, tipo: 'l', clave: 'sol', formula: a, certa, rotulo: certa,
      opcoes: embaralha([certa, pl(x, FIGURA[outras[0]]), pl(x, FIGURA[outras[1]]), pl(x === y ? x + 1 : y, FIGURA[y])]),
      explica: `Em cima, ${x}. Embaixo, o ${y} é a ${FIGURA[y]}.`, som: batida(RITMOS[a][0]),
    };
  }
  const ritmo = um(RITMOS[a].filter((r) => comPausas || !/[QHE]/.test(r)));
  return {
    chave, tipo: 'c', clave: 'sol', formula: a, ritmo, certa: a, rotulo: falaFormula(a), som: batida(ritmo),
    // fórmulas com a mesma soma (3/4 e 6/8, 4/4 e 2/2) nunca aparecem juntas
    opcoes: embaralha([a, ...embaralha(Object.keys(RITMOS).filter((f) => colcheias(f) !== colcheias(a))).slice(0, 3)]),
    explica: y === 8 && x > 3 ? `Somando tudo dá ${x} colcheias, em ${x / 3} grupos de três: compasso composto.`
      : `Somando ${/[QHE]/.test(ritmo) ? 'notas e pausas' : 'as figuras'} dá ${pl(x, FIGURA[y])}.`,
  };
}

/** Junta os sons de uma rodada em um trecho só. Devolve também quando cada pergunta começa. */
export function somDaRodada(ps: Pergunta[]): { som: Som[]; inicios: number[] } {
  let t = 0;
  const som: Som[] = [], inicios: number[] = [];
  for (const q of ps) {
    inicios.push(t);
    if (q.tipo === 'n') { som.push({ m: q.som[0].m, t, d: 0.43 }); t += 0.45; }
    else if (q.tipo === 't') { for (const x of [0, 4, 7]) som.push({ m: midiTonica(q.n) + x, t, d: 0.7, f: 0.5 }); t += 0.8; }
    else { for (const s of q.som) som.push({ ...s, t: t + s.t }); const u = q.som[q.som.length - 1]; t += u.t + u.d + 0.3; }
  }
  return { som, inicios };
}
export const nomeTecla = (i: number, letras: boolean) => nome(NOMES[i], letras);
export const corUnidade = (u: Unidade) => u === 'comp' ? '#FFC53D' : u === 'ton' ? '#6CC5FF' : CLAVES[u].cor;
