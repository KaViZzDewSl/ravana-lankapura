// The phone buttons: white discs painted with a dry brush, black shapes on them. The painted discs are the pictures p/ui-*.webp.
const f = d => `<svg viewBox="0 0 48 48" aria-hidden="true">${d}</svg>`, p = d => `<path d="${d}"/>`, st = (d, w = 5) => `<path class="l" stroke-width="${w}" d="${d}"/>`;
export const PAD = {
  atk: f(p('M42 5l-4 11L19 33l-5-4L33 10z') + p('M9 27l12 12-3 3-5-3-6 6-4-4 6-6-3-5z') + st('M9 13c5-4 10-6 16-6', 2.4) + st('M41 24c0 6-3 11-7 15', 2.4)),
  hv: f(p('M11 20c0-3 4-4 5-1 0-4 6-5 7-1 1-3 6-3 7 1 2-3 6-1 6 2v9c0 7-5 12-12 12h-3C15 42 11 37 11 31z') + st('M17 22v5M24 21v6M31 22v5', 1.6).replace('class="l"', 'class="l k"') + st('M24 12V5M13 14L9 7M35 14l4-7M41 23l5-2M7 23l-5-2', 3)),
  parry: f('<path fill-rule="evenodd" d="M24 4l16 5v13c0 11-7 18-16 22C15 40 8 33 8 22V9zM24 9L13 12.500V22c0 8 5 13 11 16z"/>'),
  eye: f(p('M24 7c9 0 16 7 19 11-3 4-10 11-19 11S8 22 5 18C8 14 15 7 24 7zM24 12a6 6 0 1 0 0 12 6 6 0 0 0 0-12z') + st('M19 33l-5 11M29 33l5 11', 3.4)),
  fist: f(p('M15 20h18c3 0 4 2 4 4v7c0 6-5 10-13 10S11 37 11 31v-7c0-2 1-4 4-4z') + st('M17 15V5M24 14V3M31 15V5M5 45h38', 3.2)),
  jump: f('<circle cx="28" cy="8" r="4.600"/>' + st('M27 15l-5 11 8 6-3 9M22 26l-9 1-5 8M26 17l9 4 5-7M25 17l-9-2-4 5') + st('M14 44h20', 2.4)),
  roll: f('<circle cx="31" cy="15" r="4.600"/>' + st('M29 21c-7-3-14 1-14 8M15 29l9 3-3 9M28 22l6 7M24 32l10 2') + st('M4 18h9M2 25h7M4 32h6', 2.6)),
  sup: f(p('M24 13a11 11 0 1 1 0 22 11 11 0 0 1 0-22z') + st('M24 3v6M24 39v6M3 24h6M39 24h6M9 9l4 4M35 35l4 4M39 9l-4 4M13 35l-4 4', 3.4)),
  act: f(p('M14 26V13c0-3 4.500-3 4.500 0V8c0-3 5-3 5 0v-1c0-3 5-3 5 0v3c0-3 5-3 5 0v16c0 10-5 16-12 16-6 0-9-3-12-9L6 25c-2-4 3-6 5-3z')),
};
