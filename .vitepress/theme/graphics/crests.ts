/**
 * Crests are line glyphs on a 24 by 24 grid. Iroha components are named after Japanese things, so each crest draws the
 * thing itself: Torii is a gate, Kura a storehouse, Norito a scroll, Musubi a knot.
 */
const petal = 'M12 11.2C9.7 8.8 9.4 5.6 10.7 3.4L12 4.6l1.3-1.2c1.3 2.2 1 5.4-1.3 7.8z'

export interface CrestStroke {
  d: string
  rotate?: number
}

const strokes = (...paths: string[]): CrestStroke[] => paths.map((d) => ({ d }))

export const CRESTS = {
  torii: strokes(
    'M3 5.4c3.4 1.3 14.6 1.3 18 0',
    'M5.2 10h13.6',
    'M7.8 6.6 7.2 20.4',
    'M16.2 6.6l.6 13.8',
    'M12 6.6V10',
  ),
  sumeragi: [0, 72, 144, 216, 288].map((rotate) => ({ d: petal, rotate })),
  kura: strokes('M2.8 10.4 12 4l9.2 6.4', 'M5 9.4V20h14V9.4', 'M9.4 20v-6.4h5.2V20', 'M12 13.6V20'),
  norito: strokes(
    'M8 4h10.4A1.6 1.6 0 0 1 20 5.6V8h-3.2',
    'M8 4a2 2 0 0 0-2 2v12a2 2 0 0 1-2 2h10.8a2 2 0 0 0 2-2V6a2 2 0 0 1 1.6-2',
    'M9.2 9h4.6M9.2 12.4h4.6M9.2 15.8h3',
  ),
  ivm: strokes('M12 3l7.8 4.5v9L12 21l-7.8-4.5v-9z', 'M8.8 9.4 12 15l3.2-5.6'),
  kagami: strokes(
    'M12 3.4a6.4 6.4 0 1 0 0 12.8 6.4 6.4 0 0 0 0-12.8z',
    'M12 16.2V21M9 21h6',
    'M9 8.4a4 4 0 0 1 2.4-1.9',
  ),
  kotodama: strokes('M4 5h16v11h-8.4L7 20v-4H4z', 'M9.6 8.4 7.6 10.6l2 2.2M14.4 8.4l2 2.2-2 2.2'),
  musubi: strokes(
    'M12 12C9 6.4 3.6 6.6 3.6 10.4S9 14.6 12 12z',
    'M12 12c3-5.6 8.4-5.4 8.4-1.6S15 14.6 12 12z',
    'M12 12l-4 7.4M12 12l4 7.4',
  ),
  client: strokes(
    'M8 3h8a1.6 1.6 0 0 1 1.6 1.6v14.8A1.6 1.6 0 0 1 16 21H8a1.6 1.6 0 0 1-1.6-1.6V4.6A1.6 1.6 0 0 1 8 3z',
    'M10.8 18h2.4',
  ),
  operator: strokes('M3.6 5h16.8v10.4H3.6z', 'M9 20h6M12 15.4V20', 'M7 8.4l2.4 1.9L7 12.2M11.4 12.2H15'),
  queue: strokes('M4 5.6h16v3.6H4z', 'M4 11.2h16v3.6H4z', 'M4 16.8h9.6v3.6H4z'),
  block: strokes('M12 3l7.8 4.5v9L12 21l-7.8-4.5v-9z', 'M12 12l7.8-4.5M12 12v9M12 12 4.2 7.5'),
  world: strokes('M12 4l9 4.8-9 4.8-9-4.8z', 'M3 12.8l9 4.8 9-4.8', 'M3 16.6l9 4.8 9-4.8'),
  events: strokes(
    'M12 12h.01',
    'M8.6 15.4a4.8 4.8 0 0 1 0-6.8M15.4 8.6a4.8 4.8 0 0 1 0 6.8',
    'M5.6 18.4a9 9 0 0 1 0-12.8M18.4 5.6a9 9 0 0 1 0 12.8',
  ),
  trigger: strokes('M13.2 3 5 13.8h6L10 21l8.6-11.4h-6z'),
  contract: strokes('M6 3h8.4L19 7.6V21H6z', 'M14 3v5h5', 'M9 12.4h7M9 16h4.6'),
  account: strokes('M12 4a3.8 3.8 0 1 0 0 7.6A3.8 3.8 0 0 0 12 4z', 'M4.6 20.4c.8-4 3.8-5.8 7.4-5.8s6.6 1.8 7.4 5.8'),
  key: strokes('M8 8.2a4.2 4.2 0 1 0 0 8.4 4.2 4.2 0 0 0 0-8.4z', 'M12.2 12.4H21v3.2M17.2 12.4v2.6'),
  asset: strokes('M12 3.6a8.4 8.4 0 1 0 0 16.8 8.4 8.4 0 0 0 0-16.8z', 'M12 7.6l4.4 4.4-4.4 4.4L7.6 12z'),
  shield: strokes('M12 3l7.6 2.8v5.4c0 4.8-3 8-7.6 9.8-4.6-1.8-7.6-5-7.6-9.8V5.8z', 'M8.8 12l2.3 2.3 4.2-4.4'),
  lock: strokes('M5.6 10.6h12.8V20H5.6z', 'M8.4 10.6V8a3.6 3.6 0 0 1 7.2 0v2.6', 'M12 14v2.6'),
  lanes: strokes('M3 5c6.6 0 7.4 7 12 7h6', 'M3 12h12', 'M3 19c6.6 0 7.4-7 12-7'),
  space: strokes(
    'M4 4h6.8v6.8H4zM13.2 4H20v6.8h-6.8zM4 13.2h6.8V20H4z',
    'M16.6 13.2a3.4 3.4 0 1 0 0 6.8 3.4 3.4 0 0 0 0-6.8z',
  ),
  parliament: strokes('M3 9.2 12 4l9 5.2z', 'M5.6 9.2v8M9.9 9.2v8M14.1 9.2v8M18.4 9.2v8', 'M3 20.4h18M4.2 17.2h15.6'),
  bridge: strokes(
    'M2 17h20',
    'M6 17V6.4M18 17V6.4',
    'M6 7.4c2.4 7 9.6 7 12 0',
    'M6 7.4C5 10.4 3.8 12 2 13M18 7.4c1 3 2.2 4.6 4 5.6',
    'M12 12.8V17',
  ),
  oracle: strokes(
    'M2.4 12S6 5.8 12 5.8 21.6 12 21.6 12 18 18.2 12 18.2 2.4 12 2.4 12z',
    'M12 9.3a2.7 2.7 0 1 0 0 5.4 2.7 2.7 0 0 0 0-5.4z',
  ),
  cloud: strokes('M7 18.6a4.2 4.2 0 0 1-.5-8.4 5.8 5.8 0 0 1 11.2 1.1A3.7 3.7 0 0 1 17.4 18.6z'),
  storage: strokes(
    'M4 7c0-1.7 3.6-3 8-3s8 1.3 8 3-3.6 3-8 3-8-1.3-8-3z',
    'M4 7v5c0 1.7 3.6 3 8 3s8-1.3 8-3V7',
    'M4 12v5c0 1.7 3.6 3 8 3s8-1.3 8-3v-5',
  ),
  relay: strokes(
    'M12 10.2a1.8 1.8 0 1 0 0 3.6 1.8 1.8 0 0 0 0-3.6z',
    'M12 6.6a5.4 5.4 0 0 1 5.4 5.4M12 17.4A5.4 5.4 0 0 1 6.6 12',
    'M12 3a9 9 0 0 0-9 9M21 12a9 9 0 0 1-9 9',
  ),
  proof: strokes('M12 3l7.8 4.5v9L12 21l-7.8-4.5v-9z', 'M8.6 12.2l2.4 2.4 4.6-4.9'),
  network: strokes(
    'M12 3.4a8.6 8.6 0 1 0 0 17.2 8.6 8.6 0 0 0 0-17.2z',
    'M3.4 12h17.2',
    'M12 3.4c2.6 2.4 3.8 5.2 3.8 8.6s-1.2 6.2-3.8 8.6c-2.6-2.4-3.8-5.2-3.8-8.6s1.2-6.2 3.8-8.6z',
  ),
  clock: strokes('M12 3.6a8.4 8.4 0 1 0 0 16.8 8.4 8.4 0 0 0 0-16.8z', 'M12 7.4V12l3.2 2'),
  bank: strokes('M4 20V8.6L12 4l8 4.6V20z', 'M4 20h16', 'M9 12h6M9 15.6h6'),
} satisfies Record<string, CrestStroke[]>

export type CrestName = keyof typeof CRESTS
