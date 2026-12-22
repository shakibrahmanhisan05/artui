// The /draw dares (PRESS-IT.md §6.3): "Draw a {word}. Badly." Simple icons a person can sketch in a few lines. Each is
// checked by `pnpm draw:dares` (qa/draw/dares.ts): its rough sketch in qa/draw/dare-sketches.ts, as drawn and with three
// wobbles, must put this icon in the matcher's top 12 (all 40 sit in the top 5 today, most at #1).
// `word` is what the dare says; `an` picks "an" before it. `/draw?dare=rocket` opens with that dare (name or word).
export interface Dare { name: string; word: string; an?: true }
export const DARES: Dare[] = [
  { name: 'fish', word: 'fish' },
  { name: 'rocket', word: 'rocket' },
  { name: 'house', word: 'house' },
  { name: 'ghost', word: 'ghost' },
  { name: 'heart', word: 'heart' },
  { name: 'star', word: 'star' },
  { name: 'sun', word: 'sun' },
  { name: 'cloud', word: 'cloud' },
  { name: 'coffee', word: 'cup of coffee' },
  { name: 'key', word: 'key' },
  { name: 'leaf', word: 'leaf' },
  { name: 'eye', word: 'eye', an: true },
  { name: 'crown', word: 'crown' },
  { name: 'flame', word: 'flame' },
  { name: 'droplet', word: 'raindrop' },
  { name: 'zap', word: 'lightning bolt' },
  { name: 'mountain', word: 'mountain' },
  { name: 'tree-palm', word: 'palm tree' },
  { name: 'flag', word: 'flag' },
  { name: 'gift', word: 'present' },
  { name: 'cake', word: 'birthday cake' },
  { name: 'pizza', word: 'slice of pizza' },
  { name: 'ice-cream-cone', word: 'ice cream cone', an: true },
  { name: 'bone', word: 'bone' },
  { name: 'skull', word: 'skull' },
  { name: 'eighth-note', word: 'music note' },
  { name: 'lightbulb', word: 'light bulb' },
  { name: 'plane', word: 'plane' },
  { name: 'car', word: 'car' },
  { name: 'ship', word: 'boat' },
  { name: 'hammer', word: 'hammer' },
  { name: 'hourglass', word: 'hourglass', an: true },
  { name: 'cup-soda', word: 'fizzy drink' },
  { name: 'pencil', word: 'pencil' },
  { name: 'gamepad', word: 'game controller' },
  { name: 'pill', word: 'pill' },
  { name: 'soup', word: 'bowl of soup' },
  { name: 'graduation-cap', word: 'graduation cap' },
  { name: 'shirt', word: 'T-shirt' },
  { name: 'clock', word: 'clock' },
];

/** The dare for `?dare=`: an icon name or a dare word ("rocket", "palm-tree", "palm tree"). */
export function findDare(q: string | null | undefined): Dare | undefined {
  const k = (q ?? '').trim().toLowerCase().replace(/[\s_]+/g, '-');
  return k ? DARES.find((d) => d.name === k || d.word.toLowerCase().replace(/\s+/g, '-') === k) : undefined;
}
