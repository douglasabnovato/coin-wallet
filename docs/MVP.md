# MVP — Coin Wallet

> Criado em 31/10/2026, com os critérios usados no `movies`. Revisto em 16/11/2026 (ciclo de 16/11/2026; critério 9 às 15h02, com os alertas do Dependabot ligados) e em 18/11/2026 (critério 7 medido de novo no ar), conferindo cada "Atende" contra a coluna de evidência da régua do `engenharia`.

**Nível:** Vitrine (N2). Os 12 critérios se aplicam.

**Resumo:** 11 de 12 aplicáveis atendidos

**Finalizado:** sim (26/12/2026). O único critério aberto é o 5, e o que falta nele é do responsável: conferir no painel do GoatCounter as visitas deste projeto (#24, `depende-do-responsavel`). A conta existe desde 25/12/2026. O 9 fechou: os alertas nº 10 e nº 12 do Dependabot saíram quando a correção chegou à `main`.

## Problema e hipótese

**Problema e público:** Quem gasta em outras moedas registra despesas e vê o total em reais, com a cotação do momento.

**Hipótese:** Acreditamos que quem entra na carteira registra uma despesa, porque a conversão para reais é automática. Meta: pelo menos 50% de quem entra registra uma despesa. Saberemos quando, nas 4 primeiras semanas com o painel do GoatCounter ligado, os eventos `coin-wallet/despesa-registrada` somarem pelo menos metade das visitas a `/coin-wallet/carteira`. Meta decidida pelo coordenador em 10/11/2026 (decisão D1), revisável pelo responsável (#23).

## North Star

**Métrica proposta (#51, 22/12/2026):** despesas registradas por semana no site publicado. É o evento `coin-wallet/despesa-registrada` do GoatCounter, que `src/components/WalletForm/index.jsx` registra só depois de a despesa ser aceita. Uma falha na cotação não conta, e editar uma despesa também não. A carteira de exemplo não registra o evento, e a visita dela conta como `/coin-wallet/exemplo`.

**Por que esta:** registrar a despesa é a tarefa principal do app. Uma visita só diz que alguém abriu a página. A métrica usa o mesmo evento do "saberemos quando" da hipótese. As visitas a `/coin-wallet/carteira` ficam como apoio: a razão entre os dois números mostra quantos entram e não registram. O número é um piso, porque um bloqueador de anúncios pode impedir a contagem.

**Valor de hoje:** ainda não há número. A conta do GoatCounter existe desde 25/12/2026 (#24). O responsável lê o painel, e o número entra aqui com a data e a fonte.

## 1. Critérios

| # | Critério | Como verificar | Situação em 16/11/2026 | Evidência |
|---|---|---|---|---|
| 1 | Problema e público claros | Dá para explicar em uma frase | Atende | Frase acima |
| 2 | Hipótese a validar | Aposta escrita, com meta | Atende: meta e "saberemos quando" acima, decididas pelo coordenador em 10/11/2026 (D1) e mantidas pelo responsável em 25/12/2026 | Hipótese acima; #23 |
| 3 | Fluxo principal completo | Teste de ponta a ponta no navegador (Playwright) no CI | Atende: no build de produção, entra, registra uma despesa em dólar e confere o total em reais; com a cotação fora do ar, avisa e não salva. No ar, a AwesomeAPI responde 200 com `access-control-allow-origin: *` | `e2e/fluxo.pw.js`. `npm run build && npm run test:e2e`, 16/11/2026: 8 testes, 0 falhas. Job `e2e` verde no run 43799383630 da `main` (16/11/2026). `curl -D - https://economia.awesomeapi.com.br/json/all`, 16/11/2026: 200. Pessoa de fora: validação de produto (#25) |
| 4 | Escopo enxuto | Seção "Fora do MVP" | Atende: tudo fica no navegador | Seção 3 |
| 5 | Medição de uso | Painel da ferramenta com visitas | Parcial: código pronto (GoatCounter sem cookie, só no site publicado, rotas e evento `coin-wallet/despesa-registrada`, sem e-mail, valor nem descrição) e conta criada pelo responsável em 25/12/2026; falta ele conferir as visitas deste projeto no painel | O mesmo `curl`, 26/12/2026: 303 (a conta responde). Antes: `curl -s -o /dev/null -w "%{http_code}" https://douglasabnovato.goatcounter.com/`, 16/11/2026: 400 (conta inexistente). Código: `src/tests/medicao.test.jsx` e `e2e/fluxo.pw.js`. Conta: #24 (responsável) |
| 6 | Falhas tratadas | Testes de falha de rede, lista vazia e espera | Atende: falha de cotação, valor inválido, lista vazia e "Carregando moedas…" têm mensagem e teste | `npm test`, 16/11/2026: 56 testes, 0 falhas. `src/tests/v2.test.jsx` ("sem cotação a despesa não é salva", "valor vazio ou zero não chama a API"), `src/tests/resumo.test.jsx` ("Carregando moedas…", "sem despesas não há resumo"); falha de cotação também em `e2e/fluxo.pw.js` |
| 7 | Desempenho aceitável | Lighthouse móvel no site publicado, 3 execuções, mediana | Atende (18/11/2026): `/carteira`, 3 execuções válidas: 2,38 / 2,10 / 2,04 s, mediana 2,10 s; TBT 12 / 80 / 5 ms (mediana 12 ms); elemento do LCP `main.wallet-main > p.table-empty` nas 3 | `npx lighthouse@12.8.2 https://coin-wallet-app.netlify.app/carteira --only-categories=performance` (móvel, padrão), 18/11/2026 17h59. Antes, o bundle publicado (`index-spldz23U.js`, com o ciclo de 16/11/2026) foi conferido igual ao `npm run build` da `main` (commit 31c88cd). Série anterior, 16/11/2026, bundle `index-DT4agUWF.js`: mediana 2,29 s (#40) |
| 8 | Acessibilidade básica | axe e teclado no navegador | Atende: axe (WCAG 2.0 a 2.2, A e AA) sem violações e sem contraste "incompleto" no login, na carteira vazia, com 3 despesas, com o aviso de desfazer, no modo de edição e com o mouse sobre "Adicionar despesa", em desktop e em celular (375 px, sem rolagem horizontal). Percurso só por teclado: entra, registra, exclui e desfaz; e edita, salva e cancela uma despesa, com o foco indo ao Valor e voltando ao "Editar" da linha (#39, 18/11/2026). Foco visível conferido pelos valores do app em cada parada. O app não tem tema escuro próprio (não há `prefers-color-scheme` no CSS), por isso não há teste no escuro | `e2e/acessibilidade.pw.js`. `npm run test:e2e`, 18/11/2026: 5 testes de acessibilidade, 0 falhas (o 5º, de edição, falhou sem a correção do foco). Em 16/11/2026: 4 testes, job `e2e` verde no run 43828688307 (PR #41, commit 72b3b07, 16/11/2026). Mutação, 16/11/2026: com o gradiente #04AA6D de volta no `src/pages/Login/index.css`, `npx playwright test e2e/acessibilidade.pw.js -g login` falha com `color-contrast: button`; com #e53e3e no Excluir, `-g "com despesas"` falha com `color-contrast: #excluir-0 \| #excluir-1 \| #excluir-2` |
| 9 | Segurança e conformidade | `npm audit --omit=dev` e alertas do Dependabot pela API | Atende (26/12/2026): 0 alertas abertos; o nº 10 e o nº 12 (`cross-spawn`, desenvolvimento, altos) fecharam com a versão 7.1.2 na `main`. Em 09/12/2026: 1 alerta aberto, o alerta nº 10 do Dependabot (`cross-spawn` 7.0.6, transitivo de desenvolvimento, alto, GHSA-m6qr-m48x-3xhh, aberto em 06/12/2026, corrigido na 7.1.0), sem decisão no repositório; em 16/11/2026 eram 0. Alertas ligados pelo responsável em 16/11/2026; audit de produção sem vulnerabilidades. Sem senha real nem servidor, sem segredo no código, CSV neutraliza fórmulas (OWASP), a medição não envia dado pessoal | `gh api "repos/douglasabnovato/coin-wallet/dependabot/alerts?state=open&per_page=100" --jq length`, 16/11/2026 12:02: 0 alertas abertos; o mesmo comando, 09/12/2026: 1 (#10); 25/12/2026: 2 (#10 e #12); 26/12/2026: 0. `npm audit --omit=dev`, 16/11/2026 12:02: 0 vulnerabilidades. `src/utils/csv.js` |
| 10 | Entrega confiável | CI nos PRs e principal protegida | Atende: a `main` só recebe PR, com os jobs `verificar` e `e2e` verdes; force push e exclusão bloqueados. A Netlify publica a `main` | `gh api repos/douglasabnovato/coin-wallet/rules/branches/main`, 16/11/2026: `deletion`, `non_fast_forward`, `pull_request` e `required_status_checks` com `e2e` e `verificar` (ruleset `principal-protegida`, ativo) |
| 11 | Testes dos fluxos críticos | Testes no CI, sem `skipped` | Atende: ESLint 9 (`npm run lint`), 78 testes Vitest no job `verificar` e 16 testes Playwright no job `e2e`, sem `skip` | Na `main`, 26/12/2026, [run 51924231458](https://github.com/douglasabnovato/coin-wallet/actions/runs/51924231458) (commit `c92006e`): 74 e 16, verdes. Com os 4 testes do aviso de despesa não salva, na máquina local, 26/12/2026: 78 e 16, 0 falhas. Antes, no CI, [run 47722388395](https://github.com/douglasabnovato/coin-wallet/actions/runs/47722388395) (PR #53, 06/12/2026, 21h26 de Brasília): 66 e 10, verdes; o mesmo na `main`, run 47833205543 (07/12/2026, 10h40). `npm run lint`, `npm test` e `npm run test:e2e`, 18/11/2026: lint sem erros, 58 e 9 testes, 0 falhas, 0 pulados (#30, #39); jobs `verificar` (com o lint) e `e2e` verdes no run 44398423640 do PR #48. Em 16/11/2026: 56 e 8. Jobs `verificar` e `e2e` verdes no run 43799383630 da `main` e no run 43828688307 do PR #41 |
| 12 | Documentação honesta | README com comandos conferidos contra o `package.json` | Atende: README, este documento e `PLANO-DE-ACAO.md` conferidos contra o `package.json` e contra a saída dos testes em 18/11/2026 | Scripts `dev`, `build`, `test`, `test:e2e` e `lint` no `package.json`; link publicado: `curl`, 18/11/2026: 200 em `/` e `/carteira` |

**Endereço oficial:** https://coin-wallet-app.netlify.app/. Conferido em 18/11/2026: responde 200 em `/` e `/carteira` e serve `index-spldz23U.js`, o mesmo do build da `main`. O GitHub Pages não está ligado (`gh api repos/douglasabnovato/coin-wallet/pages`: 404; o endereço do Pages responde 404). Confirmado pelo responsável em 25/12/2026 (#26).

## Histórico

- 26/12/2026: o aviso de que a despesa não foi salva também sai ao salvar uma edição, abrir ou deixar o exemplo e entrar com e-mail. O critério 11 cita o CI da `main` e os 4 testes novos. A contagem não muda.
- 26/12/2026: 10 → 11 de 12, Finalizado: não → sim. O critério 9 fechou, com 0 alertas abertos. O 5 segue Parcial: a conta do GoatCounter existe, e falta conferir as visitas no painel. Conserto: a lista de moedas que chega depois não apaga mais o aviso de que a despesa não foi salva.
- 25/12/2026: 2 alertas abertos, com o nº 12 (`cross-spawn`), corrigidos só no `package-lock.json`; o critério 9 segue Parcial até a correção chegar à `main`. Entraram o cartão do link, o cache de `/assets/`, os cabeçalhos básicos e 3 testes no navegador. README reescrito, com o enunciado do teste técnico em [HISTORICO.md](HISTORICO.md). Resumo segue 10 de 12.
- 22/12/2026: seção North Star com a métrica proposta (#51). A contagem não muda.
- 09/12/2026: 11 → 10 de 12, Finalizado: sim → não. O critério 9 voltou a Parcial: o alerta nº 10 do Dependabot (`cross-spawn` 7.0.6, transitivo de desenvolvimento, alto, GHSA-m6qr-m48x-3xhh, aberto em 06/12/2026, corrigido na 7.1.0) não tem correção nem ADR. Critério 11 com o [run 47722388395](https://github.com/douglasabnovato/coin-wallet/actions/runs/47722388395) (66 Vitest e 10 Playwright). As tarefas 9 e 10 estão na `main` desde 19/11/2026.
- 18/11/2026: critério 7 medido de novo no ar, já com o ciclo de 16/11/2026 publicado (#40). Mediana 2,10 s (antes 2,29 s). Segue "Atende"; a contagem não muda.
- 16/11/2026, 15h02: 10 → 11 de 12. O critério 9 era "Parcial" porque a API de alertas do Dependabot respondia 403 (alertas desligados, engenharia#33, #38). O responsável ligou os alertas; a API mostra 0 abertos e o audit de produção, 0 vulnerabilidades.
- 10/11/2026: declarado 11 de 12. Revisto em 16/11/2026 contra a régua: eram 9 de 12. O 8 não tinha axe nem teclado em teste de navegador (só Lighthouse e um percurso à mão), e o 9 estava "Atende" com o Dependabot desligado (regra 1 do ciclo, engenharia#33).
- 05/11/2026, critério 10 revisto em 10/11/2026: 8 de 12. Parciais: 2 (meta proposta), 3 (pessoa de fora), 10 (Netlify sem esperar o CI); 5 "Não atende".

## 2. Tarefas

| # | Tarefa | Situação |
|---|---|---|
| 1 | Tratar deep link e recarga na Netlify | Feito |
| 2 | Corrigir a hospedagem no README | Feito |
| 3 | Mostrar a data da cotação usada | Feito |
| 4 | Resumo por categoria e exportação em CSV | Feito (#21) |
| 5 | Aviso de carregamento das moedas | Feito |
| 6 | Desfazer a exclusão (#27) | Feito no ciclo de 16/11/2026 (na `main` desde 16/11/2026, PR #43) |
| 7 | axe e teclado no navegador, no CI (#29) | Feito no ciclo de 16/11/2026 (na `main` desde 16/11/2026, PR #43) |
| 8 | Contraste dos botões e rolagem horizontal no celular | Feito no ciclo de 16/11/2026 (na `main` desde 16/11/2026, PR #43) |
| 9 | Foco na edição de despesa, com axe e teclado no navegador (#39) | Feito no ciclo de 18/11/2026 (na `main` desde 19/11/2026, PR #49) |
| 10 | ESLint 9 no CI (#30) | Feito no ciclo de 18/11/2026 (na `main` desde 19/11/2026, PR #49) |
| 11 | LCP medido de novo no ar (#40) | Feito em 18/11/2026: mediana 2,10 s |

## 3. Fora do MVP

Contas reais, sincronização entre aparelhos, migração para Redux Toolkit e filtro por categoria e mês (#28, fechada como não planejada em 18/11/2026: não serve à hipótese de registrar a primeira despesa). A lista é uma proposta e pode mudar com a decisão do responsável.

## Medições de 02/11/2026

LCP de 1,55 s, desempenho 99, acessibilidade 100 (1 execução válida de 3). Lighthouse 12.8.2 local, perfil móvel simulado, sem aparelho real.

## Medições de 03/11/2026

Lighthouse 12.8.2 local, perfil móvel simulado, no site publicado. A primeira execução de cada página falhou com `NO_FCP` (Chrome sem página pintada); as outras contam.

| Página | LCP | Desempenho | Acessibilidade |
|---|---|---|---|
| `/` | 1,30 s · 1,37 s | 100 · 96 | 100 · 100 |
| `/carteira` | 1,50 s · 2,08 s · 2,42 s | 99 · 99 · 94 | 100 · 100 · 100 |

Teclado na carteira (build local idêntico ao publicado, API real): Sair, Valor, Descrição, Moeda, Método, Tag, Adicionar despesa, Exportar CSV, Editar e Excluir. Todos com contorno ou anel de foco visível. A despesa entrou com a cotação do dia, e o resumo mostrou 100% na tag.
