# Coin Wallet

Anote gastos em outras moedas e veja o total em reais, com a cotação do momento. Sem cadastro: tudo fica no seu navegador.

**No ar:** [coin-wallet-app.netlify.app](https://coin-wallet-app.netlify.app/)

<img src="./.github/telas/carteira-2026-12-25.png" width="560" alt="Carteira no computador: total de R$ 397.81 no topo, formulário de despesa, gastos por categoria em barras e a tabela com o almoço de 12 dólares convertido em 67.80 reais">
<img src="./.github/telas/carteira-celular-2026-12-25.png" width="190" alt="Carteira no celular, a 375 px: total no topo e o formulário com valor, descrição, moeda, método de pagamento e tag">

*Telas do site publicado em 25/12/2026, com dados fictícios.*

## O que dá para fazer

- Registrar despesas em dólar, euro e outras moedas (16 em 25/12/2026), com a cotação e a data dela.
- Ver o total em reais e os gastos por categoria.
- Editar, excluir e desfazer a exclusão.
- Exportar tudo em CSV, que abre no Excel em português.
- Usar só com o teclado ou com leitor de tela.

A entrada é uma simulação: qualquer e-mail em formato válido e uma senha de 6 caracteres ou mais. A senha não é guardada nem enviada. As despesas ficam só no navegador; limpar os dados dele apaga tudo.

## Como rodar

Precisa do Node 22.12 ou mais novo.

```bash
npm ci
```

```bash
npm run dev       # http://localhost:5173
```

O `npm run dev` ocupa a janela. Para os próximos comandos, abra outra.

```bash
npm run lint      # ESLint 9
npm test          # 66 testes (Vitest)
npm run build     # gera a pasta build/
```

Testes no navegador, sobre o build:

```bash
npx playwright install chromium   # só na primeira vez; baixa o navegador
npm run test:e2e                  # 13 testes (Playwright), com axe
```

## Feito com

React 18, Redux, React Router e Vite 8. As cotações vêm da [AwesomeAPI](https://docs.awesomeapi.com.br/api-de-moedas), sem chave.

## Publicação

A Netlify publica a `main`, que só recebe PR com os jobs `verificar` e `e2e` verdes. O build, o cache e os cabeçalhos estão no `netlify.toml`. Passo a passo em [docs/DEPLOY.md](docs/DEPLOY.md).

## Estado em 25/12/2026

Vitrine (N2): 10 de 12 critérios atendidos. Finalizado: não. Faltam:

- **Segurança:** a correção dos alertas nº 10 e nº 12 do Dependabot (`cross-spawn`, só de desenvolvimento) está no `package-lock.json` e precisa chegar à `main`.
- **Medição de uso:** a conta do GoatCounter ([#24](https://github.com/douglasabnovato/coin-wallet/issues/24)).

Próximos passos: atualizar as dependências de versão maior ([#46](https://github.com/douglasabnovato/coin-wallet/issues/46)) e consertar o lint de CSS ([#47](https://github.com/douglasabnovato/coin-wallet/issues/47)).

## Documentos

| Documento | Conteúdo |
|---|---|
| [MVP.md](docs/MVP.md) | Critérios, provas, métrica principal e medições |
| [ARQUITETURA.md](docs/ARQUITETURA.md) | Como o código está organizado |
| [DEPLOY.md](docs/DEPLOY.md) | Publicação na Netlify |
| [HISTORICO.md](docs/HISTORICO.md) | Entregas por ciclo e o enunciado do teste técnico |
| [ANALISE.md](docs/ANALISE.md), [AVALIACAO.md](docs/AVALIACAO.md), [PLANO-ESTRATEGICO.md](docs/PLANO-ESTRATEGICO.md) e [PLANO-DE-ACAO.md](docs/PLANO-DE-ACAO.md) | Registros históricos |

## Licença

O projeto ainda não tem licença definida.

Feito por Douglas A B Novato · [LinkedIn](https://www.linkedin.com/in/douglasabnovato/)
