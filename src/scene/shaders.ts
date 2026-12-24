// Opacity must be at least as high as the brightest channel. Browsers may throw away
// light drawn at zero opacity when they put the canvas on a real screen.
const glow = 'vec4 glow(vec3 c) { c = clamp(c, 0.0, 1.0); return vec4(c, max(c.r, max(c.g, c.b))); }\n'

const lens = /* glsl */ `
  uniform vec2 uCursor; uniform float uLens, uAspect; uniform vec4 uWave;
  // Point-mass lens equation: r' = (r + sqrt(r^2 + 4e^2)) / 2, eased off far away.
  vec4 bend(vec4 clip) {
    vec2 q = clip.xy / clip.w; q.x *= uAspect;
    vec2 c = uCursor; c.x *= uAspect;
    vec2 d = q - c; float r = length(d) + 1e-4;
    float moved = (r + sqrt(r * r + 4.0 * uLens * uLens)) * 0.5 - r;
    q += d / r * moved * exp(-r * r * 1.4);
    vec2 w = q - vec2(uWave.x * uAspect, uWave.y); float wr = length(w) + 1e-4;
    q += w / wr * exp(-pow((wr - uWave.z * 1.5) * 7.0, 2.0)) * uWave.w * 0.07;
    q.x /= uAspect; clip.xy = q * clip.w; return clip;
  }`

export const starShader = {
  vertexShader: `${lens}
    attribute float aSize; attribute vec3 aCol; varying vec3 vCol; varying float vBig; uniform float uTime, uPx;
    void main() {
      vec4 mv = modelViewMatrix * vec4(position, 1.0);
      gl_Position = bend(projectionMatrix * mv);
      float twinkle = 0.86 + 0.14 * sin(uTime * (0.6 + fract(position.x * 7.3)) + position.y * 40.0);
      vCol = aCol * twinkle; vBig = smoothstep(1.2, 2.4, aSize);
      gl_PointSize = aSize * uPx * 22.0 * (8.0 / -mv.z);
    }`,
  fragmentShader: `${glow} varying vec3 vCol; varying float vBig;
    void main() {
      vec2 q = gl_PointCoord * 2.0 - 1.0; float r = length(q); if (r > 1.0) discard;
      float core = 1.0 - smoothstep(0.1, 0.2, r);
      float halo = pow(1.0 - r, 3.5) * 0.42;
      float ray = (exp(-abs(q.x) * 38.0) + exp(-abs(q.y) * 38.0)) * pow(1.0 - r, 2.0) * 0.45 * vBig;
      gl_FragColor = glow(vCol * (core * 0.88 + halo * 1.5 + ray));
    }`,
}

export const lineShader = {
  vertexShader: `${lens}
    attribute vec3 aA, aB, aCA, aCB; attribute float aDraw; uniform vec2 uRes; varying vec3 vCol; varying float vS;
    vec4 at(float t) { return bend(projectionMatrix * viewMatrix * vec4(mix(aA, aB, t), 1.0)); }
    void main() {
      float t = position.x * aDraw; vec4 p = at(t), n = at(t + 0.02);
      vec2 d = (n.xy / n.w - p.xy / p.w) * uRes; d = normalize(d + 1e-5);
      p.xy += vec2(-d.y, d.x) * position.y * 1.6 / uRes * 2.0 * p.w;
      gl_Position = p; vS = position.y; vCol = mix(aCA, aCB, t) * step(0.001, aDraw);
    }`,
  fragmentShader: `${glow} varying vec3 vCol; varying float vS;
    void main() { gl_FragColor = glow(vCol * 0.62 * (1.0 - smoothstep(0.2, 1.0, abs(vS)))); }`,
}

export const gridShader = {
  vertexShader: `uniform vec3 uMass; uniform float uBase; uniform vec4 uWave; varying float vA;
    void main() {
      vec3 p = position; float d = length(p.xz - uMass.xy);
      float dip = uMass.z / sqrt(d * d * 1.3 + 0.55);
      p.y -= dip;
      p.y += sin(d * 2.4 - uWave.z * 16.0) * uWave.w * 0.3 * exp(-pow(d - uWave.z * 9.0, 2.0) * 0.25);
      vA = smoothstep(-20.0, -4.0, p.z) * (1.0 - smoothstep(6.0, 15.0, abs(p.x))) * (uBase + min(dip, 1.3) * 0.26);
      gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
    }`,
  fragmentShader: `${glow} uniform vec3 uTint; varying float vA; void main() { gl_FragColor = glow(uTint * vA); }`,
}
