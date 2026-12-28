/** Conteúdo das 25 aulas curtas. */
import { espalhaRitmo, LARGURA, type Feixe, type NotaPauta } from './pauta';
import { somEscala, somRitmo, type Som, type Unidade } from './perguntas';
import { CLAVES, ORDEM_SUST, grauDe, midi, nome, nomeGrau, tonalidade, type Clave } from './teoria';

export type Passo = {
  titulo: string; texto: string; som?: Som[];
  pauta: { clave: Clave; notas?: NotaPauta[]; feixes?: Feixe[]; formula?: string; armadura?: number; barra?: boolean };
};
type Alvo = number | { p: number; ac?: number };

export function aula(u: Unidade, l: number, L: boolean): Passo[] {
  const N = (s: string) => nome(s, L);
  if (u !== 'comp' && u !== 'ton') {
    const K = CLAVES[u];
    const notas = (alvos: Alvo[], titulo: string, texto: string): Passo => {
      const v = alvos.map((a) => (typeof a === 'number' ? { p: a, ac: 0 } : { p: a.p, ac: a.ac ?? 0 })), n = v.length;
      return {
        titulo, texto, som: v.map((a, i) => ({ m: midi(grauDe(u, a.p), a.ac), t: i * 0.5, d: 0.48 })),
        pauta: { clave: u, notas: v.map((a, j) => ({
          ...a, x: n === 1 ? LARGURA / 2 + 10 : 96 + j * 235 / (n - 1), cor: l === 0 && a.p === K.linha ? '#C2321C' : undefined,
          rotulo: nomeGrau(grauDe(u, a.p), L) + (a.ac ? (a.ac > 0 ? ' sust.' : ' bemol') : ''),
        })) },
      };
    };
    const ref = nomeGrau(grauDe(u, K.linha), L);
    const apoio = { sol: `A curva de dentro abraça a 2ª linha. Quem está ali é o ${ref}.`, do: `As duas curvas se encontram na 3ª linha. Quem está ali é o ${ref} central.`, fa: `Os dois pontos cercam a 4ª linha. Quem está ali é o ${ref}.` }[u];
    const s = { sol: 3, do: 2, fa: 1 }[u], b = s + 1;
    return [
      () => [notas([K.linha], `A clave aponta para o ${ref}`, apoio), notas([2, 3, 4, 5, 6], 'As vizinhas saem dali', 'Cada degrau é uma nota: linha, espaço, linha, espaço. Subindo na pauta, sobe na escala.')],
      () => [notas([0, 2, 4, 6, 8], 'Nas cinco linhas', 'De baixo para cima, pulando sempre uma nota.'), notas([1, 3, 5, 7], 'Nos quatro espaços', 'Os espaços preenchem o que as linhas pularam.')],
      () => [notas([8, 9, 10], 'Quando a pauta acaba, continue', 'Acima da 5ª linha vem um espaço e depois uma linha pequena, a linha suplementar.'), notas([0, -1, -2], 'Embaixo é igual', 'Desça um espaço e depois a primeira linha suplementar inferior.')],
      () => [notas([10, 11, 12], 'Duas linhas acima', 'Decore a primeira linha suplementar e conte a partir dela.'), notas([-2, -3, -4], 'Duas linhas abaixo', 'O mesmo truque: parta da primeira e desça.')],
      () => [notas([s, { p: s, ac: 1 }], 'O sustenido sobe meio tom', 'No teclado, é a tecla preta logo à direita.'), notas([b, { p: b, ac: -1 }], 'O bemol desce meio tom', 'É a tecla preta logo à esquerda. Por isso uma mesma tecla pode ter dois nomes.')],
    ][l]();
  }
  if (u === 'comp') {
    const C = (titulo: string, texto: string, formula: string, r: string): Passo => ({ titulo, texto, som: somRitmo(r), pauta: { clave: 'sol', formula, barra: true, ...espalhaRitmo(r) } });
    return [
      () => [
        C('Dois números, duas perguntas', 'Em cima: quantas figuras cabem no compasso. Embaixo: qual é a figura. Aqui, 3 semínimas.', '3/4', 'q q q'),
        { titulo: 'O número de baixo é um código', texto: '2 é a mínima, 4 é a semínima e 8 é a colcheia.', pauta: { clave: 'sol' as Clave, notas: [{ p: 3, x: 110, d: 'h' as const, rotulo: '2' }, { p: 3, x: 205, d: 'q' as const, rotulo: '4' }, { p: 3, x: 300, d: 'o' as const, rotulo: '8' }] } },
        C('Some até fechar', 'A mínima vale duas semínimas. Então 2 + 1 + 1 dá 4: quatro por quatro.', '4/4', 'h q q'),
      ],
      () => [C('O C vale 4 por 4', 'É um símbolo antigo, e ainda muito usado, para quatro semínimas.', 'C', 'q q q q'), C('O C cortado vale 2 por 2', 'Duas mínimas por compasso. Costuma aparecer em música rápida.', 'X', 'h h')],
      () => [
        C('Quando embaixo tem 8', 'A conta passa a ser em colcheias. Aqui cabem três.', '3/8', 'fff'),
        C('Seis colcheias, dois grupos', 'Em 6 por 8 as colcheias andam de três em três. Você sente 2 tempos.', '6/8', 'fff fff'),
        C('A semínima pontuada', 'O ponto soma metade do valor: uma semínima pontuada vale três colcheias.', '6/8', 'j fff'),
      ],
      () => [C('Nove por oito', 'Três grupos de três colcheias.', '9/8', 'fff fff fff'), C('Doze por oito', 'Quatro grupos de três colcheias.', '12/8', 'fff fff fff fff')],
      () => [C('Silêncio também conta', 'A pausa ocupa o mesmo tempo da figura. Aqui, a de semínima fecha o 3 por 4.', '3/4', 'q q Q'), C('Cinco por quatro', 'Cinco semínimas. Costuma soar como 3 + 2 ou 2 + 3.', '5/4', 'q q q q q')],
    ][l]();
  }
  const T = (titulo: string, texto: string, n: number): Passo => ({ titulo, texto, som: somEscala(n), pauta: { clave: 'sol', armadura: n } });
  const ordem = ORDEM_SUST.map(N);
  return [
    () => [T('Armadura é o que vem depois da clave', `Sem nada escrito, a tonalidade maior é ${N('Dó')}.`, 0), T(`Um sustenido: ${tonalidade(1, L)}`, `O sustenido fica na linha ou no espaço do ${N('Fá')}.`, 1), T(`Um bemol: ${tonalidade(-1, L)}`, 'Esta é a única com bemol que se decora.', -1)],
    () => [T('Com sustenidos, olhe o último', `O último aqui é ${N('Dó')}. Suba meio tom e chegue em ${N('Ré')}: ${tonalidade(2, L)}.`, 2), T('Eles entram sempre na mesma ordem', `${ordem.join(', ')}.`, 7)],
    () => [T('Com bemóis, olhe o penúltimo', `O penúltimo já é o nome: ${tonalidade(-3, L)}.`, -3), T('A ordem é a dos sustenidos ao contrário', `${[...ordem].reverse().join(', ')}.`, -7)],
    () => [T('Misturando os dois', 'Primeiro veja se são sustenidos ou bemóis. Só depois aplique o truque.', 4), T('Agora com bemóis', 'Penúltimo bemol, nome da tonalidade.', -4)],
    () => [T('Seis sustenidos', `O último é ${N('Mi')} sustenido. Meio tom acima está ${tonalidade(6, L)}.`, 6), T('Sete bemóis', `Penúltimo bemol: ${tonalidade(-7, L)}.`, -7)],
  ][l]();
}
