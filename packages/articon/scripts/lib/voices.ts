/** Plain-language description of each synthesised voice (from the Voice type comments), for reports and the listening sheet. */
import type { Voice } from '../../src/core/types';
export const VOICE_INFO: Record<Voice, string> = {
  tick: 'Small metallic tick (settings, keys, toggles)',
  glass: 'Bright glass tick (confirmation details)',
  metal: 'Ringing, bell-like tone',
  wood: 'Dry wooden knock',
  rubber: 'Soft rubber contact or thump',
  paper: 'Paper flutter or page turn',
  air: 'Soft rush of air (glide, upload)',
  digital: 'Restrained electronic tones for system states',
  click: 'Mechanical switch click',
  thud: 'Low, weighty impact',
  pop: 'Soft bubble pop',
  drop: 'Water droplet blip',
  crackle: 'Flame crackle',
  spark: 'Electric spark',
  engine: 'Low motor hum',
  pluck: 'Plucked string',
  scratch: 'Pen or pencil on paper',
};
