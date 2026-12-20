/**
 * The 40 fixture queries of ENHANCE-ARTICON §2.4: 30 English and 10 Bangla. Each query must return its expected
 * icon in the top 5. `scripts/search-review.ts` prints the top 5 of every query for Hisan's optional skim.
 * The Bangla taka query points at the money icons that exist today; `taka-sign` arrives with the Phase 5 pack.
 */
export interface SearchFixture {
  query: string;
  expect: string;
  lang: 'en' | 'bn';
}

export const SEARCH_FIXTURES: SearchFixture[] = [
  { query: 'notification', expect: 'bell', lang: 'en' },
  { query: 'delete', expect: 'trash', lang: 'en' },
  { query: 'magnifier', expect: 'search', lang: 'en' },
  { query: 'preferences', expect: 'settings', lang: 'en' },
  { query: 'email', expect: 'mail', lang: 'en' },
  { query: 'padlock', expect: 'lock', lang: 'en' },
  { query: 'sign in', expect: 'log-in', lang: 'en' },
  { query: 'mute notifications', expect: 'bell-off', lang: 'en' },
  { query: 'schedule', expect: 'calendar', lang: 'en' },
  { query: 'dashboard', expect: 'layout-dashboard', lang: 'en' },
  { query: 'invoice', expect: 'receipt', lang: 'en' },
  { query: 'cash', expect: 'banknote', lang: 'en' },
  { query: 'discount', expect: 'badge-percent', lang: 'en' },
  { query: 'wireless', expect: 'wifi', lang: 'en' },
  { query: 'location', expect: 'map-pin', lang: 'en' },
  { query: 'doctor', expect: 'stethoscope', lang: 'en' },
  { query: 'student', expect: 'graduation-cap', lang: 'en' },
  { query: 'password', expect: 'key', lang: 'en' },
  { query: 'robot', expect: 'bot', lang: 'en' },
  { query: 'launch', expect: 'rocket', lang: 'en' },
  { query: 'airplane', expect: 'plane', lang: 'en' },
  { query: 'photo', expect: 'image', lang: 'en' },
  { query: 'idea', expect: 'lightbulb', lang: 'en' },
  { query: 'dark mode', expect: 'moon', lang: 'en' },
  { query: 'game controller', expect: 'gamepad', lang: 'en' },
  { query: 'command line', expect: 'terminal', lang: 'en' },
  { query: 'medicine', expect: 'pill', lang: 'en' },
  { query: 'emergency', expect: 'ambulance', lang: 'en' },
  { query: 'refresh', expect: 'refresh-cw', lang: 'en' },
  { query: 'delivery', expect: 'truck', lang: 'en' },
  { query: 'ঘণ্টা', expect: 'bell', lang: 'bn' },
  { query: 'টাকা', expect: 'banknote', lang: 'bn' },
  { query: 'ঘর', expect: 'house', lang: 'bn' },
  { query: 'অনুসন্ধান', expect: 'search', lang: 'bn' },
  { query: 'ইমেইল', expect: 'mail', lang: 'bn' },
  { query: 'তালা', expect: 'lock', lang: 'bn' },
  { query: 'ডাউনলোড', expect: 'download', lang: 'bn' },
  { query: 'হাসপাতাল', expect: 'hospital', lang: 'bn' },
  { query: 'ফোন', expect: 'phone', lang: 'bn' },
  { query: 'বই', expect: 'book', lang: 'bn' },
];
