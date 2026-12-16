# Coding surface decision log

Status: ativo durante a parte 3.

Este arquivo preserva decisoes que afetam mais de um subplano. Ele nao e um
diario de implementacao e nao substitui contratos ou testes. Uma decisao nova
deve usar o proximo ID `CS-ADR-NNN`, registrar evidencia e ser escrita antes da
implementacao que depende dela.

Status permitidos: `proposta`, `aceita`, `substituida` e `rejeitada`.

## `CS-ADR-118`. Observe learner privacy through the complete official browser host

Recorded: 2026-12-11. Status: aceita. Paired D-04-35.

- The existing complete official source owns `CG-PROJECTION-PRIVATE-001` only
  with five actual stages per family: delivery, after-practice, withheld,
  released and an independent fresh Member browser session. Keep all prior
  cases, academic flows, no-grade tampering and recovery requirements.
- Require owner/private positive canaries, actual authorized public/denied
  reads, immutable identity, exact public workspace, HTTP/DOM/log/storage
  inspection and unchanged academic snapshots. New read-only contexts contain
  no persisted draft by the existing product contract; do not manufacture one.
- Console events shared by page/worker are deduplicated by object identity,
  never text. Distinct identical messages still count independently. Draining
  and owned listener cleanup retain their original failure oracle.
- Keep the original HTTP-only observer composable. One separate learner
  observer owns console/storage/document inspection per page, with a live
  pending-read view and owned cleanup. Private read stages reuse the owning
  flow's verified API pair, not discarded replacement sign-ins that can evict
  retained credentials. Independent fresh browser proof renews once. No
  authentication policy change, automatic 401 retry or waived denial.
- No new CLI/lifecycle/library, product/API/SDK/auth/schema or canonical change.
  Strict contracts/independent REDs precede behavior. The
  [privacy ledger](../../../testing/coding-grading/private-projection-evidence.md)
  retains actual failures and gates.
- Actual `host-official-ojPphI` / `host-solving-9Xl97w` qualify the complete
  24/eight-case sources, all original obligations, eight academic flows,
  twenty gradebook stages and ten privacy rows. Nine stable gates and the
  125-source/275-gate/286-PNG self-audit pass; canonical bytes stay unchanged.
  Preserve the four aborted server headers/eight uncaught labels as
  unclassified web-host diagnostics. Functional qualification is not a clean-
  host, human, final CI or whole-03/04 pass. Five automated source obligations
  and one human walkthrough remain unmapped; no product/SDK/auth/schema change.

## `CS-ADR-117`. Prove identity rejection at the official service boundary

Recorded: 2026-12-11. Status: aceita. Paired D-04-34.

- Extend the existing full contract source, not a second CLI or a report replay.
  Require two canonical backend SubmitAsync positives and 32 single-axis
  negatives across both families, with actual persistence and zero executor,
  grade-item, result-evidence or finalization effects on rejection.
- Use real registered adapters/resolvers/handlers and public contracts. Only
  the external executor/finalization port is recorded in the isolated test;
  this proves backend service integration, not HTTP/auth or real execution.
- Keep all original 72/282 rows, reconcile the new backend total to 316 and
  require all added names plus stable actual IDs. Old reports cannot certify
  the strengthened oracle. Preserve original gates and canonical statuses.
- Allowed files, RED sequence and gate commands are in the
  [identity ledger](../../../testing/coding-grading/identity-source-evidence.md).
  Product/API/SDK/schema sources and historical failures remain untouched.

## `CS-ADR-001`. Superficie paralela para grading

- Data: 2026-11-18.
- Status: aceita.
- Contexto: `@game-guild/emception-ui` e um produto existente, com consumidores,
  aliases e testes que nao pertencem integralmente a grading.
- Decisao: criar `@game-guild/coding-surface` como superficie paralela.
  Consumidores de grading selecionados podem migrar; o package existente nao e
  editado, movido, deprecado ou removido.
- Alternativa rejeitada: decompor `emception-ui` para transforma-lo na base
  compartilhada da nova superficie.
- Consequencias: duplicacao de composicao GameGuild e aceita temporariamente e
  deve constar no `DUPLICATION-REGISTER.md`.
- Evidencia: indice da parte 3 e roadmap principal.
- Afeta: 3.1, 3.2, 3.4.

## `CS-ADR-002`. Efeitos academicos pertencem ao host

- Data: 2026-11-18.
- Status: aceita.
- Contexto: a mesma superficie atende preview local e fluxo oficial, mas somente
  a aplicacao possui sessao, tenant, autorizacao e client da API.
- Decisao: `coding-surface` emite intents tipadas e nunca chama endpoints nem
  persiste submission, score, review ou release.
- Alternativa rejeitada: encapsular fetch e mutations academicas no package de
  UI.
- Consequencias: `apps/web` adapta dados e comandos; refresh usa a fonte do
  servidor.
- Evidencia: contratos das partes 01 e 02 e indice da parte 3.
- Afeta: 3.2, 3.3, 3.4.

## `CS-ADR-003`. Tipo, toolchain, persona e review sao eixos independentes

- Data: 2026-11-18.
- Status: aceita.
- Contexto: inferir experiencia pelo tipo de teste, linguagem ou review cria
  acoplamento e impede extensao segura.
- Decisao: o tipo do exercicio e discriminado no contrato canonico; toolchain,
  capabilities, modo e politica de review permanecem ortogonais.
- Alternativa rejeitada: deduzir tipo por extensao, linguagem ou
  `tests[].kind`.
- Consequencias: o registro exige renderers explicitos e falha para tipo nao
  registrado. O corte inicial implementa somente `function` e `standard-io`.
- Evidencia: dominio e adapter da parte 01.
- Afeta: 3.2, 3.3, 3.4.

## `CS-ADR-004`. Contexto de execucao persistido em arquivos

- Data: 2026-11-18.
- Status: aceita.
- Contexto: a parte 3 atravessa varias sessoes, merges e contextos de IA.
- Decisao: estado, decisoes, consumidores, gaps e duplicacoes possuem arquivos
  canonicos atualizados em cada checkpoint.
- Alternativa rejeitada: depender da conversa ou de comentarios temporarios.
- Consequencias: um gate nao esta concluido enquanto as evidencias e a proxima
  acao nao estiverem registradas em `IMPLEMENTATION-STATE.md`.
- Evidencia: protocolo de contexto persistente do indice.
- Afeta: todos os subplanos.

## `CS-ADR-005`. Proposta inicial de formato paralelo para o tipo de exercicio

- Data: 2026-11-18.
- Status: substituida por `CS-ADR-008` antes de release.
- Contexto: o formato inicial nao possuia um discriminante de experiencia,
  enquanto o payload de Learning continha apenas testes e toolchain. Inferir a
  experiencia por linguagem ou por `tests[].kind` violaria `CS-ADR-003`.
- Decisao historica: preservar o formato incompleto e adicionar outro formato
  com `exerciseType: function | standard-io` e fallback na bridge do host.
- Motivo da substituicao: nao havia dado oficial que justificasse dois formatos;
  a proposta criava compatibilidade artificial dentro do mesmo desenvolvimento.
- Consequencias atuais: `CS-ADR-008` tornou `exerciseType` obrigatorio no unico
  contrato canonico. Nao ha fallback, tabela ou migration.
- Evidencia: inventario e consolidacao da parte 3.5.
- Afeta: 3.3 e 3.4.

## `CS-ADR-008`. Um unico contrato canonico para code antes do lancamento

- Data: 2026-11-18.
- Status: aceita.
- Contexto: contratos paralelos e adapters historicos foram criados durante o
  mesmo programa de implementacao. Nao ha dados, revisoes ou submissions
  publicados que exijam compatibilidade.
- Decisao: consolidar o formato completo atual como o primeiro contrato
  canonico de code. `exerciseType` e obrigatorio; tipos de propriedade de code
  nao usam sufixos numericos preventivos; existe somente um adapter e uma
  toolchain corrente.
  `schemaVersion: 1` e a identidade `adapterVersion: "1"` permanecem como
  discriminantes estritos, sem parser ou registro alternativo.
- Alternativa rejeitada: preservar caminhos criados apenas durante o
  desenvolvimento sob a justificativa de compatibilidade futura.
- Consequencias: fixtures locais podem ser descartadas, nao ha migration e
  payloads incompletos falham fechado. Contratos V1 importados do grading
  generico permanecem fora deste corte.
- Evidencia: ausencia de release e inventario inicial da parte 3.5.
- Afeta: partes 01, 02, 3.3, 3.4 e 3.5.

## `CS-ADR-006`. Bridge de wire pertence ao host

- Data: 2026-11-18.
- Status: aceita.
- Contexto: o DTO atual usa PascalCase e a estrutura historica de Learning,
  enquanto `coding-surface` deve consumir contratos canonicos e nao conhecer
  endpoints ou DTOs da aplicacao.
- Decisao: manter a conversao wire-canonico em `apps/web`; a superficie recebe
  somente contratos de `@game-guild/coding` e emite submissions canonicas.
- Alternativa rejeitada: fazer `coding-surface` depender dos tipos ou actions de
  `apps/web`.
- Consequencias: auth, tenant, mutations, retry e navegacao permanecem no host.
- Evidencia: consumidores mapeados em `CONSUMER-MAP.md`.
- Afeta: 3.4.

## `CS-ADR-007`. Browser cycle exige artifact exato e falha fechado

- Data: 2026-11-18.
- Status: aceita.
- Contexto: o CDN versionado presente no workspace ainda usa manifest schema 1,
  mas o coding cycle V3 exige schema 2, receipt, fingerprint e identidade
  congelada do adapter, nao um novo compilador para cada commit de UI.
- Decisao: validar a identidade Toolchain antes de montar o runtime e executar
  o browser E2E. O helper oficial exige artifact do source exato somente quando
  sua classificacao de mudancas o determina; caso contrario, o consumidor usa
  o pacote versionado existente. A verificacao local e do CI permanece
  fail-closed. A correcao desta distincao esta em `CS-ADR-024`.
- Alternativas rejeitadas: relaxar o verificador, aceitar o artifact legado ou
  fabricar manualmente manifest e provenance.
- Consequencias: os testes de package, componentes, API e runtime podem passar
  localmente; a conclusao do gate browser depende da evidencia do lane com o
  artifact correto.
- Evidencia: `apps/web/scripts/coding-cycle-toolchain-support.mjs`,
  `scripts/ci/acquire-emception-release.py` e lane `coding` em
  `.github/workflows/pr-verify.yml`.
- Afeta: 3.4.

## `CS-ADR-009`. Correcao test-only do binding do adapter extraido

- Data: 2026-11-18.
- Status: aceita.
- Contexto: a parte 2 moveu `CodeAssessmentTypeAdapter.cs` para o modulo
  `GameGuild.Learning.Assessments.CodeAdapter`, mas o teste de binding do
  Toolchain ainda lia o path removido dentro de Assessments.
- Decisao: atualizar somente a referencia de arquivo em
  `tools/emception/grading/toolchain-binding.test.mjs` para o path atual.
- Alternativas rejeitadas: recriar um arquivo legado no path antigo ou remover
  a verificacao de paridade.
- Consequencias: nenhuma fonte, runtime, default ou UI do Emception muda; o
  teste volta a verificar as mesmas constantes no owner atual do adapter.
- Evidencia: build do runtime grading com 49 testes verdes e bundle Vite verde.
- Afeta: 3.4.

## `CS-ADR-010`. Workbench proprio sobre o runtime headless

- Data: 2026-11-19.
- Status: aceita.
- Contexto: a primeira implementacao de `coding-surface` renderizava o
  componente monolitico `Ide` de `@gameguild/emception-ide`. Embora o package
  e os contratos fossem novos, Explorer, docking, canvas, terminal e hierarquia
  visual continuavam sendo a IDE generica. Isso contradizia o modelo de
  superficie orientada ao tipo de exercicio e a experiencia observada no
  Learning permanecia praticamente igual ao `Coding assignment` anterior.
- Decisao: `coding-surface` possui o workbench visual. Ele usa o entrypoint
  publico headless `createEmception()` para runtime, VFS e test runner, e usa
  Monaco para editar os arquivos autorizados. O package nao renderiza `Ide`,
  nao importa internals e nao modifica Emception ou `emception-ui`.
- Alternativas rejeitadas: renomear apenas a opcao no Learning; aplicar CSS
  sobre a IDE completa; ou alterar/decompor o package mantido pelo time do
  Emception.
- Consequencias vigentes: tabs, contexto, console e resultados pertencem ao
  novo package. A composicao headless permanece; controllers e intents nossos
  podem evoluir na refundacao. A restricao original de canvas/terminal a um
  perfil futuro foi substituida por `CS-ADR-012`: sao capabilities ortogonais,
  sujeitas a prova da combinacao e nao a criacao artificial de outro tipo.
- Evidencia: `packages/features/coding-surface/src/coding-workbench.tsx` e teste
  que prova a ausencia do componente monolitico.
- Afeta: 3.2, 3.3, 3.4 e validacao 4.0.

## `CS-ADR-011`. Autoria e execucao usam superficies distintas

- Data: 2026-11-19.
- Status: substituida por `CS-ADR-012`; mantida como historico do plano inicial.
- Contexto: a primeira autoria de coding reutilizou a superficie de execucao e
  injetou formularios de linguagem, arquivos e testes nos slots do workbench.
  Isso misturou configuracao do exercicio, codigo, terminal e edicao de testes
  numa coluna longa, mesmo quando o Learning oferecia largura suficiente. O
  seletor de tipo tambem nao selecionava um editor de configuracao proprio,
  como ocorre no registry de tipos do Quiz.
- Decisao: criar `CodingAuthoringSurface` como shell exclusivo do professor e
  manter `CodingSurface` orientada a execucao. A autoria tera workbench amplo e
  inspector lateral com Setup, Tests e Files. Um registry tipado selecionara o
  editor, validacao, defaults e capabilities de cada `exerciseType`. O estado
  de formulario sera um draft discriminado que pode estar incompleto; o
  contrato canonico `CodingAuthoringDefinition` so sera produzido depois da
  validacao. Formularios de autoria nao serao injetados em slots genericos do
  console ou do explorer.
- Alternativas rejeitadas: apenas ampliar o container atual; manter todos os
  formularios abaixo do terminal; ou adicionar condicionais de tipo no host sem
  um boundary de perfil.
- Consequencias: `standard-io` expoe somente testes stdio e `function` somente
  casos funcionais; troca de tipo trata dados incompativeis explicitamente. A
  composicao responsiva usa a largura real do container. O runtime headless e
  os exports publicos do Emception continuam preservados e nenhuma mudanca em
  `@game-guild/emception-ui` e necessaria.
- Evidencia: inspecao humana da autoria no Learning e plano
  `06-authoring-information-architecture-and-teacher-ux.md`.
- Afeta: 3.2, 3.3, 3.4, 3.6 e entrada da parte 4.

## `CS-ADR-012`. Refundacao orientada ao produto, nao ao wrapper atual

- Data: 2026-11-19.
- Status: aceita.
- Contexto: a revisao do fluxo e das referencias oficiais de LeetCode,
  HackerRank, Codio, CodeGrade e CodinGame mostrou que mover formularios para
  uma lateral nao resolve autoria, resolucao, recuperacao e validacao da
  atividade. O usuario autorizou reescrever o plano para refundar a superficie,
  sem preservar por preciosismo a implementacao inicial.
- Decisao: executar a 3.6 em seis etapas de produto, dados, runtime, autoria,
  learner/reviewer e integracao. Autoria e resolucao possuem composicoes
  proprias sobre uma fundacao compartilhada; paineis sao adaptados a tarefa,
  sem largura lateral obrigatoria. Componentes, slots e contratos nossos
  podem ser substituidos quando o modelo exigir, com consumidores e dados
  inventariados. Nao criar compatibilidade V2 especulativa.
- Decisao de modelo: familia, preparacao pedagogica, linguagem/ambiente,
  capabilities, apresentacao e politica academica sao eixos separados.
  Canvas e terminal podem atender familias existentes quando a combinacao
  estiver comprovada; nao sao reservados a um futuro tipo visual. Debugging
  normalmente e variante de starter code. Function e standard I/O sao o corte
  inicial; arrays/matrizes exigem decisao de viabilidade e escopo explicita.
- Fronteiras preservadas: grading possui score/review/release; apps/web e o
  dominio possuem persistencia/autorizacao. Emception e emception-ui nao sao
  editados. Mudanca necessaria de banco segue `SCHEMA-GATE` e migration real;
  nenhum dado existente e descartado apenas por ser de desenvolvimento.
- Alternativas rejeitadas: manter a arvore atual a qualquer custo; colocar toda
  a autoria num inspector estreito; tratar canvas como tipo; adicionar campos
  somente na UI sem persistencia; ou expandir para todas as features dos concorrentes.
- Consequencias: qualidade e medida pelos casos `CS-REF-*`, incluindo jornadas
  humanas e recursos. A matriz e requisito planejado, nao evidencia de sucesso.
  Limitacoes nao podem ser descartadas pelo executor para declarar conclusao.
- Evidencia: indice 3.6, `06-refoundation/COMPETITIVE-BASELINE.md` e
  `06-refoundation/ACCEPTANCE-MATRIX.md`.
- Afeta: 3.2 a 3.6, entrada da parte 4 e criterios de aceite do roadmap.
- Substitui: `CS-ADR-011` e a restricao de capabilities futuras de `CS-ADR-010`.

## `CS-ADR-013`. Preparacao do harness precede validacao da refundacao

- Data: 2026-11-19.
- Status: aceita.
- Contexto: 3.6 exigia runtime/browser reais, mas a fixture canonica e a
  aquisicao do artifact estavam somente em 4.0, bloqueado pela propria 3.6.
- Decisao atualizada em 2026-11-20 (`CS-ADR-024`): `CODE-UX-01` prepara fixture,
  contrato de artefatos e testes leves; `CODE-UX-03` sincroniza os binarios
  publicados compativeis e passa preflight local antes da execucao real.
  `CODE-UX-02` nao depende de build ou boot do compilador. 4.0 revalida na branch
  reconciliada e fecha a evidencia oficial de `CODE-UI-07`.
- Alternativas rejeitadas: esperar 4.0 para testar 3.6; substituir execucao real
  por mocks; relaxar provenance; ou declarar aceite E2E so com preflight verde.
- Consequencias: gates de produto e gate CI conservam evidencias distintas;
  indisponibilidade do artifact bloqueia o runtime afetado sem autorizar
  manifest fabricado ou alteracao no Emception.
- Evidencia: sequencia 3.6.1 -> 3.6.6 -> 4.0.
- Afeta: 3.4, 3.6 e 4.0.

## `CS-ADR-014`. One revision-bound problem and one authoring draft

- Date: 2026-11-19.
- Status: accepted as the implementation model; contract/persistence work is
  still pending `CODE-UX-02`.
- Evidence: `ProgramContent.JsonBody` already stores the coding definition;
  `ProgramContentAuthoringService` already owns JSON draft storage, expected
  revision/ETag and publication. The separate coding upsert currently writes
  `ProgramContent.JsonBody` directly. The current UI skips autosave while
  invalid, and a code edit is not itself a complete authoring draft.
- Decision: reuse Learning's shared draft and publication boundary. Add
  missing problem/reference concepts to the owned coding JSON contract and
  snapshot, with TS/backend/projection parity. Do not create a second mutable
  problem editor in lesson metadata or a second coding-draft table.
  The refounded host must converge its authoring entry points on that draft;
  the legacy direct upsert is not a parallel writer for the new editor.
- Draft: use a distinct incomplete discriminated authoring state, with stable
  file/case IDs. Server Saved means an acknowledged expected-revision write.
  Optional local recovery is explicitly local, scoped to actor/tenant/content/
  base revision and reconciled before restoring. The shared server draft is
  not per-author private storage. Teacher-only references use authorized
  authoring data; never silently put them in learner recovery or VFS.
- Data: preserve existing definitions and immutable submissions. Actual
  published data has not been counted in this session; inventory through
  authorized reads before changing its interpretation. No schema/migration
  change is authorized by this observation alone; existing JSON storage is
  the first implementation path.

| Field | Current authoritative location | Target owner / persistence | Revision and projection rule |
| --- | --- | --- | --- |
| Lesson title, slug, catalog description | Learning authoring payload / `ProgramContent` | host remains the single editable owner | capture any title needed for immutable assessment presentation; navigation metadata is not the problem answer context |
| Problem statement | absent as an explicit coding field; `JsonBody` is already occupied by coding | coding problem data within the existing authoring JSON; render with existing content primitives | freeze with the coding revision; learner/reviewer use that frozen problem, not mutable lesson chrome |
| Examples and constraints | absent as structured coding data | same problem object, never separate UI-only fields | learner-visible and snapshot-bound; example/reference are distinct concepts |
| Family and function signature | `ExerciseType`; signatures currently repeated in functional groups | coding draft/definition; one coherent function signature | normalize/reconcile cases explicitly; no inference from test kinds or preset |
| Language, toolchain, execution requirements | `Environment`, canonical toolchain and limits | coding execution contract + host binding to the exact runtime | freeze reproducibility requirements; resolve only supported combinations |
| Starter and support files | `Data.Files`, visibility/modifiable flags | coding definition, stable identities and protected-file rules | only public authorized files reach learner delivery/VFS |
| Reference/wrong solutions | no dedicated concept; private files currently mean compilation inputs | protected authoring validation data separate from starter/support files | a validation solution replaces the intended candidate files in an isolated validation operation; never compiles accidentally alongside starter or reaches learner data |
| Tests, visibility and expected values | `Tests.Public`/`Private`, canonical test contracts | coding owns technical cases; grading owns academic value semantics | freeze IDs/expected data; private cases excluded by server projection, not hidden controls |
| Runtime capability availability | partly preset features / profile flags | public API identity + environment + requirements + authorized mode resolver | derived availability; persist requirements, not a mutable assertion of support |
| Panel sizes, selected task/file and output tab | component state | surface local view preferences | no effect on snapshots, permissions or scoring |
| Incomplete teacher draft | React fields; valid-only direct upsert | existing Learning JSON draft + expected revision | recover through the host; cannot pretend to be a validated definition |
| Learner edits and scratch cases | namespace helper and browser storage | host-scoped local recovery; server submission stays authoritative | tenant/actor/revision/attempt isolation; restore mutable allowed text files only |
| Validation result | in-memory run result | local diagnostic evidence bound to candidate and runtime identity | invalidate after material edits; no academic status or fake persisted success |
| Published assessment revision | grading immutable manifest/snapshot | existing grading/domain publication flow | include the exact coding/problem candidate; subsequent edits cannot rewrite it |
| Official submission/review/release | grading runtime API and frozen response | grading and authorized host commands | immutable submission capture, retry key, released-result policy; no surface-owned score or release |

- Rejected: using a canonical definition type for invalid form state; storing
  statement only in a React prop; reusing private starter files as a reference
  solution; an autosave label that claims server persistence after a local edit.
- Implementation trace and layouts:
  [`PRODUCT-MODEL.md`](./reference/PRODUCT-MODEL.md).
- Affects: `CS-REF-06` through `09`, `15`, `16`, `19`, `22`; `CODE-UX-02` onward.

## `CS-ADR-015`. Compound values require an explicit upstream disposition

- Date: 2026-11-19.
- Status: initial scalar-only scope explicitly accepted by the user on
  2026-11-20; compound support remains deferred, not implemented.
- Evidence: the installed public `emception/testing` entry point successfully
  generates an integer function harness and rejects Array parameters, returns
  and nested array values. The source and official Courses validator retain a
  scalar-only contract. Generic custom test callbacks are not a typed compound
  function transport provided by the runtime.
- Decision: continue the initial function/I/O experience with the four
  currently supported scalar kinds, record `EMC-GAP-001` with the Emception
  owner, and add arrays/matrices only through a coherent public harness and
  official executor contract. The user explicitly answered yes to the initial
  simple-type scope. This resolves the CS-REF-18 product disposition, not
  array/matrix capability or browser/server execution conformance.
- No workaround: no private imports, upstream patch, parallel compiler/harness
  or unexplained conversion of arrays to strings.
- Affects: `CS-REF-18`, `CODE-UX-01` and subsequent supported-family options.

## `CS-ADR-016`. Verified artifacts and measured budgets are distinct from layout

- Date: 2026-11-19.
- Status: accepted technical execution rule; source-build assumption corrected
  by `CS-ADR-024`. Published compatible assets exist; local refresh is pending.
- Decision: keep `verifyCodingCycleToolchain()` and conditional exact-source
  CI acquisition intact. Consumers may reuse the matching published package;
  a schema-1 local manifest or successful prototype is not official execution
  evidence. Preserve old generated assets before an owned refresh; do not
  overwrite an unowned release or manufacture a schema-2 manifest.
- Evidence: the actual local manifest fails preflight. GitHub's read-only
  exact-name query for HEAD `723eeeb84589cfb23b0def630ee46ead02890acc`,
  tree `c1236b3e35c0da3eed4e79135eb6b7090b91863f`, returned zero artifacts.
  No artifact was downloaded. Fixture contract tests and all 26 lightweight
  preflight tests pass independently of that missing runtime evidence.
- Subsequent evidence, 2026-11-20: published 4.5.2 manifests pass the frozen
  binding check. The earlier current-HEAD artifact query did not test this
  consumer path and does not justify a mandatory source build.
- Resource rule: one browser worker, one execution, sequential builds and at
  least two logical CPUs left free. Use the measured host entry criteria and
  startup/output/cleanup thresholds in `PRODUCT-MODEL.md`. Never start the
  historical 12 GiB coding-cycle build on the currently pressured host merely
  to discover the same missing artifact later in boot.
- Affects: `CS-REF-10` through `12`, `21`, all real-runtime gates and part 4.

## `CS-ADR-017`. Meta-Harness governs all refoundation slices

- Date: 2026-11-19.
- Status: accepted by explicit product instruction.
- Decision: every atomic slice follows Specification -> Contract/schema ->
  Test -> Minimal implementation -> Quality gate. Adopt the invariant/import
  graph, negative constraints, tiered context, structural Stop & Ask and
  Builder/Auditor passes in
  [`GOVERNANCE.md`](./GOVERNANCE.md).
- Terminal: use [`QUALITY-GATES.md`](./QUALITY-GATES.md), with
  strict checks, actual selected cases and exit 0. Missing tests, required skips
  and relaxed assertions cannot pass. Runtime and human acceptance are separate.
- Memory: keep `IMPLEMENTATION-STATE.md` as the single required state ledger;
  retain numbered ADRs here. Update compact active instructions after each
  approved slice, without deleting historical evidence or unresolved failures.
- Consequence: plans 3.6.1 through 3.6.6 use explicit atomic sequences. New test
  infrastructure remains a planned deliverable until implemented and executed.
- Affects: all `CODE-UX-*` gates and UXP prototype slices; no production change.

## `CS-ADR-018`. Resolve prototype workflow gaps before design approval

- Date: 2026-11-19.
- Status: remediation implemented; design subsequently accepted on 2026-11-20
  (`CS-ADR-022`). Historical findings below explain the iteration.
- Evidence: critical review identified UX-F01..06. The prototype's preview
  ignores edited problem/starter; typed authoring and failure/validation/
  recovery states are missing; realistic host constraints require another
  layout iteration. Historical navigation/overflow checks remain limited.
- Decision: perform
  [`3.6.1a`](../archive/part-03-before-rebuild-2026-12-04/03-coding-surface/06-refoundation/01a-prototype-workflows-and-critical-review.md)
  inside the current CODE-UX-01 gate, with typed synthetic states, independent
  behavioral oracles, adversarial audit and human design review. Complete
  teacher and learner journeys before approving the implementation blueprint.
- Boundary: no real runtime/API/database or official grading in this prototype.
  Simulated controls are allowed for design inspection and labeled as such.
  Product contract implementation remains in CODE-UX-02 onward.
- Dependency: design/contract work does not require runtime boot. The user
  separately accepted initial scalar scope in CS-ADR-015; actual local asset
  readiness remains required before CODE-UX-03 execution under CS-ADR-024.
- Affects: UX-F01..06, existing CS-REF acceptance mappings and current handoff.

## `CS-ADR-019`. Name authoring validation explicitly

- Date: 2026-11-19.
- Status: accepted by explicit product instruction.
- Decision: use **Validate exercise** for the authoring tab, heading and task
  references; localized labels must also name the exercise explicitly.
- Boundary: this checks exercise configuration and reference/incorrect
  solutions. Assessments/Grading separately evaluates learner submissions,
  assigns official scores and controls review/release. No academic effects
  belong to the authoring validation task.
- Affects: prototype copy and refoundation terminology only; existing internal
  IDs and contracts are unchanged. This does not complete any UXP slice.

## `CS-ADR-020`. Disposable, typed interactive design specimen

- Date: 2026-11-20.
- Status: accepted execution choice within UXP-01; not product acceptance.
- Decision: keep the HTML entry directly openable with classic browser scripts,
  checked using strict TypeScript/JSDoc and separate presentation types. Node
  tests inspect the same scripts; Playwright owns one browser, sequential pages
  and cleanup. No bundler, new dependency, application server or human CLI.
- Fixtures: incomplete drafts, stable identities and declared synthetic outcomes
  model interactions only. No source interpreter, compiler, academic scoring or
  actual persistence command. Unknown fixture inputs cannot invent a verdict.
- Isolation: preview receives an explicit redacted projection and independent
  scratch/files. Teacher data in this public design specimen is synthetic;
  this is not an authentication or production secrecy proof.
- Acceptance: UXP terminal evidence, human design acceptance, artifact provenance
  and compound-value scope remain separate obligations. Production never imports
  these disposable scripts. CS-ADR-019's Validate exercise naming is retained.
- Affects: UXP-01..06 inside CODE-UX-01 only.

## `CS-ADR-021`. Prototype audit completion is distinct from product acceptance

- Date: 2026-11-20.
- Status: accepted technical handoff; human design and scalar-scope acceptance
  subsequently recorded in `CS-ADR-015/022`.
- Decision: UXP-01..06 now have an implemented interactive specimen, a frozen
  oracle checklist and strict terminal evidence. Preserve the five author tasks,
  typed family-specific cases, independent preview and separate learner work.
  The production implementation still follows 3.6.2..3.6.6 after gate closure.
- Evidence: 11 contract tests and 13 browser journeys, no skips; inspected
  1600x1000, 1280x720 and 390x844 captures. Same-agent Auditor fixed typed-command,
  capability, focus, long-case layout, pending-signature and scratch/file-version
  defects without relaxing checks. This is not an independent human review.
- Simulation boundary: examples have declared recorded outcomes; arbitrary code
  is not evaluated. Save/recovery is scoped per-tab memory with a simulation
  label, never actual server durability. Preview submits no academic work.
  Canvas pixels and terminal echo are presentation specimens only.
- Current obligations: baseline documentation/contract closure and subsequent
  real runtime/production acceptance. `CS-ADR-024` corrects the former universal
  exact-source artifact requirement; local synchronized assets still need
  actual preflight in CODE-UX-03. No upstream/platform, dependency or database
  change is authorized here.

## `CS-ADR-022`. Represent the editor composition in the design specimen

- Date: 2026-11-20.
- Status: design iteration implemented; prototype design explicitly accepted
  by the user on 2026-11-20. Production usability/runtime acceptance remains open.
- Context: plain source forms did not resemble the intended Monaco-backed
  author/learner workflow, obscuring how file operations would actually fit.
- Decision: add UXP-07 within 3.6.1a. One disposable visual workbench composes
  numbered/colorized native editing, explorer, open tabs, per-file caret/scroll
  and modification indicators. Author file creation/rename checks relative
  paths and collisions; deletion is confirmed. Closing tabs never deletes data.
  Learner/preview retain supplied-file permissions; no new academic policy.
- Boundary: no actual Monaco/Emception initialization, compiler, alternate VFS,
  dependency or upstream/UI change. The same visual editor treats protected
  reference solutions separately, outside learner delivery. Unsupported file
  sets report unrecorded simulation outcomes instead of invented verdicts.
- Gate: strict contracts/lint, required behavioral oracles and captures at
  1600x1000, 1280x720 and 390x844; independent human/runtime gates remain open.
- Consequence: production may replace the native-text specimen with declared
  Monaco/public runtime integration while preserving the accepted interactions.
  Visual similarity is not API, language-service or runtime conformance.

## `CS-ADR-023`. Artifact production must not deploy the independent IDE

- Date: 2026-11-20.
- Status: safety finding retained; proposed build-only CI prerequisite
  withdrawn and superseded by `CS-ADR-024`. No workflow change or dispatch.
- Evidence: committed HEAD `40a8470b4694e4b092b270ec8160aa07f34d6739`, tree
  `5d59e6bbbbc88e092fdca19ffa43a30a23d0dbc9`, has no producer runs/artifacts.
  The real manifest check still fails. The inspected green workflow
  [44523205221](https://github.com/gameguild-gg/gameguild/actions/runs/44523205221)
  skipped the producer and uploaded no artifact.
- Correction to earlier handoff: `publish_packages: false` does not make the
  current manual workflow build-only. Its `deploy-pages` condition explicitly
  includes every `workflow_dispatch`. Using it as previously suggested could
  publish a feature-branch IDE to the shared GitHub Pages environment.
- Boundary: do not dispatch that path, replace an unowned local release,
  fabricate provenance, accept unrelated binaries or relax frozen identity.
- Planning correction: the absence of a producer result for a consumer commit
  was not evidence that a new toolchain or a CI change was required. Compatible
  4.5.2 manifests are published. The old proposal is not an open owner decision
  or a blocker for CODE-UX-01/02; use the consumer path in `CS-ADR-024`.
- Acceptance retained: verified local frozen identity before real execution,
  actual runtime conformance and no unintended deployment. A manifest check,
  workflow dispatch or overall green status alone is not runtime acceptance.
- Affects: artifact preparation before CODE-UX-03 and CS-REF-21; no platform,
  runtime/IDE, CI, schema or migration changes are required by this correction.

## `CS-ADR-024`. Consume published runtime assets without rebuilding the IDE

- Date: 2026-11-20.
- Status: accepted by explicit user instruction to correct the plan.
- Invariant: coding-surface owns its web UI and consumes public Emception APIs.
  It neither publishes the independent IDE nor changes its source, consumers
  or release workflow to validate our product.
- Evidence: npm metadata returns 4.5.2 for both `emception` and
  `@gameguild/emception-toolchain`. The
  [Toolchain manifest](https://cdn.jsdelivr.net/npm/@gameguild/emception-toolchain@4.5.2/cdn/manifest.json)
  and [Core CDN manifest](https://cdn.jsdelivr.net/npm/emception@4.5.2/cdn/manifest.json)
  both pass `requireFrozenCodeToolchain(CODE_TOOLCHAIN_V3, manifest)`.
  Local canonical/web manifests remain schema 1 and fail. No full artifact
  download, local synchronization, compiler build or runtime execution occurred.
- Decision: reuse the pinned published assets. Before real execution, preserve
  old generated copies, synchronize using the existing host path and verify
  actual local source/served manifests. Do not accept a stale legacy copy or
  the helper's 4.4.0 fallback for the current grading binding. `dev:fast` only
  syncs missing assets; the sync helper can retain schema 1. An explicit,
  backed-up refresh is needed, not just a dev restart.
- CI distinction: `needs_source_release()` applies exact HEAD/tree provenance
  only to its classified source changes. Preserve this rule and inspect all
  changed paths, including dependency manifests/lockfiles. Feature-package or
  documentation changes do not universally require a producer run. A local
  pinned consumer manifest check does not replace required CI provenance.
- Sequence: CODE-UX-01 owns product/design/contract preparation and lightweight
  tests; CODE-UX-02 owns domain/draft behavior without compiler execution.
  CODE-UX-03 owns actual asset readiness/G-PREFLIGHT before real runtime tests.
  CS-REF-21 remains required there; CODE-UI-07 still needs official browser CI.
  No unexecuted gate is marked complete by this documentation correction.
- Fallback only: a local source build may be used if compatible assets cannot
  be obtained or a separately approved runtime change requires it. Reuse the
  existing build/verification path under measured CPU/memory limits; it is not
  required for the published 4.5.2 assets and must not run on every dev startup.
- Negative constraints: no hand-written manifest/provenance, relaxed binding,
  silent version fallback, destructive replacement, mandatory IDE deployment,
  new release, CI rewrite or package publication. G-PREFLIGHT and real browser
  execution remain separate from the passing remote manifest observation.
- Supersedes: the mandatory build-only producer proposal in CS-ADR-023 and the
  unconditional artifact/preflight ordering in CS-ADR-007/013/016/021.
- Affects: UX01-C, UX03-A, CS-REF-21 and part 4 artifact terminology/handoff.

## `CS-ADR-025`. Incomplete authoring is a separate, non-executable document

- Date: 2026-11-21.
- Status: accepted implementation detail of CS-ADR-014; implemented and audited
  in scope. UX02-A's broader G-API gate remains open (external test/resource stop).
- Contract: `coding-authoring-draft`, not a falsely typed
  `CodingAuthoringDefinition`. Problem, one function signature, starter/support
  files, stable test/case IDs, explicit language/runtime selection, frozen
  toolchain identity and isolated reference/incorrect solutions belong to
  this author-only JSON. Numeric/boolean edits remain text buffers while
  incomplete. A missing I/O expectation is `null`; empty stdout is `""`.
- Boundary: parsers enforce bounded shape/IDs and reject injected academic or
  validation-result fields. Incomplete semantic values may be saved, but the
  document cannot pass existing definition/delivery/official adapter parsers.
  Selecting a runtime does not assert that the combination can execute.
- Changes: family/signature/environment/toolchain changes require an impact
  plan and explicit confirmation. Cancel returns a cloned current draft;
  confirmation of a stale baseline fails. Compatible parameter values match
  unique names/types, not guessed positions or ambiguous names. Duplication
  takes fresh IDs from the host, never random IDs or browser state in coding.
- Persistence: reuse the existing Learning JSON draft/revision boundary;
  tests use the same synthetic JSON fixtures in TS and the actual EF-backed
  authoring service. No new server store, API DTO, platform module, migration,
  generated client or new writer is introduced in this slice. Production
  persistence ports/recovery and immutable publication are UX02-B/C work.
- Preservation: canonical definitions, active host writers, retained snapshots
  and historical migrations are unchanged. No automatic data conversion is
  run. Explicit import rejects mixed families or conflicting signatures rather
  than discarding existing tests. Published-data counts remain unknown; an
  authorized inventory/disposition is still required before a breaking cutover.
- Rejected: making canonical parsers permissive, treating private starter files
  as reference solutions, embedding validation/grade state in the draft, inferring
  environment from a preset/file name, and claiming frontend-only persistence.
- Affects: UX02-A; CS-REF-06/07/09/22 contract preparation. It does not close
  their production acceptance or CODE-UX-02 by itself.

## `CS-ADR-026`. Revision-bound Learning persistence and author-only recovery

- Date: 2026-11-21.
- Status: implemented/tested UX02-B preparation inside CS-ADR-014/025 boundaries;
  broader G-API and production integration remain open.
- Persistence: coding-surface consumes a typed port. The web host uses existing
  authorized Learning get/save actions and JSON/revision storage; token/tenant
  come from the authenticated server context, not the local isolation scope.
  No endpoint, server store, platform rule, table or migration is added.
- Concurrency: one in-flight request freezes the draft being sent. Saved needs
  its exact next revision and body acknowledgement. Newer edits stay unsaved;
  failures retain them. A conflict cannot retry automatically even after a
  failed reload. Explicit discard/reload cannot erase edits made in flight.
- Metadata: the host supplies an atomic revision/payload pair. A newer coding
  reload cannot authorize a write with an older title, settings or metadata.
  The lesson coordinator must adopt the whole acknowledged/reloaded lesson
  and remain the single save loop; the new port is not a second autosave.
  This integration is required at the planned UI cutover, not claimed done now.
- Recovery: private reference/case buffers stay in the authorized author session.
  Checkpoints are cloned memory values, bound to tenant/actor/course/content
  and draft/publication revisions. Cross-scope/stale recovery is rejected.
  Dispose or changed scope prevents a late response from reviving old state.
  Acknowledged work recovers from the server on another device/refresh;
  unsynced memory does not survive page closure/refresh and is never called Saved.
  No private draft is put in browser/learner storage or error logs.
- Failures: unauthorized, conflict, invalid-data and unavailable remain explicit.
  Invalid snapshots, cyclic/non-serializable metadata or wrong acknowledgements
  cannot turn into saved state. Raw private exceptions are not exposed/logged.
- Evidence: strict contracts before behavior; initial missing implementations
  failed the planned oracles. Same-agent audit then reproduced six concrete
  lifecycle/identity/metadata defects before their fixes. Both families share
  the backend fixture. Terminal details are in the single implementation ledger.
- Preservation: active editor/writers, canonical definitions, official grading,
  published data, generated client, dependencies and Emception/UI stay unchanged.
  No compiler/build/publication prerequisite is introduced. Actual publication/
  projections are UX02-C; human/runtime acceptance remains separate.

## `CS-ADR-027`. Additive, revision-bound coding publication metadata

- Date: 2026-11-21.
- Status: metadata, explicit draft compiler and immutable-revision tests
  implemented/audited in scope. Full configuration/wire mapping, official
  client generation and broader gates remain open. No production UI cutover.
- Inventory: current local database has two coding contents without Problem,
  no coding drafts, revisions or submissions. Read-only counts and the entry
  commit are recorded in the single ledger; remote usage remains unknown.
- Decision: extend existing coding JSON with optional problem, private
  validation solutions and explicit file/test/case IDs. Absent fields stay
  absent on serialization. Do not rewrite historical data, invent its missing
  statement, renumber its tests or add another adapter/version/storage model.
  A complete new draft compiles explicitly; saving an incomplete draft is
  not publication. Existing revision infrastructure freezes the entire source.
- Privacy: learner projection is an explicit allowlist; reference/incorrect
  solutions are author-only replacements, not private starter/support files.
  They are excluded from learner delivery and official learner execution.
  No new browser storage, logs, asset URLs or academic policy.
- Proof: shared synthetic contract fixtures, historical serialization,
  incomplete-value rejection, stable identity, nested private canaries and
  old-revision delivery/submission tests before consumer cutover.
- Schema disposition: existing JSON columns and immutable revisions suffice;
  no relational change or migration is justified. Limits/runtime readiness
  and teaching UX are not established by these publication metadata tests.
- Affects: UX02-C, CS-REF-06/07/09/22; preserved Emception/UI and all platform
  modules remain read-only.

## `CS-ADR-028`. Scoped grading-worker budget enforcement

- Date: 2026-11-21.
- Status: targeted worker exception explicitly approved by the user. The
  separate memory-limit decision is now resolved by CS-ADR-029.
  Nine guard and four composition cases pass; the complete worker gate still
  has two pre-existing historical-identity assertions. No real runtime claim.
- Boundary: only `tools/emception/grading/browser.ts`, its execution-budget
  helper/tests and the worker build test selection may change. IDE,
  `@game-guild/emception-ui`, public Emception implementations and compiler
  harnesses remain preserved. Continue to consume their public APIs.
- Observation: browser `run()` does not forward the public `timeoutMs` and
  reports `timedOut: false`. There is no public per-program memory control.
  Setting `TestPlan.timeoutMsPerCase` is therefore not proof of cancellation.
- Decision: guard each grading compile-and-run with a deadline and combined
  UTF-8 stdout/stderr byte budget; dispose only that owned runtime on failure.
  Failures must settle the official request even if overlay cleanup cannot
  complete on the terminated runtime. Budget failures remain infrastructure
  failures, distinct from a student assertion failure or a zero grade.
- Sequence: prove the guard independently before published configuration
  wiring. Preserve existing defaults and data interpretation in this first
  slice. No claimed memory enforcement, new executor, adapter version,
  dependency or change to academic grading policy.
- Consequence: worker source may activate existing source-release provenance
  requirements. Check the official classifier; do not waive it or publish the
  standalone IDE as part of this domain phase. Real execution remains UX03.

## `CS-ADR-029`. Defer exercise memory control, independently budget validation

- Date: 2026-11-21.
- Status: explicitly accepted by the user. This is a scope/resource decision,
  not completed WB-B implementation or runtime proof.
- Product scope: configurable RAM limits for student programs are deferred in
  this delivery. The authoring capability must be explicitly unavailable;
  no field/control may claim enforcement through an unsupported runtime API.
  Time/output requirements may proceed through the supported grading boundary.
- Preservation: keep persisted drafts, immutable snapshots and historical
  values intact. WB-B must explicitly model an unavailable capability and
  handle any existing configured value without silently dropping/ignoring it.
  Do not fabricate a memory setting, academic penalty or successful validation.
- Boundary: no public Emception implementation, IDE, UI or compiler change.
  The previously authorized grading-worker exception remains narrowly scoped.
  Future per-program memory support needs separate planning with its owner.
- Independent validation budget: the user also permits up to 10 GB RAM for
  local builds/tests, not student execution. The ledger applies a conservative
  10,000,000,000-byte owned-RSS ceiling, preserves system headroom and reserves
  two CPUs. No global dev setting or upstream runtime limit changes.
- Consequence: the memory decision no longer blocks WB-B. Implement the
  contract/schema/test-first publication mapping and required gates next;
  no remaining acceptance or build result is inferred from this approval.

## `CS-ADR-030`. Explicit, frozen publication execution configuration

- Date: 2026-11-21.
- Status: WB-B contract/wire/backend implementation has passing focused and
  complete affected suites. Official execution fidelity is still blocked;
  this decision is not runtime acceptance or CODE-UX-02 closure.
- Decision: add optional `Execution` to the existing coding JSON with entry
  point, limits and exact toolchain. Add optional `Environment.Runtime`; new
  execution configuration requires it and coherent language/tools/library.
  Explicit configuration is validated, frozen and projected unchanged, never
  reconstructed from the current runtime or a guessed source file. Retained
  JSON without these fields keeps its existing behavior and is not rewritten.
- RAM remains unavailable under CS-ADR-029. Keep retained values recoverable;
  reject new publication with a configured RAM value. Empty draft RAM is
  absence, not zero or a fabricated 128 MB enforcement claim. Time/output
  configuration stays within the existing worker maxima of 30 s / 2 MB.
- Ownership: coding defines technical contracts; Courses persists existing JSON;
  CodeAdapter freezes and validates official execution; the web bridge maps
  DTOs; the authorized grading worker consumes the exact configuration through
  public Emception APIs. Academic scoring/release and the IDE remain unchanged.
- Schema disposition: additive JSON fields need no relational migration. Keep
  historical migrations, revisions, snapshots and files intact. Known legacy
  defaults are only for genuinely absent legacy configuration, never malformed
  or unsupported explicit data. No V2 protocol or second persistence system.
- Proof required: independent TS/backend and worker negatives, both-family
  roundtrip/revision/privacy tests, current official generated client and the
  applicable strict gates. CODE-UX-03 still owns actual compiler conformance.

## `CS-ADR-031`. Historical worker identity oracle is not the current adapter

- Date: 2026-11-22.
- Status: accepted maintenance of the documented historical-worker gate.
- Evidence: the complete worker selection passes 76/78; only the assertions
  demanding retired 4.4.0/4.5.1 literals in the current adapter fail. The
  retained lock hashes and all manifest/tamper/cross-version negatives pass.
- Decision: verify every historical identity against its retained lock and
  manifest binding, and verify only the current identity against the current
  adapter. Historical tests must explicitly reject rebinding to the current
  release. Preserve all fixtures, exact hashes and tamper negatives.
- No runtime, adapter registration, compiler identity or compatibility policy
  change is authorized by this oracle correction. An old executable remains
  unavailable unless its own verified artifacts exist; never substitute new
  compiler bytes or invent a historical adapter to satisfy a source-text test.

## `CS-ADR-032`. Keep feature implementations outside the worker artifact closure

- Date: 2026-11-22.
- Status: implemented and tested; no change to native execution scope.
- Finding: reusing coding's runtime parser in the trusted grading bundle would
  make feature-only source edits alter that bundle without activating the
  existing Emception exact-source classifier. Do not change CI to hide this
  introduced coupling or turn a feature package into an upstream dependency.
- Decision: retain a small typed, independently tested transport guard in the
  existing product-specific worker. Reuse its budget validation and exact
  frozen-binding constants. Mirror the supported wire rules/path normalization
  deliberately, record duplication and keep new unknown data fail-closed.
- Domain/web continue using their declared Zod parser. No new library,
  package/lockfile edit, speculative adapter version, public runtime/IDE edit
  or source-release policy relaxation. An import-boundary regression test
  prevents feature implementation imports from returning to the worker.
- Evidence: strict worker typecheck passed before behavior. The new AST import
  oracle failed against the feature import while 45 transport/composition cases
  passed. After removing the dependency, all 46 composition/import cases and
  the full 104-case worker selection pass, as does strict worker typecheck.
  This is mocked transport/composition evidence, not native conformance.

## `CS-ADR-033`. Lazy owned runtime acquisition, not a new executor

- Date: 2026-11-22. Boundary: independent UX03-A preparation after the develop
  merge; CODE-UX-02/03 remain open.
- Decision: expose a context-owned typed runtime session. Construction and
  inspection do no dynamic import, manifest fetch or worker boot. Explicit
  acquisition checks the current frozen identity through the public manifest
  parser and owned metadata comparison before calling public createEmception.
  Share pending acquisition only within this session; retry only on an explicit
  caller request. Disposal aborts pending metadata, rejects acquisition promptly
  and closes any late-created canvas/runtime, never a new context's instance.
- Boundaries: no app, academic command, compiler, harness, browser storage,
  protected Emception implementation or emception-ui dependency. The port is
  not wired into the old production workbench. The local release/served assets
  were refreshed using the existing sync helper after verified backups; archive
  SRI and all 29 bundle hashes pass. No local compiler build or IDE deployment.
- Proof limits: metadata preflight is not a cryptographic provenance claim for
  a later mutable deployment. The host/CI must serve the exact immutable release
  assets and retain normal source-producer checks. Isolated real-browser proof
  covers lazy boot, single acquisition, rejection and disposal only, not program
  compilation, functional cases, graphics, five-cycle resource plateau or human
  acceptance. The later CS-ADR-034 answers the two scope questions; remaining
  runtime findings and broader acceptance stay open.
- Evidence: strict contract before behavior; meaningful RED against the typed
  unimplemented acquisition, unit/architecture gates and a boot-only Chromium
  diagnostic with current public sources and actual published assets. See the
  dated ledger for exact counts, resource measurements and ignored reports.
- Duplication: the small current-identity metadata check intentionally mirrors
  the worker guard without importing that separately fingerprinted artifact;
  register it in DUPLICATION-REGISTER.md. Future convergence requires its owners.

## `CS-ADR-034`. Explicit execution phase and initial source file

- Date: 2026-11-22. Status: both choices explicitly authorized by the user;
  scoped implementation and real-worker proof recorded. Broader gates remain
  open; terminal evidence is not inferred human acceptance.
- Public exception: add optional compile/link/run phase metadata to ToolResult,
  populate it in the browser facade, validate it and let the existing public
  test engine distinguish build failure from program assertions. Guard phase
  presence at the official grading boundary. No IDE/UI, compiler/harness,
  library/version, new executor or academic-policy change is authorized.
- Compatibility: old raw-tool/other-provider results without phase remain
  assignable with their existing generic test semantics. Browser results now
  expose the actual terminal phase; official grading must not guess it from
  exit status or diagnostics. Existing fields, expected nonzero program exits,
  saved definitions and historical receipts are not rewritten.
- Entry decision: entryPoint.path identifies the initial editor source, not
  the translation unit required to contain main. Preserve serialized names,
  public text-source validation, all source units and current link ordering.
  Label it Initial file in the owned surface. A future teacher main-location
  constraint would need its own explicit pedagogical contract.
- Scope: current core types/result validator/testing engine and focused tests,
  browser facade/tests, grading entry guard/tests, owned labels and documents.
  CS-ADR-028/032 budget/import boundaries still apply. No unrestricted upstream
  modification or change to existing exact-source CI policy is implied.
- Required proof: contract compilation and old-shape assignability before
  behavior; independent RED; compiler/linker failure cannot pass empty-output
  or matching-exit assertions; completed nonzero runs retain semantics; missing
  phase is unavailable; real multi-file controls pass. Function ABI/graphics
  findings remain independent and cannot be promoted by this correction.
- Evidence: contract/types before independent behavioral RED; complete core,
  browser, worker and owned surface regressions; 12/12 current-source official
  worker controls with real pinned WASM assets, including main in another file
  and build failures matching otherwise successful assertions. The ledger
  retains exact hashes/resources, the first failed probes and proof limits.
  A permitted undefined-import fixture is not a linker failure and remains a
  separately recorded risk. Seven unchanged upstream lint warnings are not
  waived; no whole-phase, release, canonical or human acceptance is claimed.
- Follow-up validation: paired real-IDE controls preserve editing/tabs, shell,
  native stdin/error recovery and SDL3 pixels/focus/Stop. Public engine behavior
  changes only as intended in its invalid-build control. A separate shell-to-
  program input defect fails in both versions and remains explicit. Full
  rationale, compatibility qualifications and evidence are in
  [EMCEPTION-PHASE-EXTENSION-RATIONALE.md](./EMCEPTION-PHASE-EXTENSION-RATIONALE.md).

## `CS-ADR-035`. Local capability eligibility is not runtime or academic success

- Date: 2026-11-22. Status: accepted within the existing UX03-A ownership;
  independent preparation, not production UI integration or a new upstream grant.
- Decision: a pure coding-surface resolver consumes the explicit exercise
  family, environment/frozen identity, host-authorized mode and existing
  learner-file policy and host read-only restriction. It returns
  available/unavailable local operations and reasons, plus a graphics-target
  requirement independent of panel visibility.
  It receives no private cases, references, credentials or academic commands.
- Boundaries: authoring edits start no runtime. Program runs, technical tests
  and interactive input are separate. Only learner-public scope is offered
  in learner mode; reviewer execution remains read-only diagnostics. The host
  still owns authorization and execution must still preflight the artifact.
- Evidence scope: current pinned WASI C/C++ program/batch controls and SDL3
  canvas controls support their corresponding diagnostic paths. Function ABI,
  graphics case execution and unverified environment/input combinations stay
  unavailable with a concrete reason; no profile boolean or selected preset
  is treated as conformance. This is a temporary technical status, not silent
  removal of a promised exercise family or a change to grading policy.
- Consequences: minimizing a required canvas does not remove its execution
  target. Execution availability is distinct from worker readiness and a
  successful program/result. Missing upstream capability follows the existing
  EMCEPTION-GATE. The separate upstream-harness proposal was subsequently
  superseded by the approved owned composition in CS-ADR-036.

## `CS-ADR-036`. Owned native function support files, not an upstream harness patch

- Date: 2026-11-23. Status: approach explicitly approved by the user;
  feasibility and implementation gates remain separate.
- Context: a missing startup can be supplied by composition. C++ additionally
  needs a bridge between an ordinary function and the existing harness's C
  linkage. Native C cannot compile that C++ harness merely by changing its
  filename; it needs a C-compatible call/report template.
- Decision: first prove both paths with positive/negative real-artifact
  controls. Keep Emception's public C++ generator and generic test engine;
  supply temporary ABI/startup files. A native C call/report adapter may emit
  the report consumed by that same engine. No alternative compiler, judge,
  score/release policy, private upstream import or C-as-C++ substitution.
- Ownership: pure technical source composition belongs to coding; the surface
  orchestrates local public cases, the trusted worker composes official cases.
  Both must consume the same owned source generator. No React dependency or
  client-generated executable payload is trusted by official grading.
- Artifact boundary: only the exact pure source-composition module may cross
  the worker's prior feature-import restriction, with a negative dependency
  test. The existing repository-policy job already rebuilds the grading worker
  from the checkout; preserve that verification. SDK/toolchain acquisition is
  separate and its classifier/provenance rules remain unchanged. Do not require
  an upstream SDK publication merely because an owned template changes.
- Preservation: no public Emception core/browser/harness/IDE/UI, preset or
  compiler flag change. Supplied startup must be checked against retained
  main-containing solutions. Never rewrite published revisions or submissions.
  Technical files hidden from editor navigation are not secrets; private
  cases remain server-only. Register any necessary template duplication.
- Supersedes: the pending proposal to extend the upstream generator for this
  finding, and the blanket prohibition on owned function call/report support
  only within this narrow scope. Compound values, new languages, graphics and
  exercise memory remain outside this decision.
- Implementation contract: the pure composer validates scalar representation,
  generates support outside /home/user, and accepts a C++ public-harness factory
  instead of importing a runtime. C uses int/double/_Bool/const-char-pointer
  signatures; C++ retains int/double/bool/std::string. Weak target declarations
  reject absent functions even when zero is expected. Weak startup preserves
  a separately linked existing main. Inputs and submitted files are not rewritten.
- Preservation of history: the configured official path regenerates the
  support; definitions without the explicit execution configuration retain
  their original mapper. No snapshot is rewritten and no new contract version
  or alias is introduced. Result-group ordering/weights/boolean receipts and
  existing runtime/output budgets are retained.
- Evidence: initial twelve real WASM feasibility controls pass. Strict composer
  contracts precede 33/33 independent RED and 130 passing coding tests; the
  preview/worker have independent failure tests and current-source worker build.
  These do not replace the pending real production-mapper/scalar/receipt proof.

## `CS-ADR-037`. Student time and preparation time are separate budgets

- Date: 2026-11-23. Status: business rule and the narrow optional facade
  callback explicitly authorized by the user; scoped implementation, contracts
  and real scalar/budget proofs pass. Overall phase acceptance remains separate.
- Evidence: two C++ string groups exceed the existing combined 30-second
  guard during linking, after successful compilation and before checking the
  answer. Private-scratch/fixed-output controls reproduce the same boundary.
  Increasing that combined timeout would not implement the requested meaning.
- Decision: apply the published exercise time limit only while the student's
  program executes. Compilation/linking must have a separate finite
  infrastructure budget, with cancellation and no unlimited preparation.
  Do not add a persisted teacher field, migration or contract version merely
  to express an infrastructure budget. Preserve historical data/receipts and
  evaluate the affected frozen worker paths explicitly.
- Integration constraint: distinguish phases by an explicit supported callback,
  not output text, number of exit events or guessed elapsed-time subtraction.
  The existing public low-level helper exposes onPhase, but the native
  multi-source facade does not forward that lifecycle. Duplicating its native
  build pipeline would violate the single-compiler boundary. An optional
  facade callback is now authorized in CompileOptions, the browser facade and
  their focused contract/compatibility tests only. No IDE/preset/harness change.
- Bounded policy: 120000 ms total preparation per compile-and-run invocation,
  not per source or phase. This gives headroom above the measured 26-second
  first group and the second group's more-than-30-second preparation without
  charging that cost to the learner. The student timer starts only at run.
  Keep the existing aggregate output byte guard and five-minute whole-worker
  watchdog; neither is relaxed. Raw tool operations retain their existing
  budget. Reject missing/regressing phase signals, expired preparation and
  inconsistent terminal metadata. No silent old-SDK fallback in this worker.
- Atomic sequence: validate additive types first; record failing independent
  phase-order/cancellation and budget tests; minimal facade forwarding and
  worker integration; strict types/lint, core/browser/UI regressions and real
  scalar/public/private receipt proof. One heavy job at a time under the
  existing OS-available-memory guard. Source-byte and temporary cleanup
  checks remain mandatory.
- Proof: additive type/assignability tests, 28 independent lifecycle/budget/
  worker RED, a further cancellation-bypass RED and 795 passing regressions.
  All ten current-preview and ten rebuilt final-worker scalar controls pass.
  Three real final controls preserve the retained mapper and distinguish a
  normally completing from an infinite C program under the same 3000-ms limit,
  without producing a grade on cancellation. Presets/harness/IDE source stay
  unchanged. The rationale and ledger retain hashes/resources, the earlier
  failed producer evidence and seven pre-existing upstream lint warnings.

## `CS-ADR-038`. Owned graphics session and bounded canvas corrections

- Date: 2026-11-23. Status: owned port accepted by the existing UX03-B scope;
  two narrow upstream corrections explicitly authorized by the user after
  independent real-artifact failures. Implementation/gates remain in progress.
- The surface consumes public canvas build/start/stop and the existing lazy,
  frozen-identity runtime port. Exact public editor files and candidate key
  are captured; reference/private cases are not inputs. Public compiler presets
  remain the only build pipeline. No test verdict or academic score is emitted.
- The current SDL proof uses one C++ translation unit plus headers/assets;
  the public canvas builder exposes one sourcePath, not a multi-source build.
  Reject an unsupported source shape, wrong identity, missing environment or
  ambiguous/detached default #canvas target before boot. Do not drop sources,
  change the initial-file rule, rewrite student code or promote other profiles.
- Stop/dispose acknowledge actual ownership completion. The owned lazy session
  exposes whenDisposed() separately from immediate acquisition cancellation;
  retries cannot overlap an initializing/closing runtime. Technical failures,
  output overflow and preparation/student timeouts remain distinct states.
- Real runtime RED: animation, keyboard-driven color and mobile framing pass
  after supplying the artifact's default connected #canvas target. Native puts
  is delivered on stderr because canvas-wasi has one fd_write sink and the
  caller binds it to onStderr. Five reopens accumulate 29 listeners per cycle;
  a post-cleanup RSS sample exceeds the 128 MiB plateau gate. Preserve these
  original failed reports. Timely worker termination is not complete cleanup.
- User separately authorizes correcting channel forwarding and investigating/
  correcting canvas-owned event cleanup in canvas-wasi.ts/canvas-runtime.ts
  and focused tests only. No IDE, retained UI, preset, compiler, harness, new
  dependency or API/platform/schema change follows. Do not monkey-patch global
  EventTarget or erase unrelated application listeners to satisfy cleanup.
- Scoped result: 157 surface, 62 browser, 26 IDE, seven webcomponent and 27
  preserved-UI tests pass, plus existing preflight/CI/artifact-policy gates.
  Real stdout forwarding is corrected; native cleanup removes 26/29 listener
  additions. Three anonymous handlers remain in the pinned SDL glue, so the
  five-cycle gate fails (EMC-GAP-003). No artifact rewrite or automatic scope
  expansion follows; a separate owner/product decision is pending.
- Contract-first focused RED, strict browser build/tests, upstream compatibility
  controls and the real input/resize/five-cycle proof are required. Preserve the
  normal source-classifier/provenance rules. This is not an SDK/IDE publication
  task, production UI cutover or automatic canonical capability promotion.

## `CS-ADR-039`. Core-plan priority and explicit post-plan debt

- Date: 2026-11-23. Status: accepted by explicit user instruction.
- Decision: commit the graphical work, then prioritize completion of parts 03
  and 04. Record deferrable findings in the single part 3 ledger and carry
  them into the part 4 acceptance handoff. Do not expand into an upstream SDL
  artifact repair or disposable iframe architecture now.
- EMC-GAP-003 is deferred because native sessions/workers terminate and the
  corrected real RSS plateau passes; the residual three anonymous mouse
  listeners per cycle remain a reproduced lifecycle defect. Its unchanged
  stress oracle still fails. This is not evidence of leak-free production
  graphics or permission to advertise unverified runtime combinations.
- Preserve all mandatory core correctness/privacy/ownership gates. A false
  academic verdict, private-data leak, cross-context mutation, unbounded active
  worker or incorrect official submission/release is not deferrable. An
  independent row may proceed without falsely closing the whole prior phase.
- Scope: temporal prioritization and transparent known-debt handoff, not type/
  lint/provenance relaxation, skipped assertions, canonical status promotion,
  upstream modification authorization or automatic human UX acceptance.
- The ledger lists each owner, observable repair oracle and deferred behavior.
  Closing either plan must distinguish implemented core evidence from accepted
  optional limitations and unresolved findings. New critical evidence revisits
  the classification rather than hiding a failure to preserve the schedule.
- Supersedes: the pending repair-versus-iframe question in CS-ADR-038 and its
  immediate-next-action proposal, not the historical failed evidence.

## `CS-ADR-040`. Public program orchestration with owned input channels

- Date: 2026-11-23. Status: implemented within independent UX03-B scope.
- Use the existing public browser compileAndRun helper and adapt its public
  run I/O callbacks. Preserve its presets/flags and phases. The adapter adds
  no compiler, judge, private import, source rewrite or upstream modification.
- Capture an exact, strictly parsed public candidate. This new bounded port
  proves C++/WASI with one native source plus headers/assets; unsupported shapes
  fail before boot. Existing multi-source official/test paths are unchanged.
- Separate finite exact UTF-8 batch bytes and interactive writes/EOF. Input is
  at most 64 KiB per local run. Stdout/stderr decode and retain independently;
  the published aggregate byte cap and a 100000-character presentation bound
  are distinct. Use the public callback's numeric -1 for asynchronous EOF.
- SDK stdin is prefetched. Input demand is bridge state, not evidence of
  native fd_read blocking. A real prompt must arrive before the browser input
  control supplies bytes; a batch success cannot substitute for that control.
- Separate bounded preparation and student execution; disposal aborts pending
  input and prevents restart until both execution and late boot/cleanup drain.
  Never translate a local process exit into a case verdict or academic score.
- Independent contracts, behavioral RED, three Auditor negatives, strict
  types/lint and all 191 surface tests pass. Six real cold-context controls
  pass under OS-headroom monitoring. Earlier timing/resource failures remain
  recorded. Cold controls do not prove a repeated-mount memory plateau or the
  production terminal/workbench/persona flow; those later obligations stay open.

## `CS-ADR-041`. Prove basic official grading, then stabilize before part 05

- Date: 2026-11-23. Status: accepted by explicit user clarification of
  CS-ADR-039. This records scheduling/acceptance, not executed proof.
- By the end of part 04, simple function and standard-I/O exercises must work
  through actual authoring/publication, learner attempt, official review,
  release and learner results. Use independent correct/wrong controls and
  technical-error negatives. Assert official score/feedback and visibility
  against known expectations, not merely a successful local program exit.
- A working Emception IDE is a reusable execution base, not proof of our host
  permissions, frozen submissions, private-case boundaries or grading. The
  existing 191 surface tests and six runtime controls do not close official E2E.
- Noncritical failures retain their real status, reproducer, owner, user-facing
  limitation and repair oracle. Never fabricate a grade, silently fall back
  for an unavailable resource or mark its failed test green. Core grading,
  privacy, authorization and worker ownership cannot be deferred. No existing
  required UX item is silently removed by this decision.
- After part 04 core acceptance and before part 05, review the recorded bugs
  with their owners, fix/regress retained functionality and complete the
  stabilization checkpoint in part 4's acceptance plan. Future optional
  capabilities/enhancements remain separate from confirmed defects.
- Every repair follows specification/contract, an independent RED, a minimum
  owned change and strict applicable gates. Emception changes need scoped
  owner approval and preserved-consumer regressions. No runtime publication,
  platform/schema change, migration or PR operation is authorized by this
  sequence. Human/canonical acceptance is never inferred from the plan.

## `CS-ADR-042`. Offline editor and one lazy local execution owner

- Date: 2026-11-23. Status: implemented; focused runtime/host gates recorded in
  the single ledger. Whole CODE-UX-03 and official grading acceptance stay open.
- Replace the owned workbench's eager SDK-shaped controller with the smaller
  `CodingEditorController` file port. Mounting, editing, saving and capturing
  a submission must not fetch compiler assets or start a compiler worker.
  Existing host extension slots remain temporarily until UX04 replaces them.
- Program and tests share a workbench owner. Snapshot exact mutable editor
  bytes, freeze the definition, and use fresh owned runtimes only on explicit
  execution. Cancellation, context teardown and stale-result invalidation
  cannot overlap a new runtime. Retain cleanup failure as a rejected barrier.
- Program execution consumes CS-ADR-040. Tests consume the existing public
  `emception/testing` engine, exact native mapper and optional public phase
  callback. Separate bounded preparation/student budgets and output caps;
  adapter failures or absent phase evidence cannot become numeric estimates.
  Compile errors and wrong answers remain genuine distinct test diagnostics.
- Enable the native scalar function test path on verified C/C++ WASI bindings
  using the prior ten public-preview/official-worker parity controls and the
  shared mapper. This does not enable function tests in graphics environments,
  compound signatures, unknown identities or RAM configuration.
- Use installed Monaco and xterm, separate stdout/stderr and batch versus
  interactive input, and remove raw captured ANSI/fake-shell presentation.
  Persist only schema-validated mutable learner deltas under host-scoped keys;
  never persist author-private buffers/reference solutions. A bad local draft
  is reported and is not overwritten. No legacy draft decoder is introduced.
- Host compositions provide attempt/content/inspection context keys and clear
  stale diagnostic summaries. Official submit/review/release stay in the host.
  No SDK/UI/compiler/preset, backend/schema, dependency or launcher change.
- The isolated UI proof serves installed Monaco locally and uses a single
  compiler/context at a time. It is actual package UI, not a Next-host/persona
  proof, graphics acceptance or a compiler-memory plateau certification.

## `CS-ADR-043`. Formal post-04 polishing and roadmap renumbering

- Date: 2026-11-23. Status: accepted by explicit user instruction; documentation
  only. No repair, runtime test, phase closure, PR or publication is implied.
- Formalize the CS-ADR-039/041 post-04 stabilization checkpoint as roadmap part
  05, after actual official basic-core proof. Renumber the former language part
  05 and its directory/subplans to 06; renumber Code Studio part 06 to 07.
  Nested part 3.6/UX gate IDs, canonical coding contracts and prior evidence
  remain unchanged. Earlier ADR references to "before part 05" used the former
  language numbering; this decision supersedes that numbering, not their rules.
- The new part 05 register owns post-04 dispositions for every Emception-related
  finding: SDK/artifact defects, owned composition gaps, unverified runtime
  combinations, unavailable extensions and corrected regressions. Preserve
  stable IDs and link original evidence. Parts 03/04 retain their own progress;
  do not maintain competing mutable future-debt tables.
- Separate confirmed defects from optional RAM/compound/assistance proposals.
  Retained defects need original independent oracles and compatibility proof;
  optional extensions need explicit reviewed implement/defer/reject decisions.
  Deferred/unavailable never means implemented, tested or fixed.
- A core grading, privacy, authorization, frozen-state, release or execution-
  ownership defect still blocks its affected phase immediately. The new phase
  is not a waiver or permission to remove accepted core/UX requirements.
- Every repair follows the Meta-Harness contract-first cycle, strict terminal
  gates, OS-friendly resource policy and separate Auditor/owner/human review.
  Emception stays independent; changes need exact scoped owner approval.
  Preserve the IDE/UI, defaults, consumers, artifacts and migrations. Existing
  narrow authorizations do not silently become general runtime-edit permission.
- Preserve the integrated parts 01-04 PR and per-language PR strategy. Later
  part 05 repairs use separately scoped, validated develop PRs, coordinated
  with the upstream owner when applicable. No independent IDE release is added.
- References: [part 05 (archived)](../archive/emception-stabilization-and-polish/README.md),
  [findings](../emception-independence/FINDINGS.md),
  [state (archived)](../archive/emception-stabilization-and-polish/state.md).

## `CS-ADR-044`. Controlled offline instructor task views

- Date: 2026-11-23. Status: implemented within independent UX04-A scope;
  whole CODE-UX-03/04, production host cutover and human acceptance stay open.
- Expose `CodingAuthoringSurface` with the existing incomplete authoring draft,
  host context/ID factory and synchronous controlled edit callback. Problem,
  Environment, Starter and Tests are task views, not another schema, generic
  IDE extension slot or owner of academic/persistence policy.
- Use existing domain transactions for family/signature/environment impact;
  confirm against the exact current baseline and keep cancellation lossless.
  File rename follows stable IDs into replacement-path metadata while retaining
  protected code bytes. Failed host updates/colliding IDs remain visible and
  cannot mutate the supplied snapshot.
- Function inputs remain typed scalars; I/O preserves whitespace and missing
  versus intentionally empty expectations. Scaffold generation supplies only
  ordinary editable C/C++ source, no reference answer, harness or execution.
  Keep unsupported runtime/RAM combinations visibly unavailable.
- Editing uses installed Monaco, with no compiler, SDK boot, browser author
  persistence or official side effects. Review focus returns to a visible
  trigger/disclosure summary. Responsive task/case/file controls use available
  width and explicit labels/icons from existing Lucide, not the preserved IDE.
- Declare the existing locked Lucide version directly; reuse its identical
  resolved package/peer identity. No new runtime/library version, SDK/IDE/UI,
  API/schema, launchers or compiler change. Preserve normal dependency-source
  classification and exact-source CI policy.
- The old Learning form consumer remains until UX04-B/C can bind validation,
  acknowledged save/reopen/conflict/recovery and true redacted preview. Local
  package evidence is not a host migration or official grading claim.
- Evidence: contract-before-implementation, original behavioral RED and two
  later independent regression oracles, strict package/domain/host tests and
  actual desktop/mobile Monaco fixture are recorded in the single ledger.
  No failed report is hidden or automatically promoted to human acceptance.

## `CS-ADR-045`. Candidate-bound exercise checks and isolated solving preview

- Date: 2026-11-23. Status: owned UX04-B implementation and terminal gates
  pass; the unchanged complete native proof subsequently passes on 2026-11-24
  with sufficient OS headroom (`exercise-check-6gYJ2l`).
  CS-ADR-046 supplies the separately authorized precise start signal. The
  current ledger records failed and passing evidence separately.
  Host cutover and whole-phase/human acceptance are separate.
- Retain the existing draft/canonical reference-solution metadata. Edit stable
  source replacements separately from starter files. Prepare immutable copies,
  validate IDs/path/policies with the existing domain parser and omit the other
  protected solutions from each execution copy. No schema, migration or API
  change is required, and a reference is not mandatory for manual review work.
- `createCodingExerciseValidationSession` owns one sequential operation over
  the existing `runCodingPreview`, its public test engine and native mapper.
  Reference success requires full case coverage with every case passing;
  incorrect detection requires executed failed expectations. The owned runner
  has an opt-in successful-build guard so a broken compilation/link cannot
  certify test quality. Transport, limits and cleanup failures remain errors,
  not numeric wrong-answer estimates. Display diagnostics without scores.
  After compileAndRun settles, overlay restoration uses the existing bounded
  infrastructure budget, not the finished student's execution timer. Independent
  RED proves that distinction; the active program limit is not increased.
  Subscribe to the exclusive runtime's public run-phase `exit` event to end
  that clock before the facade's internal scratch restoration; unsubscribe on
  every exit. The event is ignored during compile/link and after cancellation.
- Exact candidate changes invalidate prior results and cancel/drain active
  work. Cleanup failure remains a rejected barrier and blocks reuse. Context
  disposal waits for owned work; never reset the barrier to make a later run
  pass. React effect setup/cleanup owns coordinator instances, including the
  StrictMode replay used by development.
- `Learner preview` consumes only the strict domain learner projection and
  mounts the same `CodingSurface` solving composition. Its scratch is memory
  only, independent on each opening, with no official submission/review/release
  callback or browser storage. Show the edited structured problem/examples/
  constraints through the shared learner component, not a second preview UI.
- The shared surface adds optional `beforeExecution` and `onWorkbenchReady`
  lifecycle ports; existing consumers are unchanged. Freeze the prior barrier
  for each preview lifetime. Stop/drain private checking before preview and
  stop/drain preview before returning. Do not overlap compiler ownership.
- Restore keyboard focus using real editor readiness, not timers or relaxed
  assertions. Real Monaco exposed an asynchronous focus loss that mocks did
  not; retain its failed report and the independent offline/runtime oracles.
- The original owned composition changes no upstream SDK, IDE/UI,
  compiler/preset, artifact publication/provenance,
  dependency, host writer or grading-policy change. Existing Learning forms
  stay until UX04-C supplies acknowledged persistence and consumer migration.
  Local exercise checks do not constitute official grading or human acceptance.
  CS-ADR-046 separately authorizes only its optional SDK start acknowledgement.
- Browser proof infrastructure builds only the owned fixture in a child that
  exits before browser acquisition. Stream heavy assets and close each browser
  before the next family. This avoids retained bundler memory without relaxing
  RAM reserve, program time/output or verdict assertions. It is not an Emception
  build, new human CLI or same-context compiler-memory plateau claim.
- The native I/O diagnosis shows that the public run-phase signal precedes
  artifact loading and WebAssembly compilation/instantiation, not just program
  entry. A five-second deadline can expire before `main()` is called. The
  retained timestamped console report establishes that mismatch, not an stdin
  or wrong-answer defect. Do not derive production lifecycle from log text,
  raise the deadline or waive I/O acceptance. A precise optional SDK start
  signal requires new scoped authorization and compatibility proof. Until
  then no upstream edit or final UX04-B/host cutover is authorized by this ADR.

## `CS-ADR-046`. Optional native program-start acknowledgement

- Date: 2026-11-23. Status: explicitly authorized and implemented; contract,
  Node compatibility and unchanged full native proof pass. The latter is
  `exercise-check-6gYJ2l` on 2026-11-24 with sufficient OS headroom; no earlier
  failed report is promoted. Standalone program/official consumer timing stays
  separately open, as do human and whole-phase acceptance.
- The public compile/link/run stage predates native artifact loading and
  WebAssembly compilation. It cannot delimit the student's execution budget.
  Keep that existing stage contract unchanged and add an optional typed
  `onProgramStart` observer for the browser's native WASI path.
- Request the notification only when a caller supplies the observer. Correlate
  it to one pending run; ignore duplicate, unknown and completed run IDs.
  Forward no callback functions across postMessage. Emit after WASM preparation
  and before global constructors or entry, not before a build or failed module
  initialization. Existing callers, results, shell/input and IDE defaults keep
  their behavior. Other runtime families do not gain a claimed start signal.
- The owned preview retains its bounded infrastructure budget until that
  acknowledgement and uses the unchanged student limit afterward. Missing
  acknowledgement fails closed. The public exit/cleanup distinction remains
  independently tested. No log-text lifecycle, synthetic expected output,
  deadline increase, new schema, protocol-version compatibility layer or new
  compiler is introduced.
- Allowed source files: core `types.ts`, `worker-protocol.ts` and
  `runtime/worker-orchestrator.ts`; browser `createEmception.ts`,
  `worker-client.ts`, `worker-entry.ts` and `tool-runner.ts`; strict type/Node
  fixtures and the owned preview consumer/tests. No IDE/UI, preset, official
  grading worker, binary artifact or publication change. Only local SDK
  TypeScript builds are needed to consume changed source.
- Gates: contract compilation before behavior; independent start/routing and
  budget RED; complete affected Node suites and preserved UI regressions;
  owned strict package/web gates; unchanged default six-case native proof with
  OS headroom and source identities. Record original/current upstream lint
  diagnostics without suppressing or opportunistically repairing other debt.
- Rationale and compatibility scope:
  [optional program start](./EMCEPTION-PROGRAM-START-RATIONALE.md).

## `CS-ADR-047`. Learning document preparation before host cutover

- Date: 2026-11-24. Status: C1 preparation implemented and tested; C2 authorized
  on the current contract. User rejected the proposed older-data adoption flow.
- The existing lesson coordinator stays the only writer. A pure host adapter
  reads the accepted incomplete draft, prepares complete coding wire JSON for
  the existing publication boundary and checks exact save acknowledgements.
  These functions do not install a second session/store or direct upsert.
- Reads clone data and write nothing. A malformed draft cannot fall back to an
  older published assignment. Explicit current configuration roundtrips through
  the existing domain compiler/inverse wire mapping, preserving IDs, protected
  solutions, host metadata and host-supplied grading configuration.
- Publication requires the source document and surrounding lesson payload to
  agree. An independent failing stale-source test precedes the guard. Exact
  save acknowledgement requires course/content, next revision, publication base
  and equal JSON structure; insertion order is not semantic inequality.
- The earlier proposal to review/adopt old configuration was unnecessary: the
  user confirmed that the screenshot and records were implementation testing,
  not retained production coding-surface data. Do not implement that proposal,
  preserve an old editor for it, introduce a legacy decoder or add a V2 schema.
  Current incomplete drafts and current configured published documents are the
  only accepted inputs. Unsupported test data remains explicit, never silently
  converted/reset. This scope decision does not authorize deleting records,
  historical migrations, published revisions or submitted history.
- Contract compilation preceded RED/minimal behavior. Closing evidence is
  211 passing host cases across ten exact files, strict web types/changed-file
  lint and unchanged full surface regressions. No actual-host persistence,
  persona/API, human acceptance, schema, SDK/IDE/UI or official result is claimed.
- C2 is implemented below; C3 actual-host save/reopen/recovery/layout remains
  required, preserving one preview owner.

## `CS-ADR-048`. Current-contract Learning authoring composition

- Date: 2026-11-24. Status: implemented; terminal closing audit passed,
  actual-host/human acceptance pending. Continues CS-ADR-047, without legacy
  adoption or an old-editor fallback, as explicitly instructed by the user.
- Learning mounts the public controlled `CodingAuthoringSurface` over the
  current document adapter. Its existing lesson coordinator is the only writer;
  incomplete drafts save through existing revisioned actions, while publication
  compiles and acknowledges the exact complete wire candidate before using the
  existing authorized publication action. No direct published-definition upsert.
- Saved requires matching scope, next revision, publication base and sent JSON.
  Pending saves retain later edits as Unsaved. Conflict locks survive failed or
  wrong-scope reloads; the latest local copy can be restored only explicitly.
  Switching course/content unmounts the previous owner and rejects late effects.
- The Code host removes its generic split/full-definition preview. The surface's
  Validate exercise task owns isolated redacted learner preview; it does not
  submit, grade or release. Other lesson/Quiz compositions remain intact.
- Both assessment coding-definition pages use one shared server route, existing
  authorized assessment/content reads and a locale-aware canonical-editor
  redirect. Missing/inaccessible/unlinked/non-Code records fail closed. Old
  grading-owned form modules are removed only after all production consumers
  move. Historical test retirement and replacements are in the consumer map;
  protected Emception source, UI, aliases and unrelated consumers are unchanged.
- Auditor reproduced and fixed two independent publication races: an official
  acknowledgement could overwrite newer metadata, and a save could race the
  publication. One publication intent now excludes other writes until settled;
  later edits survive and use the new acknowledged revision. RED artifacts are
  retained, not converted into historical green evidence.
- No schema, migration, backend, generated client, dependency, runtime/SDK,
  compiler, IDE, auth implementation or launcher change. No stored configuration
  is automatically upgraded, reset or deleted. C3 must still prove real UI/API
  save/reopen/recovery and constrained layouts; component mocks cannot close it.
- Terminal evidence: 208 web, 294 surface, 130 domain, 16 adapter and 27
  preserved-UI cases, all selected suites passing without required skips;
  strict owned package/web types and lint pass. Historical retired cases are
  separately counted in the consumer map. The ledger records exact commands,
  reports, resource headroom and remaining actual-host/human obligations.

## `CS-ADR-049`. Publication uses the authoritative content version

- Date: 2026-11-24. Status: owned web guard and authorized backend correction
  implemented and regression-tested; the strict changed-source full-solution
  build and 302 current API architecture/security tests pass. Actual-host
  publication/reopen proves version agreement for both families. C3 acceptance
  remains nonpassing for uncaught offline Server Action fetch errors, not the
  repaired publication invariant. CS-ADR-050 subsequently defers investigation
  of that external/global finding to part 05 without rewriting the result.
- The first actual Next/API authoring proof accepted the function draft but
  rejected a successful publication: base version advanced from 1 to 3, not 2.
  A UI assumption about one entity write is not an authoritative version check.
  The stronger check then exposed a distinct defect: actual content was version
  2 while its returned draft base was 3 (`host-authoring-3XbDH9`). This is not
  a valid multi-write publication and must not be accepted by loosening the UI.
- Ordinary saves still require the exact next draft revision, unchanged
  publication base and frozen payload. Publication separately requires the
  returned published content's matching course/content/slug and a valid
  advanced version, with the returned draft rebased to that same version,
  exactly one newer draft revision and an identical frozen payload.
- Do not replace this with a guessed increment of two, an unchecked version,
  ignored payload differences or a backend/platform versioning change. The
  existing public DTO already carries identity and version; no schema,
  compatibility branch, migration, SDK/IDE/UI or authorization change is needed.
- Evidence: failed `host-authoring-n4cj6r` and diagnostic
  `host-authoring-mhQqat` reports. Keep their failed disposition. Negatives
  reject stale/mismatched version, scope, slug, revision and payload. Contract
  compilation preceded two intended RED failures; the final 12-file/227-case
  host selection passes. The retained C3 publication report fails truthfully;
  later actual-host proof of the corrected backend is recorded below, without
  rewriting that earlier failed report.
- The user subsequently authorized the backend correction ("realize a
  correção"). Stage Code assessment changes without the premature `SaveChanges`,
  following the Quiz publication participant. The allowed production edit is
  that Code participant only; preserve the shared synchronization service and
  Courses/platform versioning. Add no dependency, schema/migration or SDK change.
  Compile the existing interface/new test contract before independent RED,
  then validate staged creation/update, repeated publication, persisted version
  agreement, immutable revisions and actor/tenant failures. A changed-source
  API build and real C3 rerun are mandatory. Fifteen new publication cases
  cover staging without saving, both-family publication/republication, immutable
  snapshots, retained policies, actor/tenant/course/type negatives and invalid
  content. The final CodeAdapter suite passes all 194 cases. The added non-Code
  control independently failed before its minimal guard, preserving the old
  synchronizer's implicit Code-only creation restriction without calling it.
  Courses/Quiz/Authorization/Authentication selections bring the total to 735
  passing cases, zero required skips. Three full-host build attempts were safely
  interrupted at the OS reserve and are not green; no old binary, disabled
  analyzer or obsolete-config adoption substitutes. The user then explicitly
  authorized an OS-managed full build without a RAM cap or memory guard for
  that run only. The complete strict Debug solution build passed in
  00:25:33.25 with zero warnings/errors, retaining two CPUs, serial compilation
  and all configured checks. Current API/CodeAdapter DLL copies were verified
  identical across host/test outputs; no new kernel OOM or compiler remained.
  No launcher or default resource policy changed. This closes the build gate,
  not browser or human acceptance; earlier interrupted/failed reports retain
  their outcomes. The subsequent 302 selected current API architecture/security
  tests pass with zero skips. Real report `host-authoring-AvKD2P` passes both
  families' publication/reopen plus all eight functional cases, but exits 1 for
  uncaught offline browser errors. Its context-selector fix follows the
  published-status button's actual accessible structure, without a product
  change. Full error stacks and the unchanged error-free completion guard are
  retained. Global preference synchronizers are outside this correction's
  authorization; investigate ownership before changing them. Human acceptance
  and dependent gates stay open.
- Affects: UX04-C/C3 and the owned Learning publication acknowledgement only.

## `CS-ADR-050`. Defer global preference offline investigation to part 05

- Date: 2026-11-24. Status: accepted by explicit user instruction to record the
  findings and investigate them in part 05; no repair is authorized now.
- Context: `host-authoring-AvKD2P` completes all eight real-host functional
  cases, including both families' publication/reopen and offline save/retry,
  but correctly exits 1 for three uncaught Server Action fetch errors during
  the offline control. Global theme, accessibility and editor preference
  synchronizers lack rejection handling and are candidate roots, not a proven
  mapping of each recorded stack. They are outside the owned coding scope.
- Decision: preserve `CS-HOST-OFFLINE-PREFERENCES` as open with investigation
  explicitly deferred to part 05. `CODE-POL-00` must reproduce, attribute and
  agree repair ownership; `CODE-POL-03` must validate any approved consumer
  correction. Retain the report, stacks, screenshots and unchanged C3 arbiter.
  The user chose postponement, not permission to modify other owners' code.
- Consequences: independent core work in parts 03/04 may continue with this
  named exception in its dependency/handoff records. C3 is not green and no
  final acceptance is invented. No new skips, filters, relaxed assertions or
  timing workaround may conceal the failure. Human acceptance and all other
  gates remain required; no official grading, privacy, authorization, frozen
  submission, release or active-worker safety defect is deferred by analogy.
- Closure: a minimal independent reproducer confirms the actual owner/root;
  an explicitly scoped repair passes its own unit/negative controls and the
  unchanged complete eight-case C3 proof with zero uncaught browser errors.
  Part 05 acceptance must reconcile the exception instead of dropping it.
- Affects: the scheduling disposition of this global offline finding only,
  part 03's next action, parts 03/04's explicit exception record, and part 05's
  inventory/consumer regressions. No implementation, schema, dependency,
  launcher, authentication, Emception or UI change is part of this decision.

## `CS-ADR-051`. Prepare learner cases independently from execution and grades

- Date: 2026-11-24. Status: implemented within the approved UX05-A scope;
  final closing evidence belongs in the shared implementation ledger.
- Context: the existing shared learner/preview solver owns public-test
  execution and cancellation, but has no personal-case observation port.
  Function inputs without an expected result cannot honestly produce a
  correctness verdict. Installing partially implemented run controls would
  conflate preparation, execution and academic grading.
- Decision: split UX05-A into A1 offline case preparation, A2 shared solving
  composition/execution and A3 actual runtime/persona acceptance. A1 adds a
  controlled component and pure in-memory model in `coding-surface`, consuming
  only the strict public learner delivery and existing scalar draft types.
  It does not replace the current solver or add a runtime/host/storage port.
- Data: clone and freeze public cases and the coherent public function
  signature; personal cases never mutate them. Flatten public function value
  cases into independently inspectable samples. Preserve stdout, stderr and
  exit expectations. Null means no expectation; empty text is intentional
  data. Incomplete scalar text remains editable, not executable or correct.
  Reject mismatched families/signatures, invalid identities, type/arity
  changes, academic fields and oversized buffers without truncating content.
- Interaction: public cases are read-only; add, rename, copy/duplicate and
  confirmed delete affect the current personal context only. Keyboard tabs,
  confirmation focus and disabled-state guards accompany responsive fields.
  Empty public function data does not justify inventing a function signature.
- Boundaries: public package exports -> controlled cases -> owned pure model
  -> public `@game-guild/coding` contracts/parser. No Emception/IDE/UI source,
  platform/API/schema, launcher, dependency or global preference is changed.
  A1 creates no worker, submission, grade, released result or persistence.
- Consequences: A2 must reuse the existing single execution owner and specify
  comparison versus observation before enabling personal execution. Public
  preparation tests and isolated screenshots cannot close CS-REF-03/04/14,
  recovery/submission/release or human acceptance. CS-ADR-050 stays explicit.
- Evidence: contract compilation preceded independent behavioral RED;
  model/component/architecture checks and isolated browser controls are
  recorded with exact commands, provenance and limitations in the ledger.
- Affects: UX05-A1 preparation and its exported controlled ports only.

## `CS-ADR-052`. Share solving views and observe returns without an oracle

- Date: 2026-11-24. Status: implemented within UX05-A2; closing evidence and
  acceptance limitations belong in the shared ledger. This is not CODE-UX-05
  or official grading acceptance.
- Context: public test reports require an expected answer and do not expose a
  typed function return. Reusing a sample's expected value for a different
  personal input would fabricate an oracle, even if its verdict were hidden.
- Decision: add a local-only practice request/result port to the existing
  workbench owner. Public requests carry only identity; resolve their inputs
  and expectations from the strict delivery. Personal requests retain their
  own explicit optional expectations. Both capture current editable files and
  use the same public compiler pipeline and bounded runtime lease as previews.
  No expected data means `observed`, never passed/failed, an estimate or a grade.
- Native boundary: extend only the owned pure scalar call/return composer in
  `coding`. Temporary C/C++ source calls the selected ordinary function once
  and emits a uniquely framed scalar record on the public stderr channel.
  A complete frame distinguishes an empty string from a call that never
  returned; strings use validated UTF-8 hex bytes. Remove only that record from
  observed logs, reject missing/duplicate/malformed frames, and retain unrelated
  stdout/stderr exactly. Reuse
  existing ABI/value checks, weak-target failure and weak startup; preserve
  an existing main. Restore the temporary source with the public workspace
  overlay. Call/report bytes count against the existing output budget; do not
  enlarge a published limit to accommodate the transport. No reference answer,
  new language, private runtime import, compiler
  flags or protected Emception/IDE/UI change. This follows CS-ADR-036, not an
  alternative compiler, general judge or official worker implementation.
- Comparison: validate incomplete integer/decimal/boolean buffers before
  acquiring a runtime. Preserve invalid text for correction. Compare exact
  explicit stdout/stderr/exit expectations and typed scalar returns; decimal
  spellings compare their finite native numeric value, without an invented
  tolerance. Empty expected output is not a missing expectation. Build,
  transport, timeout, malformed return and cleanup failures remain errors.
- Ownership: tests, programs and practice share one exclusive run identity and
  cancellation/drain barrier. Scope requests/results to the current context;
  edits mark prior evidence outdated and cancellation rejects late completion.
  Personal cases never enter captured submissions, persistence or academic ports.
  A failed teardown remains an error even during intentional cancellation:
  preserve the contextual Error and AggregateError cause, surface it in state,
  propagate the same failure through stop and block another acquisition.
  Disposal aggregates its failed obligations; do not change this existing
  wrapper contract to satisfy an incorrectly specific test expectation.
- Presentation: actual learners and the instructor's redacted preview consume
  the same Problem/Code/Cases/Results layout, existing Monaco/file controller,
  adjustable problem share and reversible focus mode. Narrow containers show
  one selected region without unmounting buffers. Private author checks and
  read-only grading retain their own existing composition.
- Validation: strict contracts precede behavior; independent RED and negative
  cases cover observation, explicit comparison, errors, context and teardown.
  Repeat the complete surface/domain/adapter and web-consumer groups, strict
  types/lint and trusted worker build. Isolated native/Monaco evidence is not
  authenticated Next/API, persona, recovery/release or human acceptance. A3,
  UX05-B/C and the explicit CS-ADR-050 exception remain separate.
- Evidence-driven correction: the first file-return design compiled and passed
  mocks but failed the real WASI control (`ux05-a2-browser-WTwIH5`). A focused
  public-API diagnostic (`ux05-a2-browser-Nl5vrB`) returned no file data, and
  read-only inspection confirms the textual runtime explicitly stubs
  `path_open` with ENOENT. Treat filesystem observation as unavailable, not
  successful or an authorization to change that runtime. Re-specify/compile
  the owned framing contract and prove it RED before implementing it, following
  the existing native call/report approach. Retain the failed evidence and
  track filesystem support in part 05; no file-return fallback remains.

## `CS-ADR-053`. Prove solving through the real host without academic effects

- Date: 2026-11-24. Status: harness implemented; actual-host acceptance remains
  pending until all required cases, error observations and cleanup pass.
- Decision: replace the obsolete best-effort/mock activity script with one
  strict typed driver behind the same internal E2E entry. Create an isolated
  non-admin course owner and two enrolled Members through real public APIs.
  Prepare both simple doubling families using the current revisioned authoring
  publication, not a direct-definition shortcut or an admin persona.
- Browser authentication uses the existing real CSRF/credentials route, as
  other application suites do, and verifies HttpOnly session cookies plus the
  exact actor and tenant. It is test setup, not a mock, bypass, MFA change or
  acceptance of the interactive sign-in form. Credentials stay in memory.
- The consent/loopback resolver is shared by authoring and solving in a typed
  JavaScript helper. The application typecheck rejects a direct runtime `.mts`
  cross-import (TS5097); extracting the existing resolver avoids changing the
  application's tsconfig or introducing a runtime loader. Independent RED and
  the unchanged authoring negatives guard this small extraction.
- Prove public failure/correction, no-oracle observation, explicit mismatch,
  incomplete input, stale/cancelled runs, preview/actor isolation and real
  surrounding layouts using actual Monaco/public Emception APIs. Observe
  protected nonce markers in learner HTML/RSC/JSON, not only visible controls.
  Observe native workers and require their teardown. No route or runtime mock,
  private import, alternative executor or forced verdict is permitted.
- Opening an activity may create its ordinary official frozen attempt. Record
  that baseline before practice; require the identical authorized academic and
  authoring state afterward. Local practice cannot create another attempt,
  submit, review or release. Exact submission/recovery and released feedback
  remain UX05-B/C, with their own applicable grading protocol and human gates.
- Every named A3 case must pass exactly once. Browser, privacy, worker and
  cleanup failures keep the gate nonpassing. Reports include source/DLL/asset
  hashes and owned fixture IDs, not credentials. Account deletion is not
  provided; an interrupted data cleanup must remain visible for administrative
  reconciliation, not trigger a database reset or unguarded cleanup endpoint.
- Execution preserves Turbopack, supported dev-fast flags, OS headroom and
  CPU affinity. A temporary test-server heap is an infrastructure constraint,
  not an exercise budget or launcher change. Retain cache/resource failures;
  no such attempt satisfies A3. See the shared ledger for actual results.

## `CS-ADR-054`. Independent Emception and a product-owned grading executor

- Date: 2026-11-30. Status: accepted policy and sequence; extraction qualified,
  SDK reconciliation/resumption pending.
- User alignment with the Emception developer: generic SDK repairs/extensions
  are permitted when Emception remains an independently usable tool. Follow-up
  authorizes extracting grading into a package, necessary `ui-emception` and
  product integration adjustments, and revisiting earlier constrained work
  before resuming the active plan.
- Decision: insert the [independence checkpoint](../EMCEPTION-INDEPENDENCE-AND-RECONCILIATION.md)
  before UX05-A3. Create private `@game-guild/grading-executor-code` under
  `packages/features`, migrate the official worker/build/tests/bindings and
  remove imports of UI internals. Public pure coding contracts belong to coding;
  generic runtime/testing capabilities remain in Emception. No SDK back-import
  into the product, new compiler/test engine or grading policy in UI.
- Scope: generic SDK repairs have standing authorization with contract-first
  tests and consumer compatibility. Necessary `ui-emception` integration edits
  are allowed; preserve the package, public behavior and unrelated consumers.
  No blanket IDE redesign, incompatible export removal or product coupling.
- Sequence: inventory all constraints from parts 01/02 through current UX05;
  extract and adapt consumers; complete retained-scope SDK/integration repairs;
  prove independence and regressions; resume unchanged A3, then B/C, UX06/04.
  The part-05 register stays canonical; residual polishing remains there.
  Explicit scalar/RAM/product deferrals require a new scope decision before
  activation. New languages and Code Studio remain parts 06/07.
- Compatibility: preserve frozen snapshots, historical runtime/lock identities,
  migrations, known public behavior and normal SDK build/CI provenance. Correct
  bugs without disguising them as preserved defaults; an actual API/policy
  conflict still requires a specific compatibility decision.
- Execution placement stays unchanged: interactive execution in the client,
  official reexecution in the server-owned worker. The package is internal;
  no new public CLI, service, npm publication, deployment or PR is implied.
- Supersedes: blanket read-only/exact-file permission clauses for the SDK/UI
  and the prior post-04 scheduling of selected ownership-constrained repairs.
  Earlier narrow exceptions/results remain historical evidence. The isolated
  Code route is no longer the only contemplated stdin repair and is not selected.
  No failed A3/C3 result, original oracle, privacy gate or CS-ADR-050 exception
  is erased or promoted by this decision.

## `CS-ADR-055`. Use actual program start in extracted executor budgets

- Date: 2026-11-30. Status: accepted; EMC01-A consumer repair and frozen native
  qualification passed. Live consumer cutover and remaining EMC02 parity pending.
- Context: EMC01-A reproduces a runtime-budget failure before the program
  starts. The inherited guard charges WASM loading/compilation/instantiation
  after `onPhase('run')` to the student's allowance. Existing public SDK
  `onProgramStart` already distinguishes those operations from program entry.
- Decision: the user authorizes advancing only this EMC02-B consumer repair
  into EMC01-A. Keep preparation bounded at 120 seconds across compile, link
  and WASM preparation. Switch to the unchanged exercise timer only on one
  valid start acknowledgement, after the run phase. Reject missing, premature
  or duplicate acknowledgements instead of issuing a successful receipt.
- Boundaries: edit only the new product executor and tests; no SDK, IDE,
  retained worker/artifact, toolchain identity or grading-policy change. Output
  remains aggregate, and compile/link student failures keep their outcomes.
- Gate: typed contract first, independent RED tests, strict package build,
  unit/boundary/protocol tests and all 12 frozen native controls, serially.
  Preserve initial failures; do not raise the five-second fixture allowance,
  skip cases or migrate consumers before acceptance. EMC02 parity remains open.
- Evidence: typed port gate passes before behavioral RED (12/15 new controls
  fail); the repaired package then passes 59 Vitest and 164 Node cases, strict
  build/lint and all 12 native frozen controls without skips or forced cleanup.
  SDK/IDE source and historical artifacts are unchanged. See the shared state
  for the exact command, report and emitted artifact hashes.

## `CS-ADR-056`. Qualify the backend cutover before retiring product sources

- Date: 2026-11-30. Status: accepted execution of CS-ADR-054; B/C qualified,
  complete CODE-EMC-01 passed.
- Context: path/AST launcher checks and direct Node native receipts alone do
  not demonstrate that the actual C# `CodeGradingWorker` invokes the package.
  Authentication's earlier external gate was fixed separately in `bfdb5c5115`.
- Decision: add a test-only console probe referencing the real CodeAdapter,
  using its public contracts, existing central dependency pins and ASP.NET Core
  framework. Frozen StdIO correct/wrong results and an absent-installation
  refusal qualify process integration without an HTTP server, persona or DB.
  Keep the full application cycle separate. No copied launcher, new product
  dependency, weakened audit or production API change is introduced.
- Retirement: only after that B proof and an independent migration RED remove
  the 16 superseded product source/build/test/copy files. Keep archived locks
  in the product package with identical hashes; keep historical runtime bundles
  and failing evidence. Remove the temporary old-worker test selector, not add
  a compatibility shim. CI requires migration along with existing gates.
- Generic scope: no SDK/IDE/UI source or compiler/toolchain recipe is changed
  by this retirement. Generic testing stays upstream. The opt-in upstream
  browser smoke remains explicitly unexecuted in normal Node tests; real native
  extraction cases run separately, while standalone/interactive proof remains
  EMC03. Input/error/lifecycle SDK repairs remain EMC02, not extraction claims.
- Evidence: strict contracts/build before the unimplemented-probe RED (0/3),
  then actual backend process GREEN (3/3). Migration RED has 2/28 failures;
  source/selector removal makes all 28 pass. CI RED identifies its missing
  migration command, then 15/15 pass. Final commands/artifact identities are
  recorded in the shared ledger, without relabeling earlier failures.

## `CS-ADR-057`. Separate finite input from interactive terminal transport

- Date: 2026-11-30. Status: implemented; focused unit/WASI and real browser
  qualification passed. Complete SDK/consumer closing gates are recorded in
  the shared state; CODE-EMC-02 and original host A3 are not inferred.
- Context: finite facade input was converted to a callback requiring SAB; the
  worker silently returned EOF without it. An independent browser binary
  control then proved that WASI also changed CR to LF for finite bytes.
- Decision: retain the existing public string/byte API, copy finite bytes in
  each low-level worker request and read them synchronously to EOF. Interactive
  callbacks retain shared-memory transport and explicit isolation requirements.
  A correlated runError rejects an unavailable runtime instead of inventing a
  program exit. Unsupported browser stream input is rejected explicitly.
- Raw/terminal contract: finite payloads always select raw byte semantics.
  Additive low-level stdinMode preserves default terminal CR normalization for
  existing readers. No preset, compiler, exercise limit, CDN/lock identity,
  historical bundle, IDE UI or blanket host-header change is introduced.
- Consumer: coding-surface batch runs supply their already-captured bytes;
  only interactive runs request a reader. No academic adapter/policy or
  private/public delivery shape changes. Existing timing/lifecycle findings
  remain EMC02-B/C, including previously unimplemented per-run browser signals.
- Evidence: 15/17 initial transport controls fail before implementation;
  an invalid-reader control separately fails before repair; all 19 then pass.
  Actual WASI raw CR fails independently while default/terminal pass, then all
  three pass. The actual built public SDK passes 20 browser observations in
  plain/isolated contexts, including public xterm/Enter, with clean disposal.
  Preserve the initial binary failure/report and exact commands in the ledger.

## `CS-ADR-058`. Reject fabricated native execution and account actual entry

- Date: 2026-12-01. Status: EMC02-B qualified; not CODE-EMC-02 or UX05 completion.
- Context: unknown native imports returned zero, missing entry succeeded and
  constructor traps/exits were swallowed. The owned text consumer charged the
  early run phase as student execution; preview accepted invalid phase order
  and could turn a runtime timeout into a numeric diagnostic.
- Decision: resolve declared generic imports only, validate executable entry
  before acknowledging it and preserve constructor traps/real exits. Retain
  legitimate environment/WASI semantics with independent controls; never
  restore an arbitrary zero-return fallback to make native programs pass.
  Preparation stays bounded at 120 seconds, with the unchanged exercise timer
  starting at the public native acknowledgement, not artifact preparation.
  Owned consumers reject inconsistent/missing observations explicitly.
- Boundary: generic SDK implementation and owned consumers in their respective
  packages, using existing public types. No grading schema/policy, auth, IDE
  UI, compiler/preset, historical identity or host header changes. Tool failures
  still return nonzero results; transport failures keep their error channel.
- Auditor correction: an unavailable runtime capability discovered after native
  start must reject through the existing SDK feature-error/runError channel,
  not become exit 1 and a zero-grade receipt. Strengthen the timezone oracle
  and add an actual official no-receipt control before that minimum correction.
  Preserve real abort/trap/exit ToolResults; no new wire schema is required.
- Evidence: contract/type checks precede independent tiny-WASM RED (13/20),
  program-clock RED (4/37) and preview-state RED (6/24). Focused GREEN results
  and the first actual C++ streams failure are preserved in the shared state.
  Stronger unavailability controls first reproduce an improper official/backend
  receipt, then the existing feature-error channel removes that false result.
  Final 37 focused, 29 SDK-browser observations, 15 official native, four actual
  backend, six actual local-port and complete SDK/consumer/type/lint/CI gates
  pass. Failures are retained; no frozen oracle/deadline or identity is relaxed.
  See [EXECUTION-CONTRACT.md](../emception-independence/EXECUTION-CONTRACT.md).

## `CS-ADR-059`. Bind interactive input ownership to its pending execution

- Date: 2026-12-01. Status: first C2 repair qualified, not entire EMC02-C.
- Context: per-run shared-memory pumping outlived a completed/failed execution.
  Late bytes reached its old channel and a rejected stale reader could disable
  the next owner's input/echo. Termination also released ownership twice.
- Decision: cancel the SDK reader wait and close its owned channel before the
  execution promise returns or rejects. Ownership release is idempotent and
  may change terminal mode only for that owner. Termination cancels active
  input lifetimes; late caller promises cannot act on another run. Caller
  promises are not force-resolved. Use existing public result/error/IO hooks;
  no new worker wire field or product-specific policy belongs in the SDK.
- Scope: browser WorkerClient and independent Node/public-browser proofs. The
  IDE's separate queue, terminal subscription lifetime and graphical anonymous
  listeners require their own demonstrated repairs; do not claim them fixed.
  Keep frozen artifacts, program/output/preparation allowances and official
  grading authority unchanged.
- Evidence: SDK strict types/tsd pass before five independent failures with all
  15 prior stdin controls passing. Minimal repair passes all 23 stdin/TTY
  controls. All 36 actual SDK-browser observations, complete SDK/types/builds,
  438 surface, 27 retained UI, 227 host, 15 native and four actual backend
  controls pass, with the six local outcomes unchanged. C1's original
  listener/RSS failure, separate IDE queues/subscriptions and C3 warm-memory
  acceptance remain open. Exact reports/results belong in the ledger.

## `CS-ADR-060`. One terminal input owner and explicit bridge lifetime

- Date: 2026-12-01. Status: accepted; closing qualification recorded in the ledger.
- Contract first: the C2 queue/subscription specification and strict lifecycle
  contracts precede logic. The original independent IDE proof reproduces
  `fgets` receiving the previous shell command, then treating the intended
  program answer as another shell command. Ten new focused failures separately
  expose reader/subscription, worker ownership and startup cleanup defects.
- Decision: the standalone IDE reuses the existing public `bootInWorker` TTY
  and `wrapWorkerClient` facade. An injected API retains caller ownership and
  receives a separate IDE-owned input bridge, not another runtime. Each run
  owns a line reader; valid blank lines remain valid and EOF terminates it.
  Replacement releases only the old owner, including late finalizers.
- Generic extension: idempotent `TTYBridge.dispose` releases its subscriptions
  and readers, never a supplied terminal or direct host listeners. An optional
  explicit WorkerClient `releaseIO` callback ties boot-owned input to that
  client's lifetime without taking IO ownership from old two-argument callers.
  Worker boot consumes the normal queue once instead of duplicating raw input.
  Failed startup terminates owned resources; no wire or product schema changes.
- Necessary strict-lint dependency: render-time debug mutations and effect-time
  initial restoration prevented React analysis. Publish/debug-cleanup through
  effects; restore the existing draft in lazy initialization using a private
  validated parser. Preserve storage keys/format, file policies and static
  images. Remove unused local prop bindings, not public prop declarations or
  features; no new functionality is inferred for previously unwired options.
- Alternatives rejected: clearing/hiding program output, ignoring blank lines,
  another permanent IDE queue, globally intercepting terminal/document events,
  disposing caller-owned APIs or suppressing the lint failure. No compiler,
  preset, artifact, product grading, auth/schema or UI layout change is needed.
- Evidence: actual RED report `ide/test-results/input/browser-JoiWYw/report.json`;
  67 focused controls pass after the final audit repair. The first corrected
  replay retains its CRLF display-assertion failure separately; normalizing
  CRLF only in the display assertion does not alter native output or make the
  original stale-shell observation valid. Final 37 real SDK and nine actual
  IDE observations, complete SDK/consumer checks, 15 official native, four
  backend and six local-program controls pass. Exact reports, the 32-command
  closing result and remaining C1/C3 gates stay explicit in the shared ledger.
- Closing audit: MiniShell is another owner of the generic bridge. Preserve its
  public start promise but stop on synchronous/asynchronous EOF, discard a
  partial command and end incomplete escape reads. Nine bounded negatives
  establish the defect without an actual CPU-starving test. Reuse the public
  LineBuffer for private IDE line editing after its valid-tab negative, instead
  of creating a second implementation. The real main-thread heartbeat is an
  additional required SDK observation, not a replacement for the original 36.
- Affects: EMC02-C2 and EMC03 compatibility regressions, not C1 graphics,
  C3 memory stability, whole-IDE acceptance or original authoring A3 completion.

## `CS-ADR-061`. Measure warmed native lifetime independently of graphics

- Date: 2026-12-01. Status: accepted proof design; runtime result belongs in
  the shared ledger, not inferred from this decision.
- Context: existing six local-program controls use cold contexts and offline
  editor cycles do not measure repeated compiler execution. C2 qualifies
  input/subscription lifetime, not C3 memory stability or C1 graphical cleanup.
- Decision: a private SDK-only typed fixture performs one warm-up plus five
  full C++ compile/link/run cycles in the same document and exact worker.
  Distinct compiled source markers and executable hashes, native start/order,
  exact stdin/stdout/stderr/exits and real worker identities are mandatory.
  Cancellation disposes the actual pending public session, then reruns and
  replaces it without overlapping workers or accepting old callbacks.
- Resource oracle: retain the first warmed baseline and every raw sample.
  Use existing 128 MiB browser-RSS and 8 MiB page-heap growth bounds and no
  headless DOM/listener growth. Page GC is explicit; it does not imply worker
  GC or prove that every RSS increase is a leak. Missing metrics fail closed.
  Preserve OS headroom and preparation/program/cleanup budgets; no RAM cap,
  memory-pressure flags, cold-context substitution or threshold inflation.
- Ownership: new contracts/oracle/fixture/harness are private browser tests;
  depend only on built independent public packages. No production SDK, IDE,
  product adapter, compiler/artifact or API modification is assumed necessary.
  Record an actual defect before a minimum owning-source correction.
- Evidence before browser execution: strict contracts, oracle and native
  fixture types pass; 34 deterministic positive/mutated-observation controls
  and five-file strict lint pass without suppression. Initial absent-oracle
  test failure and fixture type mismatches are harness preparation evidence,
  not reproduced SDK bugs. Async reader EOF follows the existing `-1` type.
- Observer correction: the first two real reports retain their failure. CDP
  identifies Playwright hit-target/global-listener observers and xterm's
  shared scheduler in the still-live host. The initial reference preceded
  their initialization. Add an independent host-only control before SDK
  creation, retain all three raw setup stages and require zero workers/CDN
  acquisition. Count all listeners; unmount must return to that initialized
  host. The expanded 39-control oracle refuses an already booted baseline or
  missing metrics. Do not alter SDK disposal or relax resource limits to
  compensate for the harness's original ownership error.
- Qualification: all ten real observations and all 36 closing commands exit
  0; source is test-only, committed as `9fa922ea37`. The first warmed RSS
  reference, all raw samples and both failed observer-baseline reports remain
  in the ledger. This qualifies bounded native session ownership, not universal
  memory efficiency, C1 graphical cleanup, whole IDE or application acceptance.
- Affects: EMC02-C3. C1's original listener/RSS gate, D, CODE-EMC-03 and the
  original A3/human/official acceptance obligations remain independently open.

## `CS-ADR-062`. SDK-first repairs and retirement of the polishing schedule

- Date: 2026-12-01. Status: accepted by the user's explicit clarification.
- Context: CS-ADR-054 already permits generic Emception improvements, but
  several plans still send defects to part 05 or imply another permission
  round for internal files, test harnesses and local artifact candidates.
  This contradicts the intended independent-tool architecture.
- Decision: investigate the public SDK first. Correct its implementation or,
  when evidence identifies an internal cause, the smallest owning runtime,
  native source, recipe or consumer. Preserve core/browser/terminal/IDE/artifact
  responsibilities, public behavior and existing consumers. Generic APIs must
  work without GameGuild; grading policy and integration remain outside.
- Authorization: ordinary in-scope source, recipe, test and compatible public
  contract repairs do not require repeated approval. Genuine incompatible
  contracts, undeclared dependencies, destructive operations or unrelated
  scope still require an explicit decision. Record file scope and rationale.
- Evidence: contract/schema -> independent RED -> minimal implementation ->
  strict terminal and affected-consumer gates. Test code may evolve to select
  a verified local candidate or correct a proven oracle defect; preserve failed
  baseline reports, mandatory outcomes, resource bounds and negative controls.
  Build candidates through the canonical process with real hashes/provenance;
  never overwrite/relabel retained releases or bypass identity validation.
- Scheduling: withdraw part 05 from the active sequence, retaining its files
  as archived proposals. Move the single findings register to the independence
  directory; preserve all existing IDs and result states. Complete EMC02-C1,
  EMC02-D and CODE-EMC-03, resume UX05-A3, then finish parts 03/04.
  Later in-scope defects belong to their affected phase. No automatic future
  polishing gate blocks language expansion or Code Studio discovery.
- Existing scope: keep scalar-only and RAM/assistance decisions, separate
  language plans and CS-ADR-050's unrelated global-preferences deferral. That
  exception loses its obsolete phase assignment, not its owner or failed
  authoring C3 result. This decision enables no new capability by itself.
- Supersedes: automatic post-03/04 deferral and part-05 scheduling in
  CS-ADR-039/043 and older file-location vetoes. Clarifies CS-ADR-054.
  Historical ADRs/results and parts 06/07 numbering remain intact.
- Validation: documentation consistency only in this revision. C1 remains
  nonpassing; no new runtime repair, test pass or release is claimed.

## `CS-ADR-063`. SDL source ownership and explicit local canvas candidates

- Date: 2026-12-01. Status: bounded source/candidate proof qualified;
  observation reproducibility remains open in EMC02-D.
- Cause: SDL 3.4.2's `Emscripten_InitMouse` installs three anonymous document
  callbacks while `Emscripten_QuitMouse` is empty. Both the runtime factory and
  the separately linked application's SDL archive carry native EM_ASM source.
- Repair: preserve callback identities on the owning SDL module and remove
  exactly those identities on quit. Keep coordinates/buttons, unrelated host
  listeners, two simultaneous modules and repeated init/quit covered by
  independent controls. Unknown/partial source shapes fail atomically.
- Build: acquire through the pinned SDK port API and its archive SHA-512,
  apply the source repair, invalidate only SDL's compiled cache, and rebuild
  through the canonical SDL recipe. Record descriptor/source/output hashes.
  The SDL derived lock hash identifies the SDK archive, not `sdl3.py`; preserve
  that lock and separately pin the reviewed 5.0.7 port descriptor.
- Candidate: verify the original manifest/bundles and actual same-lock recipe
  outputs, apply the existing canonical glue transformations to the new pair,
  replace only the selected entries and derive fresh receipt/manifest/profile
  identities. Preserve every unrelated archive entry byte-for-byte, including
  pre-existing unmapped entries; record those catalog defects explicitly.
  This does not qualify the entire base catalog or promote an official binding.
- Public boundary: add compatible `@gameguild/emception-browser/manifest` so
  Node tooling can parse metadata without importing the browser barrel's raw
  Python bootstrap asset. Keep the existing root exports and consumers.
- Selection: the graphics harness defaults to the retained release. An
  explicit `EMCEPTION_GRAPHICS_CANDIDATE_DIR` must pass parent, receipt,
  manifest, ABI/profile, bundle, replacement and unrelated-content checks;
  invalid selections fail before launching a browser, without fallback.
- Evidence: contracts pass before implementation; original SDL source
  reproduces the leak. Initial focused source/port controls pass 14/14;
  candidate/selection controls pass 24/24 plus the public-entry control.
  Real `graphics-gnnb4G` keeps 15 listeners in all five cycles, correct
  pixels/input/channels and zero workers, but the unchanged RSS oracle fails.
  Preserve that exit 1. Diagnostic `graphics-ITatmP` also fails RSS. The final
  candidate `graphics-yDKHU4` passes all five cycles with 15 listeners and
  the unchanged bounds, while the identical harness rejects the retained
  default `graphics-LzReND` only for its 18/21/24/27/30 listeners.
- Observer: the first `Memory.prepareForLeakDetection` control fails on the
  renderer service and is not adopted. The explicit browser cache-pressure/
  page-GC observer has four unit controls and a real independent control:
  reachable 512-MiB ArrayBuffer/WASM memory survives, released references
  become reclaimable, and an active worker is refused before any command.
  It never terminates a worker to satisfy a disposal assertion. Preserve
  original page-GC samples and all earlier failures. The final candidate's
  raw samples also pass because its initial RSS is higher: collection has
  not demonstrated the cause or a durable fix. Assign that reproducibility
  question to `CS-EMCEPTION-RSS-OBSERVATION` in D before final acceptance.
- Additional finding: the retained base has 16 unmapped, truncated TAR paths
  in `emscripten-core`. Record `CS-EMCEPTION-ARCHIVE-CATALOG` for EMC02-D;
  candidate preservation is not an upstream archive-format correction.
- Independence: no exercise/grading/Learning/auth vocabulary or policy enters
  Emception. No IDE redesign, runtime preset, frozen release, grading binding,
  data/schema or migration changes. SDK/consumer regressions remain required.

## `CS-ADR-064`. Preserve complete USTAR paths at their actual owners

- Date: 2026-12-01. Status: source and bounded public-consumer proof qualified.
- Cause: the canonical TAR writer slices a name to 100 characters instead of
  encoding a USTAR prefix. The browser reader ignores the prefix field. Sixteen
  retained real paths exceed 100 bytes; all fit ordinary USTAR, max 110 bytes.
- Decision: repair those two existing owners, preserve short archive bytes and
  existing public APIs, and reject unrepresentable/unsafe input explicitly.
  No new runtime dependency, format version, release identity or product import.
- Proof: [ARCHIVE-CONTRACT.md](../emception-independence/ARCHIVE-CONTRACT.md)
  defines type-first writer/reader/browser slices, installed-parser/Python
  independent controls, real IndexedDB and historical malformed negatives.
- Scope: source writer, LazyFS extraction and their tests. Retained distributions
  remain immutable; the SDL candidate does not gain an invented full-catalog
  qualification. RSS diagnosis and all remaining EMC02-D/EMC03 gates stay open.
- Results: original owners fail 28/32 controls; final focused group passes 63/63.
  Seven real public-SDK/IndexedDB observations preserve 21 exact-content
  synthetic files, all 16 affected retained names, symlink and reload-cache
  behavior, and three malformed negatives. Fourteen closing commands pass,
  including 37 fresh SDK/nine IDE observations and 15 frozen/native refusals;
  complete host composition also passes 227/227. Exact evidence is in the ledger.
  Recipe cache invalidation and UTF-8 rejection have their own prior REDs.
- Provenance: D1 source/build hashes are current. Earlier C1 receipt sources
  refer to `778c696bd7`, not to the changed bundle key in today's recipe file.
  Historical artifact bytes/identities remain intact. Do not reconstruct lost
  release data from synthetic fixtures or call RSS reproducibility solved.

## `CS-ADR-065`. Diagnose resident memory without manufacturing a runtime repair

- Date: 2026-12-01. Status: bounded diagnostic tooling qualified; RSS cause and
  reproducibility remain open under `CS-EMCEPTION-RSS-OBSERVATION`.
- Decision: use test-only, typed Linux/CDP observation at the independent
  Emception tooling boundary. The consumer test may import it, never the
  reverse. Preserve all five cycles, original samples/baseline, 128 MiB and
  five-second bounds, and every unsuccessful report. No SDK/IDE source repair,
  compiler flag, preset, default release or official-binding change follows.
- Evidence: nontraced `graphics-ZFwMeW` fails only RSS; traced `graphics-ldrEYy`
  passes but cannot close the former failure. The initial interpretation called
  its late marker compilation work after worker deletion. CS-ADR-070 corrects
  that interpretation: it is a page-origin notification, not proof of active
  compiler work or causation of the peak. The original trace remains intact.
  Enabling a trace may perturb scheduling/collection. Do not infer a durable
  correction or repeatedly run until a favorable baseline appears.
- Independent controls: 21 Node tests, strict implementation and actual-CDP
  type checks, lint and four real browser observations pass. Physically
  touched reachable 512 MiB stays visible, released roots become reclaimable,
  and a live worker keeps its heartbeat. Incomplete trace/metrics fail closed.
  Keep the initial category-enumeration and missing-compilation-event failures.
- Measurement limit: `Runtime.getHeapUsage` backing storage reports about
  256 MiB for that live 512-MiB control; it cannot exclude all external WASM
  residency. Do not use it alone to clear canvas or other main-thread owners.
- Next: D2-C isolates compiler-only disposal from a canvas-only retained
  artifact through existing public APIs. Establish actual main-WASM ownership
  and the native lifetime before choosing a repair. No copied runtime or
  relaxed resource gate. The full EMC02/03 and original A3 gates stay required.

## `CS-ADR-066`. Isolate compiler residency from canvas ownership through public APIs

- Date: 2026-12-01. Status: bounded diagnostic evidence recorded; no SDK/IDE
  production repair or reproducible resource acceptance is claimed.
- Decision: compile with `canvas.build` without a canvas, then run the exact
  retained artifact in a fresh browser with `startCanvasArtifact`, without a
  compiler. Keep five cycles, first RSS baseline, 128 MiB growth, five-second
  cleanup, exact pixels/input/channels, workers/listeners and all failed reports.
- Independent observation: 22 resource/query and six weak-factory controls
  pass, along with the previous 21 controls. The weak observer uses only the
  public CanvasRuntimeDependencies boundary, records no strong program root
  and preserves the original factory and URL ownership. It is not a new SDK
  API, runtime fork, compiler mode or product-specific Emception extension.
- Preserve the first diagnostic failure: per-number artifact transfer followed
  by a live full-heap WASM query leaves the canvas renderer unresponsive.
  Correct only test transport/observation, keeping original bytes and gates.
  Do not deploy a workaround or attribute that failed observation to the SDK.
- Evidence: `resource-isolation/browser-dhWwp1/compiler.json` completes five
  compiler-only cycles and fails RSS without a canvas. The current
  `browser-7oDWYP/canvas.json` passes five canvas-only cycles, but its compiler
  replay stops at the OS guard after two cycles. One small post-stop WASM
  memory remains observable without growth; no zero-retention claim follows.
- Consequence: the compiler path is sufficient to reproduce the large RSS
  variation. Neither the exact native allocation owner nor a generic safe
  repair is established. Continue C2 with public boot/frontend/linker controls
  before touching production; do not relax or declare the original gate passed.

## `CS-ADR-067`. Separate compiler stages without changing the native workload

- Date: 2026-12-02. Status: bounded diagnostic evidence, not a repair or full
  memory qualification. C1 tooling/evidence is committed separately.
- Decision: use built public factory, preset, workspace and run/dispose APIs
  for independent boot/frontend/linker controls. Keep the exact SDL source,
  arguments and compiled bytes, five cycles, original first RSS baseline,
  128 MiB growth, five-second cleanup and OS headroom. No canvas, new SDK API,
  modified preset, copied runtime, browser flag or extra production wait.
- Independent tests: 21 new owner/identity/failure/lifetime/network controls
  plus the previous 49 pass. Strict contracts precede implementation, the
  initial test is RED, strict implementation types and lint pass without
  suppression. Disposal also handles initialization still in flight.
- Actual report `compiler-owner/browser-eBuL1N` completes all 15 observations:
  boot and linker pass; frontend alone fails the unchanged RSS oracle. All
  retain 15 listeners and zero disposed workers with OS reserve intact.
  Every linker output matches the original C1 canvas executable exactly.
- Consequence: boot and linker are not sufficient to reproduce the current
  failure, while the frontend path is. This is not proof against every boot/
  linker workload or proof that a specific native allocator is defective.
  Distinguish frontend bundle loading from native compiler instantiation
  next, before an owning repair. Keep all historical failures and the full
  resource obligation open; never replace it with a passing isolated control.

## `CS-ADR-068`. Diagnose archive loading separately from native clang preparation

- Date: 2026-12-02. Status: bounded diagnostic observation, not full resource
  qualification or a production repair.
- Decision: select actual files from the verified frontend bundle manifest,
  read/hash all six through the public workspace API, then compare with an
  otherwise identical control that adds the native clang version query. Use
  the existing private owner harness's explicit preparation mode; preserve
  default C2 mode and every prior failing report at its committed snapshot.
- Both controls pass five cycles on the same candidate/browser with original
  RSS/cleanup bounds and OS reserve intact. All 22 new controls plus 70 prior
  controls pass. Actual bytes, exclusive requests, tool results and session
  cleanup are independently checked; no SDK/IDE/preset code is changed.
- Evidence: `compiler-preparation/browser-z8BpXK`; a lint-only post-start local
  identifier rename is explicitly separated from its executed source/hash.
  No source snapshot mismatch is hidden or used to claim a current replay.
- Consequence: neither archive loading nor this native version path alone
  reproduces C2's actual-compilation RSS failure. Do not call that a fix or
  blame a native allocator without a workload-specific control. Next C4
  compares real frontend work after the same preload, retaining the exact
  public preset/source/output and original negative resource acceptance.

## `CS-ADR-069`. Preserve actual compilation identity after controlled preload

- Date: 2026-12-02. Status: bounded diagnostic observation; resource acceptance
  remains nonpassing and no production correction is selected.
- Decision: extend the existing private preparation fixture, not the SDK,
  with one explicit actual-frontend mode after C3's identical verified reads.
  Keep C2's source, public command, exact object hash and original five-cycle
  RSS/cleanup/OS limits. No version-query warm-up, linker, canvas, native
  runtime fork, engine flag, delay or favorable-baseline retry.
- Nine new independent controls plus the prior 92 pass. Contracts compile
  before implementation; the new controls initially fail; strict types/lint
  pass before the real browser. Full public-package regressions pass.
- Evidence: `compiler-preloaded/browser-jrNiJk` completes five cycles and
  produces the original object every time, but fails the unchanged RSS gate.
  All listeners/workers/cleanup and OS reserve checks pass. Every owned browser
  process exits. Historical source snapshots and failures remain preserved.
- Consequence: controlled archive preload does not remove the sufficient
  actual-compilation reproducer. Post-disposal renderer CPU/RSS changes do
  not yet identify an exact native owner or authorize an invented SDK fix.
  Analyze existing native-task/trace evidence next; keep full resource, D,
  EMC03 and original host acceptance open without an archived polishing gate.

## `CS-ADR-070`. Attribute native notifications without inventing a memory cause

- Date: 2026-12-02. Status: offline attribution qualified; original resource
  qualification remains nonpassing and no production repair is selected.
- Decision: inspect existing evidence first. Join process-scoped compilation
  IDs to their initiating context, never to the last closed worker or emitting
  native pool thread. Keep notifications distinct from native execution scopes
  and allocations. Missing/ambiguous identities or lifetimes fail explicitly.
- Thirty new controls plus 101 previous controls pass. The typed contract
  precedes implementation; its missing-parser control is initially RED. The
  actual trace's zero-ID system metadata gets a separate RED/GREEN correction
  in the parser; zero live process/thread IDs remain refused. No SDK change.
- Evidence: `rss-trace-ownership/analysis-9ZmTYi`, source/input hashes recorded.
  All 38 notifications from 15 worker-origin modules precede worker deletion.
  The one late marker belongs to a renderer-main compilation, +1351.880 ms
  after the last deletion; no captured native compilation scope follows it.
  V8 can defer this marker for code-cache notification. Correct CS-ADR-065's
  earlier active-work interpretation without deleting its report or RSS failure.
- Limits: the traced run passed; the separate nontraced actual-frontend run
  still fails. No clock, allocation or byte identity is inferred across those
  captures. Missing allocation ownership is not proof against a native leak.
- Consequence: use D2-C's existing explicit nonpassing finding when no safe
  owning correction is demonstrated, then inventory independent D3 public
  entries/bundling/lint. Do not authorize another heavy replay without a
  discriminating hypothesis. RSS, EMC03 and affected final lifecycle gates
  remain unresolved; no automatic polishing deferral or relaxed acceptance.

## `CS-ADR-071`. Separate owned teardown from native-engine memory observation

- Date: 2026-12-02. Status: bounded observer repair qualified.
- Evidence: pressure and passive controls both reproduce the problem; private
  and proportional RSS refute shared-page double counting as the main cause.
  The matched frontend trace records actual V8 top-tier compilation scopes
  ending up to 14.963 seconds after the last Worker deletion. A native-only
  Worker/MEMFS control produces the same object and peaks at 5040 MiB after
  termination, then settles at 376 MiB without an SDK reference or forced GC.
- Cause: the early 200-ms observer treated Worker teardown as native-engine
  completion, comparing unfinished optimization at different phases. It could
  fail a healthy release or pass with an inflated first-cycle baseline.
- Decision: correct private test synchronization, not production code. Retain
  five cycles, zero workers, listener checks, 128 MiB growth and five-second
  owned teardown. Before measuring retained RSS, require two continuous
  seconds of <=5% aggregate single-core CPU within a fixed 30-second observer
  budget. Process changes reset the window; malformed/regressing metrics,
  active Workers, transport errors and timeout fail. RSS never selects timing.
- Negative controls: 25 new CPU controls and the actual live 512-MiB buffer/
  WASM control pass; retained allocation still fails the original RSS oracle.
  The corrected frontend's first run passes all five exact-output cycles at
  484-496 MiB, while preserving the same run's failed early comparison.
- Qualification: 178 focused controls, 32 consumer controls, strict diagnostic
  types/lint, six public-package typechecks and full serial package regressions
  pass. Full compiler-only, canvas-only and actual coding graphics each pass
  five cycles with the same limits. The retained-default calibration still
  fails solely on its known 18/21/24/27/30 listeners; no failure is hidden.
- Scope: private observers and consuming tests/docs only. No SDK or IDE API,
  implementation, native recipe/artifact, compiler flag, default CDN, product
  runtime, official grading or platform-module change. No production wait.
- Limits: this does not remove transient RAM demand or certify unlimited
  concurrent compilations, another browser engine or complete host acceptance.
  OS reserve checks remain active. Prior early-oracle failures remain failed.
- Supersedes only early-sample acceptance in the resource observation contract;
  preserves CS-ADR-070's attribution correction for its different older trace.
  Full hypotheses, falsifiers and reports: `MEMORY-INVESTIGATION.md`.

## `CS-ADR-072`. Use the existing core entry for workspace data

- Date: 2026-12-02. Status: D3-A/B1 qualified.
- Context: coding imported preset values from the public IDE main entry,
  which statically re-exports IDE and browser components. The core already
  publishes the same values and types through dedicated public subpaths.
- Decision: select `emception/workspace-presets` and
  `emception/workspace-config` in coding's workspace owner. Preserve IDE and
  browser exports; no new SDK API, copied preset or private path is needed.
- Evidence: actual Vite graph controls first fail on 13 IDE/25 browser modules.
  After the import change, workspace traversal falls from 123 to 12 modules,
  with zero UI/runtime modules; authoring's browser imports remain dynamic.
  The emitted bytes stay unchanged, so no payload reduction is claimed.
  Ten preset/clone controls, all 448 surface tests, typecheck and changed-file
  strict lint pass. The obsolete IDE mock is removed from the surface test.
- Limits: two SDK-internal ineffective imports, Turbopack's generated-module
  loading and 25 SDK lint errors/9 warnings remain D3-B2/C work. The bounded
  graph repair does not qualify CODE-EMC-02 or replace actual host acceptance.
  All build diagnostics remain visible; no memory/compiler rerun is needed
  for this data-import repair.

## `CS-ADR-073`. Preserve native generated-module imports and per-run ownership

- Date: 2026-12-02. Status: D3-B2 qualified.
- Evidence: the public SDK's valid JavaScript tools fail on page and Worker
  after Turbopack replaces their runtime URL import with a failing module
  context. Vite executes them but their dependency/shim URLs remain live.
  Typed contracts and independent real-browser failures precede repair.
- Decision: use the existing glue loader's native import declarations in
  `node-tool.ts`. Release only that invocation's URL graph and VFS/module
  references after awaited evaluation, on success and error. Keep globals,
  exits and separate output behavior. No SDK API, evaluator or dependency is
  added; Emception stays an independent tool without grading/host imports.
- Graph repair: directly consume already-static worker-client and pure preset
  helpers instead of claiming ineffective inner lazy boundaries. Coding's
  external runtime stays dynamically acquired. Preserve the conditional
  terminal boot boundary needed by the Node-loadable facade; its standalone
  IDE composition advisory stays visible, with compatibility evidence.
- Qualification: 28 actual Vite/Turbopack cases, nine actual independent IDE
  cases, six public builds/typechecks, public type tests, all SDK package
  regressions, 448 coding and 27 retained-UI tests pass. Changed files lint
  clean without suppressions. Preserve the initial RED reports and unchanged
  frozen artifacts. No lower production RAM or whole-host acceptance claim.
- Next: D3-C still owns 25 SDK lint errors/9 warnings. Preserve the qualified
  memory observer and original UX05/part-04 gates. See the
  [module contract](../emception-independence/MODULE-LOADING-CONTRACT.md)
  for exact scope/evidence.

## `CS-ADR-074`. Type existing core filesystem capabilities and worker listeners

- Date: 2026-12-02. Status: EMC02-D3-C1 qualified.
- Context: unsuppressed lint identifies 17 core errors and one warning.
  Overlay dispatch relies on casts because `IFileSystem` omits capabilities
  already implemented by browser backends; worker listener removal accepts
  unrelated events through `any`. Headless echo's public argument is unused.
- Decision: type existing optional sync/clear capabilities on `IFileSystem`,
  retain per-operation capability checks and the original method receiver,
  mount paths, fallbacks and error behavior. Match removal to registration
  overloads, keeping native browser `Worker` assignability. Explicitly discard
  headless echo's boolean argument rather than breaking concrete callers.
- Alternatives rejected: making all backends synchronous, coercing the
  backend to another loose record, dropping the headless public parameter,
  treating async fallback as sync success or changing lint configuration.
- Evidence: public type RED precedes contract repair, then 22 pre-change
  behavior controls pass. Final suite has 23 controls; all 303 core tests,
  six public typechecks/builds, SDK regressions, 14 real SDK/nine real IDE
  cases, 448 coding and 27 retained-UI tests pass. Changed files lint clean.
- Limits: current full SDK inventory still fails with eight errors/eight
  warnings in five owners. D3-C2/C3 and EMC03 remain mandatory. No native
  artifact/compiler, IDE layout, product policy or memory claim changes.
  [STRICT-SDK-CONTRACT.md](../emception-independence/STRICT-SDK-CONTRACT.md)
  owns the specification and exact next steps.

## `CS-ADR-075`. Type the native filesystem owner without changing execution

- Date: 2026-12-02. Status: EMC02-D3-C2 bounded qualification.
- Decision: keep the structural FS/node/stream contracts in their existing
  browser VFS owner. The runner consumes that type only. Accept both actual
  signed `HEAP8` and unsigned byte views, native root/mount construction and
  optional cwd/registry without a new SDK entry or dependency.
- Evidence: retained compiler glue, 20 initial type diagnostics and four
  additional signed-buffer negatives precede the contracts. Twenty-six final
  type assertions and 25 VFS controls pass. Normalized JS is unchanged except
  for explicitly discarding three previously ignored parameters. Six public
  builds/typechecks, SDK/public type regressions, nine fresh real IDE/14 SDK
  cases and 448 coding/27 retained-UI tests pass. Frozen artifacts unchanged.
- Rejected shortcuts: loose callable dictionaries, new assertions, suppressing
  rules, rejecting signed native buffers or claiming mapping/RAM enforcement.
- Separate defect: `EMC-FS-RMDIR` retains its failing backend-removal assertion.
  Register `CS-EMCEPTION-VFS-DIRECTORY-REMOVAL` as mandatory generic filesystem
  reconciliation before EMC03; no skip, false-green expectation, readonly
  bypass or phase-05 deferral. C2 does not repair directory mutation semantics.
- Next: D3-C3's two errors/five warnings in four UI owners, then remaining
  filesystem/ABI/artifact work and EMC03. No whole-host/official acceptance.

## `CS-ADR-076`. Own React lifetimes and lint the SDK as an independent tool

- Date: 2026-12-03. Status: EMC02-D3-C3 qualified.
- Context: React exposed a prior API on configuration changes, allowed a
  synchronous factory throw to escape, and retained a terminal fit timer after
  disposal. Dock had an always-null fallback ref. Next's image rule required a
  framework component in an independent image viewer.
- Decision: reconcile generation-keyed hook state before commit, reject stale
  completions and capture factory errors through an async boundary. Own each
  terminal's timers/input by identity and keep committed callbacks current.
  Remove only unused internal dock state/props; preserve layout/public API.
- Assign SDK lint to the existing general TypeScript, React/hooks, import and
  accessibility plugins. Capture and verify exact enabled-rule parity for TS,
  TSX and MJS. Next rules stay with Next hosts. This refines the earlier blanket
  configuration veto, as required by the portable contract; it does not permit
  lowering general rules, inline suppressions or ignoring failing source.
- Dependency proof: all seven direct development-tool resolutions already
  exist. Only Emception's importer changes; frozen offline install passes.
  No new library, product import, runtime dependency, export or peer floor.
- Evidence: four actual RED cases, 13 passing focused browser cases, eight
  lint-policy controls, all 105 source files clean, six builds/typechecks,
  full SDK regressions, nine native IDE scenarios, 448 coding and 27 retained
  UI tests. Existing native/runtime artifacts and resource thresholds unchanged.
- Limits: independent directory-removal failure and remaining filesystem/ABI/
  artifact/EMC03 gates stay required. No blanket IDE/mobile/host/grading or
  production-memory qualification. Native IDE and focused React report IDs
  are recorded in the shared implementation state.

## `CS-ADR-077`. Authoritative directory removal and incomplete metadata

- Date: 2026-12-03.
- Status: accepted; D4-A safety qualification is separate from D4-B persistence.
- Context: native VFSFS removed cached directory nodes then silently attempted
  file-only deletion. The directory survived in IDBFS. Persistent metadata is
  only a partial write/read-after-stat cache, so an empty cached listing cannot
  establish an empty stored directory.
- Decision: add an optional generic metadata-completeness declaration and typed,
  nonrecursive synchronous directory-removal capability. Core owns routing and
  overlay safety; browser owns volatile/readonly behavior and native errno.
  Preserve directory cache entries until the authoritative removal succeeds.
- Root/mount/ancestor removal, nonempty and overlapping layers are rejected.
  Incomplete metadata or a missing capability means unsupported; no async I/O
  starts as a side effect. File deletion, existing async-only backends and
  public IDE ownership/layout remain unchanged.
- Consequence: persistent IDBFS and the default mixed overlay remain explicitly
  unsupported for synchronous rmdir, including volatile mounts under a partial
  write layer. This is not a completed user-facing removal feature. D4-B must
  specify transactional async deletion and its native bridge before EMC03.
- Rejected alternatives: deleting directories through file deletion; inferring
  emptiness from cached keys; fire-and-forget persistence; widening readonly
  access; removing only one of two overlapping entries; pretending a refused
  operation succeeded to preserve prior appearance.
- Evidence and gates: DIRECTORY-REMOVAL-CONTRACT.md, unchanged EMC-FS-RMDIR,
  public types, routing/native errno negatives and real cold IndexedDB proof.
  Qualification commands and remaining limits belong to shared state/gates.

## `CS-ADR-078`. Commit-confirmed persistent directory removal

- Date: 2026-12-03.
- Status: accepted; D4-B1 backend qualification, not native integration.
- Context: persistent sync metadata is partial. Ordinary IDBFS read helpers
  also collapse some errors into absent/empty values; they cannot authorize
  destructive operations. Delete-request success precedes transaction commit.
- Decision: add optional async `IFileSystem.removeDirectory` with the existing
  typed outcomes. IDBFS checks the stored entry and descendant keys, then deletes
  in one readwrite transaction. Confirm success and invalidate cache only at
  completion; propagate request errors/abort and preserve data on refusal.
  Guard overlapping local mutations for the transaction lifetime. Keep unrelated
  paths usable and distinguish already-active mutations as `busy`.
- Scope: generic browser backend/core contract only. No product imports, new
  library, recursive deletion, public lock service or global write-semantics
  refactor. Existing file deletion remains file-only. External writer ordering
  follows IndexedDB transactions, not a promise of cross-instance cache coherence.
- Rejected alternatives: async deletion based on cached readdir; request-level
  acknowledgement; fire-and-forget mutation; clearing all storage; modifying
  generated native glue to bypass missing Asyncify import instrumentation.
- Evidence: four type RED diagnostics, initial 15-case real browser RED, final
  17 persistence controls including abort after deletion/request error/retry,
  unchanged D4-A oracles, full core/browser suites and nine real IDE cases.
  Six public typechecks and strict changed-file lint pass.
- Remaining: B2 must qualify authoritative overlay routing; B3 must inspect
  the actual syscall ABI and canonical native candidate. Default mixed-overlay
  removal remains explicitly unsupported until those gates pass. B1 is not
  acceptance of all filesystem behavior, official grading or EMC03.

## `CS-ADR-079`. Single-mutable-owner asynchronous overlay removal

- Date: 2026-12-03.
- Status: accepted; D4-B2-A qualified, multi-mutable coordination still pending.
- Context: IDBFS can now atomically remove its own empty directory. Overlay
  composition can contain independently mutable databases or a volatile mount
  under a persistent write layer. One backend's transaction cannot establish
  the other's absence, and sequential inspection/deletion is not atomic.
- Decision: add optional generic `metadataImmutable`, separate from metadata
  completeness. LazyFS owns a namespace/type snapshot of caller manifest data.
  Async overlay removal delegates to one mutable owner only when the other
  namespace is provably, permanently absent at the target and its descendants.
  Identical backend/path aliases delegate once; complete synchronous layers
  retain the already qualified non-yielding path. Reserve pending paths against
  overlapping removal and mount replacement, and propagate backend errors.
- Boundaries: core routing and browser manifest ownership only. No product
  terms, grading policy, dependency, database migration, native artifact or IDE
  layout changes. Existing capabilities remain optional. Do not read file data
  or use ordinary cache-backed helpers to authorize destructive operations.
- Rejected alternatives: treating an async empty listing as stable absence;
  declaring mutable stores immutable; deleting a shadow to reveal lower data;
  claiming multi-database atomicity after two independent operations.
- Remaining: B2-B must specify and prove the coordination of independently
  mutable namespaces. Default `/tmp` and `/home` remain explicitly unsupported
  for removal. B3 must separately qualify the actual native syscall bridge.
  This is not a completed directory-removal feature or EMC02 closure.
- Evidence: three public-type RED diagnostics, ten actual browser RED/GREEN
  cases, 21 committed-overlay RED/current GREEN controls, complete core/browser
  regressions, six public typechecks, strict lint, retained B1/D4-A proofs and
  nine actual independent IDE controls. Exact report IDs are in shared state.

## `CS-ADR-080`. Cross-namespace removal needs a storage-ownership decision

- Date: 2026-12-03.
- Status: diagnosis qualified; proposed production design not selected. The
  blanket pause and scope question are superseded by CS-ADR-081.
- Context: the default overlay merges a persistent fallback with independently
  mutable mounts. Separate database transactions cannot roll each other back.
  Earlier snapshots and removal-only Web Locks do not guard existing writers.
- Evidence: eight real observations in `directory-coordination/browser-CWiJ8R`,
  including a continuously nonempty overlay; all 31 retained runtime results
  pass unchanged. See [the investigation](../emception-independence/DIRECTORY-COORDINATION-INVESTIGATION.md).
- Proposed next step: bounded persistence/namespace ownership design with
  explicit data-preservation and IDE compatibility gates. A common transaction
  for persistent stores is a candidate; volatile coordination remains separate.
  No schema, migration or public API has been chosen or implemented.
- Alternative: explicitly retain this unsupported operation and renegotiate the
  minimum feature scope. This is not automatic acceptance or polishing deferral.
- Rejected shortcuts: sequential snapshot/delete, compensating another store
  after a committed deletion, lock only the remover, hide fallback entries
  under mounts, keep transactions alive by unbounded request pumping, or discard
  existing databases. No production mutation change until the scope is resolved.

## `CS-ADR-081`. Deliver the basic official flow before unrelated SDK expansion

- Date: 2026-12-03.
- Status: accepted by the user; planning revision, not runtime acceptance.
- Context: extraction and several generic repairs are qualified, but actual
  A3 and official learner delivery remain unproved. Cross-namespace deletion
  diagnosis expanded into storage redesign without demonstrating a dependency
  of the agreed two-exercise milestone. Coding implementation data is test data.
- Decision: resume the unchanged eight-case actual A3 proof on current source,
  then close exact submission/review/release and shared automated/human lab
  delivery for simple scalar function and standard-I/O exercises. Use existing
  UX05/UX06/E2E slices; permit scoped E2E preparation before full UX06/EMC03
  closure. Fix demonstrated affected blockers and retain all other finding IDs.
  [CORE-DELIVERY.md](../CORE-DELIVERY.md) defines the bounded route and gates.
- Boundaries: independence, public imports, protected data, grading authority,
  frozen identity and affected IDE/SDK regressions remain mandatory. No unsafe
  removal, false success, weakened tests, hidden skip or automatic polishing.
  No need to invent migrations/compatibility for disposable scenario drafts;
  shared IDE storage is not thereby authorized for deletion or redesign.
- Consequences: B2-B/B3 remain open and unsupported where recorded. No storage
  design is selected; its wider implementation blocks the core only on a proven
  dependency. Full EMC02/03 and part-03/04 acceptance remain separate and open.
  Existing accepted global-preference exception stays nonpassing and explicit.
  Optional language/Code Studio/product expansion remains out of this delivery.
- Supersedes: CS-ADR-054/062's blanket scheduling dependency and CS-ADR-080's
  immediate scope-question pause, not their independent-tool architecture,
  safety contracts, evidence or rejection of unsafe coordination.
- Audit: documentation links, retained finding IDs, executable entry references
  and diff checks; no new runtime capability or canonical pass is claimed.

## `CS-ADR-082`. Immutable host intent and exact acknowledgement before navigation

- Date: 2026-12-04.
- Status: implemented; bounded official core verified, full acceptance open.
- Context: asynchronous editor capture and ambiguous transport failure cannot
  establish whether the server committed. Even HTTP 400/422 can follow commit
  while constructing the read view. Reusing a key with newly captured files
  risks divergent replay; local drafts cannot override frozen server truth.
- Decision: the host captures the existing canonical response once, freezes
  its nested files and pins its idempotency key. A synchronous latch prevents
  duplicate capture; all unconfirmed outcomes replay identical bytes/key.
  Confirm only a matching attempt/revision/exact canonical response. Invalidate
  stale actor/tenant/course callbacks and disable local persistence/restoration
  on submitted attempts. Capture failure before dispatch may capture again.
- Boundaries: host integration and independent test oracle only. No new wire
  version, backend policy/schema, Emception SDK/IDE change, second local grading
  run or special-case authentication behavior. Learner/grader reuse the existing
  host Monaco worker bootstrap. The test renews its own real Member session
  before phases, not after denied requests or by weakening session policy.
- Evidence: contract/type checks precede behavioral RED; all 326 affected web
  tests pass. `host-official-vuxUxn` passes nine cases/four correct-wrong flows,
  including real commit/lost acknowledgement, exact retry, one attempt/round,
  frozen review, withholding and released feedback after new login/reload.
  Original A3 replay `host-solving-QrGu39`, required security and shared grading/
  quiz contracts pass. Earlier failures remain in the ledger.
- Remaining: use these fixtures/oracles in the existing shared human lab;
  broader live technical/access/concurrency negatives, weighted gradebook,
  visual/human and full CODE-UX-05/06/part-04 acceptance remain distinct.

## `CS-ADR-083`. One protected web lifecycle for the basic coding course

- Date: 2026-12-04.
- Status: bounded implementation and real replay qualified; human/full gates open.
- Decision: compose a Code adapter beside Quiz in the existing grading lab.
  One private local manifest records a Member instructor, two independent
  learners, an outsider and an individually selectable function/standard-I/O
  addition course. Share its definitions with the existing actual-host oracle;
  the official core now prepares/resets through the lab rather than seeding
  a second course directly. Keep unsupported checkpoints unadvertised.
- Learner-ready means actual publication, canonical active enrollment and an
  instructor test-run worker probe, not academic answers generated for learners.
  Every failed probe/auth/ownership check stays a diagnostic; infrastructure
  failure is never an incorrect academic answer. Inspect is not a live check.
- Boundaries: public coding contracts supply the frozen toolchain identity.
  App source must not import the private executor, even for metadata. The
  existing executor consumer rule caught the initial implementation; repair
  the import, not the rule. No Quiz conditional or Emception/SDK change.
- Persistence: strict parser and atomic mode-0600 manifests inside mode-0700
  ignored storage, exclusive operation lock, no tokens or private definitions.
  Resume keeps identity/tenant/selection; reset proves course creator/marker,
  content and assessment association before destructive API commands. Recover
  a committed create from exact remote ownership after a lost receipt.
- UI: the shared lab owns its reset-dialog open state. Dispatch closes that
  confirmation so successful/error feedback is not hidden in an inert region;
  the shared AlertDialog primitives are unchanged.
- Deployment: use the existing four explicit CodeGradingWorker paths. Configure
  only this checkout's ignored local `.env`; no repository-relative worker
  fallback, authentication adjustment, dev orchestrator edit or new CLI.
- Evidence: `host-official-7Dnuif` passes nine official cases/four flows with
  protected-lab prepare/reset, 19 matched hashes, 12 captures and zero errors,
  leaks, remaining workers or cleanup failures. All 42 lab regressions, 19
  consumer controls, strict types/lint, mandatory security and adjacent Quiz/
  Grading contracts pass. Preserve the interrupted coupling candidate and
  failed reset-dialog observer; neither is rewritten as a passing proof.
- Remaining: human walkthrough, explicit interrupted-lock/local
  environment-recreation recovery, automated review-ready/released checkpoints,
  broader access/concurrency/technical negatives and the full part-04 catalog/
  gates. These are not inferred from this bounded adapter implementation.

## `CS-ADR-084`. Close the grading core, then capabilities, UX and languages

- Date: 2026-12-04. Status: accepted product sequencing; implementation gates
  remain open until their evidence passes.
- User confirmation: code executed in both instructor and learner accounts.
  The user explicitly identifies remaining environments/canvas/functionality
  and UX limitations. This confirms observed execution, not manual acceptance
  of the entire submit/review/release/gradebook workflow.
- Decision: parts 03/04 close the functional C++/WASI scalar-function and
  standard-I/O delivery with all its academic, privacy, access, failure,
  persistence and affected-consumer gates. Part 05 then integrates existing
  environments and additional coding capabilities; part 06 improves UI/UX;
  language expansion moves from 06 to 07 and Code Studio discovery from 07 to 08.
- Explicit transfer: CS-REF-10 graphical capability and broader environment
  combinations move to part 05 without becoming passed or being deleted.
  CS-REF-17's broader interaction/layout redesign moves to part 06. Its basic
  usable controls, truthful/readable feedback, keyboard access and absence of
  blocking overflow/data loss remain required for the accepted 03/04 core.
  Compound transport, configurable RAM and instructor assistance are evaluated
  in part 05; their existing accepted limitations remain until new contracts
  and real support pass. New language runtimes are exclusively part 07.
- No waiver: official results, frozen submissions, release, tenant/privacy,
  error classification, worker ownership and affected SDK/IDE regressions
  still block their current flow. Preserve tests, IDs, failing reports and
  canonical statuses. Review/report selected coverage explicitly rather than
  hiding required failures or claiming the original broad matrix passed.
- Emception: standing SDK-first authorization remains; a proven internal cause
  can receive a surgical generic fix now. Independence and working consumers
  remain invariant. This does not reinstate a path-based veto or defer core
  repairs to part 05. The old polishing plan stays archived, distinct from the
  new capability phase; `CODE-POL-*` IDs are never reused.
- Memory: the part-03 ledger records the active continuation; part-04 state
  lists current evidence instead of restarting the already implemented lab.
  New parts 05/06 have their own compact state and ADR files. Findings remain
  in the single shared register; history keeps its original outcomes.
- Integration: the parts 01-04 PR remains a core delivery, followed by scoped
  capability/UI deliveries. Part 07 preserves one validated develop PR per
  language and its shared-baseline prerequisite. No push/PR is performed by
  this documentation change; no mandatory standalone IDE publication is added.
- Supersedes: the broad completion dependency in CS-ADR-081 and earlier plans
  where it would require transferred capabilities/UX before closing 03/04.
  It preserves CS-ADR-054/062 architecture/repair policy and all passed evidence.

## `CS-ADR-085`. Rebuild part 03 as a current-code completion plan

- Date: 2026-12-04.
- Status: accepted by the user's explicit reconstruction request.
- Context: the execution ledger exceeded 6,000 lines and older subplans still
  instructed creation of existing consumers/lifecycle, retained superseded
  upstream restrictions, or described already-qualified bounded proofs as next.
- Decision: keep the established coordinator path, archive its previous queue
  and chronology, and define three completion slices: 03-A contracts/authoring,
  03-B learner/review/host behavior, 03-C acceptance and part-04 handoff. Inspect
  current code and evidence; distinguish implemented/proved, unqualified and
  confirmed defects. Existing correct work is reused rather than recreated.
- Ownership: part 04 continues its authorized catalog/lifecycle/named official
  oracles alongside 03. A proven product cause is fixed in its 03/actual-owner
  slice. Final E2E-00 consumes local/human acceptance and closes official CI;
  it does not block the preparation needed to obtain that evidence.
- Preservation: all old gate IDs, 22 CS-REF requirements, original 25 host case
  IDs, 39 legacy assertion dispositions, ADRs and shared findings retain their
  meaning. The prototype/reference files move together at unchanged depth.
  Reports remain candidates; no canonical status or historical failure changes.
- Explicit open work: failed global-preference C3 oracle under CS-ADR-050,
  empty-delta warning, light-theme diagnostics, named technical/access/gradebook
  checks, full human walkthrough and exact applicable CI. The existing coding
  lane calls the historical cycle; its integration with newer core coverage
  must be proved in E2E-00. A planning rewrite cannot waive those gates.
- Scope: preserve CS-ADR-084's functional 03/04, capability 05, broader UX 06,
  language 07 and conditional Code Studio 08 split. Preserve independent-tool
  SDK-first authorization, frozen identities, one-way dependencies and data/
  migration rules. No new runtime, compatibility version, CLI or IDE release.
- Memory: replace the compact current state at each checkpoint; keep extended
  chronology in dated archives. Read old documents only for specific evidence.
- Supersedes: the original 3.1-3.6 execution queue and stale next-action text,
  not accepted requirements, completed implementation or failed observations.
- Evidence: code/import/script inspection and documentary integrity audit only;
  no application/runtime gate is rerun or promoted by this change.

## `CS-ADR-086`. Truthful frozen-code feedback and measured diagnostic themes

- Date: 2026-12-06. Status: accepted bounded 03-B2 repair; scoped actual host
  and local gates pass. Full-host, failed-module, human and final gates remain open.
- Contract: explicit `code-files` / `files: {}` means no file changes against
  the frozen starter. It does not mean missing code. The existing adapter
  parser distinguishes absent/malformed envelopes before review; no legacy
  response shape, new wire version or fabricated file is introduced.
- Presentation: use a neutral unchanged-starter note, not an absent-code
  warning. An intentionally empty changed file stays changed. Preserve
  read-only frozen source, official responses and scores.
- Theme contract: passed/failed/stale practice labels retain their literal
  verdict and semantic color, with measured normal-text contrast >=4.5:1 in
  both host themes and the package's unthemed dark fallback. Derive text from
  the existing consumer foreground plus its semantic accent; if no foreground
  is supplied, retain the original dark-default semantic color. Change only
  the owned learner stylesheet; no shared token rewrite or color-only verdict.
- Evidence: retain the original 21 official cases/eight flows and eight
  practice cases. Add strict, private-projected B2 observations and actual
  source hashes; current candidates cannot pass from incomplete feedback
  observations. Theme switching is temporary DOM presentation control, never
  a persisted preference, actor substitution or academic mutation.
- Failure isolation: a rejected reviewer read must show an error instead of
  an unhandled rejection/infinite loading. Retain independent RED and the
  existing learner failed-editor/released-feedback component control. Real
  failed-editor/runtime transport acceptance needs its own observed proof;
  healthy-editor captures or component mocks do not establish it.
- Boundary: no Emception/SDK/IDE, executor, backend/schema/migration, platform,
  auth, dependency, `.env`, `dev:fast`, runtime budget or grading-policy change.
  C3, shared log privacy, B3, human review, final builds and CI stay separate.
- Evidence: [03-B2 qualification](../../../testing/coding-grading/feedback-application-evidence.md).

## `CS-ADR-087`. Real navigation and same-tenant access observations

- Date: 2026-12-06. Status: accepted bounded 03-B3 contract; final application
  replay is recorded separately in the evidence, not presumed from this ADR.
- Preserve all 21 official/eight practice cases and the independent B2
  observations. Add strict read-only navigation, supported-theme and denied
  access observations to those same source oracles and candidate projection.
- Distinguish the public course slug from the current author-qualified
  workspace route. Consume the existing product route helper rather than
  copying its lookup. Native Node 24 require(ESM) preserves the web package's
  module settings and actual helper types without a warning suppression.
- The installed next-intl explicitly prefixes locale-prop links; the proxy
  supports that English RSC path. Allow only the exact declared locale-link
  variants for the same resource/context. Select the locale through its
  explicit entry URL, wait for the streamed overview redirect and validate
  the resulting course/locale. Never reset browser identity or weaken locale
  assertions to accommodate persisted Portuguese navigation.
- Run real course/assessment/submission-list navigation before expensive
  learner submissions. Qualify Grade/Back/reopen in the actual official flow;
  an empty-list preflight cannot qualify review or academic acceptance.
- Regress and minimally repair the dead dashboard submissions back links in
  normal/empty/error SpeedGrader states. Use the current workspace route;
  retain capability denial and missing-course guards. Do not invent a new
  universal workspace/console-return policy.
- The current lab outsider and another active Member must receive real 403
  denials for seven valid operations in both families, with redacted bodies
  and unchanged authorized snapshots. These 28 observations are not full
  inactive-enrollment, cross-tenant or UI-negative catalog acceptance.
- Qualify theme actions through existing menus and normal reload, and scoped
  enabled control contrast. Actual viewport hit tests/mobile focus supplement
  inspected screenshots; no global accessibility/human sign-off is implied.
- Preserve every failed host entry/candidate. Isolated Chrome route fixtures
  test harness sequencing only; they cannot establish API permissions, native
  execution, official grades or a passing whole application oracle.
- Boundary: no Emception/SDK/IDE/executor/backend/schema/migration, permission
  policy, auth, dependency, `.env`, proxy or dev-script change. Shared logging
  privacy, C3, failed-module/boot, broader access/academic/human/final gates
  retain their owners and remain open without their own evidence.
- Evidence: [03-B3 execution ledger](../../../testing/coding-grading/navigation-access-evidence.md).

## `CS-ADR-088`. Identifiable and reload-stable reviewer selection

- Date: 2026-12-06. Status: accepted bounded 03-B3 contract; the actual
  [official qualification](../../../testing/coding-grading/reviewer-selection-evidence.md)
  passes without approving broader access, layouts or human UX.
- The installed shared Base UI Select requires value/label items to display
  labels instead of raw values. Provide them in the existing reviewer shell;
  do not change the generic UI component or add a parallel picker.
- Preserve positional navigation and all current queue identities. If a
  direct submission query exists, keep it aligned with the selected item;
  the server resolves that query before the positional index on reload.
- Require independent component REDs, then both families/locales' actual
  keyboard selection and frozen viewer/grading identity, reload and return
  without academic mutations. Extend strict source oracles and private
  candidate projection before changing the browser driver. Preserve all 21
  official cases/eight flows and previous B2/B3 observations.
- No Emception/IDE/SDK/executor/backend/auth/schema/migration, grading policy,
  dependency or dev-script change. Broader access, narrow/console, shared
  logging privacy, C3 and final human/CI gates remain separate.

## `CS-ADR-089`. Same-tenant UI denial is independent of API denial

- Date: 2026-12-06. Status: accepted; bounded 03-B3 actual-host qualification
  passes locally. Full 03-B3/03/04, human and CI acceptance remain open.
- Reuse the lab outsider and independent enrolled Member, both known exercise
  families, both locales and the existing official driver. Add no accounts,
  enrollment mutations, lifecycle, authorization rules or SDK changes.
- Open known private-definition, submission-list, grading-redirect and
  SpeedGrader URLs for both actors, plus the outsider's known learner activity.
  The enrolled Member's own activity remains allowed, not a negative fixture.
- Require the explicit enrollment gate or forbidden UI, no editor/private
  content/review controls, no runtime workers and unchanged authorized queue
  and academic snapshots. Scan actual document/RSC bodies without publishing
  them. Retain all 21 official cases and earlier B2/B3 observations.
- The installed Next forbidden contract permits HTTP 200 after streaming,
  but it requires the visible forbidden boundary and noindex. A hard 403 is
  also valid. A 404, 500, login redirect or generic unavailable state cannot
  qualify this UI observation. API authorization still requires actual 403.
- Strict contracts, counterfactuals and candidate redaction precede driver
  changes. Preserve failed reports; no canonical promotion. Inactive/other-
  tenant access, reviewer layouts/console, C3, shared log privacy and final
  human/CI gates remain separate.
- The actual reused-page run fails closed on an unreadable old-document body.
  A real-lab A/B diagnostic shows both early/late reads fail for previous-page
  fetches/RSC, while fresh contexts keep every observed body readable. Own one
  authenticated context per denied destination; preserve both collectors and
  the failed report. Do not ignore Chrome body errors or filter out responses
  merely to pass. Full application replay remains mandatory.
- The subsequent full run observes all 36 denials but the existing global
  collector still reads one late response while its context closes. Preserve
  the original successful-completed HTML/RSC/JSON observation scope: end its
  `requestfinished` subscription, drain every already registered body read,
  then close. A response still being read cannot be discarded or relabeled.
- The initial all-started-request barrier is superseded: practice exposes a
  fetch with no headers/response/terminal event, and isolated Chrome confirms
  worker termination can produce that transport state. Such a request is not
  an inspected body, not privacy acceptance and not a reason to fabricate one.
  Its exact application initiator remains unproved. Real-Chrome controls retain
  private-marker failures, unreadable-completed-body errors and an actual
  terminated worker without a response. The typed finite read barrier remains
  idempotent/bounded; no URL filter, ignored read exception, student deadline
  increase or product/SDK change is authorized by this harness correction.
- A later full replay exposes a separate editor-readiness clock mismatch:
  workspace preparation permits 120 seconds but Monaco inherits a five-second
  assertion. A delayed-editor Chrome RED precedes sharing the existing single
  preparation deadline across workspace, lazy editor and command readiness.
  Do not reset that budget per check or change any program/executor deadline.
  A real application must still render its actual editor and complete all
  original host oracles; the isolated loader fixture is not application acceptance.

## `CS-ADR-090`. Inactive access needs both enrollment sources and reversible setup

- Date: 2026-12-07. Status: accepted; bounded local qualification passes.
  Scope: 03-B3 paired with E2E-04, not a policy/schema change.
- Reuse recorded lab learner D and both submitted families. The canonical
  Learning enrollment and the Courses membership can independently grant
  Learn. Pause the learner-owned enrollment and remove the course membership
  through their existing authorized APIs; never mutate a database or claim
  inactivity merely from changing one source.
- Require the same actual actor/tenant, active-before and explicit denied
  capabilities, retained Paused enrollment and missing course progress. Own
  runtime read/start/submit must fail authorization, alongside both definition
  projections, queue, review and release. Keep actual HTTP 403 and unmodified
  academic snapshots; missing resources/binding errors cannot qualify.
- Reuse the known enrollment/forbidden UI observer in both locales, with one
  fresh Member context per destination, private-body inspection and no runtime
  workers. Require 16 API and 20 UI observations in addition to all previous
  official cases and access/feedback/navigation/selection observations.
- Restore both sources in finally, attempt both restorations on failure and
  verify original IDs, active capability, authorized reads and original frozen
  academic/queue state. The intentional membership change may affect a queue;
  unauthorized probes compare the inactive baseline, and final recovery must
  match the original active baseline. Do not reset code, grades or attempts.
- Strict contract/candidate counterfactuals precede driver implementation.
  Missing/partial inactive evidence invalidates the current whole oracle;
  candidate projection discards all new raw identity/body fields. Preserve
  reports' original source hashes and independent failed evidence.
- Other-tenant access, reviewer context, real failed-module/public boot, C3,
  shared logging privacy, human/CI and final 03/04 acceptance stay separate.
  No canonical promotion. See the
  [execution ledger](../../../testing/coding-grading/inactive-enrollment-evidence.md).
- The first real replay exposes retained API sessions invalidated while fresh
  browser sessions are opened. Keep its 401/nonpassing candidate, not a fake
  permission pass. Renew via the existing Member login/actor/tenant checks
  for API probes, snapshots and recovery, without changing platform policy.
  Independent self-row controls observe 401 before JWT expiry and actual 200
  after renewal in both families. Those diagnostics never substitute for the
  sixteen required permission denials. Existing session-management controls
  and all complete official/practice oracles pass with the repaired harness.

## `CS-ADR-091`. Observe narrow reviewer context before changing layout

- Date: 2026-12-07. Status: accepted; bounded local qualification passes.
- Scope: 03-B3 with E2E-04, using the existing official course, real owner and
  selected submissions. No new lifecycle, authorization or grading policy.
- Retain wide selection and add four family/locale observations at 390x844:
  contained/hit-testable controls, reachable frozen source and idle output,
  keyboard selection, reload/return identity and restored wide context. Assert
  both frozen academic snapshots and queue stay unchanged. A visible or
  full-page screenshot alone is not geometry or identity acceptance.
- Strict contracts/tests precede driver edits. Keep an actual failed browser
  assertion before a minimal owned shell/containment repair. Do not relax
  assertions, suppress diagnostics, hide controls or duplicate mounted grading
  forms merely to change orientation. No SDK/IDE/backend/auth/dependency change.
- Current candidates require complete narrow evidence, discard arbitrary raw
  fields and retain all prior observations/cases. Historical reports remain
  tied to their original source/oracle; no retroactive relabeling.
- Gates: focused RED/GREEN and strict types, unsuppressed lint, affected web/
  Quiz regressions, complete official/practice proof and independent source,
  candidate, capture and cleanup audit. Group/concurrent context, actual local
  test execution, other-tenant, failed-editor/boot, C3, privacy and final 03/04
  gates remain separate. No human UX or canonical promotion is inferred.
- The [execution ledger](../../../testing/coding-grading/reviewer-viewport-evidence.md)
  retains the first failed application and both independent REDs. The minimal
  shell/observer repair passes all 21 official/eight practice cases, four wide/
  four narrow contexts, 85 controls, 118 affected web tests, strict types/lint,
  Quiz neighbors and focused AGENTS selections. Final audits retain 51/31
  matching source/built hashes. The first obscured locator is not retrospectively
  attributed; long source lines remain legal. Floating lower-edge host chrome
  and closed-label truncation remain limited UX observations, not broad approval
  or a waiver of blocked commands/privacy/C3/remaining 03/04 obligations.

## `CS-ADR-092`. Other-tenant evidence requires an owned real membership

- Date: 2026-12-07. Status: accepted; bounded local API qualification passes.
- Extend the existing protected Code lab, not the test driver's seeder. Record
  a uniquely marked access tenant and recorded learner A's Member membership.
  The instructor creates/owns that tenant only for preparation, authenticates
  explicitly into it to manage membership and continues academic work as the
  original tenant's Member. The learner authenticates as Member in the second
  tenant; neither administrative roles nor a forged header qualify the probes.
- Require actual HTTP 200 for the same learner's known runtime in the original
  tenant, then successful own-membership/API and real browser-session controls,
  matching actor/JWT/request tenant and a different target-course tenant. Each
  family's seven existing protected operations on the known original submission
  must return actual HTTP 403 in the second tenant,
  disclose no work/results and leave owner/learner/queue snapshots unchanged.
  Preserve all prior 21 cases/eight flows and every preceding observation.
- Reset checks remote marker, non-default tenant and recorded owner membership
  before mutation. Use the existing archive contract, verify inactive/archived
  state and report it explicitly; do not claim physical deletion. Recover a
  lost create receipt by exact marker/ownership or retain the manifest on failure.
  Existing accounts remain retained under the current account lifecycle.
- Contracts, independent counterfactuals and fixture tests precede implementation.
  Current candidates require complete bounded observations and verified archive
  cleanup, without projecting tenant/user/token/private-body metadata. Preserve
  old report identities. Other-tenant UI, remaining access operations and whole
  catalog acceptance remain separate; no canonical status promotion.
- The first real attempt exposes a harness dependency on an operator read of
  another user's memberships that the current API denies (actual HTTP 403).
  Discover memberships through the
  member's own original-tenant session; keep the target tenant Owner's role
  confined to the membership command. Do not broaden platform read policies.
  Preparation failures also need owned teardown, without taking ownership of
  a retained human scenario. An isolated browser control qualifies that guard;
  it does not qualify platform authentication.
- No platform/authentication policy, SDK/IDE, schema/dependency or root/dev
  script change. Use existing Member APIs and the shared human/automated lab.
- The [ledger](../../../testing/coding-grading/other-tenant-evidence.md) records
  all 21 official/eight practice cases, 89 controls, 172 web regressions and
  focused 157/222/54/47 security selections, with final 56/31 source/built
  comparisons. The inspected foreign-session `/learn` still lists original
  course/progress; its request-context/aggregate finding remains in 03-B3.
  Do not interpret the fourteen API denials as full tenant-UI/catalog approval.

## `CS-ADR-093`. Learner projections must honor the existing contextual Learn decision

- Date: 2026-12-07/08. Status: accepted; bounded local application qualification passes.
- Continue `CS-HOST-TENANT-LEARNER-AGGREGATE` in 03-B3, not the later cosmetic
  redesign. Compare the same real Member's original/foreign-tenant dashboard,
  workspace and search API reads, with and without the explicit tenant header,
  against its verified browser session and natural Continue learning link.
  Preserve unsuccessful probes; an invalid diagnostic URL is not an access proof.
- The existing `ICourseAccessEvaluator` owns Learn membership/tenant/enrollment
  policy. A stored enrollment alone is not a replacement authorization decision.
  If the aggregate owner is confirmed, consume that existing port before reading
  dependent progress, content, gradebook and search results. Do not introduce
  a new role, a second tenant policy or client-side hiding of leaked API data.
  Keep authorization attributes, actor resolution and endpoint/DTO contracts.
- The natural course-content route separately calls `GetMyProgress`, not the
  Workspaces aggregate. Its existing controller must also require the same
  Learn decision before reading progress, retaining its existing 401/404
  contracts. Qualify a fresh foreign Member context opening that known content
  URL: public published-course enrollment metadata may remain visible, but its
  progress/content outline must not. Removing only the homepage link is not
  adequate. Keep this separate from the original fourteen API-403 operations.
- Use the real evaluator in independent query regressions: foreign/missing
  tenant, non-member and inactive enrollment deny data before gradebook reads;
  a mixed authorized/denied list retains legitimate results and applies search
  limits only after access filtering. Qualify learner do/review task projections
  separately if the same discrepancy is confirmed there; preserve staff task
  semantics. Contract/test RED precedes the minimal owning-domain repair.
- Extend only the existing full official oracle with allowlisted aggregate/home
  observations; preserve the fourteen strict API-403 denials, all preceding
  21 cases/eight flows, practice eight cases and owned archive/reset. Collection
  reads may return their existing HTTP-200 empty lists and inaccessible
  workspace/progress their existing not-found contracts; these never substitute for the
  seven protected operations' actual HTTP 403.
- Gates: strict contracts/candidate privacy, affected complete domain suites,
  mandatory architecture/security selections, strict types/unsuppressed lint,
  whole official/practice replays and exact source/artifact/cleanup audit.
  No platform/authentication/SDK/IDE, dependency, persistence/schema or dev-script
  change. No canonical promotion or waiver of C3, logging privacy, other tenant
  UI operations, human/CI or final 03/04 acceptance.
- The [ledger](../../../testing/coding-grading/learner-aggregate-tenant-evidence.md)
  records complete `host-official-BRCvNF` / `candidate-mqbeen` and
  `host-solving-iT58Bo` / `candidate-Er1HIz` passes, final 65/31 matching hashes,
  124/40 validated captures, four inspected new tenant views and preserved
  failed diagnostics/REDs.
  Ten scoped reads, two isolated homes and two known-content gates supplement,
  not replace, the original cases and fourteen API-403 denials. Existing
  Join/Enroll wording is not new context-switch recovery or broad human UX
  approval. Shared logging safety and other final gates remain open.

## `CS-ADR-094`. Tenant denials must survive official result release

- Date: 2026-12-08. Status: accepted; bounded complete application qualification passes.
- Continue 03-B3 with the same recorded Member, access tenant and two-family
  protected lab. Preserve CS-ADR-092/093's identity, seven API denials, five
  scoped reads, empty home and known-content gate. Do not create another
  fixture, policy, lifecycle CLI or authorization exception.
- Before review and after the correct submission's real review/release,
  require the same learner's original-tenant runtime HTTP 200. After release
  additionally require its actual learner-visible result. Renew explicit-tenant
  Member credentials, verify JWT, own-membership HTTP 200 and browser session;
  never replace those controls with a forged header or a different outsider.
- At each moment require the learner-definition API and all seven existing
  protected read/write operations to return actual HTTP 403, redacted bodies
  and unchanged owner/learner/queue snapshots. Use current submission version,
  round and enrollment identities so binding/stale-state failures cannot pass.
- Require ten fresh known-route UI denials per family/moment: activity plus
  private definition, submission list, former grader redirect and SpeedGrader
  in both existing locales. Retain actual document/RSC inspection, explicit
  enrollment/forbidden boundaries, absent private controls and no runtime
  startup. After release also forbid the exact official feedback marker in
  observed responses. Public enrollment metadata is not an academic disclosure.
- Contract/schema and independent counterfactuals precede driver edits.
  The current whole oracle/candidate requires both moments; preserve all 21
  official/eight practice cases and historical report identities. No raw new
  tenant/user/credential/body/result metadata may enter sanitized candidates.
- Gates: strict observation/candidate controls, narrow/full types, unsuppressed
  lint, affected web/Quiz contracts, complete official/practice replays,
  inspected captures and exact source/artifact/archive/cleanup audit.
  A real failure stays nonpassing and belongs to its confirmed owner; no
  speculative product fix, SDK/schema/platform/auth/dev-script change
  or canonical promotion. Reviewer console/group/concurrency, failed boot,
  C3, shared logging privacy and whole 03/04 acceptance remain separate.
- The first real application fails at learner-definition HTTP 200, not 403,
  after verified original/foreign identity. Preserve `host-official-vmg9ya` /
  `candidate-WSXhrh` as nonpassing. `ProgramContentController` passes an ID-only
  `Program` to the existing policy; the real course tenant/creator are lost.
  Repair that confirmed owning-domain helper by loading the stored course
  through its existing service, denying a missing resource and propagating
  read failures. Do not change the policy, platform evaluator or global-course
  semantics. Independent real-policy and three-caller controls precede the
  six-line helper change: nine fail/five pass before, all 1,257 Courses tests
  pass after. Include the controller source in official/candidate provenance;
  The [ledger](../../../testing/coding-grading/other-tenant-release-evidence.md)
  records whole official/practice passes, all mandatory security/regression
  gates, final 66/31 scoped hashes, 164/40 validated captures, exact private
  candidates and owned cleanup. Both actual release contrasts pass. This
  qualifies the selected access paths, not broader authoring/gradebook cases,
  human/CI, C3, logging privacy or whole 03/04 acceptance.

## `CS-ADR-095`. Reviewer execution is local evidence, not academic mutation

- Date: 2026-12-08. Status: accepted; bounded complete application qualification passes.
- Continue 03-B3 in the existing two-family official host. Before changing the
  driver, extend its typed oracle and candidate projection with eight actual
  reviewer observations: both families, locales and correct/incorrect frozen
  responses. Each runs all three frozen cases (two public, one private),
  observes the expected pass/fail counts and local estimate, and identifies
  the preview as nonofficial. A reference solution or current teacher draft
  cannot replace the submitted response.
- Verify exact frozen read-only source, revision, unchanged review form,
  owner/learner snapshots and queue. Observe first-party browser requests:
  local tests/program commands must issue no mutating HTTP request. Require
  real runtime startup and termination, not mocked execution or idle output.
- For standard-io, also observe the real console: an empty batch exits 1;
  entering `2 3` and rerunning exits 0 with `5` or `999` according to the
  selected frozen response, and an empty stderr channel. Function exercises
  use the test harness and wrong-answer diagnostics, not an invented standalone
  `main()` or a newly required terminal program.
- The first real replay stops because the observer incorrectly requires `999`
  in function diagnostics. Public SDK inspection confirms the compact harness
  emits a CHECK expression while the doctest parser recognizes the standard
  location/expansion format, leaving the engine's exact failure-count summary.
  Preserve that failed report. Record diagnostic presentation explicitly:
  none for successful work, the actual harness summary for wrong functions,
  expected/actual output for wrong standard-io. Independent strict text/family/
  case counterfactuals must reject compiler/runtime failures and false summaries
  before correcting this observer. Do not manufacture expanded values or alter
  SDK output to satisfy an unjustified harness expectation. Rich function
  diagnostic details remain an explicit phase-06 finding, not a proved feature.
- Switching learners must clear local results/console, keep the correct
  frozen source and score, and reload/return must retain the selected academic
  identity without restoring another learner's local output. Keep all preceding
  wide/narrow, API/UI/tenant, 21 official and eight practice obligations.
- Allowed owners: existing navigation/core/evidence contracts and tests,
  learner browser proof and plan records. Expand source provenance to the
  existing surface/workbench/preview/program/console implementations actually
  exercised. A demonstrated defect requires its own RED and owning repair;
  no speculative product/SDK/IDE, schema, auth or dev changes are planned.
- Gates: independent missing/false/duplicate/count/console counterfactuals and
  candidate privacy, strict narrow/full web types, unsuppressed changed-path
  lint, affected web/surface and Quiz/Grading regressions, complete official
  and practice replays, inspected captures and exact evidence/cleanup audit.
  Group/concurrent review, failed boot, C3, shared logging safety, human/CI
  and complete 03/04 acceptance remain open.
- The [ledger](../../../testing/coding-grading/reviewer-local-execution-evidence.md)
  retains the first failed `host-official-DpbvB3` / `candidate-Ecll3f`, strict
  format REDs and 98-control qualification. Complete `host-official-YcW604` /
  `candidate-mDlhyH` passes all 21 cases/eight flows and eight reviewer rows;
  `host-solving-cTDtdb` / `candidate-PpEs5h` passes all eight practice cases.
  Final audits match 75/31 hashes, 180/40 captures and exact private candidates,
  including re-audit after practice. Five inspected new views expose bounded
  diagnostic/console UX follow-up and an unqualified optional function-program
  control, not broad UX/capability acceptance. No production, SDK/IDE, auth,
  schema, runtime-budget or dev change is implied by this test-only slice.

## `CS-ADR-096`. Reject a conflicting review from an already-open session

- Date: 2026-12-08. Status: accepted; bounded full official/practice
  qualification and final audits pass.
- Continue 03-B3 with the existing four correct/incorrect flows, not a new
  scenario. Two independently authenticated browser contexts of the same real
  Member owner load the same frozen submission and active round before either
  writes. The first confirms the ordinary review through the UI. The second
  submits different overall feedback with the same valid score. Existing
  completed-stage evidence immutability must reject that conflicting payload.
- Require an explicit UI conflict, retained unsaved feedback and a separate
  structurally valid authenticated API request returning HTTP 409. Compare
  owner/learner runtime, queue and the independent learner's submission after
  each rejection. Keep one original round, immutable files/revision, the first
  result and withholding. Reload must recover the canonical finalized form;
  ordinary explicit release and fresh learner feedback must still work.
- Record exactly four family/locale observations in the strict current oracle
  and sanitized candidate parser. Describe the schedule accurately as
  overlapping sessions with ordered writes: it does not prove simultaneous
  requests, different staff actors, group membership, regrade or release races.
  No academic values are changed merely to provoke the conflict.
- Allowed files: existing navigation/core/evidence contracts and tests, learner
  browser proof and plan/evidence records. Hash the actual review action/panel,
  workspace and backend controller/runtime/orchestrator/lock/stage/finalization
  owners as well as their existing built modules. No product, SDK/IDE, policy,
  schema/migration, dependency or dev-command change is presumed.
- Cycle: independent missing-observation RED -> typed contract and
  missing/false/duplicate/status counterfactuals -> strict types -> driver ->
  scoped unsuppressed lint, web/surface/Quiz regressions, complete existing
  official/practice hosts, inspected captures and exact evidence/cleanup audit.
  Preserve every preceding 21/eight-case and reviewer/access obligation. A
  demonstrated failure stays nonpassing with its actual owner; no canonical
  promotion, C3/logging waiver or whole-03/04 acceptance is implied.
- `host-official-DmcYAB` / `candidate-hk8GYk` preserves an initial learner
  readiness failure before the new observer. Chrome and default-browser
  diagnostics show the workspace but do not attribute that failure. The
  complete unchanged `host-official-vRlSAF` / `candidate-RsWwkh` then passes
  all 21 cases/eight flows and four new observations; exact audit matches
  82 hashes/188 captures and owned cleanup. Do not infer a durable startup
  repair. The [ledger](../../../testing/coding-grading/reviewer-stale-session-evidence.md)
  records the failed application/diagnostic contrasts, local gates, eight
  inspected new captures and complete practice `host-solving-inE5eN` /
  `candidate-KXZuyp` (eight cases, 31 hashes/40 captures). Official re-audit
  after practice still matches 82 hashes/188 captures and exact cleanup;
  strict final types/lint/source-link gates and released-port probes pass.
  No product or SDK change is made; startup attribution remains open.

## `CS-ADR-097`. Allowlist shared request-error diagnostics before emitting them

- Date: 2026-12-08. Status: accepted; bounded complete official/practice
  qualification, artifact/log audit and final type/lint/source/port gates pass.
- Address the existing shared-host safety blocker before final 03/04 acceptance,
  without changing business errors, permissions, grading, the SDK or the IDE.
- Keep a single typed, JSON-only report for console, external telemetry and
  failed-delivery fallback. Preserve event/time, known error category, bounded
  diagnostic fingerprint and framework static route/context. Never emit the
  incoming request URL/headers, free-form error values/cause or unknown fields.
  Next's `context.routePath` is a framework route-file template, not a request
  path; only that static template may identify a route. Preserve the error
  occurrence and correlation rather than suppressing the logging hook.
- Existing installed Next docs/types define the hook's actual Node/Edge
  contract. Use Web Crypto rather than a Node-only import; no new dependency,
  global logger refactor, environment switch or opt-in unsafe debug branch.
- Independent direct-hook console/telemetry privacy tests must fail first.
  Then require typed report controls, safe transport/hash-failure tests,
  strict web types, unsuppressed touched-path lint, affected web/Quiz regressions,
  complete unchanged official/practice hosts and source/log/cleanup audit.
  Historical source/report identities, initial readiness failure, C3, remaining
  B3/gradebook and human/CI obligations retain their scopes. No canonical
  promotion or whole-03/04 acceptance follows from this repair alone.
- The [ledger](../../../testing/coding-grading/request-error-privacy-evidence.md)
  records the two privacy REDs, independent missing-hash RED, strict controls
  and actual official `host-official-xR7fUx` / `candidate-O02nnx` and practice
  `host-solving-t8YBWx` / `candidate-tPxIh7`. All 21/eight cases and previous
  obligations pass; exact audit/re-audit matches 84/33 hashes, 188/40 captures,
  candidates and cleanup. Three real hook events retain known kind/fingerprint/
  static context without raw request or error values. This qualifies this hook,
  not every logger or the unproved cause of the underlying stream failure.

## `CS-ADR-098`. Qualify competing browser review actions without assuming a winner

- Date: 2026-12-08. Status: accepted; bounded complete official/practice
  qualification, audits and final checks pass.
- Continue 03-B3 using the existing four ordinary flows and two independently
  authenticated contexts of the same Member owner. Installed Next queues
  actions per client, not across clients. Hold each context's actual review
  POST until both arrive, then forward both without rewriting bodies, headers
  or responses. This observes concurrent client requests, not simultaneous
  instructions or an instrumented database lock schedule.
- Match the current structured action arguments against the exact submission,
  feedback, code-item score and nonempty idempotency key. Background actions
  must fall through existing interceptors, never count toward the barrier.
  A real-Chrome counterexample exposes that false positive; retain the
  interrupted prequalification and owned web-reset evidence, not a pass.
- Distinct valid feedback competes for the same frozen submission/round and
  score. Require exactly one finalized form and one explicit conflict with
  retained draft. Select the winner from persisted authorized state, never
  force a particular browser to win. Preserve the independent submission,
  one round, withheld learner result and every prior source/oracle assertion.
- Then retain CS-ADR-096's ordered stale UI/API-409 rejection, reload recovery
  and actual release/fresh learner feedback. Race observations supplement,
  not replace, those four observations or the 21 official/eight practice IDs.
- Dependency direction: browser proof -> browser scheduling helper and typed
  evidence -> pure oracle; candidate mapper -> evidence allowlist/oracle.
  Product, generic grading policy, SDK/IDE, backend/schema, authentication,
  dependency and dev commands are unchanged unless a separately proved defect
  establishes its actual owner. Group review and distinct staff remain separate.
- Cycle/gates: independent missing-evidence RED -> typed contract and strict
  counterfactuals -> real-Chrome scheduling/cleanup control -> driver -> narrow/
  full types, unsuppressed lint, affected web/Quiz contracts, complete original
  official/practice hosts, inspected captures and exact evidence/cleanup audit.
  Preserve failed runs, startup/C3 findings and human/CI gates. No canonical
  promotion or whole-phase completion follows from a bounded race proof.
- The [ledger](../../../testing/coding-grading/reviewer-concurrent-session-evidence.md)
  retains the background-action observer RED and interrupted run/owned reset,
  then 111 controls, 380 web tests and complete `host-official-WEZbyv` /
  `candidate-YOGAT7` (21 cases/eight flows, four competing/four ordered stale
  rows, 84 hashes/196 captures), `host-solving-kSlpKc` / `candidate-zPTWwl`
  (eight cases, 33 hashes/40 captures). Exact audits/re-audit and cleanup pass.
  The initial dark-source viewing suspicion was retained under
  `CS-HOST-REVIEWER-DARK-PAINT`. CS-ADR-099 subsequently falsifies that claim
  using the original pixels; neither decision approves all visual behavior.

## `CS-ADR-099`. Measure original capture pixels before changing an editor

- Date: 2026-12-08. Status: accepted; the reported missing-glyph suspicion is
  falsified by the original artifacts, not repaired in product code.
- Scope: `CS-HOST-REVIEWER-DARK-PAINT`. Original recovered dark and light
  reference regions have exactly equal 225,036 RGBA bytes, including all
  seven visible code lines. Two browser decoding API paths agree. Retain
  original report/capture hashes and the failed absent-pixel hypothesis.
- Dependency direction stays audit -> artifacts/browser APIs; no product,
  backend/grading/schema, SDK/IDE, dependency, authentication or dev-command
  change. Do not replace an original with an easier new screenshot, rely on
  DOM text as pixel proof or blame a compositor/SDK without causal evidence.
- Contract/gates: unchanged original identities, exact-region comparison,
  native decoding-path agreement, bounded component contrasts, complete-source
  controls, documentation link/scope checks and owned diagnostic cleanup.
  The [ledger](../../../testing/coding-grading/reviewer-capture-pixel-evidence.md)
  records actual results and limits. No new official/practice, canonical,
  universal-theme or human acceptance is inferred.
- Retire only the false-positive visual blocker. Continue 03-B3's actual
  groups/distinct staff/access, preserving current complete oracles and the
  separate startup, C3, failed editor/boot, gradebook and human/CI obligations.

## `CS-ADR-100`. Prepare a distinct least-privilege staff Member in the web lab

- Date: 2026-12-08. Status: accepted; fixture preparation/access/reset is
  locally qualified in `308c2557ac`. Actual staff review and group qualification
  remain pending until their own complete host evidence.
- Invariants: preserve the existing course, four learner personas, outsider,
  two families and all official/practice oracles. Add a distinct `staffReviewer`
  Member without enrollment, ownership, Edit or Publish. Grant only the exact
  `Program.{recordedCourseId}.Review` through the existing guarded Authorization
  API. SystemAdmin prepares/revokes the fixture, never solves or reviews work.
- Dependency direction: protected local web lab -> Code lifecycle/typed grant
  intent -> server-only current administrator session -> existing Authorization
  endpoints. Code Member verification uses existing course capabilities.
  No platform/authentication policy, schema, SDK/IDE or generic grading change.
- Atomic sequence: specify the least-privilege and cleanup contract -> validate
  strict manifest/port types -> execute independent failure tests -> implement
  preparation, live capability verification and revoke-before-delete -> run
  strict types, unsuppressed lint and shared web-lab regressions. Then extend
  actual staff UI/API observations separately, followed by real group coverage.
- Persist the exact owned grant intent before sending a mutation. Recover a
  lost grant receipt using the recorded identity and live capabilities; refuse
  an unrecorded preexisting grant. Reset verifies course ownership, revokes
  that exact permission and verifies denial before deleting owned resources.
  Failed verification/revoke retains the manifest and reports failure.
- The live `coding-assignment/full` definition is an Edit-only authoring
  surface, not the review contract. Keep its staff denial; the grader reads
  the immutable submission runtime and frozen definition instead. A diagnostic
  expecting Review to bypass the authoring gate is a harness error, not grounds
  to widen permissions or change the Courses controller.
- Negative constraints: no admin substitute for a reviewer, wildcard grants,
  learner enrollment for the staff persona, client-provided operator identity,
  plaintext token storage, permission-row deletion, direct database writes,
  legacy fixture migration, relaxed prior oracles or canonical promotion.
  An older fixture is rejected without deleting its ownership record.
- Gates qualify preparation/cleanup only, not actual review/release, stale
  staff sessions, groups or whole 03/04 acceptance. Preserve source identities
  and every historical failed/canceled gate.
- The [fixture ledger](../../../testing/coding-grading/staff-review-fixture-evidence.md)
  records 66 shared lab tests, the independent failure controls, strict types/
  lint and final four-row actual prepare/access/reset diagnostic with ten exact
  source/built hashes and no cleanup errors. Preserve both preceding failures
  and the source identity `d17ed36819` plus its captured worktree; the later
  implementation commit does not relabel any original report.

## `CS-ADR-101`. Qualify actual review-only staff through the frozen workflow

- Date: 2026-12-08. Status: accepted; the bounded staff slice is locally qualified.
- Keep CS-ADR-100's seventh Member, exact owned Review grant and protected web
  preparation/reset. Use that independent authenticated browser for both
  existing compile-error attempts' actual review and release. Owner sessions
  still run every original competing/ordered-stale correct/incorrect proof.
- Dependency direction: browser proof -> existing web lab/authenticated review
  UI and protected API -> immutable runtime. No production, platform/schema,
  SDK/IDE, dependency, permission-policy or operational CLI change.
- Require live Review-only capabilities, positive frozen runtime/queue reads,
  authoring read/edit/publish HTTP 403s and unchanged authoring/independent work.
  Observe actual UI confirmation/release, identical staff/owner canonical
  result and fresh learner feedback with one unchanged frozen round.
- Contract-first: a missing-observation counterexample fails independently;
  strict contract types and all-field/duplicate/privacy counterexamples pass
  before the driver changes. Candidate mapping allowlists named observations
  and rejects any incomplete full source, never promotes canonical status.
- Gates: unchanged complete 21-case/eight-flow official and eight-case practice
  hosts, strict types, unsuppressed lint, affected controls/consumers, inspected
  captures, exact source/artifact/candidate and owned cleanup audit. Retain all
  failed attempts. See [the ledger](../../../testing/coding-grading/staff-review-application-evidence.md).
- This slice does not expose or qualify the persisted audit actor merely from
  browser identity. Groups, post-revoke academic access, distinct-staff races,
  release/regrade races and whole 03/04/human/CI acceptance remain separate.
- Actual full official `host-official-4WgfZF` / `candidate-Q6tYz2` (21 cases,
  eight flows, two staff rows, 90 hashes/200 captures) and unchanged practice
  `host-solving-MMgsxg` / `candidate-2BGghR` (eight cases, 33 hashes/40 captures)
  pass with verified owned cleanup. The ledger records 113 Node controls, 528
  web tests, 28 package neighbors, 394 selected security/architecture tests,
  complete web/scoped types, exact lint and source/candidate/capture audits.
  Source remains `8dd6e94a9b` plus the captured worktree, not a later identity.

## `CS-ADR-102`. Prove revoked staff access before deleting academic resources

- Date: 2026-12-08. Status: locally qualified on 2026-12-09; no canonical promotion.
- The current lab only revokes its exact staff Review grant during reset.
  Add a Code-owned web command to temporarily revoke/restore that same owned
  permission under the existing manifest lock. Retain its cleanup intent and
  every course/content/submission identity. The existing architecture gate
  rejects direct adapter imports in the lab: declare optional named operations
  through its generic adapter registry, not a Code-specific UI branch. Quiz
  declares none and preserves every existing operation. Do not introduce a
  second lifecycle or change platform authorization.
- Dependency direction: the existing lab -> guarded generic Server Action ->
  adapter registry -> existing Code lifecycle/store -> permission helper -> the
  guarded/versioned/audited Authorization endpoints. Both the action and the
  permission helper enforce the local SystemAdmin request. Accept only a
  registered adapter/scenario/operation selection, never actor/tenant/resource/
  token inputs. The Code-owned command parses its internal strict boolean.
- The lab must display a revoked fixture as unhealthy for `learner-ready`,
  not claim that a missing required grant is ready. A failed/lost receipt or
  ineffective mutation retains ownership and reports failure; restoration and
  reset remain recoverable. No implicit reset or replacement grant ownership.
- Contract-first gates: strict types, independent lifecycle/action/component
  failures before implementation, all-field oracle/candidate counterexamples,
  scoped unsuppressed lint and shared-lab regressions before the real driver.
- In both families load a pending review with the distinct staff browser,
  revoke through the lab, then prove that the already-open form cannot confirm
  and retains its draft. Old and freshly authenticated Member API reads and
  valid review/release writes must return actual HTTP 403; neither 401 nor
  missing-resource 404 qualifies permission denial. Fresh UI destinations in
  both locales must expose the real forbidden boundary without private work.
- Compare retained owner/learner runtime, queue, authoring and independent work
  before/after all probes; restore through the lab in finally and require
  original identities and authorized frozen reads. Keep actual staff review/
  release and every original 21-case/eight-flow official/eight-case practice
  oracle. No skips, canonical promotion, SDK/IDE/schema or auth-policy changes.
- Final gates: complete affected hosts, strict types, exact lint, applicable
  shared regressions/security, inspected captures, original-source hashes,
  candidate privacy and owned reset/process cleanup. Groups and distinct-actor
  or release/regrade races remain separate.
- The first real host is nonpassing: the API correctly returns 403 after
  revoke, but the stale grading form says only `An unexpected error occurred.`
  Repair only the owned shared grading panel's existing typed-403 presentation
  for review/release, preserving the draft, state and all other errors. Two
  independent component REDs precede that minimal repair. No Authorization,
  authentication, SDK or API behavior change is justified by this finding.
- The second full replay qualifies the repaired stale-form message, but the
  observer opens a replacement staff login before probing its old API token.
  Existing session eviction then returns 401, not permission denial. Preserve
  that failure; probe retained credentials completely before renewal and keep
  the required 403 for both credential states. Three independent ordering/
  failure-propagation controls precede the minimal driver repair. Do not alter
  session limits, authentication or the authorization oracle to pass it.
- The complete intermediate official pass is retained at its original source.
  Practice then exposes a strict selector matching two course links before a
  one-row capture. Require exact link uniqueness before keyboard activation;
  an independent Chrome control accepts a settled temporary fragment and
  rejects permanent duplicates in both locales. Do not select `first()`,
  change data/UI or increase deadlines. This observer repair does not qualify
  the separate cold-readiness finding and requires both complete hosts again.
- Final gates pass at `52754d4738` plus captured worktree: 21 official cases/
  eight flows, both staff revocation/review rows and eight practice cases;
  120 native/Chrome controls, 569 web tests, 28 package neighbors, 39 Quiz/MFA
  controls, ten C# Quiz contracts and 394 selected security/architecture tests.
  Strict types, exact 26-path unsuppressed lint and the 128-hash/250-capture/
  33-path/source/candidate/cleanup audit pass. Preserve all original failures
  and hashes in the [ledger](../../../testing/coding-grading/staff-review-revocation-evidence.md).
  Groups, distinct-actor/release/regrade races and final 03/04 remain separate.

## `CS-ADR-103`. Close essential coding before the joint grading matrix

- Recorded: 2026-12-09. Status: accepted by the user's scope instruction.
- Context: parts 03/04 have accumulated broader common-grading obligations
  while the delivery milestone is two working coding families and their
  academic journey. Those common rules also need Quiz coverage.
- Decision: keep authoring, public practice, exact submission, automatic and
  instructor review, withholding/release, fresh-session results, basic gradebook,
  essential safety/recovery, human/build/CI and a basic Quiz regression in 03/04.
  Transfer groups, broader contention/policy combinations, full regrade/override,
  weighted-gradebook permutations and shared grading UX to the joint Code + Quiz
  program. It follows coding-core acceptance, independently of roadmap 05-08.
- Preserve complete existing 21-case official and eight-case practice oracles,
  qualified staff/revocation/concurrency evidence, source hashes, historical
  failures and canonical status. Transferring an obligation does not pass it or
  justify hiding a known defect in the essential flow. C3, initial readiness
  and actual failed-editor/boot obligations remain with their current owners.
- The six Code REGRADE/OVERRIDE/GRADEBOOK cases keep their full contracts in the
  joint program. A bounded basic-gradebook check needs its own registered case,
  not a narrowed oracle under the existing broader ID.
- Next implementation: E2E-01 specifies/tests the delivery selection and report
  mapping, preserving the current catalog and status history. The existing
  57 cases / 54 core labels do not implement the new scope by themselves.
  Reject unknown, missing, duplicate and failed-required selections; only then
  implement the smallest scope integration and run G-CATALOG.
- Authority: [scope and transfer map](../GRADING-VALIDATION-SCOPE.md),
  [joint plan](../../grading-cross-adapter-validation/README.md), and D-04-20.
  This refines CS-ADR-084/085's delivery scope and the remaining broad obligations
  in subsequent ADRs; it changes no architecture, SDK, API or grading policy.
- Evidence for this change is G-DOC only. No new runtime or human pass is claimed.

## `CS-ADR-104`. Reconcile typed delivery selection and complete report summaries

- Recorded: 2026-12-09. Status: accepted implementation of CS-ADR-103 / D-04-20.
- Keep technical scope/canonical status separate from delivery ownership. The
  original 57 IDs, full oracles, source mapping and baseline values remain.
  Six broader regrade/override/weighted-gradebook cases belong to shared grading.
  Two new BASIC-GRADEBOOK cases belong to coding completion, initially unmapped.
- The catalog now has 59 cases/56 technical core: 50 coding-completion, six
  shared-grading and three later/limitation cases. Explicit delivery selection
  requires its entire declared family/scope intersection; partial diagnostic ID
  selection cannot certify delivery completeness.
- JSON/Markdown retains every observation and derives per-delivery summaries.
  Missing evidence stays pending; a failed original source fails its delivery.
  No source-controlled summary can invent a pass or disclose protected metadata.
- Gates: strict contracts precede seven behavioral REDs; final 37 catalog/report/
  legacy and 76 adjacent controls, strict types and exact six-file unsuppressed
  lint pass. [Evidence](../../../testing/coding-grading/delivery-scope-evidence.md)
  preserves sandbox/command/fixture failures and their actual corrections.
- No product, API, SDK, source-oracle driver or migration changes. No new runtime
  qualification or canonical/human promotion. Essential startup/failed-editor/
  boot/C3, actual gradebook, Quiz regression and human/build/CI remain open.

## `CS-ADR-105`. Separate visual editor loading from retained academic work

- Recorded: 2026-12-09. Accepted bounded 03-B recovery repair; paired D-04-22.
- Only actual Monaco mounting reports ready. Use the already installed local
  Monaco peer through literal dynamic import and public loader configuration;
  ignore obsolete imports before configuration. No compiler is needed to
  load/edit/read files, and no global rejection handler hides upstream failures.
- Failed transport presents a static error and exact read-only source. File
  access, existing results/review commands and owned reload recovery remain
  independent. Do not fabricate same-page module retry or a zero academic score.
- Preserve the original browser execution controls. Their independently
  reproduced input-discovery defect is repaired by exposing the existing
  capability-guarded program input before the first run through Results.
- [Evidence](../../../testing/coding-grading/editor-loading-evidence.md) retains
  failed attempts, actual asset faults, exact source hashes, all original
  compiler/plateau oracles and affected strict/unsuppressed regression gates.
  Host hashes now include the local loader and its peer/type owners.
- The official test pastes through Monaco's active accessible textbox, not an
  obsolete textarea or byte-changing multiline typing. Its unavailable-worker
  observer propagates failures into the awaited action through an owned guard,
  preserving exact comparisons and normal outer cleanup; no global suppression.
- No Emception SDK/IDE, API/schema, authorization or grading-policy change.
  Isolated recovery and healthy host regressions cannot qualify authenticated
  failed-asset result reading, original cold-start causality, C3, gradebook,
  Quiz, human acceptance or CI; keep those obligations explicit.

## `CS-ADR-106`. Qualify released-result reading under actual client transport failure

- Recorded: 2026-12-09. Accepted bounded 03-B2 proof; paired D-04-23.
- Extend the complete existing official lifecycle only after ordinary release.
  Both families must retain exact read-only work, known score/feedback and
  disabled Submit under failed local Monaco transport and public manifest.
- Select the actually loaded local Monaco API script from resource timing;
  interrupt only that GET URL in a fresh verified Member context, including
  the installed framework's one retry. Require exactly two editor failures
  and one manifest failure, with installed Next metadata provenance. Record actual
  network aborts, not HTTP statuses. Trigger manifest acquisition only through
  the ordinary public-test command. Unrelated HTTP/browser errors still fail.
- Compare full owner/learner runtimes and queue, allow only the existing
  idempotent start/read during navigation, and require no academic writes or
  fabricated local result. Remove the owned route, reload and restore the
  same editor/source/result; drain workers and close each owned context.
- Independent contract/candidate counterexamples and strict types precede the
  driver. Keep all preceding 21 official/eight practice cases, source hashes,
  private candidate projection and normal lab cleanup. No canonical promotion.
- [Execution evidence](../../../testing/coding-grading/released-result-recovery-evidence.md)
  records actual gates. Startup cause, C3, gradebook, Quiz, human/CI remain
  separate. No SDK/IDE, API/schema or product-policy change is presumed.

## `CS-ADR-107`. Require readable client-failure messages in supported host themes

- Recorded: 2026-12-09. Accepted bounded 03-B2 contract/repair; paired D-04-24.
  Complete paired application proofs and affected local gates are qualified
  in the execution ledger; no whole-phase or canonical promotion follows.
- Keep CS-ADR-106's four family/fault obligations in both supported themes:
  eight unique observations, without dropping any original recovery guarantee.
  Select the normal host theme before the measured fault/no-academic-write
  interval and verify persistence after navigation/reload. No root-class proxy.
- Require finite actual message contrast in [4.5, 21], alongside exact source,
  released score/feedback, disabled Submit, unchanged snapshots, actual bounded
  network failures, no academic mutation, recovery and owned worker cleanup.
  Missing/false/unreadable observations invalidate the complete candidate.
- Scope each recovery attempt to an existing verified same-Member API renewal
  and its independent browser sign-in. Repeated browser contexts can evict an
  older API under the unchanged five-session policy. Renew the outer final
  count read too; never catch/retry a 401, change the limit or count it as a
  permission denial. Preserve the independently diagnosed failed host/probe.
- Independent strict contracts/counterexamples and the actual CSS/Chrome RED
  precede an authenticated host RED. The only product repair replaces the
  owned fixed error foreground with its existing semantic foreground/fallback.
  No new theme, dependency, SDK/IDE, API/schema, runtime or academic policy.
- Preserve failed receipts and all prior 21 official/eight practice assertions.
  The [execution ledger](../../../testing/coding-grading/editor-failure-contrast-evidence.md)
  owns actual gates and their limits. Earlier reports keep original source/
  oracle identities. No human/canonical/whole-phase promotion is implied.

## `CS-ADR-108`. Own the basic gradebook fixture before qualifying academic totals

- Recorded: 2026-12-10. Accepted bounded prerequisite for the two BASIC-GRADEBOOK
  cases; paired D-04-25. Actual qualification is recorded separately in the
  [fixture ledger](../../../testing/coding-grading/basic-gradebook-fixture-evidence.md).
- The current protected Code laboratory prepares one uniquely marked 100%
  grade group for its selected assessments using the course owner's existing
  authorized APIs. Authoring-only preparation creates no group or placement.
  This is the existing simple-course prerequisite, not a new group matrix.
- Record a nullable group identity in the single strict manifest. Do not
  migrate an older ownership record or create a second fixture/seeder/CLI.
  Recover a lost create receipt only by exact owned course/marker identity;
  persist that identity before placing selected assessments. Refuse foreign,
  ambiguous or replaced groups/placements rather than overwrite them.
- Live verification is read-only and checks exact 10000-unit weight and each
  selected assessment/content/group identity. Reset validates all remote
  ownership before any destructive command, deletes only the owned group and
  verifies its absence before removing the course. Preserve ownership and an
  explicit failure on incomplete reset; never claim physical record deletion.
- Strict contracts and independent failure controls precede implementation.
  Regress the shared Code/Quiz lab, complete existing 21/eight-case hosts,
  strict types, unsuppressed lint, source/candidate integrity and owned cleanup.
  Preparation cannot qualify either academic gradebook case; keep both IDs
  unmapped until the intended API/browser/release/total observations pass.
- No API/schema/migration, auth policy, grading rule, executor, SDK or IDE
  change. Advanced weights/regrade/group permutations remain with the joint
  program, and canonical statuses remain human-controlled.

## `CS-ADR-109`. Qualify the basic gradebook from actual released work

- Recorded: 2026-12-10. Accepted bounded proof, paired D-04-26; actual gates
  and failed receipts belong to the
  [academic ledger](../../../testing/coding-grading/basic-gradebook-evidence.md).
- Preserve every existing complete official/practice oracle. Require twenty
  observations: both families/correct and wrong answers, withheld/released,
  refreshed/new-session and completed two-assessment course stages.
- Compare exact integer score/maxScore, canonical runtime and contribution
  identities, learner workspace, feedback, visible assessment result and the
  simple total. Require read-only observations and independently unchanged
  gradebook projections around the existing actual local reviewer runs.
- Existing enrollment representations must resolve this learner/course's
  actual contributions, not an empty projection presented as zero. A source
  discrepancy alone is not a confirmed runtime defect. Repair demonstrated
  causes only in their domain/UI owner, with independent regressions.
- No SDK/IDE, executor, platform policy, schema/migration, new lifecycle CLI,
  advanced weight/regrade matrix or canonical promotion is authorized here.
  Bind the two existing BASIC-GRADEBOOK IDs only to the extended complete
  23-case/20-row oracle. This supersedes CS-ADR-108's fixture-only unmapped
  disposition: source eligibility is not academic or canonical acceptance.
  A partial/failed source must still pass zero cases.
- New gradebook navigation must drain completed reads without unsubscribing
  and refresh the already-observed page only once. Staff-access lab commands
  use matching HTTP 200 plus durable UI acknowledgement under one bounded
  budget, not an unbounded streaming EOF wait. Independent Chrome REDs and
  complete actual replays precede qualification; all capability/privacy/
  academic snapshot assertions remain. These are scoped harness corrections,
  not a repair of the older unattributed generic Server Action error.

## `CS-ADR-110`. Prove the bounded Quiz result readback in its owning suite

- Recorded: 2026-12-10, paired D-04-27. G-QUIZ-CORE adds explicit withheld,
  released, actual gradebook refresh and independent same-Member browser
  session observations to the existing review workflow spec. Original smoke
  selection, questions, test-run isolation, outsider gate, scores, restored
  attempts and disabled submission remain mandatory.
- Instructor UI writes identifiable overall/item feedback; require the same
  released text in its gradebook article/corresponding question. Automated
  feedback may be absent. Verify the exact user/tenant through the existing
  session endpoint; reuse the owning Quiz persona helper, not Code tooling.
- Strict helper contracts and independent Chrome rejection controls precede
  driver integration and actual existing contracts/whole smoke. Preserve
  source hashes, failed receipts, owned cleanup and human-controlled canonical
  status in the [Quiz ledger](../../../testing/quiz-grading/core-result-readback-evidence.md).
  No product/auth/SDK/schema change or wider grading matrix follows. Until
  actual whole smoke succeeds, this remains a coverage repair, not a pass.

## `CS-ADR-111`. Qualify execution control before registering root commands

- Recorded: 2026-12-10, paired D-04-28. Reuse the catalog and its existing
  complete source-ID lists. Add strict suite selection, execution planning
  and a serial controller with explicit acquisition, identity capture,
  execution and release ports; do not add a second case registry or seeder.
- A selected fixed-host case requires the whole original host oracle. Keep
  requested IDs separate from verified source IDs. An unmapped/manual case
  blocks acquisition rather than disappearing from a full-delivery result.
- Preserve process failure/signals, complete raw-source validation, exact
  commit/local-host/hash identity, drift, and cleanup errors as nonzero
  outcomes. Return sanitized categories only. The controller is a harness
  boundary, not product, runtime or canonical capability evidence.
- Strict signatures and 14 independent failing controls precede behavior;
  three added auditor controls cover serial progression, wrong source kind
  and in-place capture mutation. The existing G-CATALOG entry owns all tests.
  See the [execution ledger](../../../testing/coding-grading/orchestration-evidence.md).
  Actual process adapters, shared-stack integration and registered/executed
  root commands remain the next step; existing host findings stay open.

## `CS-ADR-112`. Connect owned host transport without weakening failed sources

- Recorded: 2026-12-10, paired D-04-29. One internal Node worker connects the
  existing complete authoring, practice and official functions to CS-ADR-111's
  controller, preserving their original verifiers and official fault control.
  Source capture reuses the evidence registry and adds execution-owner hashes.
- Strict contracts and 17 independent REDs precede behavior. Real-child exit,
  signal, protocol, cancellation, timeout and cleanup controls are not product
  acceptance. Private IPC/logs preserve raw-source privacy; only allowlisted
  execution categories leave the controller. No human CLI or second lab.
- Two independent supervisor failures justify only early idempotent cleanup
  ownership and cleanup on readiness failure. Existing healthy-stack reuse,
  build/dev settings and consumers remain unchanged and regress separately.
- The real selected authoring run completes eight functional rows but its
  unchanged whole oracle fails on three browser fetch errors. Keep exit 1,
  zero verified/candidate passes, original source, server reset diagnostics and
  successful owned teardown. Do not infer a preferences, SDK or grading cause.
- See the [transport ledger](../../../testing/coding-grading/host-transport-evidence.md).
  Final shared regressions pass: 171 Quiz contracts, ten browser tests and
  AGENTS 587/833/8; exact source/candidate/capture audit passes. Keep current
  Quiz reset diagnostics (20 headers/ten uncaught labels) unclassified.
  Actual new-transport practice/official coverage, unmapped/manual obligations,
  root command execution, host/human/build/CI acceptance remain open.

## `CS-ADR-113`. Register existing contract checks without inventing source coverage

- Recorded: 2026-12-11, paired D-04-30. Reconcile the eleven unmapped
  coding-completion cases with retained assertion owners and explicit missing
  integration. Keep their original IDs/oracles/source-null/canonical statuses;
  related official observations cannot automatically promote a broader case.
- Register only `coding:validation:contracts`, as the serial existing package
  types/tests, validation catalog controls, shared TS corpus and full backend
  CodeAdapter suite. No new runner, human CLI, lifecycle, library or SDK build.
  Backend checks retain warnings-as-errors and one build/test worker.
- Strict direct entry tests precede registration and fail while it is absent.
  Real temporary process executables independently check complete order, every
  nonzero position and signal propagation. An actual command execution and
  required AGENTS regressions must qualify separately from these fixtures.
- See the [entry ledger](../../../testing/coding-grading/contract-entry-evidence.md).
  Actual qualification passes 600 contract tests, strict types/unsuppressed
  lint and AGENTS selections 587/833/8. The independent audit preserves sixteen
  source hashes, all missing IDs and the original failed C3 report; no app or
  data reset runs. These local results do not promote a catalog case.
  Browser smoke/full, exact remaining source adapters, actual transport groups,
  human/host/build/CI and canonical review stay open. No production, API/auth,
  schema, Emception, original case/oracle or historical evidence changes.

## `CS-ADR-114`. Keep runtime authoring evidence distinct from host acceptance

- Recorded: 2026-12-11, paired D-04-31. Bind only the existing
  `CG-AUTHOR-VALIDATE-001` to the complete six-case original Monaco/WASM proof.
  Preserve both families, solution counts, private/stale/cleanup assertions
  and original source/build lists. No second runner or new capability ID.
- Add strict pure source/options/hash contracts before behavior and independent
  failing controls before implementation. Keep the existing controller/worker;
  runtime-only acquisition must not start/contact the configured web/API stack.
  Preserve host-only standard-port, idle-stack and official-worker controls.
- Reports explicitly label isolated runtime evidence and configured-only host
  context. Runtime passes cannot qualify C3, persistence, API, academic grading,
  another catalog case, human acceptance or canonical status.
- The first actual replay retains its exact failed receipt/candidate: both
  function solution counts pass, then the old observer inspects models while
  preview displays **Loading editor...**. Await actual editor mount before the
  same exact/private-data assertions, without sleeps, weaker checks or UI/SDK
  changes. Static audit preserves 90 original assertion calls and 23/5/7 paths.
- See the [runtime ledger](../../../testing/coding-grading/runtime-source-evidence.md).
  The independent missing-manifest RED justifies removing only the runtime
  bootstrap artifact dependency; actual execution still requires the original
  verifier and all source/build identities. Nineteen runtime controls pass.
  Final real replay passes both families/six cases, exact source/candidate/
  capture/cleanup audit, 619 Coding/63 adjacent/171 Quiz controls, strict types/
  lint and AGENTS 587/833/8. All 90 original assertions remain. Ten unmapped
  completion cases and existing host/human/CI gates remain. Product,
  platform/auth, schema, SDK/IDE and fixture solutions do not change.

## `CS-ADR-115`. Prove destructive changes at the real host edit port

- Recorded: 2026-12-11, paired D-04-32. Extend the existing complete runtime
  source for `CG-AUTHOR-RESET-001`; preserve all original six cases/assertions.
  Add family/language/starter transactions independently for both families,
  each starting with actual reference/incorrect checks, never injected success.
- Before confirmation and after cancellation, exact draft/current checks and
  zero host edits remain. Confirmation emits one independently expected full
  candidate and makes both previous results stale, without compiler startup.
  Only the existing test fixture records the real `onChange` calls; this does
  not prove API persistence or change product behavior, SDK/IDE or grading.
- Strict observation contracts and ten behavioral REDs precede implementation.
  Include three existing draft-operation/schema/type owners in provenance;
  retain every previous source/build identity. Both catalog obligations need
  the same complete strengthened oracle; old-source reports keep their scope.
- See the [transaction ledger](../../../testing/coding-grading/authoring-transactions-evidence.md).
  Actual complete replay passes all six original cases and six transactions,
  zero errors/cleanup/workers, exact source/candidate/capture/port audit.
  Final 472 surface/629 Coding/63 adjacent/four fixture-builder/171 Quiz
  controls, strict types/unsuppressed lint and AGENTS 587/833/8 pass. Preserve
  94 predecessor assertions and older scoped reports. Keep nine unmapped
  completion obligations and host/human/build/CI gates open; no canonical pass.

## `CS-ADR-116`. Keep cross-language contract evidence separate from actual host execution

- Recorded: 2026-12-11, paired D-04-33. Only `CG-CONTRACT-PARITY-001`
  may bind to the existing complete TS shared publication/response tests and
  complete backend CodeAdapter suite. Do not change their assertions or add
  an approximate identity/privacy/access/consumer association.
- Introduce a strict contract-only source with its own evidence labels and
  no executed runtime-artifact claim. Require actual unfiltered structured
  reports, complete required test identities, no failures/skips, command exits
  and exact source/fixture/built-assembly provenance. Reports from process
  fixtures test the harness only; actual execution qualifies separately.
- Contract signatures and independent behavioral REDs precede implementation.
  Reuse the existing controller/owned transport without acquiring/contacting
  the configured API/web stack for a contract-only selection. Preserve every
  existing host/runtime branch and its whole oracle. No new human CLI,
  lifecycle, library, product/SDK/auth/schema or canonical-status change.
- Remaining cases, C3/startup/action/reset, real transport groups, human,
  builds and CI stay open. Terminal contracts do not establish HTTP/UI,
  persistence, compiler execution or an official academic result.
- Retain the first actual failed source/zero-pass candidate. Both real suites
  pass, but the reader incorrectly requires unique xUnit display labels:
  the baseline and current TRX each have 282 unique `testId` values and 281
  labels because two diagnostics are truncated identically. Add explicit
  per-test identity to the strict observation contract; preserve all rows,
  unique IDs, exact totals and one occurrence of each required shared name.
  An independent duplicate-label/distinct-ID RED must precede the repair.
  Do not change tests, discard duplicate-looking rows or replay the failed
  source as a fresh success.
- The [parity ledger](../../../testing/coding-grading/parity-source-evidence.md)
  records the fresh actual 72/282 source passing with zero configured-host
  contact/errors/cleanup, exact candidate and 101/110 hashes. Final strict
  types, twelve-path unsuppressed lint, 649 Coding/63 adjacent/171 Quiz
  contracts and AGENTS 587/833/8 pass, with 114 unchanged gate identities.
  Original tests/fixtures/product/SDK/API/root/canonical bytes remain. Only
  parity qualifies; 42 cases are eligible and eight completion obligations
  remain unmapped, including the human walkthrough. Final host/build/CI and
  original findings stay open. Self-audit is not human acceptance.

## `CS-ADR-119`. Qualify the complete tenant-access source

- Date: 2026-12-11. Status: accepted; locally qualified at the captured source.
- Pair: D-04-36. Only `CG-ACCESS-TENANT-001` joins the complete official
  source after contract-first oracle, mapper, binding and owner-hash REDs.
- Preserve every prior official/practice assertion, Member/JWT/browser and
  enrollment identity, before/after-release contrast, valid current request
  bodies, owned reset/archive and canonical status. Add draft read/edit/publish
  HTTP-403 probes with unchanged owner draft/full definition and academic
  snapshots. No 401/404, binding error, label-only or historical-source pass.
- Dependencies remain driver/mapper -> existing observation contract/full
  oracle; catalog/controller -> exact named source. No platform/product/SDK/
  IDE/auth/schema/CLI changes. Remaining access/consumer/human and host/CI
  gates stay separate. Evidence and final disposition belong in the
  [source ledger](../../../testing/coding-grading/tenant-access-source-evidence.md).
- Stable `coding-tenant-gates-yWhDTr` passes strict types/exact unsuppressed
  lint, 693/109/66/171 and AGENTS 587/833/8, 276 identities. Preserve the first
  all-command-green/DLL-drift receipt as failed. Actual `host-official-S9VX7e`
  passes all 25 cases/every original 24, eight academic flows, twenty gradebook/
  ten privacy stages and twelve new draft denials; whole practice
  `host-solving-zadmvX` passes eight cases. Source is `cb198ecf24` plus captured
  worktree. Reported errors/leaks/cleanup/workers/fallbacks are zero; owned
  manifest/ports are released. Audit preserves 819 predecessor assertions,
  128 source/transport and 286 capture hashes, exact candidates/canonical bytes.
- Eligibility is 45 cases/five unmapped completion obligations (four automated/
  one human). Three aborted host headers/six uncaught labels and two sanitized
  request errors stay unclassified. No final host/C3/human/build/CI/root-profile
  or whole-03/04 acceptance is implied; no product/API/SDK/auth/schema changes.

## `CS-ADR-120`. Same-tenant source closure and fail-closed teardown

- Date: 2026-12-12. Status: accepted; actual source locally qualified at `54300ae566`.
- Bind outsider, inactive-enrollment and ungranted-reviewer obligations only
  through the complete original official source. Require twelve real Member
  authoring contexts, exact HTTP-200 positives/HTTP-403 denials, no staff grants
  and unchanged owner/academic state before/after actual release. Preserve
  every earlier API/UI/inactive/privacy/academic observation and repeat the
  relevant original access checks after release.
- The first actual source fails before the new probes and hangs during
  teardown. Preserve it as failed. Bound observer restoration, close owned
  contexts even on inspection failure and persist the first diagnostic before
  screenshot/cleanup. Do not accept unreadable logs, increase runtime budgets,
  modify authentication or weaken the original HTTP observer/five controls.
- Strict gates and independent real-Chrome held-operation controls must pass
  before a fresh whole-source run. Eligibility is 48 associations, not passing
  evidence; consumer/human and final acceptance remain separate.
- Evidence and allowed files: [active ledger](../../../testing/coding-grading/access-closure-evidence.md).
  Paired decision: D-04-37. No product/API/SDK/schema or canonical change.
- Fresh complete smoke passes 28 official/eight practice cases, including
  twelve new contexts/36 denials and repeated original access/inactive checks.
  All failed predecessors remain; C3, human and official CI stay separate.

## `CS-ADR-121`. Independent preserved-consumer source

- Date: 2026-12-12. Status: accepted; bounded actual source freshly qualified at `54300ae566`.
- Bind only `CG-EMCEPTION-CONSUMERS-001` to a distinct runtime-only source in
  the existing controller/worker. Run the original SDK Node units, retained
  UI Jest suite, executor import and five G-REGRESSION neighbors, plus all
  twelve frozen native extraction controls. SDK/executor builds are serial
  preparation, not a CDN/native rebuild or upstream release.
- Preserve the SDK's separate opt-in browser smoke unchanged and explicitly
  not run; it is outside the Node-unit/core consumer gate. All selected rows
  must pass without skips/cancellation, with complete structured results,
  exact commands, verified per-process cleanup and matching source/manifests.
  No blanket independent SDK/environment acceptance is implied.
- Keep the source isolated from configured application hosts, credentials,
  scenarios and academic writes. Only sanitized candidate observations leave
  private raw reports; human/C3/CI and canonical status remain separate.
- Strict contracts/REDs, eleven consumer controls and the then-full 156-case
  catalog/transport suite pass before acquisition. Fresh actual execution at
  `54300ae566` passes all seven suites/813 selected tests, zero host requests
  or cleanup errors. The SDK-only opt-in stays not run. Paired D-04-38.
- Evidence: [consumer ledger](../../../testing/coding-grading/consumer-source-evidence.md).

## `CS-ADR-122`. Automatic test profiles retain separate human acceptance

- Date: 2026-12-12. Status: implemented; actual smoke qualifies at `54300ae566`, full still fails.
- Reuse the catalog/controller/owned transport/shared web lab. Register only
  test recipes, not another scenario lifecycle CLI. Smoke executes both complete
  practice/official sources (36 cases); full executes every automatic completion
  obligation (49 cases/six sources), stopping at the first required failure.
- Keep `CG-MANUAL-CORE-001` explicitly not observed, whole-plan certification
  false and canonical status unchanged. Full-delivery selection still blocks
  on manual acceptance; the recipes explicitly select automation. This follows
  the existing separate G-HUMAN gate, not an inferred human approval.
- Preserve original complete sources and C3/host failures. One failed source
  cannot pass its rows; later sources remain not run. Keep raw evidence private
  and return structured failed candidates without relaxing the original writer.
- Add reviewed root/profile source provenance and require one commit/local
  context/consistent hashes across groups. Signals, missing sources, publication
  or cleanup failures remain nonzero. No SDK/IDE/product/auth/schema change.
- All 31 new controls and the complete 187-case catalog suite pass, strict
  types and twelve-path unsuppressed lint. Actual smoke now passes 36 cases;
  isolated groups qualify five further obligations, not one passing full. Full
  still exits 1 on required authoring/C3. Both builds and basic Quiz pass;
  human and final CI coverage/execution remain open. Paired decision: D-04-39.
- Evidence: [profile ledger](../../../testing/coding-grading/profile-entry-evidence.md).

## `CS-ADR-123`. Worker snapshot writes follow their owner's lifetime

- Date: 2026-12-12. Status: repair and fresh whole-source smoke locally qualified at `54300ae566`.
- Actual smoke identifies `worker-snapshot-install` as the unfinished operation.
  A real module-worker probe reproduces it without application/SDK/compiler:
  the worker closes during dependency loading but its queued evaluation stays
  pending. This is an observer setup-lifetime defect, not an academic failure.
- Bind only optional snapshot installation/restoration writes to their own
  worker's close event. Count missed installation using the existing diagnostic;
  preserve strict event fallback, all actual log/body reads and the original
  30-second live-operation deadline. No other worker/read may be waived.
- Strict existing contract and independent real-Chrome REDs precede the minimal
  collector change, full affected gates and a fresh whole-source run. Preserve
  both failed root profiles, C3, historical failures and separate human/CI gates.
  No SDK/library/product/auth/schema or canonical change. Paired D-04-40.
- Evidence: [lifetime ledger](../../../testing/coding-grading/worker-snapshot-lifetime-evidence.md).
- Fresh actual smoke passes all 36 cases, with zero reported errors/cleanup
  errors/leaks/workers/setup fallbacks. All 36 observer controls also pass on
  Node 22. This qualifies the reproduced class, not every historical fault.

## `CS-ADR-124`. Finish the existing delivery before expanding coverage

- Date: 2026-12-15. Status: local CI repair implemented; actual acceptance pending.
- Keep the existing two-family core and all mandatory source oracles. Complete
  CI reconciliation, owner-scoped C3, integrated automatic/build/Quiz evidence,
  human walkthrough and official source-matching CI, in that order.
- Use integration `df2811e6f4` plus `develop` `28febce94e` as the new baseline.
  Old receipts remain evidence for their exact source, never a fresh merge run.
- Reuse issue #1538. Test the historical fixture through the real learner
  practice validator; bridge parsing alone misses the observed mismatch. The
  older driver targets a removed IDE readiness state. Preserve its assertion
  inventory, observer/transport/asset guards and actual equivalent core evidence
  when connecting CI to the current driver. Do not restore obsolete UI or loosen
  the learner validator to accept mixed exercise families.
- Both workflow steps and the existing web cycle recipe now select the complete
  automatic full profile. The old driver remains an audited historical source;
  its 39 assertion names are not deleted. Four score-preserving acknowledgements
  belong to normal frozen review, not proof of advanced override. Required full
  oracles, asset/transport controls and failed C3 remain mandatory. Remote lanes
  cannot be approved from configuration tests or mappings alone.
- Add regression tests only for demonstrated faults/coverage gaps. Canvas,
  environments, broad UX, languages and advanced Code + Quiz policies stay in
  their assigned phases. Preserve the global-preference deferral and failed C3.
- Scope and gates: paired state checkpoint. No SDK/IDE, application authorization,
  schema, development-command or canonical-status change is authorized by this
  closure slice. Paired D-04-41.
- Evidence: [CI closure ledger](../../../testing/coding-grading/ci-closure-evidence.md).

## `CS-ADR-125`. Authoring readiness belongs to the surface, not a test delay

- Date: 2026-12-16. Status: scoped repair implemented and locally verified;
  complete C3 remains failed. Paired D-04-42; issue #1571.
- Three real-host failures and the native setter trace identify hydration
  collapsing the selected statement before text insertion. Render native
  authoring controls disabled until their handlers hydrate, using the existing
  React external-store hydration pattern; retain host locking afterward.
- Require independent both-family SSR/first-edit/lock controls before the
  implementation and unchanged complete host assertions afterward. Exact
  source hashes must include the surface, native field owner and props contract.
  No sleep, retry, browser-offline narrowing or ignored rejection is permitted.
- The fresh proof completes eight functional rows but still fails for four
  uncaught offline errors. Match failed action IDs to the generated manifest:
  accessibility/editor-global reads remain with their unmodified global owners
  under CS-ADR-050/062. Do not use inherited initiator frames to assign queued
  actions or retroactively explain every older failure.
- Preserve the three failed pre-repair sources, the failed post-repair candidate,
  cleanup, human/CI and canonical boundaries. No SDK/IDE, persistence or academic
  policy change. See the [evidence](../../../testing/coding-grading/authoring-readiness-evidence.md).

## `CS-ADR-126`. Keep the approved dependency repair separate from host acceptance

- Date: 2026-12-16. Status: user-approved, locally qualified; whole 03/04 open.
  Paired D-04-43; issue #1575.
- Upgrade only vulnerable semver resolutions within majors 5/6/7. Preserve all
  importers, unrelated packages/peer contexts and existing security patches.
  The original audit/validator and public package APIs remain mandatory.
- Extend the existing security probes with bounded upstream parser regressions
  and actual active workspace discovery. Abandoned virtual-store directories
  are not the active semver graph; missing evidence must still fail closed.
  Independent Node resolution verifies all real parents.
- Preserve the nonpassing developer-store command and its four original stale
  glob/minimatch failures. Prove the unchanged complete dependency gate through
  an isolated clean copy instead of weakening foreign tests or pruning user
  dependencies. Remove only that owned temporary copy after retaining evidence.
- Qualify affected contracts/consumers, full Web build and basic Quiz smoke,
  without promoting the latter's host diagnostics or changing the preference
  deferral, required C3/full, human or official CI obligations. No new SDK/IDE,
  product, grading, schema or dev-command scope follows from this authorization.
- Evidence: [maintenance ledger](../../../testing/coding-grading/semver-ci-unblock-evidence.md).

## Modelo para novas decisoes

```text
## `CS-ADR-NNN`. Titulo

- Data: YYYY-MM-DD.
- Status: proposta | aceita | substituida | rejeitada.
- Contexto:
- Decisao:
- Alternativas:
- Consequencias:
- Evidencia:
- Afeta:
- Substitui ou foi substituida por: N/A.
```
