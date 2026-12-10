# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Comandos

```bash
npm run dev       # Vite em http://localhost:5173
npm run build     # saída em dist/
npm run preview   # serve o build de produção
npm run lint      # ESLint
```

Não há testes nem TypeScript: a verificação é `npm run lint` + `npm run build` + conferir no navegador. O lint tem 2 avisos conhecidos (`react-refresh` em `EmojiIcon.jsx` e `ThemeContext.jsx`).

O formulário de envio só aparece com backend remoto. Para vê-lo, faça o build com `VITE_FORMSPREE_ENDPOINT_ID=teste` e **não envie**: o `.env` local tem o EmailJS preenchido e o envio mandaria e-mail de verdade.

Ao testar a cifra num navegador automatizado, substitua `window.print` antes de tocar em "Imprimir": a janela de impressão trava a automação.

`npm run deploy` publica `dist/` na branch `gh-pages` (site público). Só rode se for pedido.

## Deploy

- Merge na `main` publica sozinho na Vercel e no GitHub Pages.
- Produção é a Vercel (https://tocando-pra-valer3-0.vercel.app). `api/proxy.js` é uma Serverless Function e `vercel.json` reescreve tudo que não é `/api/` para `/`. Há um segundo projeto na Vercel (`tocando-pra-valer3-0-kbzf`) ligado ao mesmo repositório.
- `.github/workflows/deploy.yml` publica no GitHub Pages (https://dieguin77.github.io/tocando-pra-valer-3/), que serve o site numa subpasta e não tem o `/api/proxy`. Por isso `base` em `vite.config.js` precisa continuar `'./'`.
- A configuração do Pages no repositório ainda aponta para a branch `gh-pages`, que guarda uma versão antiga do site: depois de publicar, confira as duas URLs.
- O remoto `origin` usa o nome antigo; o repositório hoje é `Dieguin77/tocando-pra-valer-3` (use esse em `gh --repo`).

## Arquitetura

SPA em React 18 + Vite 5 + Tailwind 4, só JavaScript. A interface é toda em pt-BR.

**Rotas** (`src/App.jsx`): usa `HashRouter`, então links gerados fora do React Router precisam de `/#/rota`. Páginas são `lazy` e todas ficam dentro de `components/layout/Layout.jsx` (cabeçalho e rodapé únicos): nenhuma página desenha menu próprio nem link de voltar ao início. As rotas `/admin/*` não têm autenticação.

**Visual:** as cores que mudam com o tema são `fundo`, `texto`, `suave`, `acorde`, `faixa` e `linha` (`src/index.css`); use `bg-faixa`, `text-suave` etc. em vez de pares com `dark:`. `brand-blue` é o azul dos botões. As escalas `gray` e `blue` foram puxadas para o azul do logo. Peças comuns em `components/ui/`. Passar `hidden` no `className` do `Button` não funciona (o `inline-flex` dele vence): envolva num `div`. O logo é um PNG com fundo branco, e `layout/Logo.jsx` trata isso no tema escuro.

**Cifras** vêm de duas fontes, unidas em `Songs.jsx` e `Song.jsx`:
- fixas, em `src/data/musicas.jsx` (id numérico; campo `letra` com acordes inline, ex. `[C]Graça [G]maravilhosa`). Os ids têm buracos e não podem ser renumerados, porque os links `/#/musica/id` dependem deles. O texto precisa ser mesmo da música do título. O campo `estilo` alimenta o filtro de `Songs.jsx`;
- enviadas pela comunidade (id string `cifra_…`), via `getCifrasPublicadas()`, que lê **só o localStorage**, mesmo com backend remoto.

**`src/services/cifrasService.js`** escolhe o backend na carga, nesta ordem: Formspree, Google Sheets, Supabase, localStorage (o README descreve outra ordem; vale o código). Aprovar, rejeitar e apagar só têm implementação para Supabase e localStorage.

**Contato e envio:** WhatsApp, redes sociais e itens do menu ficam em `src/data/site.js`. Sem backend remoto, `UploadCifra.jsx` troca o formulário pelo envio via WhatsApp.

**Exibição da cifra:** `Song.jsx` monta os diagramas (`components/Diagramas.jsx`), a letra (`components/Cifra.jsx`) e a barra de controles (`components/BarraCifra.jsx`). `Cifra.jsx` aceita os dois formatos existentes: acordes entre colchetes (músicas fixas) e acordes em linha própria acima da letra (envios da comunidade). Transposição e extração de acordes ficam em `src/utils/musicLogic.js`; uma linha só é tratada como acordes se tudo nela for acorde.

**Diagramas:** `src/data/acordes.js` gera os desenhos a partir de formas móveis, com exceções para os acordes abertos e com baixo. Tipo de acorde que não está lá aparece como "sem diagrama".

**Imprimir e baixar:** a impressão é a própria página (`print:hidden` no que não vai para o papel e `@media print` em `index.css`). O TXT sai de `utils/downloadCifra.js`, no tom escolhido.

**Afinador:** `components/Tuner.jsx` cuida do microfone e da tela; a leitura da nota é `utils/pitch.js`, sem DOM, que dá para testar no Node.

**Letras de fora** só aparecem na busca global: `src/pages/GlobalSearch.jsx` tenta Lyrics.ovh e depois Vagalume, passando por `/api/proxy`, chamada direta e allorigins. Chamada direta ao Vagalume é bloqueada por CORS no navegador. Em `npm run dev` o `/api/proxy` não existe. Host novo precisa entrar em `ALLOWED_HOSTS` de `api/proxy.js`.

**Sem uso:** `src/services/vagalume.js` não é importado por ninguém.

**E-mail** (`src/services/emailService.js`, EmailJS): só confirmação e aviso ao admin são disparados (em `UploadCifra.jsx`), e o aviso não leva o texto da cifra. Só ativa se todas as variáveis `VITE_EMAILJS_*` e `VITE_ADMIN_EMAIL` existirem.

**Tema:** abre no claro. `ThemeContext` só alterna a classe `.dark` no `html` e salva em `localStorage['tpv-tema']`; o script de `index.html` repete a leitura antes do React.

## Variáveis de ambiente

Modelo em `.env.example`; o app roda sem nenhuma. Toda variável `VITE_*` referenciada no código vai para o JavaScript público: não use esse prefixo para segredos.

## Convenções

- Ícones novos com `lucide-react`.
- Visual limpo: bordas e sombras sutis, sem gradientes complexos, brilhos ou animações pesadas.
- Nada de travessão (traço longo) em textos e títulos do site, nem barra decorativa antes de rótulos.
- Textos e números exibidos no site e no README precisam ser verdadeiros (nada de estatística inflada ou recurso que não existe).
- Sem comentários que explicam o óbvio.
- `.github/copilot-instructions.md` está desatualizado em pontos como "sem modo escuro" e "deploy via GitHub Pages".
