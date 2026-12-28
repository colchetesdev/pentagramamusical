import { BotaoBaixar, LinkBaixar } from '../Baixar';
import { JogoDemo } from './JogoDemo';

export const Hero = () => (
  <div className="hero" id="inicio">
    <header className="w topo">
      <a href="#inicio">Pentagrama</a>
      <nav aria-label="Principal"><a href="#claves">Claves</a><a href="#andamento">Dificuldade</a><a href="#instrumento">Instrumentos</a><LinkBaixar /></nav>
    </header>
    <div className="w in" style={{ position: 'relative', zIndex: 1 }}>
      <div className="tx">
        <h1>Aprenda a ler partitura jogando</h1>
        <p>Uma nota aparece, você toca a tecla. Aos poucos, para de contar linha por linha.</p>
        <BotaoBaixar />
      </div>
      <div className="palco"><div className="ln" aria-hidden="true" /><JogoDemo /></div>
    </div>
  </div>
);
