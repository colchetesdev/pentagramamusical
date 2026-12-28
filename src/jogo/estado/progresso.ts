/** O que fica salvo. No site, o progresso mora no navegador de quem joga. */
import { create } from 'zustand';
import { INSTRUMENTOS, LISTA_CLAVES, type Clave, type IdInstrumento } from '../musica/teoria';
import { chaveValida, type Faixa, type Item, type Memoria, type Unidade } from '../musica/perguntas';

export type Chaves = 'somNota' | 'tempo' | 'tique' | 'posicao' | 'avancar' | 'vibrar';
export type Ajustes = Record<Chaves, boolean> & {
  inst: IdInstrumento | null; letras: boolean; volume: number;
  tessitura: Partial<Record<Clave, Faixa>>;
  treino: { jogo: 0 | 1 | 2; nivel: number; claves: Clave[] };
};
const PADRAO: Ajustes = {
  inst: null, letras: false, volume: 0.7, somNota: true, tempo: true, tique: true, posicao: true, avancar: false, vibrar: true,
  tessitura: {}, treino: { jogo: 0, nivel: 1, claves: ['sol'] },
};
type Estado = {
  aj: Ajustes; trilha: Record<Unidade, number>; aulas: Record<string, true>; mem: Memoria;
  dias: Record<string, number>; pontos: number; perfeitas: number;
};
const VAZIO = { trilha: { sol: 0, fa: 0, do: 0, comp: 0, ton: 0 }, aulas: {}, mem: {}, dias: {}, pontos: 0, perfeitas: 0 };
export const useProgresso = create<Estado>(() => ({ aj: PADRAO, ...VAZIO }));
const { getState: le, setState: poe } = useProgresso;

export const dataLocal = (dias = 0) => {
  const d = new Date(); d.setDate(d.getDate() + dias);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

/** Confere cada valor lido, para um registro estragado não derrubar o app. */
function arruma(a: Record<string, unknown>): Ajustes {
  const r: Ajustes = { ...PADRAO };
  for (const k of ['letras', 'somNota', 'tempo', 'tique', 'posicao', 'avancar', 'vibrar'] as const) if (typeof a[k] === 'boolean') r[k] = a[k];
  if (typeof a.volume === 'number') r.volume = Math.min(1, Math.max(0, a.volume));
  if (typeof a.inst === 'string' && a.inst in INSTRUMENTOS) r.inst = a.inst as IdInstrumento;
  const t = a.tessitura as Partial<Record<Clave, Faixa>> | undefined;
  r.tessitura = {};
  for (const c of LISTA_CLAVES) { const f = t?.[c]; if (Array.isArray(f) && f[0] >= -5 && f[1] <= 21 && f[1] - f[0] >= 3) r.tessitura[c] = [f[0], f[1]]; }
  const tr = a.treino as Ajustes['treino'] | undefined;
  if (tr && [0, 1, 2].includes(tr.jogo) && tr.nivel >= 0 && tr.nivel <= 4) {
    const claves = LISTA_CLAVES.filter((c) => tr.claves?.includes(c));
    r.treino = { jogo: tr.jogo, nivel: tr.nivel, claves: claves.length ? claves : ['sol'] };
  }
  return r;
}
const CHAVE = 'pentagrama';
function carrega() {
  try {
    const o = JSON.parse(localStorage.getItem(CHAVE) ?? '{}'), n = (v: unknown, max = 1e9) => Math.min(max, Math.max(0, Math.round(Number(v)) || 0));
    const trilha = { ...VAZIO.trilha }, mem: Memoria = {}, dias: Record<string, number> = {}, aulas: Record<string, true> = {};
    for (const u of Object.keys(trilha) as Unidade[]) trilha[u] = n(o.trilha?.[u], 5);
    for (const [k, v] of Object.entries<Partial<Item>>(o.mem ?? {})) if (chaveValida(k) && /^[01]{1,5}$/.test(v?.ultimas ?? '')) mem[k] = { acertos: n(v.acertos), total: n(v.total), ultimas: v.ultimas! };
    for (const [k, v] of Object.entries(o.dias ?? {})) if (/^\d{4}-\d\d-\d\d$/.test(k)) dias[k] = n(v);
    for (const k of Object.keys(o.aulas ?? {})) aulas[k] = true;
    poe({ aj: arruma(o.aj ?? {}), trilha, mem, dias, aulas, perfeitas: n(o.perfeitas), pontos: Object.values(dias).reduce((x, y) => x + y, 0) });
  } catch { /* sem armazenamento: dá para jogar, só não fica salvo */ }
}
carrega();
useProgresso.subscribe(({ aj, trilha, mem, dias, aulas, perfeitas }) => {
  try { localStorage.setItem(CHAVE, JSON.stringify({ aj, trilha, mem, dias, aulas, perfeitas })); } catch { /* idem */ }
});

export function ajusta<K extends keyof Ajustes>(k: K, v: Ajustes[K]) {
  poe((s) => ({ aj: { ...s.aj, [k]: v } }));
}
export function escolheInstrumento(inst: IdInstrumento) {
  ajusta('inst', inst);
  ajusta('treino', { ...le().aj.treino, claves: [...INSTRUMENTOS[inst].claves] });
}
export function viuAula(id: string) {
  if (le().aulas[id]) return;
  poe((s) => ({ aulas: { ...s.aulas, [id]: true } }));
}
/** Devolve true se esta vitória abriu uma lição nova. */
export function venceLicao(u: Unidade, l: number): boolean {
  if (le().trilha[u] !== l) return false;
  poe((s) => ({ trilha: { ...s.trilha, [u]: l + 1 } }));
  return true;
}
export function registra(r: { chave: string; certa: boolean; pontos: number }) {
  const dia = dataLocal();
  poe((s) => {
    const a: Item = s.mem[r.chave] ?? { acertos: 0, total: 0, ultimas: '' };
    return {
      mem: { ...s.mem, [r.chave]: { acertos: a.acertos + (r.certa ? 1 : 0), total: a.total + 1, ultimas: (a.ultimas + (r.certa ? '1' : '0')).slice(-5) } },
      dias: { ...s.dias, [dia]: (s.dias[dia] ?? 0) + r.pontos }, pontos: s.pontos + r.pontos,
    };
  });
}

export const contaPerfeita = () => poe((s) => ({ perfeitas: s.perfeitas + 1 }));
export function apagaTudo() { poe({ ...VAZIO }); }

/** Dias seguidos até hoje; se hoje ainda não jogou, conta até ontem. */
export function diasSeguidos(dias: Record<string, number>): number {
  let k = dias[dataLocal()] != null ? 0 : -1, n = 0;
  while (dias[dataLocal(k)] != null) { n++; k--; }
  return n;
}
