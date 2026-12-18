// Editorial exercises are separate from the community publishing feed.
type Guide = {
  topic: string;
  title: string;
  intro: string;
  mistakes: string;
  steps: [string, string][];
  exercise: string;
};

const guides: { slug: string; en: Guide; pt: Guide }[] = [
  {
    slug: 'landmarks',
    en: {
      topic: 'Level design',
      title: 'Lead players with landmarks',
      intro: 'Give players a destination they can spot from a distance and a clue at the fork where they need to choose a path.',
      steps: [
        [
          'Choose a destination players can recognize at a glance',
          'In a flooded rail depot, the player needs to reach a pump house. Put a water tower with a missing panel directly above it. From the spawn point, frame the tower between two warehouse roofs. Check the view from the normal gameplay camera while moving. The broken silhouette should still read with the color removed.',
        ],
        [
          'Give the fork its own cue',
          'The left path crosses a footbridge toward the pump house. The right path enters a cargo yard with optional supplies. Put a tall striped gate at the bridge entrance and angle the bridge toward the tower. Stand just before the fork and check that the gate, bridge entrance, and tower fit in the same view. Keep the cargo yard entrance visible so players can choose to explore it.',
        ],
        [
          'Confirm the route after the view is blocked',
          'A covered section of the bridge hides the tower. At the far end, use an opening to reveal it again, larger and directly behind the pump-house door. Walk the route at full speed and from the edges of the path. Adjust the opening if the reveal only works from the center.',
        ],
      ],
      mistakes:
        'Reusing the striped gate on the optional path makes the two routes hard to tell apart. A tower visible at spawn can still be useless at the fork if a roof blocks it there. Check the view where players make the decision and give the main route a cue it can keep to itself.',
      exercise:
        'Build the fork with simple shapes and save a baseline before adding the tower and gate. Give three first-time players the baseline and three different first-time players the revised version. Say only “Find the pump house.” Record the first path each person takes and time them from the moment they gain control. For this small test, aim for at least two of three players on the revised version to take the bridge first and reach the door within 45 seconds without help. If both groups already pass, try a harder fork. If players spot the tower and still turn toward the cargo yard, adjust the gate or bridge entrance before making the tower bigger.',
    },
    pt: {
      topic: 'Design de fases',
      title: 'Guie o jogador com pontos de referência',
      intro: 'Dê ao jogador um destino visível de longe e uma pista na bifurcação onde precisa escolher o caminho.',
      steps: [
        [
          'Escolha um destino fácil de reconhecer de relance',
          'Num pátio ferroviário alagado, o objetivo é chegar à casa de bombas. Coloque uma caixa-d’água elevada com uma chapa faltando logo acima do prédio. Enquadre a caixa-d’água entre os telhados de dois galpões na vista inicial. Confira o enquadramento com a câmera normal do jogo, em movimento. A falha na silhueta deve continuar fácil de ver mesmo em tons de cinza.',
        ],
        [
          'Dê uma pista própria à bifurcação',
          'À esquerda, uma passarela leva à casa de bombas. À direita, um pátio de cargas guarda suprimentos opcionais. Coloque um portão alto e listrado na entrada da passarela e incline o trajeto na direção da caixa-d’água. Pare um pouco antes da bifurcação e confira se o portão, a entrada da passarela e a caixa-d’água cabem no mesmo enquadramento. Deixe a entrada do pátio visível para quem quiser explorar.',
        ],
        [
          'Confirme o caminho depois de bloquear a vista',
          'Um trecho coberto da passarela esconde a caixa-d’água. No fim desse trecho, use uma abertura para revelá-la de novo, maior e bem atrás da porta da casa de bombas. Percorra o trajeto na velocidade normal e também pelas beiradas. Ajuste a abertura se a vista só funcionar pelo meio da passarela.',
        ],
      ],
      mistakes:
        'Repetir o portão listrado no caminho opcional dificulta distinguir as duas rotas. A caixa-d’água pode aparecer na saída e sumir atrás de um telhado bem na hora da escolha. Confira a vista no ponto de decisão e dê à rota principal uma pista exclusiva.',
      exercise:
        'Monte a bifurcação com formas simples e salve uma versão antes de acrescentar a caixa-d’água e o portão. Mostre essa primeira versão a três pessoas que nunca jogaram a fase e a versão revisada a outras três. Diga apenas “Encontre a casa de bombas”. Anote o primeiro caminho que cada pessoa escolhe e conte o tempo a partir do momento em que ela assume o controle. Para esse teste pequeno, mire em pelo menos duas de três pessoas da versão revisada escolhendo a passarela primeiro e chegando à porta em até 45 segundos, sem ajuda. Se os dois grupos já atingirem a meta, experimente uma bifurcação mais difícil. Se as pessoas enxergarem a caixa-d’água e mesmo assim forem para o pátio, ajuste o portão ou a entrada da passarela antes de aumentar a caixa-d’água.',
    },
  },
  {
    slug: 'jump',
    en: {
      topic: 'Game feel',
      title: 'Make a jump feel more forgiving',
      intro: 'A jump can look possible and still feel unfair. Give players a little room for error on either side of a landing.',
      steps: [
        [
          'Make a room that exposes both misses',
          'In a rooftop courier prototype, put a safe floor below a ledge and add a separate drop onto a wide platform. The ledge lets you test a late takeoff. The drop lets you test an early press before landing. Keep the jump speed, gravity, and level geometry fixed while tuning the input.',
        ],
        [
          'Allow late presses with coyote time',
          'When the character walks off a jumpable surface, open a 100 ms window. A fresh press in that window can start the normal jump. Close the window as soon as a jump starts and arm it again on the next walk-off from valid ground. Leaving the ground through a jump should keep the window closed.',
        ],
        [
          'Catch early presses with a jump buffer',
          'Save the time of each new press. On landing, check whether the latest unused press is at most 100 ms old. If it is, start the jump on the landing update. Clear the saved press whenever it starts a jump or expires. Capture presses as button-down events and measure both windows on the gameplay clock so changing the render rate leaves their duration intact.',
        ],
      ],
      mistakes:
        'Refreshing the buffer every update while the button is held makes it stay alive and can cause unwanted jumps on landing. Leaving coyote time active after takeoff can grant an extra jump. Very long windows can turn a press the player has already moved on from into a surprise jump. Adjust one window at a time.',
      exercise:
        'Log the times for button-down, leaving the ledge, landing, and jump start. Use timed test inputs, or a slow-motion debug mode that keeps the windows measured in gameplay time. Press 50 ms after walking off the ledge and expect a jump. Press 150 ms after walking off, while still airborne, and expect the fall to continue. On the separate drop, with any coyote window expired, press 50 ms before landing and expect an immediate jump on contact. At 150 ms before landing, expect a normal landing. Hold the button through the next landing in the 50 ms buffer test and check that the original press produced exactly one jump. Repeat at two different render frame rates and compare the outcomes.',
    },
    pt: {
      topic: 'Jogabilidade',
      title: 'Dê uma margem de erro ao salto',
      intro: 'Um salto pode parecer possível e ainda assim ser frustrante. Experimente dar uma pequena margem de erro ao sair da plataforma e ao aterrissar.',
      steps: [
        [
          'Monte uma sala que deixe os dois erros aparecerem',
          'Num protótipo sobre entregas pelos telhados, coloque um piso seguro abaixo de uma beirada. Em outro ponto da sala, faça uma queda que termine numa plataforma larga. Use a beirada para testar o pulo atrasado e a queda para testar o botão apertado antes da aterrissagem. Mantenha a velocidade do pulo, a gravidade e a geometria da fase enquanto ajusta os comandos.',
        ],
        [
          'Dê uma tolerância depois da beirada com o coyote time',
          'Quando o personagem sair andando de uma superfície de onde pode pular, abra uma janela de 100 ms. Se o botão for apertado nesse intervalo, execute o pulo normal. Feche a janela assim que um pulo começar e só abra outra na próxima vez que o personagem sair andando de um piso válido. Quando ele sair do chão pulando, a janela fica fechada.',
        ],
        [
          'Guarde o comando antecipado com um buffer de pulo',
          'Registre o instante em que o botão é apertado. Ao aterrissar, confira se o último comando ainda disponível tem no máximo 100 ms. Se tiver, inicie o pulo na mesma atualização em que o personagem toca o chão. Apague o comando guardado assim que ele disparar um pulo ou expirar. Meça as duas janelas pelo relógio da simulação. Assim, a duração continua a mesma quando a taxa de quadros muda.',
        ],
      ],
      mistakes:
        'Renovar o buffer a cada atualização enquanto o botão está pressionado faz o comando ficar ativo e pode causar pulos indesejados na aterrissagem. Deixar o coyote time aberto depois que um pulo começa pode liberar um pulo extra. Com janelas muito longas, um comando antigo pode virar um pulo inesperado. Ajuste uma janela por vez.',
      exercise:
        'Registre os instantes em que o botão é apertado, o personagem sai da beirada, aterrissa e começa a pular. Use comandos de teste com horário programado ou um modo de depuração em câmera lenta que preserve a medição pelo tempo da simulação. Aperte o botão 50 ms depois de sair andando da beirada e confira se o personagem pula. Repita aos 150 ms, ainda no ar, e confira se ele continua caindo. Na queda separada, depois que qualquer janela de coyote time tiver expirado, aperte 50 ms antes de aterrissar. O pulo deve sair assim que o personagem tocar o chão. Aos 150 ms antes do contato, ele deve aterrissar normalmente. No teste de buffer de 50 ms, mantenha o botão pressionado até a aterrissagem seguinte e confira se o comando original gerou um único pulo. Repita com duas taxas de quadros diferentes e compare os resultados.',
    },
  },
  {
    slug: 'sound',
    en: {
      topic: 'Sound design',
      title: 'Build a pickup sound in three layers',
      intro: 'Give a collectible a sound you can recognize in a busy scene. A click, a note and a short tail each have a different job.',
      steps: [
        [
          'Record and trim the click',
          'Record a retractable pen close to the mic. Pick one clean click, trim the silence before it, and place a roughly 20 ms clip at the start of the timeline. Add tiny fades where a cut sounds rough. The click should line up with the frame the seed pod disappears.',
        ],
        [
          'Add a pitched body',
          'Play a D5 triangle-wave note in a synth. Start it at 8 ms and fade it out over a total of about 90 ms. Turn it down until you can hear the note without losing the click. The note gives players something to recognize when other objects in the scene also make clicking sounds.',
        ],
        [
          'Finish with a quiet tail and test the mix in-game',
          'Record a soft brush across a piece of paper. Take about 110 ms, start it at 35 ms, and fade it to silence. Lower the tail until you hear it in isolation and it blends into the pickup during play. The final sound ends around 145 ms. Export a mono WAV and check that the combined peak stays below 0 dBFS. Trigger the sound once per item, when the inventory actually gains the pod.',
        ],
      ],
      mistakes:
        'Three loud attacks can make the cue harsh. A long tail builds up when items are close together. A sound tied to every collision can play for a pod the game never added to the inventory. Listen to the three layers together and run through a dense cluster of pickups with the music on.',
      exercise:
        'Make a short gameplay audio recording with five single pickups and three unrelated taps or footsteps. Leave the music on. Play it without video through headphones and a small speaker, using a fresh listener for each playback. Ask each person to mark when they hear a pickup. Aim for at least four of five correct pickups and at most one false call per listener. Then collect five pods roughly 100 ms apart in-game. Listen for muddiness and watch the output meter for clipping. If the rapid pickups blur together, shorten or lower the tail and try again at the same pace.',
    },
    pt: {
      topic: 'Design de som',
      title: 'Crie o som de um item em três camadas',
      intro: 'Crie um som que dê para reconhecer mesmo em uma cena agitada. Um clique, uma nota e uma breve reverberação têm funções distintas.',
      steps: [
        [
          'Grave e corte o clique',
          'Grave uma caneta retrátil perto do microfone. Escolha um clique limpo, corte o silêncio antes dele e coloque um trecho de cerca de 20 ms no início da linha do tempo. Faça transições bem curtas de volume nos cortes que soarem bruscos. O clique deve coincidir com o quadro em que a cápsula some da tela.',
        ],
        [
          'Dê corpo ao som com uma nota',
          'Toque um ré da quinta oitava (D5) com uma onda triangular no sintetizador. Comece aos 8 ms e reduza o volume até o silêncio ao longo de cerca de 90 ms. Abaixe a nota até conseguir ouvi-la com o clique ainda bem definido. A nota ajuda a reconhecer a coleta mesmo quando outros objetos da cena também fazem cliques.',
        ],
        [
          'Finalize com um som suave e confira a mixagem no jogo',
          'Grave o som de um pincel passando de leve sobre uma folha de papel. Separe uns 110 ms, comece aos 35 ms e diminua o volume até o silêncio. Deixe essa camada baixa o suficiente para ser ouvida sozinha e se misturar às outras durante o jogo. O som termina por volta dos 145 ms. Exporte um WAV mono e confira se o pico das três camadas juntas fica abaixo de 0 dBFS. Toque o som uma vez por item, quando a cápsula entrar no inventário.',
        ],
      ],
      mistakes:
        'Três sons com ataques fortes podem deixar a coleta estridente. Um final longo se acumula quando há vários itens próximos. Disparar o som a cada colisão pode dar a impressão de que uma cápsula entrou no inventário sem que a coleta tenha acontecido. Ouça as três camadas juntas e passe por um grupo de itens bem próximos com a música ligada.',
      exercise:
        'Grave um trecho curto do áudio do jogo com cinco coletas isoladas e três sons de outra origem, como batidas ou passos. Deixe a música ligada. Toque a gravação sem vídeo, uma vez com fones e outra numa caixa de som pequena, para uma pessoa diferente em cada reprodução. Peça que cada uma marque quando ouvir uma coleta. Mire em pelo menos quatro acertos em cinco coletas e no máximo um falso alarme por pessoa. Depois, colete cinco cápsulas no jogo com cerca de 100 ms entre uma e outra. Escute se os sons ficam embolados e observe no medidor de saída se o áudio satura. Se as coletas rápidas perderem definição, encurte a última camada ou abaixe seu volume e repita no mesmo ritmo.',
    },
  },
  {
    slug: 'launch',
    en: {
      topic: 'Release checklist',
      title: 'Take your demo through a dry run',
      intro: 'Try the download as a first-time player would. You can catch a missing file or a confusing start screen before you share the build.',
      steps: [
        [
          'Freeze a candidate and write down the expected run',
          'For a short Windows demo about restoring a lighthouse, label the ZIP LighthouseDemo-0.3.0-win.zip and put it behind a private preview link. Define the test before handing it over. From that link, the tester should be able to download and extract the ZIP, launch the game, take their first action within two minutes of opening it, and reach the end screen within 12 minutes of that first action.',
        ],
        [
          'Start from a clean player setup',
          'Use a supported Windows machine or VM with a standard user account, no development tools, and no previous saves for the game. Give the tester the link and the instructions players will see, plus any access needed for the private preview. Ask them to open the link, check that the filename matches the candidate, extract the full archive, and launch the game from the extracted folder. Observe silently and record each time they need help.',
        ],
        [
          'Check a failure and the way out',
          'Ask the tester to try failing once, retry, finish the demo, and open the feedback link on the end screen. Have them exit and relaunch to check the advertised save or restart behavior. In the lighthouse demo, falling into the surf should return the player to the last checkpoint with the controls working. Record the exact build, machine, steps, expected result, and actual result for any failure.',
        ],
        [
          'Fix blockers and rehearse the replacement',
          'Suppose the game launches only on the developer’s PC because a required runtime is missing from the player setup. Fix the package or its documented installation flow, give the rebuilt candidate a new version, and repeat the download-to-feedback run from a clean setup. Recheck the replacement link and filename so the rehearsal exercises the package you intend to release.',
        ],
      ],
      mistakes:
        'Launching from the editor skips extraction and packaging. Reusing a developer machine can hide missing dependencies or carry over saves. Coaching a tester hides gaps in the instructions. Record the point where help was needed so you can fix the setup or the copy.',
      exercise:
        'Run the rehearsal with a tester on each platform you advertise. Mark download and extraction, launch, first action, failure and retry, completion, feedback link, and relaunch as pass or fail. For the lighthouse example, the candidate is ready when all checks pass unassisted, both timing targets are met, and there are zero issues that block startup, progress, or completion.',
    },
    pt: {
      topic: 'Lista de lançamento',
      title: 'Faça um ensaio antes de publicar a demo',
      intro: 'Baixe a demo como se fosse a primeira vez. Assim você pode encontrar um arquivo ausente ou uma tela inicial confusa antes de divulgar a versão.',
      steps: [
        [
          'Separe uma versão candidata e anote o que deve acontecer',
          'Para uma demo curta de Windows sobre restaurar um farol, dê ao ZIP o nome LighthouseDemo-0.3.0-win.zip e disponibilize o arquivo por um link privado de prévia. Defina o teste antes de enviar o link. A pessoa deve conseguir baixar e extrair o ZIP, abrir o jogo, fazer a primeira ação em até dois minutos depois de abrir e chegar à tela final em até 12 minutos a partir dessa primeira ação.',
        ],
        [
          'Comece em um ambiente limpo',
          'Use um computador ou uma máquina virtual com uma versão compatível do Windows, uma conta de usuário comum, sem ferramentas de desenvolvimento e sem dados salvos de partidas anteriores. Entregue o link e as instruções que o público vai receber, além do acesso necessário à prévia privada. Peça que a pessoa abra o link, confira se o nome do arquivo corresponde ao da versão candidata, extraia todo o conteúdo do ZIP e abra o jogo pela pasta extraída. Observe em silêncio e anote cada vez que ela precisar de ajuda.',
        ],
        [
          'Teste uma falha e a recuperação',
          'Peça que a pessoa tente falhar uma vez, jogue de novo, termine a demo e abra o link de feedback na tela final. Depois, peça que feche e abra o jogo de novo para conferir se a partida é retomada ou reiniciada conforme anunciado. Na demo do farol, cair no mar deve levar a pessoa ao último ponto de controle, com os comandos funcionando. Para cada problema, anote a versão exata, o ambiente, os passos, o resultado esperado e o que aconteceu de fato.',
        ],
        [
          'Corrija os bloqueios e ensaie com o novo pacote',
          'Imagine que o jogo só abre no computador de desenvolvimento porque falta um componente necessário no ambiente de teste. Corrija o pacote ou as instruções de instalação, dê um novo número à versão e repita todo o percurso, do download ao feedback, em um ambiente limpo. Confira o novo link e o nome do arquivo para garantir que o ensaio usa o pacote que você pretende distribuir.',
        ],
      ],
      mistakes:
        'Abrir pelo editor pula as etapas de extração e instalação. Reaproveitar o computador de desenvolvimento pode esconder dependências ausentes ou carregar dados salvos de testes anteriores. Dar dicas durante o ensaio esconde falhas nas instruções. Anote em que ponto a pessoa precisou de ajuda para poder corrigir o processo ou o texto.',
      exercise:
        'Faça o ensaio com uma pessoa em cada plataforma anunciada. Marque como aprovado ou reprovado cada item do percurso. Inclua download e extração, abertura do jogo, primeira ação, falha e nova tentativa, conclusão, link de feedback e reabertura do jogo. No exemplo do farol, a versão está pronta quando todos os itens passam sem ajuda, os dois limites de tempo são cumpridos e nenhum problema impede a abertura, o progresso ou a conclusão da demo.',
    },
  },
];

export function fieldGuides(locale: string) {
  return guides.map(({ slug, en, pt }) => ({
    slug,
    href: '/guides/' + slug,
    cover: '/assets/images/guide-' + slug + '.webp',
    ...(locale === 'pt-BR' ? pt : en),
  }));
}
