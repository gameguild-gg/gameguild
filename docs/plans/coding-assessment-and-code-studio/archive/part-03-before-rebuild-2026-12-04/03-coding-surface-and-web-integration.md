# Parte 3. Coding surface e integracao web

Status: core local de autoria/resolucao, submissao/review/release e laboratorio
comprovado; aceite funcional/humano e gates finais ainda abertos. O usuario
confirmou execucao como instrutor e aluno em 2026-12-04, nao aceite academico total.

Current priority (CS-ADR-084): close the remaining
[basic official flow](../../CORE-DELIVERY.md) acceptance for both C++/WASI families.
Preserve existing evidence, case IDs and affected-consumer regressions.
CS-REF-10 and broader environments/capabilities move to part 05; expanded UX
from CS-REF-17 moves to part 06. Language expansion is 07 and Code Studio is 08.
Core usability, privacy, exact submissions, results and release remain required.
This is an explicit scope decision, not a claim that transferred gates passed.

CS-ADR-062 retires the part-05 polishing schedule and older blanket upstream
restrictions. Prioritize the SDK; make necessary surgical internal corrections
in the actual owner with compatibility tests. Keep the
[finding register](../../emception-independence/FINDINGS.md), fix in-scope defects
with their affected obligation and preserve explicit separate product deferrals.
No core repair waits for part 05 merely because it touches Emception. The new
capability phase is distinct from the retired polishing proposal.

## Objetivo

Criar `@game-guild/coding-surface` como uma nova superficie React reutilizavel
e especifica para coding assessment e grading. A superficie deve compor as APIs
publicas do Emception, os contratos de coding e o adapter de grading sem assumir
responsabilidade por rota, sessao, autorizacao ou persistencia academica.

A superficie nao sera uma IDE generica exibida do mesmo modo para todo
exercicio. Ela fornecera uma base comum de editor, arquivos, terminal, resultados
de testes e preview visual, composta por um perfil tipado para cada formato de
exercicio suportado, como funcao no modelo LeetCode ou entrada e saida.

`@game-guild/emception-ui` permanece preservado e independente. Quando for
util, composicao GameGuild existente pode ser copiada para `coding-surface`,
desde que a origem, a divergencia e o commit-base sejam registrados. A parte 3
preserva seu comportamento e consumidores. CS-ADR-054 permite os ajustes de
contratos/imports/composicao necessarios, sem remover ou redesenhar o pacote.

Pre-requisitos:

- [`01`](../../01-domain-contracts-and-typescript-adapter.md) concluido;
- [`02`](../../02-backend-code-adapter-boundary.md) concluido;
- API publica do Emception necessaria ja disponivel.

## Por que esta parte foi dividida

O plano anterior reunia caracterizacao, criacao de package, evolucao de
contratos, duas experiencias de exercicio, quatro personas, migracao web,
regressao paralela e CI. Esses trabalhos possuem riscos e evidencias diferentes.
Executa-los como uma unica unidade tornaria dificil revisar decisoes, localizar
regressoes e retomar a implementacao depois de mudancas de contexto ou merges.

Os subplanos abaixo sao gates de implementacao, nao entregas independentes para
`develop`. A estrategia do roadmap continua sendo concluir as partes 01, 02, 03
e 04 antes do PR integrado.

## Sequencia obrigatoria

Current scope, CS-ADR-084: close the existing subplan/gate IDs for the core
requirements retained by the CS-REF matrix. Scope transfers to 05/06 are
recorded there; they no longer block 03/04 acceptance. E2E core/lab work may
proceed alongside the retained UX05/06 acceptance work. No required core case,
private-data boundary or affected IDE regression is waived.

| Ordem | Subplano | IDs preservados | Resultado exigido |
| --- | --- | --- | --- |
| 3.1 | [`Caracterizacao e baseline de decisoes`](./03-coding-surface/01-characterization-and-decision-baseline.md) | `CODE-UI-01` | consumidores, contratos, copias e gaps conhecidos |
| 3.2 | [`Fundacao do coding-surface`](./03-coding-surface/02-coding-surface-foundation.md) | `CODE-UI-02` | package isolado, shell e API publica testados |
| 3.3 | [`Perfis de exercicio e fronteiras por persona`](./03-coding-surface/03-exercise-profiles-and-persona-boundaries.md) | `CODE-UI-03`, `CODE-UI-04` | `function` e `standard-io` completos nos quatro modos |
| 3.4 | [`Integracao web, estabilizacao e CI`](./03-coding-surface/04-web-integration-stabilization-and-ci.md) | `CODE-UI-05`, `CODE-UI-06`, `CODE-UI-07` | consumidores de grading migrados e regressao fechada |
| 3.5 | [`Consolidacao do contrato canonico de coding`](./03-coding-surface/05-canonical-coding-contract-consolidation.md) | `CODE-CONTRACT-CANONICALIZATION` | um unico contrato, adapter e runtime de code, sem compatibilidade artificial |
| 3.6 | [`Refundacao do coding-surface`](./03-coding-surface/06-authoring-information-architecture-and-teacher-ux.md) | `CODE-UX-01` a `CODE-UX-06` | modelo de produto, contratos/drafts, runtime, autoria, resolucao e aceite; seis subplanos internos |

Salvo as excecoes corretivas documentadas abaixo, um subplano so pode comecar
depois que o gate anterior estiver marcado como concluido em
[`IMPLEMENTATION-STATE.md`](./03-coding-surface/IMPLEMENTATION-STATE.md), com
evidencias reproduziveis. Marcar uma tarefa em um texto sem executar seu gate
nao autoriza o avanco.

A parte 3.5 foi uma excecao corretiva inserida durante a validacao da 3.4. Sua
implementacao e regressao local estao concluidas; `CODE-UI-07` permanece aberto
ate o lane `coding` executar o browser E2E com o artifact schema 2 exato.
The runner fixture now emits canonical `ExerciseType` and its focused test
passes; this does not close the real-browser gate.

A parte 3.6 refunda a experiencia com base em tarefas de instrutor e aluno e
referencias documentadas da concorrencia. A UI, os slots e os contratos nossos
podem mudar quando impedem esse modelo; o objetivo nao e preservar o wrapper
atual nem encaixar todos os formularios em um inspector fixo.

Assim como a 3.5, a 3.6 e uma excecao corretiva autorizada antes do fechamento
de `CODE-UI-07`, conforme `CS-ADR-013`. Isso nao marca esse gate como concluido
nem dispensa sua evidencia. Dentro da 3.6, cada `CODE-UX-*` depende do anterior;
a excecao nao permite pular contratos, runtime real ou aceite humano.

All of 3.6 now follows the mandatory
[Meta-Harness governance](../../03-coding-surface/GOVERNANCE.md)
and [terminal quality gates](./03-coding-surface/06-refoundation/QUALITY-GATES.md).
The critical prototype review requires
[3.6.1a](./03-coding-surface/06-refoundation/01a-prototype-workflows-and-critical-review.md)
inside `CODE-UX-01`. The user has approved its prototype design and initial
scalar scope; this is not production/runtime acceptance.

`CODE-UX-01` prepares the canonical fixture, frozen-binding contract and
lightweight tests. `CODE-UX-02` does not require a compiler build or boot.
Before real execution, `CODE-UX-03` refreshes compatible published assets and
passes actual local preflight. `CS-ADR-024` corrects the former mandatory
build/publication requirement; exact-source CI acquisition stays conditional
on the existing classifier. This removes the dependency cycle with
[`4.0`](../../04-end-to-end-validation/00-entry-baseline-and-part-3-closure.md), which
then revalidates the branch and closes the remaining official `CODE-UI-07` evidence.
`CODE-E2E-00` e o programa abrangente da parte 4 continuam depois de `CODE-UX-06`.

## Protocolo de contexto persistente

A implementacao nao pode depender da memoria da conversa ou de uma unica IA.
Qualquer IA ou pessoa que execute um subplano deve persistir as decisoes e o
checkpoint nos arquivos abaixo, em vez de apenas relata-los na conversa.
For part 3.6, apply tiered context: current state, invariants and active atomic
row first; then only relevant sections of the sources below. Do not reload the
entire historical record in every turn. These are the authoritative sources:

1. este indice e o subplano ativo;
2. [`IMPLEMENTATION-STATE.md`](./03-coding-surface/IMPLEMENTATION-STATE.md);
3. [`DECISIONS.md`](../../03-coding-surface/DECISIONS.md);
4. [`CONSUMER-MAP.md`](./03-coding-surface/CONSUMER-MAP.md);
5. [`EMCEPTION-CAPABILITY-GAPS.md`](../../03-coding-surface/EMCEPTION-CAPABILITY-GAPS.md);
6. [`DUPLICATION-REGISTER.md`](../../DUPLICATION-REGISTER.md).

### Arquivos canonicos da execucao

| Arquivo | Conteudo | Regra de atualizacao |
| --- | --- | --- |
| `IMPLEMENTATION-STATE.md` | baseline, etapa ativa, evidencias, bloqueios e proxima acao | atualizar ao iniciar, interromper e concluir cada subplano |
| `DECISIONS.md` | decisoes arquiteturais aceitas, substituidas ou rejeitadas | registrar antes de implementar uma escolha com efeito entre subplanos |
| `CONSUMER-MAP.md` | consumidor atual, ownership, destino, estado e teste de regressao | atualizar em toda descoberta ou migracao de consumidor |
| `EMCEPTION-CAPABILITY-GAPS.md` | capabilities publicas ausentes e resolucao aprovada | atualizar somente com evidencia de um gap real |
| `DUPLICATION-REGISTER.md` | codigo copiado, origem, commit-base e divergencia | atualizar no mesmo commit que cria ou altera uma copia |

O codigo e os testes continuam sendo a fonte de verdade dos contratos
executaveis. Os arquivos acima preservam contexto, razoes e evidencias; eles nao
podem contradizer silenciosamente o repositorio. Quando houver divergencia, o
executor deve verificar o codigo, registrar a correcao documental e nao inferir
o estado desejado pela memoria da conversa.

### Checkpoint obrigatorio

Antes de encerrar uma sessao ou declarar um gate concluido:

- registrar o commit-base e o estado do worktree relevante;
- registrar arquivos e contratos alterados;
- registrar comandos executados e seus resultados, sem afirmar sucesso para
  comandos nao executados;
- registrar bloqueios, decisoes ainda abertas e o proximo passo exato;
- atualizar o mapa de consumidores, gaps e duplicacoes quando aplicavel;
- manter como `em andamento` qualquer subplano cujo gate esteja incompleto.

Decisoes triviais de implementacao local nao entram em `DECISIONS.md`. Entram
ali somente escolhas que alterem fronteiras, contratos publicos, ownership,
privacidade, compatibilidade, sequencia ou escopo de outro subplano.

## Fronteiras invariantes

- `coding-surface` pode depender de `@game-guild/coding`,
  `@game-guild/grading-adapter-code` e exports publicos do Emception;
- `coding-surface` nao depende de `@game-guild/emception-ui`, `apps/web`,
  Next.js, client gerado ou server actions;
- `apps/web` possui auth, tenant, fetch, mutations, conflitos, retry e
  navegacao;
- preview local nunca cria submission, score, gradebook ou release;
- a nota oficial e produzida somente pelo pipeline servidor de grading;
- politica de review pertence a `@game-guild/grading` e nao ao catalogo da UI;
- nenhum import por `src/**` ou alias privado do Emception e permitido;
- Emception evolui por contratos genericos testados conforme CS-ADR-054, sem
  dependencias do produto; modulos de plataforma permanecem protegidos;
- contratos e persistencia de dominio nossos podem evoluir na 3.6 quando o
  modelo exigir; mudanca fisica de banco exige `SCHEMA-GATE`, migration real e
  preservacao do historico, nunca uma alteracao especulativa.

Os entrypoints publicos inicialmente permitidos sao `emception`,
`@gameguild/emception-browser` e `@gameguild/emception-ide`. Outro package
publico do Emception exige uma capability concreta registrada; sua existencia
no workspace nao e justificativa suficiente para adiciona-lo.

```mermaid
flowchart LR
    CODING["@game-guild/coding"]
    GRADING["@game-guild/grading"]
    ADAPTER["@game-guild/grading-adapter-code"]
    EMCEPTION["Exports publicos do Emception"]
    SURFACE["@game-guild/coding-surface"]
    EXISTING["@game-guild/emception-ui\npreservado e independente"]
    WEB["apps/web"]

    SURFACE --> CODING
    ADAPTER --> GRADING
    ADAPTER --> CODING
    SURFACE --> ADAPTER
    SURFACE --> EMCEPTION
    EXISTING --> EMCEPTION
    WEB --> SURFACE
```

## Fora do escopo transversal

- remodelar a arquitetura do Emception ou introduzir acoplamento de produto;
  correcoes genericas SDK-first e causas internas pontuais seguem autorizadas,
  com contratos e regressoes dos consumidores afetados;
- mover, renomear, consolidar, depreciar ou remover `@game-guild/emception-ui`;
  ajustes compativeis de contrato/import/composicao seguem CS-ADR-054/062;
- remover seus aliases, testes ou consumidores fora do grading selecionado;
- criar outra implementacao de editor, terminal, filesystem, runtime grafico,
  toolchain ou runner; compor as bibliotecas e APIs existentes em paineis nossos
  e parte explicita da 3.6;
- adicionar linguagens;
- apresentar tipos ou ambientes incompletos como suportados; uma limitacao
  existente pode permanecer explicita e indisponivel, sem fallback silencioso;
- definir ou duplicar politicas de review;
- definir a UX futura do Code Studio ou preservar collections/assets antigos;
- colocar fetch, cookies, tenant ou router dentro do package;
- alterar tabelas sem necessidade demonstrada e `SCHEMA-GATE`, ou remover
  migrations historicas.

## Modelo da superficie

### Eixos independentes

O tipo de exercicio determina a experiencia de autoria e resolucao. Ele nao
deve ser confundido com:

- **toolchain ou linguagem:** C++, JavaScript, TypeScript, Ruby, SQL ou C#;
- **capability de execucao:** terminal, test runner, preview web, canvas ou
  result set;
- **persona ou modo:** author, author-test, learner ou grader;
- **politica de review:** propriedade integral de `@game-guild/grading`.

Uma experiencia de funcao pode aceitar mais de uma toolchain. Um preview visual
pode ser usado por exercicios diferentes sem se tornar um workflow de grading.

### Catalogo alvo

| Tipo | Experiencia principal | Evidencia apresentada pela superficie |
| --- | --- | --- |
| `function` | funcao com assinatura e casos de teste, no modelo LeetCode | casos publicos, resultado por caso e diagnostics |
| `standard-io` | programa que recebe entrada e produz saida | stdin, stdout, stderr, exit code e testes |
| `project` | workspace com multiplos arquivos e suite de testes | terminal, diagnostics e arvore de resultados |
| `sql-query` | consulta sobre schema e dados controlados | result set, diagnostics e comparacao esperada |

`debugging`, completar codigo e refatorar sao normalmente variantes pedagogicas
dos tipos acima. Canvas e um recurso de saida, nao um tipo automatico. Um
projeto interativo pode exigir um perfil proprio por seu contrato de interacao,
nao apenas por mostrar graficos. A matriz de capabilities da 3.6 verifica cada
combinacao de familia, ambiente, runtime e executor oficial antes de oferta-la.

Somente `function` e `standard-io` em C++/WASI pertencem ao corte obrigatorio
de conclusao 03/04 (CS-ADR-084). Parte 05 integra os demais ambientes existentes
e capacidades; parte 06 refina a UI/UX. Cada
tipo adicional so se torna selecionavel quando possuir contrato canonico,
renderers dos quatro modos, evidencia executavel e testes E2E. Tipos
futuros nao aparecem como opcoes desabilitadas e nao recuam para outro tipo.

### Modos

| Modo | Dados recebidos | Acao permitida | Efeito academico |
| --- | --- | --- | --- |
| `author` | draft completo | editar e validar definicao | nenhum |
| `author-test` | revisao candidata completa | executar preview | nenhum |
| `learner` | delivery redigida | editar, executar preview publico e submeter | somente pela API oficial |
| `grader` | snapshot, submission e evidencias autorizadas | inspecionar e revisar | somente por comando da API |

O modo visual nao concede permissao. A aplicacao entrega apenas os dados que a
API autorizou para a persona. Modos e tipos de exercicio sao ortogonais e nenhum
deles escolhe uma politica de review.

### Commands e estado local

A superficie emite intencoes tipadas como `onDefinitionChange`, `onPreviewRun`,
`onSubmit` e `onReviewDecision`; ela nao chama endpoints. Workspace local pode
preservar arquivos de trabalho, mas nao substitui draft, submission ou grade no
servidor. A chave deve ser namespaced por tenant, assessment revision, actor e
attempt. Dados privados nunca entram no storage do learner.

## `EMCEPTION-GATE`

Se a superficie precisar de funcao ausente na API publica:

1. registrar a capability, caso de uso, consumidor e evidencia em
   `EMCEPTION-CAPABILITY-GAPS.md`;
2. provar que composicao pelos exports publicos nao resolve;
3. especificar a melhoria generica e validar seu contrato antes da implementacao;
4. implementar e testar no SDK independente, sem regras ou imports GameGuild;
5. consumir apenas exports publicos e ajustar os consumidores necessarios,
   incluindo `ui-emception`, preservando sua compatibilidade;
6. executar os gates proprios do SDK, da IDE/UI e da integracao afetada;
7. pedir decisao somente para conflito estrutural, dependencia nao declarada,
   mudanca incompativel ou ampliacao do escopo aceito. Limitacao explicita exige
   evidencia; nao impor reducao de escopo apenas porque o SDK precisa mudar.

CS-ADR-054 substitui o veto geral de edicao. Encontrar um gap nao autoriza
contorna-lo com um runtime paralelo ou enfraquecer o oracle. O ponto afetado
continua aberto ate a correcao ou uma decisao explicita de produto.

## Validacao consolidada

Os subplanos definem seus testes incrementais. Antes de concluir toda a parte 3,
executar ao menos:

```bash
pnpm --filter @game-guild/coding-surface test
pnpm --filter @game-guild/coding-surface typecheck
pnpm --filter @game-guild/emception-ui test
pnpm --filter @game-guild/web test -- src/components/learning
pnpm --filter @game-guild/web test:browser:coding-cycle
pnpm --filter @game-guild/web build
```

O filtro Vitest deve corresponder aos arquivos realmente tocados. O teste
browser usa personas separadas quando cruza author, learner e grader.

## Criterios de conclusao

- os seis subplanos possuem aceite de seus requisitos retidos em 03/04,
  com evidencias e transferencias 05/06 explicitas no estado e na matriz;
- autoria, author test, learner e grader de code usam `coding-surface`;
- `function` e `standard-io` oferecem experiencias proprias sobre o mesmo shell;
- autoria e resolucao usam superficies orientadas a tarefa, configuracao por
  tipo e paineis adaptaveis, sem formularios injetados no output;
- os seis gates internos da 3.6 possuem evidencia do corte vigente da matriz
  `CS-REF-*`, incluindo drafts, privacidade, execucao WASI, usabilidade funcional
  e aceite humano; CS-REF-10 continua aberto na 05, UX ampliada na 06;
- o catalogo aceita novos tipos sem acoplar linguagem, persona ou review;
- nenhuma informacao privada aparece no contexto learner;
- Emception e consumido somente por APIs publicas;
- app mantem ownership de API, auth e navegacao;
- `@game-guild/emception-ui`, seus aliases, consumidores fora de grading e
  testes permanecem funcionais;
- duplicacoes, divergencias, gaps e decisoes estao registrados;
- CI valida a nova superficie como consumidor sem redefinir release do
  Emception;
- Emception permanece independente e seus consumidores passam as regressoes;
  qualquer mudanca necessaria de
  persistencia nossa passou por `SCHEMA-GATE`, migration e validacao de upgrade.
