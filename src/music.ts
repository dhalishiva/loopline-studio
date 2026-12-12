export const colors = ['#ff709b', '#ffb759', '#57ebcd', '#b497ff']
export const names = ['Drums', 'Bass', 'Keys', 'Lead']
export const sounds = [
  ['Lo-fi kit', '808 kit', 'Clicks'],
  ['Velvet sub', 'Saw bass', 'Pluck'],
  ['Rhodes', 'Cloud pad', 'Organ'],
  ['Glass bell', 'Square', 'Marimba'],
]
export type Mix = {
  name: string
  bpm: number
  steps: number[][]
  mute: boolean[]
  level: number[]
  voice: number[]
  echo: number
  weather: number
}
function preset(
  name: string,
  bpm: number,
  grid: string[],
  voice = [0, 0, 0, 0],
): Mix {
  return {
    name,
    bpm,
    steps: grid.map((s) => [...s].map(Number)),
    level: [0.85, 0.8, 0.72, 0.7],
    voice,
    mute: [false, false, false, false],
    echo: 0.23,
    weather: 1,
  }
}
export const presets = [
  preset('Midnight Drift', 92, [
    '1030203010322030',
    '1001000030050030',
    '1000003030005000',
    '0005000700300065',
  ]),
  preset(
    'Peach Skyline',
    108,
    [
      '1031203010302031',
      '3000500030001050',
      '3030000050001000',
      '5080705003005060',
    ],
    [1, 2, 0, 2],
  ),
  preset(
    'Neon Express',
    124,
    [
      '1030103210301032',
      '0030005000600050',
      '3000500060005000',
      '0305030708060503',
    ],
    [1, 1, 2, 1],
  ),
  preset(
    'After the Rain',
    76,
    [
      '1000203010032030',
      '6000000530001000',
      '6000000030001000',
      '0070008000500300',
    ],
    [2, 0, 1, 0],
  ),
]
const scale = [0, 2, 3, 5, 7, 8, 10, 12]
export const pitches = ['C', 'D', 'E♭', 'F', 'G', 'A♭', 'B♭', 'C⁺']
export const drumNames = ['Kick', 'Snare', 'Hat']
export function remix(mix: Mix) {
  const steps = mix.steps.map((row, k) =>
    row.map((_, i) => {
      if (!k)
        return i % 8 === 0
          ? 1
          : i % 8 === 4
            ? 2
            : Math.random() < (i % 2 ? 0.23 : 0.74)
              ? Math.random() < 0.85
                ? 3
                : 1
              : 0
      const chord = [1, 3, 6, 5][i >> 2]
      return Math.random() <
        (k === 3 ? 0.36 : i % 4 === 0 ? 0.86 : i % 2 === 0 ? 0.28 : 0.1)
        ? k === 3
          ? [1, 3, 5, 7, 8][Math.floor(Math.random() * 5)]
          : chord
        : 0
    }),
  )
  return { ...mix, steps, name: 'Custom loop' }
}
export const encode = (m: Mix) =>
  btoa(JSON.stringify(m)).replaceAll('+', '-').replaceAll('/', '_')
export function initial(): Mix {
  try {
    const raw =
      location.hash.slice(1) || localStorage.getItem('loopline.1') || ''
    const m: Mix = JSON.parse(
      atob(raw.replaceAll('-', '+').replaceAll('_', '/')),
    )
    if (
      [...presets.map((p) => p.name), 'Custom loop'].includes(m.name) &&
      Number.isInteger(m.bpm) &&
      m.bpm >= 55 &&
      m.bpm <= 180 &&
      Number.isInteger(m.weather) &&
      m.weather >= 0 &&
      m.weather < 4 &&
      typeof m.echo === 'number' &&
      m.echo >= 0 &&
      m.echo <= 0.65 &&
      [m.steps, m.mute, m.level, m.voice].every(
        (a) => Array.isArray(a) && a.length === 4,
      ) &&
      m.level.every((v) => typeof v === 'number' && v >= 0 && v <= 1) &&
      m.mute.every((v) => typeof v === 'boolean') &&
      m.voice.every((v) => Number.isInteger(v) && v >= 0 && v <= 2) &&
      m.steps.every(
        (r, i) =>
          Array.isArray(r) &&
          r.length === 16 &&
          r.every((v) => Number.isInteger(v) && v >= 0 && v <= (i ? 8 : 3)),
      )
    )
      return m
  } catch {}
  return presets[0]
}
export class Engine {
  ctx!: AudioContext
  master!: GainNode
  voices = new Set<AudioScheduledSourceNode>()
  lines: GainNode[] = []
  delay!: DelayNode
  wet!: GainNode
  noise!: AudioBuffer
  playing = false
  startTime = 0
  next = 0
  timer = 0
  volume = 0.76
  constructor(public mix: Mix) {}
  ready() {
    if (this.ctx) {
      void this.ctx.resume()
      return
    }
    const c = (this.ctx = new AudioContext())
    this.master = c.createGain()
    this.master.gain.value = this.volume
    this.master.connect(c.createDynamicsCompressor()).connect(c.destination)
    this.wet = c.createGain()
    this.wet.connect(this.master)
    this.lines = names.map((_, i) => {
      const g = c.createGain()
      g.connect(this.master)
      return g
    })
    this.resetDelay()
    this.noise = c.createBuffer(1, c.sampleRate, c.sampleRate)
    const data = this.noise.getChannelData(0)
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1
    this.update(this.mix)
    void c.resume()
  }
  get duration() {
    return 15 / this.mix.bpm
  }
  get position() {
    return this.playing
      ? Math.max(0, (this.ctx.currentTime - this.startTime) / this.duration)
      : 0
  }
  update(m: Mix) {
    if (!this.ctx) {
      this.mix = m
      return
    }
    const pos = this.position,
      c = this.ctx
    if (this.playing && this.mix.bpm !== m.bpm)
      this.startTime = c.currentTime - (pos * 15) / m.bpm
    this.mix = m
    this.master.gain.setTargetAtTime(this.volume, c.currentTime, 0.012)
    this.wet.gain.setTargetAtTime(m.echo, c.currentTime, 0.02)
    this.delay.delayTime.setTargetAtTime(this.duration * 3, c.currentTime, 0.05)
    this.lines.forEach((g, i) =>
      g.gain.setTargetAtTime(m.mute[i] ? 0 : m.level[i], c.currentTime, 0.01),
    )
  }
  play(from = 0) {
    this.ready()
    this.silence()
    clearInterval(this.timer)
    this.startTime = this.ctx.currentTime + 0.035 - from * this.duration
    this.next = from
    this.playing = true
    const schedule = () => {
      const c = this.ctx
      if (this.next < this.position - 1) this.next = Math.ceil(this.position)
      while (
        this.startTime + this.next * this.duration <
        c.currentTime + 0.105
      ) {
        const index = this.next % 16,
          t = Math.max(
            c.currentTime,
            this.startTime + this.next * this.duration,
          )
        this.mix.steps.forEach((r, k) => {
          if (r[index]) this.hit(k, r[index], t)
        })
        this.next++
      }
    }
    schedule()
    this.timer = window.setInterval(schedule, 24)
  }
  silence() {
    for (const v of this.voices) {
      v.stop()
      v.disconnect()
    }
    this.voices.clear()
    this.resetDelay()
  }
  resetDelay() {
    this.delay?.disconnect()
    this.delay = this.ctx.createDelay()
    this.delay.delayTime.value = this.duration * 3
    const fb = this.ctx.createGain()
    fb.gain.value = 0.38
    this.delay.connect(fb).connect(this.delay)
    this.delay.connect(this.wet)
    for (const g of this.lines.slice(2)) {
      g.disconnect()
      g.connect(this.master)
      g.connect(this.delay)
    }
  }
  stop() {
    clearInterval(this.timer)
    this.playing = false
    this.silence()
  }
  hit(k: number, n: number, t: number) {
    const c = this.ctx,
      v = this.mix.voice[k],
      d = this.duration
    const tone = (
      wave: OscillatorType | 'noise',
      freq: number,
      gain: number,
      len: number,
      attack = 0.004,
      slide = 0,
      cutoff = 0,
    ) => {
      const g = c.createGain(),
        src = wave === 'noise' ? c.createBufferSource() : c.createOscillator()
      if (src instanceof OscillatorNode) {
        src.type = wave as OscillatorType
        src.frequency.value = freq
        if (slide)
          src.frequency.exponentialRampToValueAtTime(slide, t + len * 0.54)
      } else src.buffer = this.noise
      if (cutoff) {
        const filter = c.createBiquadFilter()
        filter.type = cutoff > 0 ? 'lowpass' : 'highpass'
        filter.frequency.value = Math.abs(cutoff)
        src.connect(filter).connect(g)
      } else src.connect(g)
      g.gain.setValueAtTime(0, t)
      g.gain.linearRampToValueAtTime(gain, t + attack)
      g.gain.exponentialRampToValueAtTime(0.0001, t + len)
      this.voices.add(src)
      src.onended = () => this.voices.delete(src)
      g.connect(this.lines[k])
      src.start(t)
      src.stop(t + len + 0.01)
    }
    if (!k) {
      if (n === 1) {
        tone(
          'sine',
          v === 2 ? 248 : 165,
          0.93,
          [0.44, 0.65, 0.22][v],
          0.002,
          42,
        )
        tone('noise', 0, 0.08, 0.05, 0.001, 0, 1800)
      }
      if (n === 2) {
        tone('triangle', 195, 0.28, 0.18, 0.002, 110)
        tone('noise', 0, 0.39, [0.25, 0.37, 0.13][v], 0.003, 0, 3600 + v * 1400)
      }
      if (n === 3) tone('noise', 0, 0.16, [0.1, 0.16, 0.06][v], 0.001, 0, -7600)
      return
    }
    const hz = (s: number) => 65.406 * 2 ** (s / 12)
    const f = hz(scale[n - 1])
    if (k === 1) {
      tone(
        v === 1 ? 'sawtooth' : 'triangle',
        f,
        0.42,
        d * (v === 2 ? 2 : 4.6),
        0.008,
        0,
        v === 1 ? 360 : 700,
      )
      tone('sine', f / 2, 0.28, d * 4)
    } else if (k === 2) {
      for (const a of [0, 2, 4, 6]) {
        const i = n - 1 + a,
          s = scale[i % 7] + 12 * Math.floor(i / 7)
        const p = hz(s) * 2
        tone(
          v === 1 ? 'triangle' : 'sine',
          p,
          0.105,
          d * (v === 1 ? 15 : 9),
          v === 1 ? 0.17 : 0.011,
          0,
          1800,
        )
        tone('sine', p * (v === 2 ? 2.002 : 3.003), 0.03, v === 2 ? 0.9 : 0.25)
      }
    } else {
      tone(
        v === 1 ? 'square' : 'sine',
        f * 8,
        v === 1 ? 0.083 : 0.18,
        v === 2 ? 0.32 : 0.83,
        0.009,
        0,
        1900,
      )
      tone('sine', f * 8 * (v === 2 ? 4 : 2.01), 0.046, 0.22)
    }
  }
}
