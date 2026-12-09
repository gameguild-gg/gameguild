# Coding assessment, grading adapter e refundacao do Code Studio

Status: partes 1 e 2 implementadas; core das partes 03/04 com evidencia local,
aceite final ainda aberto. CS-ADR-084 separa a entrega funcional, expansao de
capacidades (05), UI/UX (06), linguagens (07) e Code Studio condicional (08).

Data: 2026-11-06.

Atualizado: 2026-12-09.

Current scope decision: [CS-ADR-103 / D-04-20](./GRADING-VALIDATION-SCOPE.md).
Close essential coding grading and a basic Quiz regression in 03/04. The broader
group/policy/concurrency/weighted-result matrix moves to the
[shared Code + Quiz program](../grading-cross-adapter-validation/README.md),
after coding-core acceptance. Existing tests/evidence remain intact; no pass is
created by transfer. E2E-01's typed delivery selection/reporting is locally
qualified under CS-ADR-104 / D-04-21; the two bounded gradebook cases still need
actual API/browser evidence. Next: core failures, then basic gradebook/Quiz
proof. Roadmap 05-08 retains its existing order.

Prioridade atual (CS-ADR-103, refinando CS-ADR-084): concluir o aceite do
[fluxo basico de dois exercicios](./CORE-DELIVERY.md). A3, submissao/review/release
e laboratorio compartilhado possuem provas locais; o usuario confirmou execucao
como instrutor e aluno. Faltam os negativos e verificacoes de gradebook nomeados,
walkthrough academico humano, catalogo/comandos de validacao e gates finais/CI.
Nao reiniciar a preparacao do laboratorio nem investigacoes SDK ja qualificadas.
Corrigir bloqueios demonstrados e executar as regressoes afetadas, sem declarar
concluido o restante do programa.
Priorizar o SDK; se a causa estiver em um componente interno, corrigi-lo de
forma cirurgica, respeitando a arquitetura e o comportamento valido existente.
Planos substituidos ficam em [archive/](./archive/README.md), fora da sequencia
ativa. A etapa 05 trata de ambientes/capacidades; nenhum reparo necessario ao
core espera por ela apenas por tocar o Emception.

Resumo em portugues para alinhamento com o responsavel pelo Emception:
[alteracoes realizadas, pendencias e propostas](./RESUMO-EMCEPTION-PT-BR.md).

## Objetivo

Este conjunto de planos organiza a evolucao de exercicios de codigo sem
misturar tres produtos diferentes:

1. o dominio de coding e sua integracao com grading;
2. a superficie de autoria, execucao e revisao baseada no Emception;
3. um possivel Code Studio para uso dentro do Lexical.

O trabalho parte do fluxo de coding assessment que ja existe. Ele nao parte do
Code Studio antigo e nao transforma o Emception em codigo de propriedade deste
projeto. Cada parte pode evoluir sem fazer grading depender de um tipo concreto
de assessment e sem obrigar o Lexical a conhecer regras academicas.

## Decisoes que governam todos os planos

- `@game-guild/grading` permanece independente de quiz, code, Emception e UI.
- `@game-guild/coding` sera o dominio TypeScript de exercicios de codigo, sem
  React, Next.js, browser, armazenamento ou workflow academico.
- `@game-guild/grading-adapter-code` traduzira coding para os contratos
  genericos de grading. Ele nao sera uma IDE e nao executara codigo no browser
  como autoridade academica.
- `GameGuild.Learning.Assessments.CodeAdapter` sera o modulo backend especifico
  de code, equivalente arquitetural ao modulo `QuizAdapter`.
- `@game-guild/coding-surface` sera a superficie React reutilizavel por autoria,
  test run, tentativa learner e revisao. Rotas, autorizacao e persistencia
  continuam na aplicacao.
- O Emception sera consumido somente por seus exports publicos documentados.
  CS-ADR-054 autoriza correcoes e extensoes genericas do SDK, com contratos e
  regressoes proprios. O Emception deve funcionar sem dependencias de coding,
  grading, Learning, auth ou configuracao da GameGuild.
- Novas capabilities do Emception devem ser aditivas, opt-in e retrocompativeis.
  Correcoes genericas preservam comportamento valido, nao um defeito conhecido
  como default. Remover APIs ou mudar contratos de forma incompativel exige uma
  decisao registrada, nao uma condicional para grading.
- Coding e grading se adaptam ao contrato publico do Emception. Uma
  conveniencia de grading nunca justifica retirar exports, toolchains, run
  types, configuracoes, demos ou comportamentos usados pelos consumidores
  atuais do Emception.
- O pacote atual `@game-guild/emception-ui` continua onde esta, com seus
  consumidores e comportamento preservados. Ajustes de contratos, imports e
  composicao necessarios a separacao estao autorizados; nao remover o pacote
  nem substituir sua UI pela experiencia de grading. Consumidores alheios ao
  fluxo de grading nao sao migrados para `coding-surface`.
- `@game-guild/grading-executor-code` sera o package privado do worker oficial,
  seu bundle browser, testes e bindings historicos. Consome contratos publicos
  de coding e Emception, sem depender de UI; devolve evidencia tecnica ao
  backend. O motor generico `emception/testing` permanece no Emception.
- `@game-guild/coding-surface` sera uma implementacao paralela para grading.
  Ela pode copiar codigo de `@game-guild/emception-ui`, mesmo que isso produza
  duplicacao intencional. Nao deve depender do package preservado nem transforma-lo
  em base compartilhada durante este programa.
- Toda duplicacao criada ou encontrada sera registrada em
  [`DUPLICATION-REGISTER.md`](./DUPLICATION-REGISTER.md). Revisar agora as copias
  e acomodacoes causadas pela antiga restricao upstream; convergir somente
  quando houver responsabilidade e contrato comuns comprovados.
- O Code Studio antigo e evidencia historica, nao especificacao. Collections,
  assets, runners, layouts, JSON e UX antigos nao sao requisitos implicitos.
- A implementacao inicial de coding-surface tambem nao e uma especificacao a
  preservar. A parte 3.6 pode substituir componentes e evoluir contratos nossos
  para atender autoria e resolucao de qualidade, sem remodelar grading ou
  Emception. Evidencia de seguranca e dados reais permanecem protegidos.
- Um Code Studio novo, caso seja aprovado, sera um plugin do Lexical para
  experimentar codigo. Ele nao sera um assessment e nao usara
  `grading-adapter-code`.
- Scores, pesos e percentuais academicos usam inteiros escalados conforme o
  contrato de grading. Nenhum contrato novo introduzira `float`, `double` ou
  `decimal` como fonte academica de verdade.
- Nao ha mudanca de tabela prevista. Se surgir necessidade real, a fase para no
  `SCHEMA-GATE`; uma alteracao aprovada deve incluir migration real e preservar
  todo o historico existente.
- Versoes congeladas de adapters e migrations historicas nunca serao removidas
  sob o argumento de que sao legacy.

## Baseline consolidada apos o merge da `develop`

A implementacao incorporada pelo merge `7bd88df57d` da `develop`, em
2026-11-09, passa a ser a baseline inicial de compatibilidade deste programa.
Cada fase ainda deve reconfirmar seu commit-base pelo `BASELINE-GATE`. Em
especial:

- contratos, packages, toolchains, supply chain, CI e suites atuais do
  Emception sao upstream autoritativo e nao serao remodelados por grading;
- o ciclo browser de coding ja existente e sua infraestrutura de build web
  isolado e observacao causal sao testes de regressao a preservar e evoluir;
- dead letter e replay do academic outbox pertencem ao core generico de
  assessments e nao ao futuro `CodeAdapter`;
- versionamento e publicacao do Emception seguem o processo existente do
  repositorio e nao sao uma entrega deste roadmap;
- o worker de publicacao agendada nao substitui os comandos explicitos usados
  pelos cenarios de validacao de coding.

As partes sob ownership deste programa se adaptam a essa baseline. Uma
divergencia encontrada no Emception recebe contrato e regressao na tool
independente quando for um defeito generico (CS-ADR-054); nao vira rollback,
acoplamento ao produto ou refatoracao oportunista dentro de coding/grading.

## Fronteiras alvo

| Componente | Responsabilidade | Nao pode possuir |
| --- | --- | --- |
| `@game-guild/grading` | contratos, value objects, registry e workflow genericos | code, quiz, UI ou Emception |
| `@game-guild/coding` | definicao, respostas, resultados e validacao de coding | React, API, storage ou nota oficial |
| `@game-guild/grading-adapter-code` | traducao entre coding e grading | UI, rotas, banco ou runner concreto |
| `Assessments.CodeAdapter` | adapter servidor, worker e stages especificos de code | regras de quiz ou alteracoes no core por tipo |
| `@game-guild/grading-executor-code` | integracao executavel oficial, budgets, receipts e artefatos historicos | nota academica, auth, UI ou imports de apps |
| `@game-guild/coding-surface` | UI e sessao local de preview sobre APIs publicas do Emception | sessao autenticada, attempt, autorizacao ou persistencia academica |
| `@game-guild/emception-ui` | superficie existente com comportamento preservado e contratos reconciliados | ser fonte de contrato do executor ou depender do worker servidor |
| `apps/web` | composicao de rotas, personas, API e navegacao | regras academicas escondidas em componentes de rota |
| Emception | IDE, workspace, toolchains e execucao neutra | regras de grading da GameGuild ou reducao de capabilities existentes para acomodar grading |
| Code Studio futuro | experiencia Lexical de codigo, se aprovada | grading, assessment ou requisitos herdados automaticamente |

## Arquitetura pretendida

```mermaid
flowchart LR
    GRADING["@game-guild/grading"]
    CODING["@game-guild/coding"]
    TSADAPTER["@game-guild/grading-adapter-code"]
    SURFACE["@game-guild/coding-surface"]
    EXISTINGUI["@game-guild/emception-ui\npreservado"]
    WEB["apps/web"]
    API["GameGuild.Learning.Assessments"]
    CODEADAPTER["Assessments.CodeAdapter"]
    WORKER["@game-guild/grading-executor-code"]
    EMCEPTION["Emception public API"]
    LEXICAL["@game-guild/lexical-surface"]
    STUDIO["Code Studio futuro e condicional"]

    TSADAPTER --> GRADING
    TSADAPTER --> CODING
    SURFACE --> CODING
    SURFACE --> TSADAPTER
    SURFACE --> EMCEPTION
    WEB --> SURFACE
    EXISTINGUI --> EMCEPTION

    CODEADAPTER --> API
    CODEADAPTER --> WORKER
    WORKER --> CODING
    WORKER --> EMCEPTION
    WEB --> API

    STUDIO -. capability publica .-> EMCEPTION
    STUDIO -. plugin aprovado .-> LEXICAL
```

As setas representam dependencia de quem esta na origem para quem esta no
destino. O core de grading nao aponta para code. O core backend de assessments
conhece somente suas portas genericas; o host registra o adapter concreto.

## Ordem obrigatoria de execucao

O documento preparatorio
[`00`](./00-legacy-code-studio-build-unblock.md) e um desbloqueio operacional
independente: remove uma dependencia legada que quebra o ambiente web, mas nao
inicia o dominio de coding nem a refundacao do Code Studio. Ele recebe PR
proprio para `develop` e deve ser integrado antes do smoke real e do PR de
AIReview.

| Ordem | Plano | Entrega | Pre-requisito para avancar |
| --- | --- | --- | --- |
| 1 | [`01`](./01-domain-contracts-and-typescript-adapter.md) | dominio coding e adapter TypeScript | contratos e testes de conformidade fechados |
| 2 | [`02`](./02-backend-code-adapter-boundary.md) | modulo backend separado e core sem code | build, testes e arquitetura backend verdes |
| 3 | [`03`](./03-coding-surface-and-web-integration.md) | integracao funcional de autoria, resolucao e revisao; function e standard-io em C++/WASI | gates dos seis subplanos no corte CS-ADR-084; runtime, dados, usabilidade basica e consumidores comprovados |
| 3.R | [Emception independence checkpoint](./EMCEPTION-INDEPENDENCE-AND-RECONCILIATION.md) | executor separado, SDK generico e regressoes dos consumidores afetados | dependencia demonstrada define o bloqueio; pendencias de expansao possuem destino explicito, nunca falso sucesso |
| 4 | [`04`](./04-end-to-end-validation-and-cutover.md) | E2E e aceite do core academico ja integrado | fluxo oficial, erros/acesso, gradebook, laboratorio humano, builds e CI aprovados |
| 5 | [`05`](./05-execution-environments-and-capabilities.md) | ambientes existentes, canvas e capacidades adicionais de coding | 03/04 aceitos; contratos, execucao real e compatibilidade por capacidade |
| 6 | [`06`](./06-coding-surface-ui-and-ux.md) | UI/UX do instrutor, aluno e revisor sobre as capacidades entregues | 05 aceito; tarefas, layouts, acessibilidade e aceite humano |
| 7 | [`07`](./07-emception-capability-and-language-review.md) | expansao aditiva de linguagens, com subplanos proprios | 03-06 aceitos; baseline comum e decisao independente por linguagem |
| 8 | [`08`](./08-code-studio-discovery-and-refoundation.md) | descoberta e eventual refundacao do Code Studio | decisao de produto; contratos estaveis e baseline de linguagens pertinente |

Nao se inicia a fase 2 enquanto a fase 1 estiver apenas parcialmente definida.
As fases 05-08 nao bloqueiam o aceite do core delimitado em 03/04. O checkpoint
3.R conserva suas evidencias e regressoes; defeitos que afetem o core sao
corrigidos na fase afetada. Material substituido foi movido para
[archive/](./archive/README.md), sem etapa ou gate proprio na sequencia ativa.
Os planos 05/06 nao reutilizam os IDs CODE-POL. Linguagens e Code Studio foram
renumerados, com links atualizados e historico preservado.

### Core proof and repairs in the affected phase

CS-ADR-062 withdraws the scheduled polishing phase from CS-ADR-043. Preserve
CS-ADR-041's required basic coding/grading proof in parts 03/04. Prove simple
`function` and `standard-io` exercises through
authoring, publication, a real learner attempt, official review, release and
learner result retrieval. A local execution, unit count or standalone IDE
does not prove official grading.

The [part 4 acceptance plan](./04-end-to-end-validation/06-acceptance-and-develop-integration.md)
defines the mandatory core oracle and evidence handoff. Keep the
[single findings register](./emception-independence/FINDINGS.md):
errors remain errors, unsupported resources remain explicitly unavailable and
each confirmed defect retains its reproducer, owner and repair oracle. Do not
hide failures, reduce assertions or silently cancel existing required UX work.
CS-ADR-084 makes the core and remaining E2E safety/acceptance work the scope for
closing 03/04. CS-REF-10 and expanded environments move to 05; broader CS-REF-17
UX moves to 06. Preserve required core usability, all case IDs and failure
evidence. Demonstrated dependencies and affected-consumer regressions block
their flow; broader checkpoint evidence stays separate. Generic
repairs have standing authorization with contract/compatibility evidence;
unrelated products and incompatible scope changes still require a decision.

Use the [SDK-first policy](./EMCEPTION-INDEPENDENCE-AND-RECONCILIATION.md#sdk-first-repair-policy)
to select a public-contract correction or a surgical internal repair. Contract,
independent failing test, implementation and compatibility gates belong to the
same repair. Parts 03/04 retain their original evidence and progress. Optional
extensions and explicit unrelated-product deferrals remain separate. The new
05/06 phases have explicit product scope; no automatic polishing phase returns.
CS-ADR-085 reconstructs [part 03](./03-coding-surface-and-web-integration.md)
as a completion plan: contracts/authoring (03-A), learner/review/host behavior
(03-B), then human acceptance and part-04 CI handoff (03-C). Packages, consumer
integration and the shared lab already exist. The
[baseline](./03-coding-surface/BASELINE.md) distinguishes local proof, missing
qualification and confirmed defects. Former gate IDs remain mapped in
[TRACEABILITY.md](./03-coding-surface/TRACEABILITY.md); historical instructions
and the long execution ledger are in the dated archive.

The compact [state](./03-coding-surface/IMPLEMENTATION-STATE.md), governance,
current gates and consumer map govern execution. Core part-04 preparation and
named oracles continue alongside part 03; their final acceptance stays open
until local core/human gates and E2E-00 official CI are complete. This avoids
requiring E2E-00 before the proofs needed to close it. No case, failure or
artifact/conditional provenance requirement is waived. A new independent IDE
release is not a prerequisite for an unchanged-runtime consumer.

A parte 4 tambem possui sequencia interna obrigatoria. Catalogo, lifecycle,
contratos/API, browser, laboratorio web e aceite ficam em
[`04-end-to-end-validation/`](./04-end-to-end-validation/), com estado e
decisoes persistentes para que a validacao nao dependa da conversa.

A parte 7 e executada por subplanos. O baseline comum precede todos; JavaScript
precede TypeScript; Ruby, SQL e C# podem avancar independentemente depois da
baseline. Suporte no Emception, preview GameGuild e grading oficial possuem
gates distintos.

## Estrategia de integracao em `develop`

As partes 01, 02, 03 e 04 formam uma unica entrega integrada. Elas permanecem
na mesma linha de trabalho ate o fechamento do catalogo E2E da parte 04. Somente
depois de todos os gates dessas quatro partes passarem sera aberto um PR unico
para `develop`, contendo dominio, adapters, backend, superficie e validacao.

Keep generic SDK/internal repairs and product integration in reviewable commits,
with the Emception architecture and compatibility evidence available to its
maintainer. PR review is not a repeated permission gate for each in-scope fix.
No part-05 delivery or new release is required to validate repairs needed for
the current core. After the 01-04 PR, parts 05 and 06 use scoped, independently
validated deliveries without mixing new languages into those changes.

A parte 07 usa outra cadencia: cada linguagem e uma entrega independente. O
suporte e implementado e validado integralmente em sua propria branch; depois,
abre-se um PR exclusivo dessa linguagem para `develop`. JavaScript deve estar
integrado antes de iniciar o PR de TypeScript. Ruby, SQL e C# podem avancar em
paralelo depois da baseline, mas nenhuma branch pode depender de codigo ainda
nao integrado de outra linguagem.

Se o subplano 7.0 exigir codigo compartilhado, essa fundacao recebe um PR
preparatorio separado para `develop` e deve ser integrada antes dos PRs de
linguagem. O processo posterior de release da `main` permanece fora deste
roadmap; cada PR apenas cumpre o requisito de changeset vigente quando ele for
aplicavel.

Documento transversal:
[`DUPLICATION-REGISTER.md`](./DUPLICATION-REGISTER.md) registra todas as copias
aceitas entre a superficie preservada e os novos packages. Ele deve acompanhar
as partes 1, 3, 4, 5, 6, 7 e 8 quando houver copia ou convergencia.

## Matriz de preservacao do Emception

| Plano | Relacao permitida com Emception | Alteracao destrutiva permitida |
| --- | --- | --- |
| 1 | contratos GameGuild descrevem identidades e reports sem importar Emception | nenhuma |
| 2 | backend recebe reports por portas proprias; nao altera o runtime browser | nenhuma |
| 3 / 3.R | `coding-surface` usa APIs publicas; o checkpoint extrai o executor e corrige SDK/consumidores com contratos genericos | nenhuma; compatibilidade e independencia obrigatorias |
| 4 | valida e aceita o cutover dos consumidores de grading realizado na parte 3 | nenhuma |
| 5 | integra ambientes/capacidades publicas; corrige SDK e causas internas pontuais quando necessario | nenhuma; independencia e compatibilidade obrigatorias |
| 6 | reorganiza a UI/UX propria consumindo os contratos comprovados | nenhuma; nao redesenha a IDE independente |
| 7 | adiciona linguagens de forma aditiva | nenhuma; breaking change exige decisao propria |
| 8 | Code Studio futuro consome capabilities publicas existentes | nenhuma |

Nesta matriz, "aditiva" significa que packages, exports, toolchains, run types,
defaults, demos e consumidores existentes continuam validos. Duplicar uma
composicao para `coding-surface` e preferivel a modificar o produto Emception
para satisfazer uma necessidade exclusiva de grading.

## Gates globais

### `BASELINE-GATE`

Antes de editar, cada fase registra o commit, os consumidores atuais, os testes
que caracterizam o comportamento e os defeitos ja conhecidos. Um teste novo nao
pode converter um defeito conhecido em comportamento desejado sem decisao.

### `ARCH-GATE`

Cada package e assembly respeita a direcao de dependencia deste documento.
Imports privados, aliases para internals ou condicionais de `contentType` no
core bloqueiam a fase.

### `CI-SCOPE-GATE`

O CI distingue dois impactos que nao podem ser confundidos:

- mudancas em coding, `grading-adapter-code`, `grading-executor-code`,
  `coding-surface`, `CodeAdapter` ou seus consumidores executam o ciclo de
  coding como validacao de consumidor;
- somente mudancas reais nas fontes, build, empacotamento ou release do
  Emception entram no escopo produtor de artifact e publicacao do Emception.

Uma mudanca de grading nao deve forcar uma nova release do Emception apenas
para obter cobertura E2E. Da mesma forma, o novo package nao pode ficar fora do
ciclo browser por nao viver sob `tools/emception/**`. A classificacao e seus
testes fazem parte da entrega que introduzir esses paths.

### `SCHEMA-GATE`

Qualquer necessidade de tabela, coluna, indice ou alteracao de tipo interrompe
a implementacao. A proposta deve explicar por que os contratos e tabelas atuais
nao bastam, listar bancos afetados e incluir migration, criacao limpa, upgrade e
rollback operacional. Nao se altera snapshot sem migration correspondente.

### `EMCEPTION-GATE`

Ausencia de uma API publica do Emception vira um achado com contrato generico,
teste independente e correcao no modulo responsavel, conforme CS-ADR-054/062.
Priorizar o SDK; uma causa interna comprovada recebe reparo cirurgico na camada
correta, mantendo sua arquitetura e compatibilidade.
Nao reduzir o escopo apenas porque a correcao e upstream; nao criar copia do
runtime, import privado ou regra de produto no SDK. Pedir decisao para conflito
estrutural, dependencia nao declarada, ampliacao de escopo ou incompatibilidade
real. Revalidar a tool independente e todos os consumidores afetados.

### `EMCEPTION-NON-REGRESSION-GATE`

Uma evolucao generica autorizada por CS-ADR-054/062 fecha seu gate quando:

- introduzir capacidades aditivas/opt-in ou corrigir defeitos com contratos e
  regressoes, preservando defaults validos;
- mantiver packages, exports, toolchains, run types e configuracoes publicas
  existentes;
- nao levar politica, DTO ou workflow academico para dentro do Emception;
- mantiver verdes os testes, demos e consumidores atuais, inclusive
  `@game-guild/emception-ui`;
- possuir testes proprios da nova capability e testes do novo consumidor.

Uma mudanca incompativel exige decisao de produto e plano de versionamento do
proprio Emception, independente deste roadmap. Ela nao pode ser justificada nem
executada como parte do grading.

### `CUTOVER-GATE`

O cutover deste programa ja trocou, na parte 3, somente os fluxos de grading
explicitamente selecionados para `coding-surface`. A parte 4 valida e aceita
essa integracao; nao executa uma segunda migracao. O gate nao autoriza remover
ou redesenhar `@game-guild/emception-ui`, o coding assignment preservado ou
demais consumidores. Ajustes compativeis de contrato, import, composicao e
testes seguem CS-ADR-054/062. Remocao posterior exige trabalho separado e
evidencia de cobertura equivalente.

### `DUPLICATION-GATE`

Copias entre `emception-ui` e `coding-surface` sao permitidas e nao bloqueiam a
entrega. Cada copia deve registrar origem, destino, motivo, divergencias e
responsavel no registro de duplicacoes. EMC02-D avalia se ha contrato publico
generico que justifique convergencia, com regressao dos consumidores e registro
da decisao. A permissao de melhorar o SDK nao obriga consolidar UIs nem manter
uma duplicacao usada apenas para contornar um defeito corrigivel no SDK.

### `DISCOVERY-GATE`

Nenhum package novo de Code Studio sera iniciado antes das perguntas e provas
do plano 08. O resultado valido da descoberta pode ser inclusive nao criar o
package.

## Regra de validacao

Cada fase executa primeiro os testes de menor custo e amplia somente depois:

1. fixtures, parsers e contratos;
2. testes unitarios do package ou modulo tocado;
3. typecheck e testes de arquitetura;
4. integracao API/web;
5. Playwright por persona;
6. build amplo quando o escopo justificar.

Falhas externas ou preexistentes devem ser classificadas com evidencia. Elas
nao autorizam reduzir a cobertura da parte alterada. Mudancas que afetem quiz,
review, release ou resultado learner tambem seguem
[`docs/testing/quiz-grading/AGENT_PROTOCOL.md`](../../testing/quiz-grading/AGENT_PROTOCOL.md).

## Estado do programa

| ID | Estado atual | Evidencia de conclusao |
| --- | --- | --- |
| `CODE-FOUNDATION` | concluido em 2026-11-18 | plano 01, packages, fixtures, ADR e testes isolados concluidos |
| `CODE-BACKEND` | implementado; evidencia no plano 02 | revalidar regressoes afetadas no aceite integrado |
| `CODE-SURFACE` | core local comprovado; aceite aberto | plano 03 no corte CS-ADR-084 |
| `CODE-E2E` | core/laboratorio locais comprovados; aceite aberto | negativos, gradebook, humano e CI da parte 04 |
| `CODE-CAPABILITIES` | planejado; depende de 03/04 | parte 05 e seu state.md |
| `CODE-UX-EXPANSION` | planejado; depende de 05 | parte 06 e seu state.md |
| `EMCEPTION-BASELINE` | depende de 03-06 e baseline independente pertinente | subplano 7.0 aprovado |
| `EMCEPTION-JAVASCRIPT` | bloqueado por baseline | subplano 7.1 classificado |
| `EMCEPTION-TYPESCRIPT` | bloqueado por baseline e JavaScript | subplano 7.2 classificado |
| `EMCEPTION-RUBY` | bloqueado por baseline | subplano 7.3 classificado |
| `EMCEPTION-SQL` | bloqueado por baseline | subplano 7.4 classificado |
| `EMCEPTION-CSHARP` | bloqueado por baseline | subplano 7.5 classificado |
| `CODE-STUDIO-DISCOVERY` | pendente | decisao registrada pelo plano 08 |
| `DUPLICATION-REGISTER` | atualizado pela parte 1 | atualizado a cada copia; reconciliacao em EMC02-D e nas fases consumidoras |

O estado desta tabela deve ser atualizado ao final de cada fase, junto com os
comandos executados e os blockers restantes. Um plano so recebe estado
`concluido` quando seu gate final estiver integralmente satisfeito.

O registro de duplicacoes e um documento vivo e deve ser atualizado no mesmo
commit que introduzir, remover ou fizer divergir uma copia.
