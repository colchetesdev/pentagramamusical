import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { ANDROID_E_APK, LINKS, TAMANHO_ANDROID } from './config';

type Acoes = { abre: () => void; observa: (el: Element) => () => void };
const Contexto = createContext<Acoes | null>(null);
const useBaixar = () => useContext(Contexto)!;

const ua = navigator.userAgent;
const APARELHO = /android/i.test(ua) ? 'android' : /iphone|ipad|ipod/i.test(ua) ? 'iphone' : null;

/** Cuida da janela de download e da barra fixa, que só aparece quando nenhum botão grande está à vista. */
export function BaixarProvider({ children }: { children: ReactNode }) {
  const dl = useRef<HTMLDialogElement>(null), [visiveis, poe] = useState(1);
  const [acoes] = useState<Acoes>(() => {
    const vistos = new Set<Element>();
    const olho = new IntersectionObserver((es) => { for (const e of es) if (e.isIntersecting) vistos.add(e.target); else vistos.delete(e.target); poe(vistos.size); });
    return { abre: () => dl.current?.showModal(), observa: (el) => { olho.observe(el); return () => { olho.unobserve(el); vistos.delete(el); }; } };
  });
  return (
    <Contexto value={acoes}>
      {children}
      <div className={visiveis ? 'barra' : 'barra on'}><strong>Pentagrama</strong><button className="bt" onClick={acoes.abre}>Baixar o app</button></div>
      <dialog ref={dl} aria-labelledby="dlt" onClick={(e) => { if (e.target === dl.current) dl.current?.close(); }}>
        <button className="x" aria-label="Fechar" onClick={() => dl.current?.close()}>
          <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true"><path d="M4 4l12 12M16 4L4 16" stroke="currentColor" strokeWidth="3" strokeLinecap="round" /></svg>
        </button>
        <Janela />
      </dialog>
    </Contexto>
  );
}
function Janela() {
  const lojas = [
    { id: 'android', nome: 'Android', link: LINKS.android, detalhe: ANDROID_E_APK ? `Baixar, ${TAMANHO_ANDROID}` : 'Baixar' },
    { id: 'iphone', nome: 'iPhone', link: LINKS.iphone, detalhe: 'Baixar' },
  ].sort((a, b) => Number(b.id === APARELHO) - Number(a.id === APARELHO));
  const passos = ANDROID_E_APK && !!LINKS.android && APARELHO !== 'iphone';
  return (
    <div>
      <h2 id="dlt">Baixar o app</h2>
      <p>{APARELHO === 'iphone' && !LINKS.iphone ? 'A versão para iPhone ainda não saiu. Dá para jogar agora no navegador.' : 'Escolha o seu celular.'}</p>
      <div style={{ display: 'grid', gap: 10 }}>
        {lojas.map((l) => l.link
          ? <a key={l.id} className={l.id === (APARELHO ?? 'android') ? 'loja eu' : 'loja'} href={l.link} target="_blank" rel="noopener">{l.nome}<small>{l.detalhe}</small></a>
          : <div key={l.id} className="loja off">{l.nome}<small>Em breve</small></div>)}
      </div>
      {passos ? (
        <ol className="passos">
          <li>O arquivo abre no Google Drive. Toque em baixar.</li>
          <li>Abra o arquivo baixado.</li>
          <li>Se o Android pedir, permita instalar apps desta fonte. Ele pergunta porque o app ainda não está na Play Store.</li>
        </ol>
      ) : null}
      <a className="bt leve" href={LINKS.web} target="_blank" rel="noopener">Jogar no navegador</a>
    </div>
  );
}
export function BotaoBaixar() {
  const { abre, observa } = useBaixar(), ref = useRef<HTMLButtonElement>(null);
  useEffect(() => observa(ref.current!), [observa]);
  return <button ref={ref} className="bt" onClick={abre}>Baixar o app</button>;
}
export function LinkBaixar() {
  const { abre } = useBaixar();
  return <button className="lk" onClick={abre}>Baixar</button>;
}
