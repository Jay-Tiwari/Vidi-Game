const DISPLAY_NAMES = {
  'stop-at-10': 'THE PERFECT 10',
  'target-tap': 'CATCH THE CHERRY',
  'memory-challenge': 'SWEET MEMORY',
  'reaction-master': 'SUGAR RUSH',
  'cup-shuffle': 'FIND THE SWEET',
  'lucky-number': 'LUCKY SPRINKLE',
};

export function getDisplayGameName(slug, fallbackName = '') {
  return DISPLAY_NAMES[slug] || fallbackName;
}
