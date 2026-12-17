// Public listings only. The member calendar requires sign-in. Use the
// organizer's calendar dates so visitors see the same dates as the listing.
type PublicEvent = {
  title: string;
  href: string;
  start: string;
  end?: string;
  location: 'online' | 'worldwide' | 'tulsa' | 'winnipeg';
};

const schedule: PublicEvent[] = [
  {
    title: 'Global Coding Dojo',
    href: 'https://globalcodingdojo.org/',
    start: '2027-01-13',
    location: 'online',
  },
  {
    title: 'Tulsa Game Devs Meetup',
    href: 'https://www.meetup.com/tulsa-game-developers/events/317444777/',
    start: '2027-01-14',
    location: 'tulsa',
  },
  {
    title: 'Global Game Jam',
    href: 'https://globalgamejam.org/',
    start: '2027-01-25',
    end: '2027-01-31',
    location: 'worldwide',
  },
  {
    title: 'WPG GameDev Meetup',
    href: 'https://www.pegjam.com/events/wpg-gamedev-meetup-150',
    start: '2027-01-26',
    location: 'winnipeg',
  },
  {
    title: 'Global Coding Dojo',
    href: 'https://globalcodingdojo.org/',
    start: '2027-02-10',
    location: 'online',
  },
];

export function upcomingEvents(now: Date) {
  const today = now.toISOString().slice(0, 10);
  return schedule
    .filter((event) => (event.end ?? event.start) >= today)
    .sort((a, b) => a.start.localeCompare(b.start))
    .slice(0, 3);
}
