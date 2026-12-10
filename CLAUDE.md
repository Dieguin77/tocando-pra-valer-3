# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Comandos

```bash
npm run dev       # Vite em http://localhost:5173
npm run build     # saída em dist/
npm run preview   # serve o build de produção
npm run lint      # ESLint
```

Não há testes nem TypeScript: a verificação é `npm run lint` + `npm run build` + conferir no navegador.

`npm run deploy` publica `dist/` na branch `gh-pages` (site público). Só rode se for pedido.

## Deploy

- Produção é a Vercel (https://tocando-pra-valer3-0.vercel.app). `api/proxy.js` é uma Serverless Function e `vercel.json` reescreve tudo que não é `/api/` para `/`.
- `.github/workflows/deploy.yml` roda a cada push na `main` e também publica no GitHub Pages (https://dieguin77.github.io/tocando-pra-valer-3/), que serve o site numa subpasta e não tem o `/api/proxy`. Por isso `base` em `vite.config.js` precisa continuar `'./'`.
- A configuração do Pages no repositório ainda aponta para a branch `gh-pages`, que guarda uma versão antiga do site: depois de publicar, confira as duas URLs.

## Arquitetura

SPA em React 18 + Vite 5 + Tailwind 4, só JavaScript. A interface é toda em pt-BR.

**Rotas** (`src/App.jsx`): usa `HashRouter`, então links gerados fora do React Router precisam de `/#/rota`. Páginas são `lazy`. A Home (`/`) fica fora dos layouts e tem navegação própria. As rotas `/admin/*` não têm autenticação.

**Cifras** vêm de duas fontes, unidas em `Songs.jsx` e `Song.jsx`:
- fixas, em `src/data/musicas.jsx` (id numérico; campo `letra` com acordes inline, ex. `[C]Graça [G]maravilhosa`);
- enviadas pela comunidade (id string `cifra_…`), via `getCifrasPublicadas()`, que lê **só o localStorage**, mesmo com backend remoto.

**`src/services/cifrasService.js`** escolhe o backend na carga, nesta ordem: Formspree, Google Sheets, Supabase, localStorage (o README descreve outra ordem; vale o código). Aprovar, rejeitar e apagar só têm implementação para Supabase e localStorage.

**Exibição da cifra:** `Song.jsx` mostra o campo `letra` com `components/Cifra.jsx`, que aceita os dois formatos existentes: acordes entre colchetes (músicas fixas) e acordes em linha própria acima da letra (envios da comunidade). A transposição fica em `src/utils/musicLogic.js`; uma linha só é tratada como acordes se tudo nela for acorde.

**Letras de fora** só aparecem na busca global: `src/pages/GlobalSearch.jsx` tenta Lyrics.ovh e depois Vagalume, passando por `/api/proxy`, chamada direta e allorigins. Chamada direta ao Vagalume é bloqueada por CORS no navegador. Em `npm run dev` o `/api/proxy` não existe. Host novo precisa entrar em `ALLOWED_HOSTS` de `api/proxy.js`.

**Sem uso:** `src/services/vagalume.js`, `src/utils/downloadCifra.js` e `src/components/PrintView.jsx` não são importados por ninguém.

**E-mail** (`src/services/emailService.js`, EmailJS): só confirmação e aviso ao admin são disparados (em `UploadCifra.jsx`). Só ativa se todas as variáveis `VITE_EMAILJS_*` e `VITE_ADMIN_EMAIL` existirem.

**Tema:** `ThemeContext` aplica `dark`, `dark-mode` e `data-theme`; um script inline em `index.html` repete a leitura antes do React. As classes `dark:` seguem a classe `.dark` (`@custom-variant` em `src/index.css`), então página com fundo claro fixo precisa de variantes `dark:`. O mesmo arquivo define os tokens `--app-*` e troca `blue-500`/`blue-600` pelas cores da marca no `@theme`.

## Variáveis de ambiente

Modelo em `.env.example`; o app roda sem nenhuma. Toda variável `VITE_*` referenciada no código vai para o JavaScript público: não use esse prefixo para segredos.

## Convenções

- Ícones novos com `lucide-react`.
- Visual limpo: bordas e sombras sutis, sem gradientes complexos, brilhos ou animações pesadas.
- Textos e números exibidos no site e no README precisam ser verdadeiros (nada de estatística inflada ou recurso que não existe).
- Sem comentários que explicam o óbvio.
- `.github/copilot-instructions.md` está desatualizado em pontos como "sem modo escuro" e "deploy via GitHub Pages".
