# Emception na integração de exercícios de código

Atualizado em 30 de novembro de 2026. Branch: `feature/coding-grading`.
Referência da implementação: `9d5a500b0b`; diagnóstico atual registrado no
[estado de execução](./03-coding-surface/IMPLEMENTATION-STATE.md).

**Preservamos a interface da IDE e `@game-guild/emception-ui`, mas alteramos
partes do SDK e do executor de grading com autorizações pontuais.** O objetivo
foi consumir o Emception por uma interface própria, `coding-surface`, sem
transformar sua IDE em um produto exclusivo de grading.

A diretriz atual, registrada em CS-ADR-054, permite melhorias genéricas no SDK
e ajustes necessários em `ui-emception`, preservando seus consumidores. O
Emception deve funcionar sem depender da GameGuild. O inventário e os contratos
da separação e o pacote executável já foram implementados; os consumidores
próprios usam o pacote e a prova real pelo backend passou. A retirada dos fontes
antigos foi validada com os 12 controles nativos e nova prova pelo backend;
os reparos genéricos do SDK continuam pendentes.

Comparação: ancestral comum `e0567d4224` com a referência local
`origin/develop`, sem atribuir a nós funcionalidades herdadas.

## 1 O que já alteramos

| Área | Alteração e motivo |
| --- | --- |
| Executor de grading, agora em `packages/features/grading-executor-code` | Consome ambiente, arquivo inicial, toolchain e limites congelados; valida caminhos e encerra execuções que ultrapassam limites. Falha de infraestrutura não vira aprovação ou nota zero inventada. A pasta antiga continha essa integração do produto, não o SDK independente. |
| Resultado da execução no SDK | O campo opcional `phase` distingue compilação, linkedição e execução. Corrigimos o resultado de falha do linker e impedimos que o motor público aprove uma compilação malsucedida por coincidir com saída esperada vazia. |
| Notificação de etapas no SDK | O callback opcional `onPhase` permite separar a preparação, limitada a 120 segundos por compilação/execução, do tempo do programa. Permanecem os tetos de 30 segundos de programa e 2.000.000 bytes de saída combinada. |
| Início efetivo do programa no SDK | O callback opcional `onProgramStart` avisa após preparar o WASM, antes dos construtores/entrada. A validação local já o utiliza; sua adoção/paridade nos demais consumidores continua pendente. |
| Saída do canvas | Separamos `stdout` e `stderr`, preservando consumidores que usam um único callback. |
| Encerramento do canvas SDL | A chamada de encerramento nativo e a liberação mesmo diante de erro removeram 26 dos 29 listeners acumulados por ciclo. **Os três restantes continuam sendo uma falha aberta.** |
| Testes e build do executor | Acrescentamos testes das extensões e compatibilidade. Identidades históricas são verificadas contra seus próprios artefatos, não contra a versão atual; o build inclui os novos testes. |
| Separação da integração | Os tipos técnicos puros passaram a `coding/assessment-wire`; a UI preserva seus exports. O pacote privado `grading-executor-code` contém worker, mapper, build, contratos e testes. Nossos launchers e CI usam o pacote. Locks arquivados e bundles históricos são preservados. Esta extração não corrige, por si, a entrada e os demais problemas abertos no SDK. |

Não alteramos o código da interface da IDE, os presets de compilação, os flags
dos compiladores nem os binários das toolchains. Não adicionamos linguagens.
Os arquivos auxiliares para chamar funções C/C++ pertencem ao nosso domínio
`coding` e são consumidos pelo executor; não substituem o compilador ou o motor
público de testes do Emception.

Controles reais de edição/abas, terminal, compilação, entrada e canvas sustentam
compatibilidade nesses cenários, **não certificação completa da IDE ou do
grading**. O lint estrito upstream ainda tem erros e avisos preexistentes,
sem supressões.

Detalhes: [justificativa das etapas de execução](./03-coding-surface/EMCEPTION-PHASE-EXTENSION-RATIONALE.md),
[justificativa do início do programa](./03-coding-surface/EMCEPTION-PROGRAM-START-RATIONALE.md)
e [decisões e autorizações](./03-coding-surface/DECISIONS.md).

## 2 O que ainda precisamos fazer

**Antes de retomar as partes 03 e 04**, executar o
[checkpoint de independência](./EMCEPTION-INDEPENDENCE-AND-RECONCILIATION.md):

1. Inventariar contratos, consumidores e pendências das fases anteriores.
2. Extrair o executor oficial para `@game-guild/grading-executor-code`, em
   `packages/features`, eliminando dependências de arquivos internos de UI.
   Ajustar API, build, CI, nossos consumidores e `ui-emception` quando necessário.
   O motor técnico genérico `emception/testing` continua no Emception.
3. Corrigir e testar as limitações antes contidas pelas restrições de ownership,
   mantendo o SDK independente e a IDE utilizável.
4. Validar SDK, IDE/UI e integração. Só então retomar UX05-A3 e concluir o fluxo
   oficial das partes 03/04. Testes locais não substituem esse percurso.

O bloqueio atual envolve **duas responsabilidades**: a rota de autoria não
tem isolamento para `SharedArrayBuffer`, e o worker degrada a entrada solicitada
para EOF quando esse recurso falta. Primeiro investigaremos a entrada completa
e a interativa no contrato genérico do SDK. Uma rota isolada continua sendo uma
opção, não uma decisão tomada; não aplicar cabeçalhos globalmente a quiz/vídeo.

A revisão antecipada inclui:

- **Execução:** investigar imports indefinidos que podem terminar com código
  zero; comprovar os limites local/oficial sem cobrar preparação do aluno.
- **Canvas e recursos:** corrigir os três listeners restantes e medir execuções
  repetidas, memória, cancelamento e troca/encerramento de contexto.
- **Compatibilidade da IDE:** investigar a entrada antiga do shell que chega
  ao programa seguinte, reproduzida tanto antes quanto depois de nossa
  extensão; repetir os controles dos consumidores preservados.
- **Qualidade e integração:** tratar lint e avisos de bundle no módulo responsável.
  Leitura protegida e recarregamentos/Suspense exigem análise do host, não culpa
  presumida do SDK. O recarregamento histórico não se repetiu no último
  diagnóstico, mas não está declarado corrigido. Preferências globais offline
  mantêm seu adiamento explícito para a parte 05.
- **Capacidades:** confirmar cada combinação oferecida de linguagem, ambiente
  e saída. Arrays/matrizes em assinaturas, RAM configurável e filesystem do
  programa WASI continuam indisponíveis; não são promessas do mínimo inicial.

O [registro de achados](./05-emception-stabilization/FINDINGS.md) mantém as
falhas, evidências e decisões. A
[parte 05 de estabilização](./05-emception-stabilization-and-polish.md) continua
após 03/04, com polimento residual e regressões, sem repetir correções já aceitas.
Problemas de correção, segurança ou grading bloqueiam seu teste atual;
registrá-los não libera esse teste.
Depois da estabilização, a [parte 06](./06-emception-capability-and-language-review.md)
prevê JavaScript, TypeScript, Ruby, SQL e C#, cada qual com validação e PR
próprios. Isso ainda não foi implementado.

## 3 O que eu recomendaria ampliar com o responsável pelo Emception

A diretriz atual permite investigar e corrigir entrada, lifecycle, contratos e
exports genéricos no checkpoint. As expansões abaixo continuam sujeitas à
especificação e aos testes, sem aprovação automática de novas funcionalidades
ou reescrita da IDE.

| Proposta | Qualidade adicional e cuidado necessário |
| --- | --- |
| Contrato público de execução e capacidades | Consolidar etapas, início, cancelamento e limites reduziria divergências entre consumidores. Correção e nota permaneceriam fora do SDK. |
| Entrada sem degradação silenciosa | Avaliar entrada completa sem `SharedArrayBuffer`; no mínimo, rejeitar entrada indisponível em vez de fornecer EOF. Preservar a entrada interativa da IDE. |
| Encerramento completo de sessões gráficas | Expor liberação verificável de todos os listeners no runtime/artefato que os cria, beneficiando também a IDE. |
| Execuções repetidas com menor custo | Avaliar cache, reutilização de artefatos e reset seguro. Pode reduzir espera/memória, sem vazamento entre usuários/exercícios; o ganho precisa ser medido. |
| Harness público com valores compostos | Transporte tipado de arrays, matrizes e estruturas aproximaria os exercícios do LeetCode e reduziria templates próprios. Exige paridade browser/servidor. |
| Exports menores e revisão das duplicações | Editor sem carregar a IDE completa e compartilhamento de lógica estável podem melhorar carregamento/manutenção. Não implica unificar layouts ou retirar `emception-ui`. |

Eu priorizaria correção de execução/entrada e encerramento de sessões antes de
novos recursos. RAM por programa e filesystem WASI completo merecem estudos
próprios de isolamento e segurança, não campos na UI sem enforcement real.
Qualquer convergência deve partir do
[registro de duplicações](./DUPLICATION-REGISTER.md) e preservar os consumidores
existentes, com revisão do responsável pelo Emception.
