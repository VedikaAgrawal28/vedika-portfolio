import {
  BufferAttribute, BufferGeometry, CustomBlending, DoubleSide, Float32BufferAttribute, InstancedBufferAttribute,
  InstancedBufferGeometry, LineSegments, Mesh, OneFactor, PerspectiveCamera, Points, Scene, ShaderMaterial,
  Vector2, Vector3, Vector4, WebGLRenderer, type Object3D,
} from 'three'
import { FREE, gauss, M, makeStops, rand, type Link, type Stop } from './constellations'
import { clamp, mix, P, reducedMotion, toRGB, type RGB } from './palette'
import { gridShader, lineShader, starShader } from './shaders'

export type Drawing = { lines: number; started: boolean }
export type Sky = { auto(): void; lift(): void; wipe(): void; destroy(): void }

const MAX_LINES = 320
const ease = (t: number) => t * t * (3 - 2 * t)

/** Draws the sky into `host` and links it to the [data-stop] sections on the page. */
export function createSky(host: HTMLElement, onDrawing: (d: Drawing) => void): Sky {
  const calm = reducedMotion()
  const stops = makeStops()
  const LAST = stops.length - 1
  const DRAW = stops.findIndex((s) => s.whole)
  const unit = stops[DRAW].pos.slice()
  const root = document.documentElement
  const quit = new AbortController()
  const on = { signal: quit.signal, passive: true }

  const canvas = host.appendChild(document.createElement('canvas'))
  let gl: WebGLRenderer | null = null
  try {
    gl = new WebGLRenderer({ canvas, alpha: true, antialias: true })
  } catch {
    // No WebGL: the same scene is drawn on a plain 2D canvas further down.
  }
  let flat: CanvasRenderingContext2D | null = null
  if (!gl) {
    const spare = document.createElement('canvas')
    canvas.replaceWith(spare)
    flat = spare.getContext('2d')
  }

  /* scene */
  const scene = new Scene()
  const camera = new PerspectiveCamera(45, 1, 0.1, 80)
  camera.position.z = 8
  const shared = {
    uCursor: { value: new Vector2(9, 9) },
    uLens: { value: 0 },
    uAspect: { value: 1 },
    uTime: { value: 0 },
    uPx: { value: 1 },
    uWave: { value: new Vector4(0, 0, 9, 0) },
    uRes: { value: new Vector2(1, 1) },
  }
  const light = {
    transparent: true, depthTest: false, depthWrite: false, blending: CustomBlending,
    blendSrc: OneFactor, blendDst: OneFactor, blendSrcAlpha: OneFactor, blendDstAlpha: OneFactor,
  } as const
  const add = <T extends Object3D>(o: T) => {
    o.frustumCulled = false
    scene.add(o)
    return o
  }
  const starBuffer = (n: number) => {
    const a = { position: new BufferAttribute(new Float32Array(n * 3), 3), aCol: new BufferAttribute(new Float32Array(n * 3), 3), aSize: new BufferAttribute(new Float32Array(n), 1) }
    const g = new BufferGeometry()
    Object.entries(a).forEach(([k, v]) => g.setAttribute(k, v))
    return { g, a }
  }
  const starMaterial = new ShaderMaterial({ ...light, ...starShader, uniforms: { ...shared } })

  // Distant stars. Half of them gather along a diagonal band, like the Milky Way.
  const nField = innerWidth < 860 ? 1300 : 2600
  const far = starBuffer(nField)
  for (let i = 0; i < nField; i++) {
    const x = (rand() - 0.5) * 46
    const y = i % 2 ? x * 0.32 + 3 + gauss() * 2.4 : (rand() - 0.5) * 26
    const dim = 0.22 + rand() ** 3 * 0.6
    const c = [P.mist, P.ivory, P.champagne, P.lavender][Math.floor(rand() * 4)]
    far.a.position.setXYZ(i, x, y, -9 - rand() * 12)
    far.a.aCol.setXYZ(i, c[0] * dim, c[1] * dim, c[2] * dim)
    far.a.aSize.setX(i, 0.4 + rand() ** 4)
  }
  const field = add(new Points(far.g, starMaterial))
  const near = starBuffer(M)
  add(new Points(near.g, starMaterial))

  // Lines are thin ribbons cut into 28 pieces so gravity can curve them.
  const lineGeometry = new InstancedBufferGeometry()
  const corners: number[] = []
  const faces: number[] = []
  for (let i = 0; i <= 28; i++) {
    corners.push(i / 28, -1, 0, i / 28, 1, 0)
    const a = i * 2
    if (i < 28) faces.push(a, a + 1, a + 2, a + 1, a + 3, a + 2)
  }
  lineGeometry.setAttribute('position', new Float32BufferAttribute(corners, 3))
  lineGeometry.setIndex(faces)
  const triple = () => new InstancedBufferAttribute(new Float32Array(MAX_LINES * 3), 3)
  const line = { aA: triple(), aB: triple(), aCA: triple(), aCB: triple(), aDraw: new InstancedBufferAttribute(new Float32Array(MAX_LINES), 1) }
  Object.entries(line).forEach(([k, v]) => lineGeometry.setAttribute(k, v))
  const lineMaterial = new ShaderMaterial({ ...light, ...lineShader, side: DoubleSide, uniforms: { ...shared } })
  add(new Mesh(lineGeometry, lineMaterial))

  // Spacetime: a flat grid that sags under the cursor's mass.
  const mesh: number[] = []
  for (let x = -16; x <= 16; x += 0.8) for (let z = -20; z < 5; z += 0.25) mesh.push(x, 0, z, x, 0, z + 0.25)
  for (let z = -20; z <= 5; z += 0.8) for (let x = -16; x < 16; x += 0.25) mesh.push(x, 0, z, x + 0.25, 0, z)
  const gridGeometry = new BufferGeometry().setAttribute('position', new Float32BufferAttribute(mesh, 3))
  const mass = new Vector3(0, -3, 0)
  const gridMaterial = new ShaderMaterial({
    ...light, ...gridShader,
    uniforms: { ...shared, uMass: { value: mass }, uTint: { value: new Vector3(...P.mist) }, uBase: { value: innerWidth < 860 ? 0.045 : 0.085 } },
  })
  add(new LineSegments(gridGeometry, gridMaterial)).position.y = -2.5

  /* page state */
  const sections = [...document.querySelectorAll<HTMLElement>('[data-stop]')]
  const faders = sections.map((s) => [...s.querySelectorAll<HTMLElement>('[data-fade]')])
  const passed = stops.map(() => 0)
  const cur = { x: 0.4, y: 0.1, tx: 0.4, ty: 0.1, on: 0, power: 0 }
  let W = 1, H = 1, VW = 1, VH = 1
  let want = 0
  let prog = 0
  let wave = 9

  const scroll = () => {
    const vh = innerHeight
    want = 0
    sections.forEach((s, i) => {
      const r = s.getBoundingClientRect()
      const top = r.top / vh
      passed[i] = Math.max(0, -top)
      const t = clamp((0.95 - top) / 0.95)
      if (i && t > 0) want = i - 1 + t
      const opacity = Math.min(i ? clamp(1 - top * 1.7) : 1, i < LAST ? clamp((r.bottom / vh - 0.5) * 2.2) : 1)
      faders[i].forEach((e) => (e.style.opacity = String(opacity)))
    })
  }
  const fit = () => {
    const dpr = Math.min(2, devicePixelRatio)
    W = innerWidth
    H = host.clientHeight
    if (gl) {
      gl.setPixelRatio(dpr)
      gl.setSize(W, H)
    } else if (flat) {
      flat.canvas.width = W * dpr
      flat.canvas.height = H * dpr
      flat.setTransform(dpr, 0, 0, dpr, 0, 0)
    }
    camera.aspect = W / H
    camera.updateProjectionMatrix()
    VH = 2 * 8 * Math.tan(Math.PI / 8)
    VW = VH * camera.aspect
    shared.uAspect.value = W / H
    shared.uPx.value = dpr
    shared.uRes.value.set(W, H)
    // Keep the drawing stars clear of the text at the bottom and the menu at the top.
    const bottom = W > 860 ? -0.72 : -0.1
    for (let i = 0; i < FREE; i++) {
      stops[DRAW].pos[i * 3] = unit[i * 3] * VW * 0.47
      stops[DRAW].pos[i * 3 + 1] = mix(bottom, 0.82, unit[i * 3 + 1] / 2 + 0.5) * VH * 0.5
    }
    scroll()
  }

  /* drawing */
  let mine: { link: Link; born: number }[] = []
  let held = -1
  const tell = () => onDrawing({ lines: mine.length, started: held >= 0 })
  const nearest = (x: number, y: number) => {
    const q = stops[DRAW].pos
    let best = -1
    let reach = 48
    for (let i = 0; i < FREE; i++) {
      const d = Math.hypot((q[i * 3] / VW + 0.5) * W - x, (0.5 - q[i * 3 + 1] / VH) * H - y)
      if (d < reach) [reach, best] = [d, i]
    }
    return best
  }
  const joined = (a: number, b: number) => mine.some(({ link: [c, d] }) => (a === c && b === d) || (a === d && b === c))

  addEventListener('scroll', scroll, on)
  addEventListener('resize', fit, on)
  const track = (e: PointerEvent) => {
    cur.tx = (e.clientX / W) * 2 - 1
    cur.ty = 1 - (e.clientY / H) * 2
    cur.on = 1
  }
  addEventListener('pointermove', track, on)
  root.addEventListener('pointerleave', () => (cur.on = 0), on)
  addEventListener('click', (e) => {
    if ((e.target as Element).closest('a, button, input, label, [data-no-wave]')) return
    if (Math.abs(prog - DRAW) < 0.25) {
      const star = nearest(e.clientX, e.clientY)
      if (star < 0) return
      if (held >= 0 && held !== star && !joined(held, star) && mine.length < MAX_LINES - 1) mine.push({ link: [held, star], born: performance.now() })
      held = star
      tell()
    } else if (!calm) {
      shared.uWave.value.x = (e.clientX / W) * 2 - 1
      shared.uWave.value.y = 1 - (e.clientY / H) * 2
      wave = 0
    }
  }, on)

  /* frame */
  const now3 = new Float32Array(M * 3)
  const blend = (a: string, b: string, t: number) => {
    const x = toRGB(a)
    const y = toRGB(b)
    return `rgb(${x.map((v, i) => Math.round(mix(v, y[i], t) * 255)).join()})`
  }
  const born = performance.now()
  let last = born
  let raf = 0

  const frame = (now: number) => {
    raf = requestAnimationFrame(frame)
    const dt = Math.min(0.05, Math.max(0, now - last) / 1000)
    const age = (now - born) / 1000
    last = now
    const rate = (k: number) => 1 - Math.exp(-dt * k)
    prog = calm ? Math.round(want) : mix(prog, want, rate(6))
    const i = Math.min(LAST - 1, Math.floor(prog))
    const m = clamp(prog - i)
    const A = stops[i]
    const B = stops[i + 1]
    root.style.setProperty('--sky', blend(A.sky, B.sky, ease(m)))
    root.style.setProperty('--glow', blend(A.glow, B.glow, ease(m)))

    cur.x = mix(cur.x, cur.tx, rate(8))
    cur.y = mix(cur.y, cur.ty, rate(8))
    cur.power = mix(cur.power, calm ? 0 : cur.on, rate(4))
    const drawing = clamp(1 - Math.abs(prog - DRAW) * 2)
    shared.uCursor.value.set(cur.x, cur.y)
    // Gravity switches off while drawing, so stars hold still to be clicked.
    shared.uLens.value = 0.2 * cur.power * (1 - drawing)
    shared.uTime.value = calm ? 0 : age
    wave += dt * 0.55
    shared.uWave.value.z = wave
    shared.uWave.value.w = wave < 1.4 ? 1 - wave / 1.4 : 0
    const mz = mix(2, -9, clamp(cur.y * 0.5 + 0.5))
    mass.set((cur.x * VW * 0.5 * (8 - mz)) / 8, mz, 1.35 * cur.power * (1 - drawing * 0.6))

    // Wide screens put shapes beside the text. On phones they sit above it and scroll away with it.
    const wide = W > 860
    const place = (s: Stop, n: number) => {
      if (s.whole) return { x: 0, y: 0, k: 1, turn: 0 }
      const turn = calm ? 0 : Math.sin(age * 0.22) * 0.16 + cur.x * 0.12 * cur.power
      if (s.side && !wide) return { x: 0, y: VH * (0.21 + passed[n]), k: Math.min(0.78, VW / 5.8), turn }
      return { x: s.side * VW * 0.225, y: s.y ?? 0, k: Math.min(1, VW / (s.side ? 11.4 : 5.8)), turn }
    }
    const pa = place(A, i)
    const pb = place(B, i + 1)
    const { position: pos, aCol: col, aSize: size } = near.a
    const over = drawing > 0.5 && cur.on ? nearest((cur.tx * 0.5 + 0.5) * W, (0.5 - cur.ty * 0.5) * H) : -1
    const put = (s: Stop, p: typeof pa, q: number) => {
      const x = s.pos[q] * p.k
      const z = s.pos[q + 2] * p.k
      return [x * Math.cos(p.turn) + z * Math.sin(p.turn) + p.x, s.pos[q + 1] * p.k + p.y, z * Math.cos(p.turn) - x * Math.sin(p.turn)]
    }
    for (let j = 0; j < M; j++) {
      const q = j * 3
      // Each star leaves at its own moment.
      const t = ease(clamp(m * 1.5 - ((j * 0.618034) % 1) * 0.5))
      const a = put(A, pa, q)
      const b = put(B, pb, q)
      const arc = calm ? 0 : Math.sin(t * Math.PI) * 0.9
      now3[q] = mix(a[0], b[0], t)
      now3[q + 1] = mix(a[1], b[1], t) + arc * (((j * 0.37) % 1) - 0.5)
      now3[q + 2] = mix(a[2], b[2], t) + arc
      col.setXYZ(j, mix(A.col[q], B.col[q], t), mix(A.col[q + 1], B.col[q + 1], t), mix(A.col[q + 2], B.col[q + 2], t))
      size.setX(j, mix(A.size[j], B.size[j], t) * (wide ? 1 : 0.8) * (drawing > 0.5 && (j === over || j === held) ? 1.8 : 1))
    }
    pos.set(now3)
    pos.needsUpdate = col.needsUpdate = size.needsUpdate = true

    // Old lines retract first, then the new constellation is drawn.
    const first = m < 0.5
    const drawn = first ? clamp(1 - m * 2.6) * (calm ? 1 : clamp((age - 0.5) / 2.4)) : clamp((m - 0.6) / 0.38)
    let n = 0
    const colorOf = (j: number): RGB => [col.getX(j), col.getY(j), col.getZ(j)]
    const join = (a: number, end: ArrayLike<number>, ca: RGB, cb: RGB, amount: number) => {
      line.aA.setXYZ(n, now3[a * 3], now3[a * 3 + 1], now3[a * 3 + 2])
      line.aB.setXYZ(n, end[0], end[1], end[2])
      line.aCA.setXYZ(n, ...ca)
      line.aCB.setXYZ(n, ...cb)
      line.aDraw.setX(n++, amount)
    }
    const joinStars = ([a, b]: Link, amount: number) => amount > 0 && join(a, now3.subarray(b * 3, b * 3 + 3), colorOf(a), colorOf(b), amount)
    if ((first ? i : i + 1) === DRAW) {
      mine.forEach(({ link, born: t0 }) => joinStars(link, drawn * (calm ? 1 : clamp((now - t0) / 350))))
      if (held >= 0 && cur.on && drawing > 0.5) {
        const c = colorOf(held)
        join(held, [cur.tx * VW * 0.5, cur.ty * VH * 0.5, 0], c.map((v) => v * 0.5) as RGB, c.map((v) => v * 0.2) as RGB, 1)
      }
    } else {
      const { lines } = first ? A : B
      lines.forEach((link, x) => joinStars(link, clamp(drawn * 1.8 - (x / lines.length) * 0.8)))
    }
    lineGeometry.instanceCount = n
    Object.values(line).forEach((a) => (a.needsUpdate = true))

    if (!calm) {
      field.rotation.z = prog * 0.04
      field.position.set(-cur.x * 0.25 * cur.power, prog * 0.2 - cur.y * 0.15 * cur.power, prog * 0.25)
    }
    if (gl) gl.render(scene, camera)
    else if (flat) paintFlat(flat)
  }

  /* backup for browsers without WebGL */
  const paintFlat = (c: CanvasRenderingContext2D) => {
    const css = (a: ArrayLike<number>, i: number, k = 1) => `rgb(${[0, 1, 2].map((x) => Math.min(255, a[i * 3 + x] * 255 * k) | 0).join()})`
    const project = (x: number, y: number, z: number): [number, number] => {
      const f = 8 / (8 - z)
      const asp = W / H
      let qx = ((x * f) / VW) * 2 * asp
      let qy = ((y * f) / VH) * 2
      const dx = qx - cur.x * asp
      const dy = qy - cur.y
      const d = Math.hypot(dx, dy) + 1e-4
      const moved = ((d + Math.sqrt(d * d + 4 * shared.uLens.value ** 2)) / 2 - d) * Math.exp(-d * d * 1.4)
      qx += (dx / d) * moved
      qy += (dy / d) * moved
      return [(qx / asp / 2 + 0.5) * W, (0.5 - qy / 2) * H]
    }
    const star = ([x, y]: [number, number], s: number, color: string) => {
      c.fillStyle = color
      if (s > 0.8) {
        c.globalAlpha = 0.16
        c.beginPath()
        c.arc(x, y, s * 5, 0, 7)
        c.fill()
      }
      c.globalAlpha = 1
      c.beginPath()
      c.arc(x, y, Math.max(0.6, s * 1.6), 0, 7)
      c.fill()
    }
    c.clearRect(0, 0, W, H)
    const floor = (x: number, z: number): [number, number] => {
      const f = 8 / (8 - z)
      const y = -2.5 - mass.z / Math.sqrt(((x - mass.x) ** 2 + (z - mass.y) ** 2) * 1.3 + 0.55)
      return [((x * f) / VW + 0.5) * W, (0.5 - (y * f) / VH) * H]
    }
    c.strokeStyle = css(P.mist, 0)
    c.lineWidth = 1
    c.globalAlpha = 0.1
    c.beginPath()
    for (let x = -14; x <= 14; x++) for (let z = -16; z <= 4; z += 0.5) c[z === -16 ? 'moveTo' : 'lineTo'](...floor(x, z))
    for (let z = -16; z <= 4; z++) for (let x = -14; x <= 14; x += 0.5) c[x === -14 ? 'moveTo' : 'lineTo'](...floor(x, z))
    c.stroke()
    const f = far.a
    for (let i = 0; i < nField; i += 3) star(project(f.position.getX(i) + field.position.x, f.position.getY(i) + field.position.y, f.position.getZ(i)), Math.min(0.7, f.aSize.getX(i)), css(f.aCol.array, i, 1.4))
    c.lineWidth = 1.3
    c.globalAlpha = 0.65
    for (let i = 0; i < lineGeometry.instanceCount; i++) {
      const { aA: a, aB: b } = line
      c.strokeStyle = css(line.aCA.array, i)
      c.beginPath()
      for (let k = 0; k <= 10; k++) {
        const t = (k / 10) * line.aDraw.getX(i)
        c.lineTo(...project(mix(a.getX(i), b.getX(i), t), mix(a.getY(i), b.getY(i), t), mix(a.getZ(i), b.getZ(i), t)))
      }
      c.stroke()
    }
    for (let j = 0; j < M; j++) star(project(now3[j * 3], now3[j * 3 + 1], now3[j * 3 + 2]), near.a.aSize.getX(j), css(near.a.aCol.array, j, 1.1))
  }

  fit()
  prog = want
  raf = requestAnimationFrame(frame)

  return {
    auto() {
      const q = stops[DRAW].pos
      const used = [Math.floor(Math.random() * FREE)]
      mine = []
      while (used.length < 9) {
        const a = used[Math.random() < 0.75 ? used.length - 1 : Math.floor(Math.random() * used.length)]
        const away = (j: number) => Math.hypot(q[j * 3] - q[a * 3], q[j * 3 + 1] - q[a * 3 + 1])
        const close = Array.from({ length: FREE }, (_, j) => j).filter((j) => !used.includes(j)).sort((x, y) => away(x) - away(y))
        const b = close[Math.floor(Math.random() * 3)]
        mine.push({ link: [a, b], born: performance.now() + used.length * 140 })
        used.push(b)
      }
      held = -1
      tell()
    },
    lift() {
      held = -1
      tell()
    },
    wipe() {
      mine = []
      held = -1
      tell()
    },
    destroy() {
      cancelAnimationFrame(raf)
      quit.abort()
      for (const x of [far.g, near.g, lineGeometry, gridGeometry, starMaterial, lineMaterial, gridMaterial]) x.dispose()
      gl?.dispose()
      gl?.forceContextLoss()
      host.replaceChildren()
      faders.flat().forEach((e) => (e.style.opacity = ''))
    },
  }
}
