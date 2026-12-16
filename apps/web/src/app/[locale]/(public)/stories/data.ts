// Original design stories stay separate from the community feed. They have no
// member byline, publication date or activity metrics.
const stories = [
  {
    slug: 'shortcut',
    cover: '/assets/images/pathfinding.webp',
    en: {
      title: 'The price of a shortcut',
      summary: 'A robot, a crystal and two paths across a ravine. What would make you take the long way around?',
      sections: [
        [
          'The obvious move',
          'Put a crystal eight tiles from a little robot. A narrow bridge leads straight to it. The walk along the rim takes twelve steps. Every tile costs one turn and nothing else moves. You can spend an afternoon decorating the rim with glowing rocks, but the bridge will still win by four turns.',
        ],
        [
          'The bridge starts to blink',
          'Now the bridge runs on a clock. The robot reaches the first tile just as the lights go out. It can wait six turns for the next crossing, or head for the rim. The long route gets there two turns sooner. Start the robot four turns later and the bridge wins again. The map hasn’t changed. The useful information is now the rhythm of the lights.',
        ],
        [
          'What the player sees',
          'Give the bridge six small lamps that light in sequence. Let the player watch one complete cycle from safe ground. If a crossing can disappear underfoot, show that happening to an empty mine cart first. The player should be able to point to the lamps and explain why they turned left.',
        ],
        [
          'One last pass',
          'Draw the map on paper. Use a coin for the robot and six pencil marks for the lights. Play both starting times with someone who hasn’t seen the rules. Ask which route they would choose and when they changed their mind. That moment is the part of the puzzle worth keeping.',
        ],
      ],
    },
    pt: {
      title: 'O preço de um atalho',
      summary: 'Um robô, um cristal e duas rotas para cruzar um abismo. O que faria você escolher o caminho mais longo?',
      sections: [
        [
          'A jogada óbvia',
          'Coloque um cristal a oito casas de um robozinho. Uma ponte estreita leva direto até ele. Contornar o abismo exige doze passos. Cada casa custa um turno e nada mais se move. Você pode passar a tarde decorando a borda com pedras brilhantes. A ponte ainda ganha por quatro turnos.',
        ],
        [
          'A ponte começa a piscar',
          'Agora a ponte funciona em ciclos. O robô chega à primeira casa bem quando as luzes se apagam. Pode esperar seis turnos pela próxima travessia ou seguir pela borda. A volta chega dois turnos antes. Se o robô sair quatro turnos mais tarde, a ponte volta a ganhar. O mapa continua igual. A pista importante passou a ser o ritmo das luzes.',
        ],
        [
          'O que o jogador vê',
          'Coloque seis lâmpadas na ponte e acenda uma por vez. Deixe o jogador observar um ciclo inteiro em segurança. Se a ponte puder sumir durante a travessia, mostre primeiro o que acontece com um carrinho de mina vazio. O jogador precisa conseguir apontar para as luzes e explicar por que virou à esquerda.',
        ],
        [
          'Mais uma partida',
          'Desenhe o mapa no papel. Use uma moeda para o robô e seis marcas de lápis para as luzes. Teste os dois horários de partida com alguém que ainda não conhece as regras. Pergunte que caminho escolheu e em que momento mudou de ideia. É esse instante que vale preservar no quebra-cabeça.',
        ],
      ],
    },
  },
  {
    slug: 'last-ship',
    cover: '/assets/images/launch-checklists.webp',
    en: {
      title: 'The last ship out',
      summary: 'The fireworks are over. One light stays on at the end of the pier. A small change in a harbor scene gives the player a reason to stay.',
      sections: [
        [
          'A busy goodbye',
          'A red sail fills with wind. People crowd the quay, fireworks scatter across the sky and every window in town glows orange. Freeze the scene here and it works as a postcard. Let the player walk through it and a question comes up. Where should they look when the ship is gone?',
        ],
        [
          'Take the noise away',
          'Keep the camera still after the final burst. Let the crowd drift toward the tavern in twos and threes. The music ends at the door. Leave the slap of water against the posts and the sound of one loose rope. The player can hear how empty the pier has become before the last person leaves.',
        ],
        [
          'A light in the distance',
          'One lantern stays on. Walk to it and you find a stool facing out to sea. Sit down and, a few seconds later, a tiny light flashes twice from the ship. Stand up or walk away at any time. The boat leaves on schedule either way.',
        ],
        [
          'The second visit',
          'When the next ship sails, put the stool in the same place. This time, leave the lamp unlit and let the player light it. A player who remembers the answer from the water now has a small ritual of their own.',
        ],
      ],
    },
    pt: {
      title: 'O último navio',
      summary: 'Os fogos acabaram. Uma luz continua acesa na ponta do cais. Uma pequena mudança na cena do porto dá ao jogador um motivo para ficar.',
      sections: [
        [
          'Uma despedida agitada',
          'O vento estufa a vela vermelha. O cais está cheio, os fogos cobrem o céu e um brilho alaranjado sai de cada janela. Uma foto desse momento daria um cartão-postal. Quando o jogador pode andar pela cena, surge uma pergunta. Para onde ele vai olhar depois que o navio partir?',
        ],
        [
          'Aos poucos, o silêncio',
          'Mantenha a câmera parada após o último clarão. Deixe as pessoas saírem em pequenos grupos rumo à taverna. A música termina na porta. Ficam o som das ondas nos pilares e o de uma corda solta. Dá para ouvir o vazio do cais antes mesmo que a última pessoa vá embora.',
        ],
        [
          'Uma luz ao longe',
          'Só uma lanterna continua acesa. Ao lado dela há um banco de frente para o mar. Se o jogador se sentar, alguns segundos depois uma luzinha pisca duas vezes no navio. Ele pode se levantar ou ir embora a qualquer momento. O navio parte no horário de um jeito ou de outro.',
        ],
        [
          'De volta ao porto',
          'Na próxima partida, ponha o banco no mesmo lugar. Desta vez, deixe a lanterna apagada e permita que o jogador a acenda. Quem se lembrar da resposta que veio do mar agora tem um pequeno ritual só seu.',
        ],
      ],
    },
  },
  {
    slug: 'last-coin',
    cover: '/assets/images/platform-jump.webp',
    en: {
      title: 'One coin too many',
      summary: 'A row of coins promises a safe landing. What happens when the last one sits just beyond the edge?',
      sections: [
        [
          'A trail in the air',
          'Draw a jump between two grassy platforms. Place a coin at takeoff, two at the top of the arc and one over the landing. A player can read the jump before moving. They know where to start and how long to hold the button.',
        ],
        [
          'The missing step',
          'Move the last coin one tile to the right, over the pit. Someone following the trail will sail past safety. The next time you ask them to trust a trail of coins, they might stop at the edge and check the floor first.',
        ],
        [
          'Leave a choice',
          'Put the coin back on solid ground. Hang a different reward past the edge, just within reach of a second jump. Now watch a new player. Do they land, pause and turn around to line up the extra jump? That little pause tells you they found a choice.',
        ],
      ],
    },
    pt: {
      title: 'Uma moeda a mais',
      summary: 'Uma fileira de moedas indica onde pousar. E se a última ficar um pouco além da borda?',
      sections: [
        [
          'Uma trilha no ar',
          'Desenhe duas plataformas com grama. Ponha uma moeda no ponto de partida do salto, duas no alto do arco e uma sobre o local de pouso. Antes mesmo de se mover, o jogador já tem uma ideia de onde saltar e por quanto tempo segurar o botão.',
        ],
        [
          'Um passo em falso',
          'Desloque a última moeda uma casa para a direita, sobre o buraco. Quem seguir a trilha vai passar direto pela plataforma. Na próxima vez que encontrar moedas no ar, talvez pare na borda para conferir onde fica o chão.',
        ],
        [
          'Deixe a escolha com o jogador',
          'Devolva a moeda ao chão firme. Pendure outro prêmio além da borda, ao alcance de um segundo salto. Observe alguém jogando pela primeira vez. A pessoa pousa, para e volta um pouco para tomar impulso? Essa pausa é um sinal de que ela percebeu a escolha.',
        ],
      ],
    },
  },
  {
    slug: 'familiar-sound',
    cover: '/assets/images/guide-sound.webp',
    en: {
      title: 'A room you can hear',
      summary: 'A quiet hum from a workshop helps players find their way home after the lights go out.',
      sections: [
        [
          'Give the room a voice',
          'Start in a workshop where a generator hums under the music. Give it a tiny hiccup every few seconds. Each time the player comes back to fix a tool, they hear that same uneven pulse.',
        ],
        [
          'Turn off the lights',
          'On the third visit, cut the power in the corridor. The generator is still running behind a door. Let its hiccup slip through the silence. Listen at the next junction and the sound is a little louder on the left.',
        ],
        [
          'Play it on mute',
          'Repeat the trip with the volume off. Add a small light above the workshop door that flickers in time with the generator. Let a stripe of light spill under the door and across the corridor, all the way to the junction.',
        ],
      ],
    },
    pt: {
      title: 'O som de um lugar',
      summary: 'Quando a luz acaba, o ronco de um gerador ajuda o jogador a encontrar o caminho de volta à oficina.',
      sections: [
        [
          'Uma oficina com voz própria',
          'Comece em uma oficina. Ao fundo, por baixo da música, dá para ouvir o ronco do gerador. A cada poucos segundos ele engasga. Toda vez que o jogador volta para consertar uma ferramenta, ouve aquele mesmo ritmo irregular.',
        ],
        [
          'Apague as luzes',
          'Na terceira visita, corte a energia do corredor. O gerador continua ligado atrás de uma porta. Deixe o engasgo quebrar o silêncio. Na próxima bifurcação, o som fica um pouco mais alto à esquerda.',
        ],
        [
          'Jogue sem som',
          'Refaça o caminho com o volume no mínimo. Coloque uma luz sobre a porta da oficina e faça com que ela pisque no ritmo do gerador. Deixe uma faixa de luz escapar por baixo da porta e atravessar o corredor até a bifurcação.',
        ],
      ],
    },
  },
];

export function designStories(locale: string) {
  return stories.map(({ slug, cover, en, pt }) => ({
    slug,
    cover,
    kind: 'design' as const,
    href: '/stories/' + slug,
    ...(locale === 'pt-BR' ? pt : en),
  }));
}
