// Level data for Echo Isles — Spot the Difference.
// One panel is 600 x 440. Every difference has an id (the scene painter uses it to
// change the right panel), a click target (x, y, r) and a short label for the recap.
// Six hand-drawn scenes, five differences each, timers that tighten as you go.
export const PANEL_W = 600;
export const PANEL_H = 440;

export const LEVELS = [
  {
    id: 'garden',
    name: 'Sunny Garden',
    sub: 'A quiet morning among the flowers',
    seconds: 90,
    diffs: [
      { id: 'apple', x: 150, y: 196, r: 26, label: 'the missing apple' },
      { id: 'butterfly', x: 432, y: 150, r: 26, label: 'the butterfly’s wings' },
      { id: 'flower', x: 252, y: 384, r: 24, label: 'the missing tulip' },
      { id: 'duck', x: 498, y: 362, r: 28, label: 'the missing duck' },
      { id: 'cloud', x: 88, y: 62, r: 30, label: 'the missing cloud' },
    ],
  },
  {
    id: 'beach',
    name: 'Beach Sunset',
    sub: 'Golden hour by the sea',
    seconds: 90,
    diffs: [
      { id: 'starfish', x: 520, y: 392, r: 26, label: 'the missing starfish' },
      { id: 'sail', x: 428, y: 148, r: 26, label: 'the boat’s sail' },
      { id: 'gull', x: 182, y: 72, r: 26, label: 'the missing seagull' },
      { id: 'claw', x: 302, y: 372, r: 24, label: 'the crab’s claw' },
      { id: 'stripe', x: 322, y: 178, r: 26, label: 'the umbrella stripe' },
    ],
  },
  {
    id: 'kitchen',
    name: 'Cozy Kitchen',
    sub: 'Tea is on, the cat is asleep',
    seconds: 85,
    diffs: [
      { id: 'clock', x: 482, y: 92, r: 26, label: 'the clock’s hands' },
      { id: 'apple', x: 202, y: 302, r: 24, label: 'the missing apple' },
      { id: 'leaf', x: 92, y: 322, r: 24, label: 'the missing leaf' },
      { id: 'steam', x: 308, y: 236, r: 26, label: 'the kettle’s steam' },
      { id: 'jar', x: 452, y: 202, r: 24, label: 'the jam jar’s colour' },
    ],
  },
  {
    id: 'space',
    name: 'Starlight Space',
    sub: 'Drifting far above the world',
    seconds: 85,
    diffs: [
      { id: 'ring', x: 360, y: 147, r: 26, label: 'the planet’s ring' },
      { id: 'flag', x: 202, y: 282, r: 26, label: 'the astronaut’s flag' },
      { id: 'star', x: 92, y: 82, r: 24, label: 'the missing star' },
      { id: 'comet', x: 520, y: 222, r: 28, label: 'the comet’s tail' },
      { id: 'antenna', x: 500, y: 310, r: 24, label: 'the alien’s antenna' },
    ],
  },
  {
    id: 'winter',
    name: 'Winter Forest',
    sub: 'Snow hushes the pines',
    seconds: 80,
    diffs: [
      { id: 'button', x: 202, y: 302, r: 24, label: 'the snowman’s button' },
      { id: 'lantern', x: 452, y: 202, r: 26, label: 'the lantern’s glow' },
      { id: 'owl', x: 122, y: 122, r: 26, label: 'the missing owl' },
      { id: 'smoke', x: 352, y: 112, r: 26, label: 'the chimney smoke' },
      { id: 'antler', x: 468, y: 268, r: 24, label: 'the deer’s antler' },
    ],
  },
  {
    id: 'reef',
    name: 'Underwater Reef',
    sub: 'Down where the light turns blue',
    seconds: 80,
    diffs: [
      { id: 'fish', x: 202, y: 152, r: 26, label: 'the pink fish' },
      { id: 'chest', x: 452, y: 362, r: 28, label: 'the treasure chest' },
      { id: 'arm', x: 302, y: 252, r: 26, label: 'the octopus’s arm' },
      { id: 'turtle', x: 522, y: 142, r: 28, label: 'the missing turtle' },
      { id: 'bubbles', x: 152, y: 302, r: 24, label: 'the missing bubbles' },
    ],
  },
];

export const FOUND_POINTS = 100;
export const WRONG_PENALTY = 20;
export const HINT_COST = 15;
export const HINTS_PER_LEVEL = 3;
export const MAX_STRIKES = 3;
export const CLEAR_BONUS_PER_SECOND = 5;
