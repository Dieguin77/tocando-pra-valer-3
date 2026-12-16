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
- `.github/workflows/deploy.yml` publica no GitHub Pages (https://dieguin77.github.io/tocando-pra-valer-3/), que serve o site numa subpasta e não tem o `/api/proxy`. Por isso `base` em `vite.config.js` precisa continuar `'./'`. O Vite 8 exige Node 20.19 ou superior (ou 22.12 ou superior): o workflow usa Node 22, e o projeto na Vercel precisa de uma versão compatível.
- A configuração do Pages no repositório ainda aponta para a branch `gh-pages`, que guarda uma versão antiga do site: depois de publicar, confira as duas URLs.
- O repositório é `Dieguin77/tocando-pra-valer-3` (use esse em `gh --repo`); o remoto `origin` já aponta para ele.

## Arquitetura

SPA em React 18 + Vite 8 + Tailwind 4, só JavaScript. A interface é toda em pt-BR.

**Rotas** (`src/App.jsx`): usa `HashRouter`, então links gerados fora do React Router precisam de `/#/rota`. Páginas são `lazy` e todas ficam dentro de `components/layout/Layout.jsx` (cabeçalho e rodapé únicos): nenhuma página desenha menu próprio nem link de voltar ao início. Rotas `/admin/*` usam `AdminGate`; a função `/api/admin` protege dados e ações. A Vercel exige `ADMIN_PASSWORD`, `ADMIN_SESSION_SECRET`, `SUPABASE_URL` e `SUPABASE_SECRET_KEY` (ou a chave legada `SUPABASE_SERVICE_ROLE_KEY`), e `GENIUS_ACCESS_TOKEN` para a busca do Genius. O GitHub Pages não executa funções de servidor. As chamadas ao `/api/admin` saem de `services/adminApi.js`. O login aceita 5 erros por IP em 15 minutos, contados na memória da função: o limite firme é uma regra de rate limit no Firewall da Vercel. A sessão não pode ser revogada; para derrubar todas, troque `ADMIN_SESSION_SECRET`.

**Visual:** as cores que mudam com o tema são `fundo`, `texto`, `suave`, `acorde`, `faixa` e `linha` (`src/index.css`); use `bg-faixa`, `text-suave` etc. em vez de pares com `dark:`. `brand-blue` é o azul dos botões. As escalas `gray` e `blue` foram puxadas para o azul do logo. Peças comuns em `components/ui/`. Passar `hidden` no `className` do `Button` não funciona (o `inline-flex` dele vence): envolva num `div`. O logo é um PNG com fundo branco, e `layout/Logo.jsx` trata isso no tema escuro.

**Cifras** vêm de duas fontes, unidas em `Songs.jsx` e `Song.jsx`:
- fixas, em `src/data/musicas.jsx` (id numérico; campo `letra` com acordes inline, ex. `[C]Graça [G]maravilhosa`). Os ids têm buracos e não podem ser renumerados, porque os links `/#/musica/id` dependem deles. O texto precisa ser mesmo da música do título. O campo `estilo` alimenta o filtro de `Songs.jsx`;
- enviadas pela comunidade (id string `cifra_…`), via o hook `useCifrasPublicadas()` (`src/hooks/`). Com Supabase, ele busca as **aprovadas** no banco pela chave pública, uma vez por visita, pedindo as colunas por extenso (o papel anon não lê `musico_email`, então `select=*` seria recusado); se a busca falhar, ficam só as fixas. Sem Supabase, lê o localStorage.

**`src/services/cifrasService.js`** escolhe o backend na carga, nesta ordem: Formspree, Google Sheets, Supabase, localStorage (o README descreve outra ordem; vale o código) para o envio; se o envio falhar, o erro aparece no formulário e o texto continua na tela (não há gravação de reserva no localStorage). `getBackendInfo().isConfigured` é verdadeiro com qualquer backend remoto. Listar, aprovar, rejeitar e apagar passam só por `/api/admin` (Supabase, na Vercel): em `npm run dev` e no GitHub Pages a moderação não funciona, e o que está no localStorage deixou de ser moderado. A tabela `cifras` só fica protegida depois de aplicar à mão, no SQL Editor do Supabase, os arquivos de `supabase/migrations/` (RLS com leitura só de aprovadas e inserção só de pendentes, e o papel anon sem acesso a `musico_email`).

**Contato e envio:** WhatsApp, redes sociais e itens do menu ficam em `src/data/site.js`. Sem backend remoto, `UploadCifra.jsx` troca o formulário pelo envio via WhatsApp.

**Exibição da cifra:** `Song.jsx` monta os diagramas (`components/Diagramas.jsx`), a letra (`components/Cifra.jsx`) e a barra de controles (`components/BarraCifra.jsx`). `Cifra.jsx` aceita os dois formatos existentes: acordes entre colchetes (músicas fixas) e acordes em linha própria acima da letra (envios da comunidade). Transposição e extração de acordes ficam em `src/utils/musicLogic.js`; uma linha só é tratada como acordes se tudo nela for acorde.

**Diagramas:** `src/data/acordes.js` gera os desenhos a partir de formas móveis, com exceções para os acordes abertos e com baixo; o que não cabe nelas é procurado no braço por `procurar()`. Sufixo fora de `SUFIXOS` aparece como "sem diagrama".

**Imprimir e baixar:** a impressão é a própria página (`print:hidden` no que não vai para o papel e `@media print` em `index.css`). O TXT sai de `utils/downloadCifra.js`, no tom escolhido.

**Afinador:** `components/Tuner.jsx` cuida do microfone e da tela; a leitura da nota é `utils/pitch.js`, sem DOM, que dá para testar no Node.

**Escalas:** a 4ª aba de `pages/ToolsPage.jsx` é `components/CampoHarmonico.jsx`, que monta escala e campo harmônico com `utils/harmonia.js` e desenha os acordes com `buscarAcorde`.

**Letras de fora** só aparecem na busca global: `src/pages/GlobalSearch.jsx` tenta Lyrics.ovh e depois Vagalume, passando por `/api/proxy`, chamada direta e allorigins. Chamada direta ao Vagalume é bloqueada por CORS no navegador. Em `npm run dev` o `/api/proxy` não existe. Host novo precisa entrar em `ALLOWED_HOSTS` de `api/proxy.js`.

**Admin de músicas:** `/admin/musicas` (`AdminMusic.jsx` e `SearchMusic.jsx`) busca no Genius por `src/services/geniusAPI.js`, que chama `/api/admin?action=genius` (o token fica só no servidor), e só monta um JSON para baixar. Sem `GENIUS_ACCESS_TOKEN` na Vercel a busca não devolve nada.

**Sem uso:** `src/services/vagalume.js` não é importado por ninguém. `docs/` guarda guias antigos e um build antigo do site, que o build e o deploy atuais não usam.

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
