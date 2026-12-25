# Deploy · Coin Wallet

## Netlify (endereço oficial, revisto em 25/12/2026)

- URL: https://coin-wallet-app.netlify.app/ (200 em `/` e `/carteira` em 16/11/2026).
- O que está no repositório:
  - `netlify.toml`: `npm run build`, pasta `build`, Node 22. O bundle publicado é o do `npm run build` da `main`, o que indica esse mesmo build; os campos da tela da Netlify ficam a conferir pelo responsável (passo 3 abaixo).
  - `netlify.toml`, blocos `[[headers]]`: cache de um ano só em `/assets/`, onde o nome muda a cada build, e `nosniff`, `Referrer-Policy` e `X-Frame-Options: DENY` em tudo.
  - `index.html` e `public/cartao.jpg`: o cartão que aparece ao compartilhar o link. O endereço é fixo; se o domínio mudar, trocar no `index.html`.
  - `public/_redirects`: `/* /index.html 200`, para abrir `/carteira` direto e no F5.
- O que é do responsável, na conta da Netlify (sem segredo):
  1. Abrir https://app.netlify.com, entrar no site `coin-wallet-app`.
  2. **Site configuration → Build & deploy → Continuous deployment**: conferir que o repositório é `douglasabnovato/coin-wallet` e a branch de produção é `main`.
  3. **Build settings**: com o `netlify.toml`, os campos "Build command" e "Publish directory" da tela são substituídos pelo arquivo; conferir que o primeiro deploy depois do merge ficou "Published".
  4. Se o deploy falhar, abrir **Deploys → (o deploy) → Deploy log** e abrir uma issue com o erro.
- Publicar só depois do CI: a `main` só recebe PR com os jobs `verificar` e `e2e` verdes (ruleset `principal-protegida`, conferido em 16/11/2026).
- Depois de cada merge na `main`, conferir que o site mudou: `curl -s https://coin-wallet-app.netlify.app/ | grep -oE 'assets/index-[^"]+\.js'` deve mostrar o mesmo nome do `build/assets/` gerado na `main`.
- Conferir o cache e os cabeçalhos depois de publicar (Git Bash). Esperado: as 3 linhas de segurança e `max-age=31536000, immutable`.

  ```bash
  curl -sI https://coin-wallet-app.netlify.app/ | grep -iE "nosniff|referrer|frame"
  ```

  ```bash
  curl -sI "https://coin-wallet-app.netlify.app/$(curl -s https://coin-wallet-app.netlify.app/ | grep -oE 'assets/[^"]+\.js')" | grep -i cache-control
  ```

A Netlify é o endereço oficial, por decisão do responsável em 25/12/2026 (#26). O caminho para o GitHub Pages (`VITE_BASE` e `404.html`) saiu do `vite.config.js`. O plano antigo está em [HISTORICO-PAGES.md](HISTORICO-PAGES.md).
