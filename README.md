# Coin Wallet

Anote gastos em outras moedas e veja o total em reais, com a cotação do momento. Sem cadastro: tudo fica no seu navegador.

**No ar:** [coin-wallet-app.netlify.app](https://coin-wallet-app.netlify.app/)

<img src="./.github/telas/carteira-computador-2026-12-26.jpg" width="620" alt="Carteira de exemplo no computador: total de R$ 608,95 no topo, formulário de despesa, gastos por categoria em barras e a tabela com o almoço em Lisboa">
<img src="./.github/telas/carteira-celular-2026-12-26.jpg" width="190" alt="Carteira de exemplo no celular, a 375 px: o total, o aviso de que as despesas são inventadas e o formulário">

*Telas do site no ar em 26/12/2026, na carteira de exemplo: clique em "Experimentar sem e-mail" para ver a mesma.*

## O que dá para fazer

- Registrar despesas em dólar, euro e outras moedas (15 em 25/12/2026), com a cotação e a data dela.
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
npm test          # 78 testes (Vitest)
npm run build     # gera a pasta build/
```

Testes no navegador, sobre o build:

```bash
npx playwright install chromium   # só na primeira vez; baixa o navegador
npm run test:e2e                  # 16 testes (Playwright), com axe
```

## Feito com

React 18, Redux, React Router e Vite 8. As cotações vêm da [AwesomeAPI](https://docs.awesomeapi.com.br/api-de-moedas), sem chave.

## Publicação

A Netlify publica a `main`, que só recebe PR com os jobs `verificar` e `e2e` verdes. O build, o cache e os cabeçalhos estão no `netlify.toml`. Passo a passo em [docs/DEPLOY.md](docs/DEPLOY.md).

## Estado em 26/12/2026

Vitrine (N2): 11 de 12 critérios atendidos. Finalizado: sim. Falta, com o responsável:

- **Medição de uso:** conferir as visitas no painel do GoatCounter, que tem conta desde 25/12/2026 ([#24](https://github.com/douglasabnovato/coin-wallet/issues/24)).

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

[MIT](LICENSE).

Feito por Douglas A B Novato · [LinkedIn](https://www.linkedin.com/in/douglasabnovato/)
