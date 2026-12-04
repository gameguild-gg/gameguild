# Emception na integração de exercícios de código

Atualizado em 1 de dezembro de 2026. Branch: `feature/coding-grading`.
Referência histórica do inventário: `9d5a500b0b`; diagnóstico atual registrado no
[estado de execução](./03-coding-surface/IMPLEMENTATION-STATE.md).

**Preservamos o layout da IDE e `@game-guild/emception-ui`, mas alteramos
partes internas do SDK/IDE e separamos o executor de grading.** O objetivo
foi consumir o Emception por uma interface própria, `coding-surface`, sem
transformar sua IDE em um produto exclusivo de grading.

A diretriz atual, registrada em CS-ADR-054/062, prioriza melhorias genéricas no
SDK. Quando a causa está em um componente interno, permite uma correção
cirúrgica no responsável, com testes que preservem o que funciona. Também
permite ajustes necessários em `ui-emception`, preservando seus consumidores. O
Emception deve funcionar sem depender da GameGuild. O inventário e os contratos
da separação e o pacote executável já foram implementados; os consumidores
próprios usam o pacote e a prova real pelo backend passou. A retirada dos fontes
antigos foi validada com os 12 controles nativos e nova prova pelo backend;
os reparos de entrada, execução/tempos e filas/encerramento do terminal também
foram implementados e validados. A prova delimitada de cinco execuções nativas
aquecidas também passou, sem outro reparo no código de produção. A correção
dos três listeners gráficos restantes foi compilada e validada num candidato
local. Também corrigimos o escritor/leitor TAR e comprovamos a leitura pelo SDK
com IndexedDB real, preservando a distribuição antiga sem tentar reconstruir
seus nomes perdidos. A variação da memória do renderer e a validação completa
do host continuam pendentes na reconciliação atual.

Comparação: ancestral comum `e0567d4224` com a referência local
`origin/develop`, sem atribuir a nós funcionalidades herdadas.

## 1 O que já alteramos

| Área | Alteração e motivo |
| --- | --- |
| Executor de grading, agora em `packages/features/grading-executor-code` | Consome ambiente, arquivo inicial, toolchain e limites congelados; valida caminhos e encerra execuções que ultrapassam limites. Falha de infraestrutura não vira aprovação ou nota zero inventada. A pasta antiga continha essa integração do produto, não o SDK independente. |
| Resultado da execução no SDK | O campo opcional `phase` distingue compilação, linkedição e execução. Corrigimos o resultado de falha do linker e impedimos que o motor público aprove uma compilação malsucedida por coincidir com saída esperada vazia. |
| Notificação de etapas no SDK | O callback opcional `onPhase` permite separar a preparação, limitada a 120 segundos por compilação/execução, do tempo do programa. Permanecem os tetos de 30 segundos de programa e 2.000.000 bytes de saída combinada. |
| Início efetivo do programa no SDK | O callback opcional `onProgramStart` avisa após preparar o WASM, antes dos construtores/entrada. Programa local, preview e executor oficial agora separam esse início da preparação. Os limites do aluno não foram aumentados. Espera de entrada, saída capturada e canais também têm controles próprios. |
| Imports e falhas reais | Imports inexistentes e executáveis sem entrada deixam de aparentar sucesso. Falhas/saídas dos construtores não são ignoradas. Preservamos os imports legítimos necessários ao C/C++ básico, sem liberar qualquer símbolo desconhecido. |
| Capacidade ausente não é nota zero | Exceções C++ capturáveis e inicialização de timezone continuam indisponíveis neste caminho WASI. Se forem chamadas, o SDK falha pelo canal de erro e o executor/backend não emitem recibo de nota. Abort, trap e saídas reais do programa continuam distintos disso. |
| Saída do canvas | Separamos `stdout` e `stderr`, preservando consumidores que usam um único callback. |
| Encerramento do canvas SDL | Após remover 26 dos 29 listeners por ciclo, corrigimos os três restantes no fonte SDL que os registrava sem removê-los. O candidato local manteve 15 listeners constantes nos cinco ciclos; o mesmo teste com a distribuição antiga ainda registra 18/21/24/27/30. Preservamos os listeners do host e de outras instâncias. A distribuição publicada ainda não foi substituída. |
| Build e metadados do candidato SDL | A receita oficial recompila a biblioteca ligada ao programa e o par runtime/WASM, registrando hashes reais de fonte, descritor, receita e saídas. O novo export público `/manifest` permite validar metadados no Node sem carregar o bootstrap do browser. O candidato tem identidade própria e seleção explícita; isso não publica uma IDE nem altera automaticamente o grading oficial. |
| Arquivos TAR e filesystem público | O escritor usa os campos padrão de nome/prefixo USTAR, contando bytes UTF-8 em vez de cortar caracteres. O leitor preserva o caminho completo e verifica os dados antes de gravar no IndexedDB. Testes independentes e sete observações reais comprovam leitura, cache após reload e recusa de arquivos inválidos. A chave da receita de bundles foi atualizada para não reutilizar o escritor defeituoso. Os 16 nomes perdidos da distribuição antiga não são adivinhados nem apresentados como recuperados. |
| Testes e build do executor | Acrescentamos testes das extensões e compatibilidade. Identidades históricas são verificadas contra seus próprios artefatos, não contra a versão atual; o build inclui os novos testes. |
| Separação da integração | Os tipos técnicos puros passaram a `coding/assessment-wire`; a UI preserva seus exports. O pacote privado `grading-executor-code` contém worker, mapper, build, contratos e testes. Nossos launchers e CI usam o pacote. Locks arquivados e bundles históricos são preservados. Esta extração não corrige, por si, a entrada e os demais problemas abertos no SDK. |
| Entrada finita e interativa no SDK | Texto UTF-8 e bytes completos viajam em uma mensagem própria, sem depender de isolamento e sem adicionar quebra de linha. EOF é diferente de transporte indisponível. A entrada interativa continua usando memória compartilhada e falha explicitamente quando ela falta. O modo raw preserva CR/LF em dados completos; o Enter do terminal mantém seu comportamento anterior. |
| Encerramento da entrada por execução | Ao terminar, falhar ou encerrar o cliente, o SDK fecha o canal daquela execução e cancela sua espera de entrada. Um callback atrasado não pode enviar bytes ao programa encerrado nem desligar a entrada do próximo. |
| Fila e recursos do terminal | A IDE reutiliza o TTY público do boot, sem guardar outra cópia permanente das teclas. Cada programa tem seu leitor; linhas vazias, espaços e tab continuam válidos. Stop, falha de boot e unmount liberam recursos próprios, sem encerrar a API ou o terminal fornecidos pelo chamador. O shell em thread principal também termina ao receber EOF, em vez de continuar consultando uma entrada encerrada. |
| Estado interno da IDE | Retiramos mutações de renderização e validamos a restauração do rascunho antes da primeira gravação. Mantemos as chaves/formato de storage, arquivos e imagens. Isso corrige falhas de lint na composição tocada, sem reescrever o layout nem alegar que opções antigas ainda não conectadas passaram a funcionar. |
| Consumidor e provas de entrada | O coding-surface passa bytes completos para batch e callback apenas para entrada interativa. O C2 passou nos 32 comandos: 67 controles focados, 37 observações reais do SDK, nove da IDE com Monaco e regressões nativas/C#/locais e dos consumidores. O código e os builds usados nessas provas reais permanecem idênticos; as 37/nove não foram reexecutadas na rodada do C3. |
| Execuções aquecidas e recursos | O C3 acrescentou contratos e testes, não outro reparo de produção: um aquecimento e cinco compilações/linkedições/execuções C++ no mesmo worker, cancelamento, nova sessão, troca e encerramento. Passaram 39 controles do verificador, dez observações reais e os 36 comandos da qualificação, incluindo novos testes nativos/C#/locais. Não houve workers órfãos ou sobrepostos; saída, memória medida e listeners respeitaram seus limites. Isso não comprova memória baixa, ausência universal de vazamentos ou o percurso original A3. |

Alteramos a composição interna de boot, entrada e estado da IDE, mas não seu
layout, os presets de compilação, os flags dos compiladores nem os binários
retidos/publicados das toolchains. Geramos apenas um candidato SDL local
recompilado e identificado. Não adicionamos linguagens.
Os arquivos auxiliares para chamar funções C/C++ pertencem ao nosso domínio
`coding` e são consumidos pelo executor; não substituem o compilador ou o motor
público de testes do Emception.

Controles reais de edição/abas, terminal, compilação, entrada e canvas sustentam
compatibilidade nesses cenários, **não certificação completa da IDE ou do
grading**. O lint estrito dos 19 arquivos do C2 e cinco novos do C3 passou,
sem supressões; a análise de todos os demais arquivos upstream continua pendente.
As capturas desktop/mobile mostram o layout preservado, inclusive limitações
de espaço no explorer/abas em tela estreita. Isso não certifica toda a UX mobile.

Detalhes: [justificativa das etapas de execução](./03-coding-surface/EMCEPTION-PHASE-EXTENSION-RATIONALE.md),
[justificativa do início do programa](./03-coding-surface/EMCEPTION-PROGRAM-START-RATIONALE.md)
e [decisões e autorizações](./03-coding-surface/DECISIONS.md).

## 2 O que ainda precisamos fazer

**Antes de retomar as partes 03 e 04**, executar o
[checkpoint de independência](./EMCEPTION-INDEPENDENCE-AND-RECONCILIATION.md):

1. Concluído: inventariar contratos, consumidores e pendências das fases anteriores.
2. Concluído: extrair o executor oficial para `@game-guild/grading-executor-code`, em
   `packages/features`, eliminando dependências de arquivos internos de UI.
   Ajustar API, build, CI, nossos consumidores e `ui-emception` quando necessário.
   O motor técnico genérico `emception/testing` continua no Emception.
3. Em andamento: corrigir e testar as limitações antes contidas pelas restrições
   de ownership, mantendo o SDK independente e a IDE utilizável. Entrada,
   imports/falhas e paridade de tempos têm as provas previstas para o mínimo
   C/C++ WASI. O encerramento da entrada e a fila compartilhada do terminal da
   IDE também foram validados. A prova de execuções nativas aquecidas,
   cancelamento e troca de contexto passou no C3. A correção gráfica canônica
   agora tem prova delimitada do candidato e controle negativo com o SDL antigo.
   O D1 corrigiu o escritor/leitor TAR e passou nas regressões atuais do SDK,
   IDE e executor. O próximo passo é o EMC02-D2: esclarecer a reprodutibilidade
   da medição de memória, depois reconciliar as demais adaptações. A recuperação
   do catálogo antigo exige regenerar os arquivos a partir de fontes reais
   verificadas, sem alterar retroativamente as identidades publicadas.
4. Pendente: validar SDK, IDE/UI e integração. Só então retomar UX05-A3 e concluir o fluxo
   oficial das partes 03/04. Testes locais não substituem esse percurso.

O bloqueio original de entrada teve **duas fronteiras**: a rota sem isolamento
e o SDK devolvendo EOF silencioso. A entrada completa agora funciona sem
isolamento nas provas reais, e a interativa exige o recurso explicitamente.
Não precisamos criar rota ou mudar cabeçalhos para esse reparo. O teste original
de autoria A3 continua obrigatório após o checkpoint, sem presumir que foi
resolvido por uma prova isolada. Não aplicar cabeçalhos globalmente a quiz/vídeo.

A revisão antecipada inclui:

- **Execução:** manter as regressões dos imports/falhas e limites já corrigidos;
  ampliar somente capacidades realmente implementadas. Exceções C++ e timezone
  não podem ser declarados disponíveis por carregarem imports conhecidos.
- **Canvas e recursos:** preservar a correção dos três listeners e sua prova
  real de cinco ciclos. Duas execuções anteriores do mesmo candidato reprovaram
  o RSS; a posterior passou com uma referência inicial de memória mais alta.
  Isso não demonstra que a causa da variação foi corrigida. Os resultados brutos
  e o limite de 128 MiB continuam registrados; o EMC02-D precisa esclarecer o
  responsável antes da aceitação final. O observador de teste preserva 512 MiB
  ainda referenciados e recusa workers ativos; não encerra workers para forçar
  um resultado favorável. Os artefatos publicados permanecem intactos.
- **Empacotamento:** o pacote atual contém 16 nomes TAR truncados que não
  correspondem ao catálogo completo. O candidato preserva essas entradas e
  informa explicitamente a limitação. O D1 corrigiu o escritor/leitor canônico,
  validando caminhos e conteúdos por controles independentes e pelo SDK real,
  sem alterar releases antigas. Isso não transforma os bytes de teste em fontes
  reais dos 16 arquivos nem certifica toda a distribuição retida.
- **Estabilidade nativa:** a prova do C3 manteve o mesmo worker nos cinco ciclos
  e terminou sem workers próprios nem listeners de sessão. Preservou os limites
  e manteve pelo menos 9835 MiB de memória disponível no SO.
  Dois testes anteriores reprovaram por comparar a página final com uma página
  ainda sem os observadores do Playwright/módulo importado. Os relatórios foram
  preservados; corrigimos a referência do teste com controles independentes,
  sem filtrar listeners ou modificar o SDK. Isso não explica nem corrige os
  três listeners acumulados a cada ciclo gráfico do C1.
- **Compatibilidade da IDE:** manter a regressão da entrada antiga do shell
  que chegava ao programa seguinte, agora reproduzida e corrigida. As nove
  provas reais incluem reabertura do rascunho, Stop/recuperação e API injetada
  ainda utilizável pelo chamador após unmount. A compatibilidade ampla segue
  obrigatória; opções declaradas mas ainda não conectadas estão explicitadas
  no README da IDE, sem serem apresentadas como novas funcionalidades prontas.
- **Qualidade e integração:** tratar lint e avisos de bundle no módulo responsável.
  Leitura protegida e recarregamentos/Suspense exigem análise do host, não culpa
  presumida do SDK. O recarregamento histórico não se repetiu no último
  diagnóstico, mas não está declarado corrigido. Preferências globais offline
  mantêm seu adiamento explícito ao responsável, sem fase atribuída.
- **Capacidades:** confirmar cada combinação oferecida de linguagem, ambiente
  e saída. Arrays/matrizes em assinaturas, RAM configurável e filesystem do
  programa WASI continuam indisponíveis; não são promessas do mínimo inicial.

O [registro de achados](./emception-independence/FINDINGS.md) mantém as
falhas, evidências e decisões. A antiga
[parte 05](./archive/emception-stabilization-and-polish/README.md) foi arquivada como proposta;
não há fase de polimento agendada agora. Corrigimos os defeitos necessários na
etapa afetada, priorizando o SDK e preservando a arquitetura do Emception.
Testes podem evoluir para validar um build candidato local identificado, mantendo
os critérios de comportamento, os limites e as evidências anteriores.
Problemas de correção, segurança ou grading bloqueiam seu teste atual;
registrá-los não libera esse teste. Pela decisão CS-ADR-084, após concluir o
core nas partes 03/04, a nova
[parte 05](./05-execution-environments-and-capabilities.md) integra ambientes,
canvas e capacidades adicionais; a [parte 06](./06-coding-surface-ui-and-ux.md)
melhora UI/UX. A [parte 07](./07-emception-capability-and-language-review.md)
prevê JavaScript, TypeScript, Ruby, SQL e C#, cada qual com validação e PR
próprios. Code Studio passa à parte 08. Essas expansões não foram implementadas
por esta atualização do roteiro.

## 3 O que eu recomendaria ampliar com o responsável pelo Emception

A diretriz atual permite investigar e corrigir entrada, lifecycle, contratos e
exports genéricos no checkpoint. As expansões abaixo continuam sujeitas à
especificação e aos testes, sem aprovação automática de novas funcionalidades
ou reescrita da IDE.

| Proposta | Qualidade adicional e cuidado necessário |
| --- | --- |
| Contrato público de execução e capacidades | Consolidar etapas, início, cancelamento e limites reduziria divergências entre consumidores. Correção e nota permaneceriam fora do SDK. |
| Normalização ampliada de entrada | O reparo atual resolve entrada completa e byte callbacks, sem EOF silencioso. Streams, callbacks de chunks, Unicode/IME e todo o fluxo da IDE ainda exigem suas especificações/provas, sem presumir suporte por causa dos casos básicos. |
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
