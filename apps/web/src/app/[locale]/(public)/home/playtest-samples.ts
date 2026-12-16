import type { openPlaytests } from './content';

// Only imported by the development preview. Sample projects never accept registrations.
export function sampleGames(now: number, locale: string): ReturnType<typeof openPlaytests> {
  const pt = locale === 'pt-BR';
  const day = 86_400_000;
  return [
    {
      title: 'Rooftop Rush',
      project: 'rush',
      art: 'guide-jump',
      name: pt ? 'Teste de movimento' : 'Movement playtest',
      summary: pt
        ? 'Salte entre telhados e conte em quais saltos faltou tempo para reagir.'
        : 'Race across the rooftops and tell us which jumps give you too little time to react.',
    },
    {
      title: 'Isle of Echoes',
      project: 'echoes',
      art: 'guide-landmarks',
      name: pt ? 'Primeiras impressões' : 'First impressions',
      summary: pt ? 'Procure o templo escondido sem mapa. Onde você perdeu o caminho?' : 'Find the hidden temple without a map. Where did you lose the trail?',
    },
    {
      title: 'Crystal Circuit',
      project: 'circuit',
      art: 'pathfinding',
      name: pt ? 'Teste de dificuldade' : 'Puzzle difficulty',
      summary: pt
        ? 'Guie o robô pelo labirinto e indique o primeiro enigma que parecia difícil demais.'
        : 'Guide a robot through the maze and flag the first puzzle that feels too hard.',
    },
  ].map(({ art, ...game }, i) => ({
    ...game,
    cover: '/assets/images/' + art + '.webp',
    start: (Math.floor(now / day) + i + 1) * day + 16 * 3_600_000,
    live: false,
    href: '/testing-lab',
  }));
}
