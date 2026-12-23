// The sound under a calendar video, made from arithmetic so nobody owns it:
// a paper rip, two seal stamps and a short plucked-string phrase.
const SR = 44100
export function soundtrack(seconds, festive = 0) {
  const n = Math.floor(SR * seconds), out = new Float32Array(n)
  let seed = 20270206
  const rnd = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296) * 2 - 1
  const add = (t, len, f) => { const s = Math.floor(t * SR); for (let i = 0; i < len * SR && s + i < n; i++) out[s + i] += f(i / SR, i) }
  // Paper: bright noise in uneven little bursts.
  let grain = 1, hold = 0, lp = 0
  add(0.5, 0.75, (t) => {
    if (--hold < 0) { hold = 60 + Math.floor(Math.abs(rnd()) * 420); grain = 0.25 + Math.abs(rnd()) }
    const w = rnd(); lp += 0.45 * (w - lp)
    return (w - lp) * grain * 0.3 * Math.min(1, t / 0.05) * Math.pow(1 - t / 0.75, 0.7)
  })
  // Seals: a soft low knock.
  for (const [t0, g] of [[1.86, 1], [3.06, 0.8]]) add(t0, 0.35, (t) => g * 0.6 * Math.sin(2 * Math.PI * (82 * t + 26 * (1 - Math.exp(-t * 34)) / 34 * 6)) * Math.exp(-t * 17) + g * 0.12 * rnd() * Math.exp(-t * 90))
  // Plucked strings (Karplus-Strong) on a pentatonic scale.
  const pluck = (t0, freq, gain) => {
    const N = Math.round(SR / freq), buf = Float32Array.from({ length: N }, rnd)
    for (let k = 0; k < 2; k++) for (let i = 1; i < N; i++) buf[i] = 0.5 * (buf[i] + buf[i - 1])
    let p = 0
    add(t0, 2.8, (t) => { const v = buf[p], q = (p + 1) % N; buf[p] = 0.4985 * (buf[p] + buf[q]); p = q; return v * gain * Math.min(1, t * 400) })
  }
  const D = [293.66, 329.63, 369.99, 440, 493.88, 587.33, 659.25, 739.99, 880]
  const calm = [[2.0, 0], [2.35, 3], [2.7, 4], [3.4, 5], [3.95, 4], [4.3, 3], [4.65, 2], [5.35, 3], [5.35, 0], [6.1, 5], [6.1, 1]]
  const feast = [[1.95, 3], [2.15, 4], [2.35, 5], [2.75, 7], [3.35, 6], [3.55, 5], [3.95, 4], [4.35, 5], [4.35, 0], [4.95, 7], [5.15, 6], [5.35, 5], [6.0, 8], [6.0, 3], [6.0, 0]]
  for (const [t, k] of festive ? feast : calm) pluck(t, D[k], 0.42)
  // Small room, gentle ceiling, fade out.
  for (const [d, g] of [[0.031, 0.22], [0.047, 0.17], [0.083, 0.12]]) { const s = Math.floor(d * SR); for (let i = n - 1; i >= s; i--) out[i] += out[i - s] * g }
  const b = Buffer.alloc(44 + n * 2)
  b.write("RIFF", 0); b.writeUInt32LE(36 + n * 2, 4); b.write("WAVEfmt ", 8); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(1, 22)
  b.writeUInt32LE(SR, 24); b.writeUInt32LE(SR * 2, 28); b.writeUInt16LE(2, 32); b.writeUInt16LE(16, 34); b.write("data", 36); b.writeUInt32LE(n * 2, 40)
  for (let i = 0; i < n; i++) b.writeInt16LE(Math.round(Math.tanh(out[i] * 1.1 * Math.min(1, (n - i) / (SR * 1.2))) * 30000), 44 + i * 2)
  return b
}
