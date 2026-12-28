# Site do Pentagrama

Página de divulgação do Pentagrama, app em português que ensina a ler partitura jogando. Feita primeiro para celular, com React, TypeScript e Vite.

O visitante joga antes de baixar: o celular ilustrado da abertura tem cinco perguntas de verdade, com som. E o jogo completo roda na própria página, em `#jogar`, com 25 lições, treino livre, revisão dos erros e ajustes.

## O que tem na página

- Jogo de demonstração na abertura
- Claves de Sol, Dó e Fá com notas que tocam
- Metrônomo que muda de velocidade com a dificuldade
- Dica de posição em oito instrumentos
- Botão de baixar sempre por perto, com uma janela que se adapta a Android e iPhone
- Jogo completo no navegador, carregado só quando alguém resolve jogar

## Rodar o projeto

Você precisa do [Node.js](https://nodejs.org) 22.13 ou mais novo.

```bash
npm install
npm run dev
```

Para gerar a versão final, na pasta `dist`:

```bash
npm run build
```

## Colocar no ar

- **Vercel:** importe o repositório. Comando `npm run build`, pasta `dist`.
- **Netlify:** use a mesma configuração ou arraste a pasta `dist` para o painel.

## Trocar os links de download

Tudo fica em `src/config.ts`:

| Campo | Para quê |
| --- | --- |
| `LINKS.android` | Link do APK ou da Play Store |
| `LINKS.iphone` | Link da App Store. Vazio, aparece "Em breve" |
| `TAMANHO_ANDROID` | Tamanho mostrado no botão |
| `ANDROID_E_APK` | Mude para `false` quando o app estiver na Play Store |

## Estrutura

```
src/
  config.ts    links de download
  Baixar.tsx   botões, barra fixa e janela de download
  musica.ts    notas e som
  estilo.css   cores, tipografia e layout
  secoes/      cada parte da página
  rotas.ts     endereços do jogo
  jogo/
    musica/    teoria, pauta, perguntas e aulas (as mesmas do app)
    som/       síntese e reprodução
    estado/    regras da rodada e progresso
    telas/     telas do jogo
```

## Progresso do jogo

Fica salvo no navegador de quem joga (`localStorage`), sem conta e sem servidor. Não passa para o app do Android nem para outro aparelho.

## Créditos

Símbolos musicais da fonte [Bravura](https://github.com/steinbergmedia/bravura) e texto em [Gabarito](https://fonts.google.com/specimen/Gabarito), ambas sob a SIL Open Font License 1.1. Os textos estão em `licencas/`.
