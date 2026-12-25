import { mix, P, type RGB } from './palette'

// Every section shows the same M stars in a new arrangement, plus the pairs to join.
export const M = 180
export const FREE = 90 // stars visitors can join up in the drawing section

type Star = { p: RGB; s: number; c: RGB }
export type Link = [number, number]
export type Stop = {
  pos: Float32Array
  size: Float32Array
  col: Float32Array
  lines: Link[]
  sky: string // page background
  glow: string // soft light behind the stars
  side: -1 | 0 | 1 // which half of a wide screen the shape sits on
  y?: number
  whole?: boolean // stretched over the full window
}

// Seeded, so the sky is identical on every visit.
let seed = 11
export const rand = () => {
  seed = (seed + 0x6d2b79f5) | 0
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296
}
export const gauss = () => Math.sqrt(-2 * Math.log(1 - rand())) * Math.cos(6.2832 * rand())

function make(stars: Star[], lines: Link[]) {
  const s = { pos: new Float32Array(M * 3), size: new Float32Array(M), col: new Float32Array(M * 3), lines }
  for (let i = 0; i < M; i++) {
    // Spare stars drift back into the distance.
    const st = stars[i] ?? { p: [(rand() - 0.5) * 16, (rand() - 0.5) * 9, -3 - rand() * 4], s: 0.45, c: P.mist }
    s.pos.set(st.p, i * 3)
    s.size[i] = st.s
    s.col.set(st.c, i * 3)
  }
  return s
}

const dist = (a: Star, b: Star) => Math.hypot(a.p[0] - b.p[0], a.p[1] - b.p[1], a.p[2] - b.p[2])

// Minimum spanning tree: the shortest set of links that reaches every star in a group.
function tree(stars: Star[], from: number, n: number) {
  const inside = [from]
  const out = Array.from({ length: n - 1 }, (_, i) => from + 1 + i)
  const links: Link[] = []
  while (out.length) {
    let best = { d: Infinity, a: 0, b: 0, k: 0 }
    for (const a of inside)
      out.forEach((b, k) => {
        const d = dist(stars[a], stars[b])
        if (d < best.d) best = { d, a, b, k }
      })
    links.push([best.a, best.b])
    inside.push(best.b)
    out.splice(best.k, 1)
  }
  return links
}

function orion() {
  // Approximate right ascension and declination in degrees, then brightness.
  const sky: [number, number, number, RGB?][] = [
    [88.8, 7.4, 2.5, P.rose], [81.3, 6.3, 1.7], [83, -0.3, 1.6], [84.05, -1.2, 1.8], [85.2, -1.9, 1.7], [86.9, -9.7, 1.6],
    [78.6, -8.2, 2.6, P.mist], [83.8, 9.9, 1.2], [72.5, 7, 1.2], [72.7, 8.9, 0.9], [72.8, 5.6, 1], [73.6, 2.4, 1],
    [73.7, 10.2, 0.9], [90.6, 9.6, 1], [93, 14.2, 1], [91.9, 14.8, 0.9], [88.6, 20.3, 0.9], [91, 20.1, 0.9],
  ]
  const stars = sky.map(([ra, dec, s, c]): Star => ({ p: [-(ra - 82.5) * 0.17, (dec - 4.5) * 0.17, gauss() * 0.25], s: s * 1.15, c: c ?? P.ivory }))
  return make(stars, [
    [7, 0], [7, 1], [0, 1], [0, 4], [1, 2], [2, 3], [3, 4], [4, 5], [2, 6], [5, 6],
    [1, 8], [12, 9], [9, 8], [8, 10], [10, 11], [0, 13], [13, 14], [14, 15], [14, 17], [15, 16],
  ])
}

function clusters() {
  const colors = [P.champagne, P.mist, P.sage, P.rose, P.lavender, P.ivory]
  const stars: Star[] = []
  const lines: Link[] = []
  colors.forEach((c, k) => {
    const a = (k / 6) * 6.2832 + 0.4
    const start = stars.length
    for (let j = 0; j < 26; j++)
      stars.push({ p: [Math.cos(a) * 1.75 + gauss() * 0.3, Math.sin(a) * 1.65 + gauss() * 0.3, gauss() * 0.4], s: j ? 0.6 + rand() * 0.5 : 1.7, c })
    lines.push(...tree(stars, start, 26))
  })
  return make(stars, lines)
}

function decline() {
  // Level, then losing 11% a year from the turning point.
  const y = (i: number) => (i < 8 ? 1.15 : 1.15 - 2.9 * (1 - 0.89 ** (i - 7)))
  const stars = Array.from({ length: 14 }, (_, i): Star => ({ p: [(i - 6.5) * 0.38, y(i), 0], s: i === 7 ? 2.4 : 1.35, c: i < 8 ? P.mist : P.rose }))
  while (stars.length < 170) {
    const u = rand() * 13
    const i = Math.floor(u)
    stars.push({ p: [(u - 6.5) * 0.38, mix(y(i), y(i + 1), u - i) + gauss() * 0.33, gauss() * 0.4], s: 0.42, c: u < 7 ? P.mist : P.rose })
  }
  return make(stars, Array.from({ length: 13 }, (_, i): Link => [i, i + 1]))
}

function monitors() {
  const stars: Star[] = []
  const lines: Link[] = []
  for (let r = 0; r < 9; r++)
    for (let j = 0; j < 20; j++) {
      const u = j / 19
      const winter = Math.cos(u * 12.566)
      if (j) lines.push([stars.length - 1, stars.length])
      stars.push({
        p: [(u - 0.5) * 5, winter * (0.24 + 0.03 * ((r * 5) % 9)) + (r - 4) * 0.36, (4 - r) * 0.2],
        s: winter > 0.6 ? 1.05 : 0.6,
        c: winter > 0.6 ? P.champagne : winter > -0.3 ? P.ivory : P.mist,
      })
    }
  return make(stars, lines)
}

function students() {
  const stars: Star[] = []
  for (let i = 0; i < 146; i++) {
    const row = Math.floor(i / 16) - 4.5
    stars.push({ p: [((i % 16) - 7.5) * 0.32 + gauss() * 0.12, -0.8 + row * 0.2 + gauss() * 0.06, -row * 0.2], s: 0.7, c: [P.lavender, P.mist, P.rose][i % 3] })
  }
  const lines = tree(stars, 0, 146)
  for (let i = 0; i < 14; i++) stars.push({ p: [(i - 6.5) * 0.37 + gauss() * 0.07, 0.75 + rand() * 0.95, gauss() * 0.4], s: 1.9, c: P.champagne })
  return make(stars, lines)
}

function diamond() {
  // A baseball field seen from above: four bases, the mound, foul lines and the outfield fence.
  const home: RGB = [0, -1.9, 0]
  const at = (r: number, deg: number): RGB => [home[0] + r * Math.cos(deg / 57.2958), home[1] + r * Math.sin(deg / 57.2958), 0]
  const stars: Star[] = [
    { p: home, s: 2.4, c: P.champagne },
    { p: at(1.7, 45), s: 1.9, c: P.ivory },
    { p: at(1.7 * Math.SQRT2, 90), s: 1.9, c: P.ivory },
    { p: at(1.7, 135), s: 1.9, c: P.ivory },
    { p: at(1.15, 90), s: 1.3, c: P.rose },
  ]
  const lines: Link[] = [[0, 1], [1, 2], [2, 3], [3, 0]]
  const fence = stars.length
  for (let i = 0; i < 13; i++) {
    stars.push({ p: at(3.9, 45 + i * 7.5), s: 1.1, c: P.sage })
    if (i) lines.push([fence + i - 1, fence + i])
  }
  lines.push([1, fence], [3, fence + 12])
  while (stars.length < 130) stars.push({ p: at(3.8 * Math.sqrt(rand()), 45 + rand() * 90), s: 0.4, c: P.sage })
  return make(stars, lines)
}

function chain() {
  // Each column is a choice of next words. One path through them is the generated sentence.
  const picks = [1, 2, 0, 1, 3, 2, 1]
  const stars: Star[] = []
  const lines: Link[] = []
  picks.forEach((pick, col) => {
    for (let r = 0; r < 4; r++)
      stars.push({ p: [(col - 3) * 0.82 + gauss() * 0.06, (1.5 - r) * 0.95 + gauss() * 0.13, gauss() * 0.2], s: r === pick ? 2.1 : 0.8, c: r === pick ? P.champagne : P.lavender })
    if (!col) return
    const from = (col - 1) * 4 + picks[col - 1]
    for (let r = 0; r < 4; r++) lines.push([from, col * 4 + r])
  })
  return make(stars, lines)
}

function hello() {
  const strokes: Record<string, [number, number][][]> = {
    h: [[[0, 2], [0, 1], [0, 0]], [[0, 0.95], [0.4, 1.15], [0.75, 0.85], [0.75, 0]]],
    e: [[[0, 0.58], [0.78, 0.62], [0.62, 1.05], [0.25, 1.08], [0, 0.58], [0.2, 0.05], [0.72, 0.12]]],
    l: [[[0, 2], [0, 1.05], [0, 0]]],
    o: [[[0.1, 0.25], [0, 0.72], [0.35, 1.12], [0.75, 0.88], [0.78, 0.35], [0.42, 0], [0.1, 0.25]]],
  }
  const word: [string, number, RGB][] = [['h', 0, P.champagne], ['e', 1.15, P.mist], ['l', 2.35, P.sage], ['l', 2.85, P.lavender], ['o', 3.35, P.rose]]
  const stars: Star[] = []
  const lines: Link[] = []
  for (const [ch, x, c] of word)
    for (const path of strokes[ch])
      path.forEach(([a, b], i) => {
        if (i) lines.push([stars.length - 1, stars.length])
        stars.push({ p: [(x + a - 2.05) * 1.25, (b - 1) * 1.25, 0], s: 1.35, c })
      })
  return make(stars, lines)
}

function open() {
  // Evenly spread in unit space. The sky stretches these to fit the window.
  const stars: Star[] = []
  const colors = Object.values(P)
  while (stars.length < FREE) {
    let best: RGB = [0, 0, 0]
    let far = -1
    for (let k = 0; k < 14; k++) {
      const p: RGB = [rand() * 2 - 1, rand() * 2 - 1, 0]
      const d = Math.min(9, ...stars.map((s) => Math.hypot((s.p[0] - p[0]) * 1.6, s.p[1] - p[1])))
      if (d > far) [far, best] = [d, p]
    }
    stars.push({ p: best, s: 0.8 + rand() ** 3 * 1.6, c: colors[Math.floor(rand() * 6)] })
  }
  return make(stars, [])
}

// One per section, in page order. Change `sky` and `glow` to recolor a section.
export const makeStops = (): Stop[] => [
  { ...orion(), sky: '#171b2a', glow: '#2b3149', side: 1 }, // opening
  { ...clusters(), sky: '#18232a', glow: '#29393f', side: -1 }, // IndiaMART
  { ...decline(), sky: '#231c28', glow: '#3a2d3b', side: 1 }, // Tesla
  { ...monitors(), sky: '#1a2130', glow: '#2c384b', side: -1 }, // air quality
  { ...students(), sky: '#201d2f', glow: '#363149', side: 1 }, // students
  { ...make([], []), sky: '#141a27', glow: '#242c3f', side: 0 }, // exoplanets
  { ...diamond(), sky: '#1a2529', glow: '#2c3e3f', side: 1 }, // baseball
  { ...chain(), sky: '#1f1d30', glow: '#35324c', side: -1 }, // text generator
  { ...make([], []), sky: '#19242a', glow: '#2a3a3e', side: 0 }, // skills
  { ...make([], []), sky: '#231d28', glow: '#392e3b', side: 0 }, // education
  { ...make([], []), sky: '#211d2b', glow: '#352f42', side: 0 }, // Galton board
  { ...open(), sky: '#171f2a', glow: '#27353f', side: 0, whole: true }, // drawing
  { ...hello(), sky: '#1e1c2c', glow: '#383047', side: 0, y: 0.75 }, // contact
]
