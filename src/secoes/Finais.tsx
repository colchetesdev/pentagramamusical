import { BotaoBaixar } from '../Baixar';
import { LINKS } from '../config';
import { SIMBOLO } from '../musica';

const FATOS = ['25 lições, cada uma com aula curta', 'Fórmulas de compasso, de 2/4 a 12/8', 'As 15 tonalidades maiores, pela armadura', 'Tessitura ajustável, até a superaguda', 'Funciona sem internet'];
const PERGUNTAS: [string, string][] = [
  ['Preciso saber alguma coisa de música?', 'Não. A primeira aula mostra para que nota a clave aponta, e tudo sai dali.'],
  ['Já leio um pouco. Serve para mim?', 'Serve. O treino livre está aberto desde o começo, com as três claves, sustenidos e bemóis, notas superagudas e 2 segundos por nota no Presto.'],
  ['Quais instrumentos tem?', 'Violino, viola, violoncelo, piano, flauta, trompete, trombone e fagote. Para flauta e fagote, a dica mostra o registro, ainda sem o dedilhado.'],
  ['O app me ouve tocar?', 'Ainda não. As respostas são na tela.'],
  ['Onde fica o meu progresso?', 'No seu aparelho. Não precisa criar conta.'],
];
const Acerto = () => <svg viewBox="0 0 20 20" role="img" aria-label="acerto"><path d="M3 11l5 5 9-11" fill="none" stroke="#FF8A6B" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" /></svg>;
const Erro = () => <svg viewBox="0 0 20 20" role="img" aria-label="erro"><path d="M4 4l12 12M16 4L4 16" stroke="#2A0718" strokeWidth="3.5" strokeLinecap="round" /></svg>;

export const Revisao = () => (
  <section className="rev"><div className="w">
    <div style={{ display: 'grid', gap: 22 }}>
      <h2>Errou? Ela volta</h2><p>O que você erra entra na revisão, sem relógio e sem perder vidas. Só sai quando você acerta quatro das últimas cinco vezes.</p>
      <ul className="cinco" aria-label="Quatro acertos e um erro">{[true, false, true, true, true].map((ok, i) => <li key={i} className={ok ? undefined : 'v'}>{ok ? <Acerto /> : <Erro />}</li>)}</ul>
    </div>
    <ul className="fatos">{FATOS.map((f) => <li key={f}>{f}</li>)}</ul>
  </div></section>
);
export const Perguntas = () => (
  <section className="faq"><div className="w"><h2>Antes de baixar</h2><div>
    {PERGUNTAS.map(([p, r]) => <details key={p}><summary>{p}<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v18M3 12h18" stroke="currentColor" strokeWidth="4" strokeLinecap="round" /></svg></summary><p>{r}</p></details>)}
  </div></div></section>
);
export const Final = () => (
  <>
    <section className="fim" id="baixar"><span className="nota" aria-hidden="true">{SIMBOLO.sol}</span><div className="w"><h2>A próxima nota é sua</h2><p>Escolha o instrumento e comece pela primeira linha.</p><BotaoBaixar /></div></section>
    <footer><div className="w"><strong>Pentagrama</strong><span>Leitura de partitura em português, para {LINKS.iphone ? 'Android e iPhone' : 'Android. iPhone em breve'}.</span><span>Símbolos musicais: fonte Bravura. Texto: Gabarito. Ambas sob a SIL Open Font License.</span></div></footer>
  </>
);
