export type RGB = [number, number, number]

export const hex = {
  champagne: '#dcbd84',
  rose: '#d4959f',
  mist: '#88abd8',
  sage: '#8cbda2',
  lavender: '#a893d8',
  ivory: '#ece5d8',
}

export const toRGB = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255) as RGB

export const P = Object.fromEntries(Object.entries(hex).map(([k, v]) => [k, toRGB(v)])) as Record<keyof typeof hex, RGB>

export const reducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches
export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v))
export const mix = (a: number, b: number, t: number) => a + (b - a) * t
