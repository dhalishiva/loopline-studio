import * as T from 'three'
import { Batch, Halos } from './mesh'
import { random, PI } from './art'
import { colors } from './music'
export const routes = [
  {
    y: 4.6,
    z: (x: number) => 12.2 + 3.5 * Math.sin(x * 0.154 + 0.1),
    dir: 1,
    initial: 1.5,
  },
  {
    y: 3.25,
    z: (x: number) => 1.8 - 3.1 * Math.sin(x * 0.17),
    dir: -1,
    initial: 2.2,
  },
  {
    y: 6,
    z: (x: number) => -4 + 3.4 * Math.sin(x * 0.135 + 0.8),
    dir: 1,
    initial: 6,
  },
  {
    y: 3.1,
    z: (x: number) => -12 + 3 * Math.sin(x * 0.19),
    dir: -1,
    initial: -8,
  },
]
export function buildCity(mat: T.Material) {
  const b = new Batch(),
    glow = new Halos(),
    r = random(558)
  const pick = (a: string[]) => a[Math.floor(r() * a.length)]
  const add = b.box.bind(b),
    beam = b.beam.bind(b),
    light = glow.add.bind(glow)
  const sign = (
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    i: number,
    wide = false,
  ) => {
    const u = wide
      ? [(i % 4) * 512 + 2, 1538 + Math.floor(i / 4) * 224, 508, 220]
      : [i * 128 + 2, 1026, 124, 508]
    add(x, y, z, w + 0.07, h + 0.07, 0.145, '#14132b')
    b.quad(
      [x - w / 2, y, z + 0.08],
      [x + w / 2, y, z + 0.08],
      [x + w / 2, y + h, z + 0.08],
      [x - w / 2, y + h, z + 0.08],
      '#ffffff',
      u,
      1,
      1,
    )
    const col = [
      '#ff236a',
      '#21efff',
      '#ff6331',
      '#aa49ff',
      '#ff233b',
      '#207dff',
    ][(i + (wide ? 1 : 0)) % 6]
    for (let j = 0; j < 3; j++)
      light(x, y + ((j + 0.5) * h) / 3, z + 0.1, col, h * 0.98, 0.32)
  }
  function building(
    x: number,
    z: number,
    w: number,
    d: number,
    h: number,
    detail: boolean,
    ad = -1,
  ) {
    const f = z + d / 2,
      l = x - w / 2
    add(
      x,
      0.1,
      z,
      w,
      h,
      d,
      pick(['#fff0ff', '#abc6ff', '#d2caff', '#fffaff', '#cdbdff']),
      0,
      Math.floor(r() * 16),
    )
    add(x, h, z, w + 0.07, 0.17, d + 0.07, '#383453')
    add(x - 0.1, h + 0.17, z, w * 0.54, 0.22 + r() * 0.48, d * 0.58, '#282949')
    if (r() > 0.4) {
      const m = h + 0.23 + r() * 1.8
      add(l + 0.22, h, z, 0.045, m - h, 0.045, '#2a203f')
      add(l + 0.22, m, z, 0.09, 0.08, 0.09, '#ff335d', 1)
      light(l + 0.22, m + 0.05, z, '#ff1746', 1.6, 0.94)
    }
    if (!detail) return
    for (let k = 0; k < 3; k++)
      add(
        x + w * 0.19,
        h + 0.18,
        z - d * 0.35 + k * 0.39,
        0.56,
        0.22,
        0.33,
        '#514666',
      )
    add(x, h + 0.14, f - 0.05, w, 0.16, 0.06, '#252344')
    add(l + 0.11, 0.2, f, 0.09, h, 0.12, '#2e274b')
    const col = pick(['#a06cff', '#ff4884', '#ff7e45', '#28dfff', '#ffdf98'])
    if (r() > 0.54) {
      add(x, h - 0.2, f + 0.03, w, 0.055, 0.06, col, 1)
      light(x, h - 0.2, f + 0.08, col, w, 0.22)
    }
    if (r() > 0.63)
      for (let j = 0.7; j < h - 0.2; j += 0.74) {
        add(x, j, f + 0.07, w, 0.09, 0.3, '#242440')
        add(x, j + 0.18, f + 0.2, w, 0.04, 0.03, '#444569')
      }
    add(x, 0.8, f + 0.17, w + 0.04, 0.19, 0.45, col, 1)
    for (let j = 0; j < 5; j++)
      add(
        l + ((j + 0.5) * w) / 5,
        0.1,
        f + 0.02,
        w / 5 - 0.09,
        0.67,
        0.06,
        pick(['#ffc47d', '#ff956f', '#454572', '#766295']),
        1,
      )
    if (ad !== -1 || r() > 0.51) {
      const H = Math.min(3.9, h * 0.89)
      sign(
        x + (x > 0 ? -0.39 : 0.39) * w,
        h - H + 0.1,
        f + 0.32,
        H * 0.25,
        H,
        ad >= 0 ? ad : Math.floor(r() * 16),
      )
    } else if (r() > 0.42)
      sign(x, h + 0.3, z + 0.01, w * 0.9, w * 0.39, Math.floor(r() * 8), true)
  }
  // River walls, shopping streets and the outer skyline
  for (const side of [-1, 1]) {
    add(side * 33, -0.55, -12, 57, 0.65, 102, '#23213b')
    add(side * 4.65, 0.05, -10, 0.32, 0.33, 92, '#494666')
    for (let i = -33; i < 35; i += 1.8) {
      add(side * 4.44, 0.27, i, 0.04, 0.055, 1.6, '#ffa362', 1)
      light(side * 4.42, 0.26, i, '#ff722e', 2.4, 0.62)
      if (Math.floor((i + 33) / 1.8) % 2 === 0) {
        const x = side * 4.77
        add(x, 0.25, i, 0.05, 1.04, 0.05, '#17172e')
        add(x, 1.27, i, 0.15, 0.15, 0.15, '#ffdf88', 1)
        light(x, 1.31, i, '#ff8930', 2.7, 0.96)
      }
    }
    for (let i = 0; i < 5; i++) {
      const x = side * (6 + i * 5.4)
      add(x, 0.105, 0, 1.65, 0.018, 74, '#17162f')
      for (let z = -32; z < 30; z += 1.24)
        add(x, 0.13, z, 0.025, 0.019, 0.63, '#8c8293')
    }
  }
  for (let i = 0; i < 6; i++)
    for (let x = -65; x < 66; ) {
      const w = 1.75 + r() * 4.1
      const h = 2 + r() ** 1.6 * (i < 2 ? 7 : 12)
      building(x, -27 - i * 6, w, 3.6, h, false)
      x += w + 0.23
    }
  for (const side of [-1, 1])
    for (let i = 0; i < 8; i++) {
      const x = side * (8.65 + i * 5.4)
      for (let j = 0; j < 10; j++) {
        const z = 23 - j * 5.1,
          w = 2.75 + r() * 1.1,
          d = 2.7 + r() * 1.28
        if (i === 0 && z > 15) continue
        if (side === 1 && i === 0 && Math.abs(z + 18) < 4) continue
        let h = 2.4 + r() ** 1.55 * 9
        if (z > 4 && i === 0) h = 1.2 + r() * 2
        if (z > 10 && i < 3) h = 2 + r() * 3
        if (i === 0 && z <= 4) h = 2 + r() * 4
        if (i === 1 && z < 7 && z > -5) h = 7 + r() * 2.3
        const crossing = routes.find((t) => Math.abs(z - t.z(x)) < d / 2 + 1.5)
        if (crossing) h = Math.min(h, crossing.y - 1.48)
        if (i < 3 && z > 3 && z < 13) continue
        if (h > 1) building(x, z, w, d, h, i < 5)
      }
    }
  // Distinct station buildings framing the bridges
  building(-12.7, 5.45, 3, 2.3, 8.3, true, 1)
  building(-16.5, 5.5, 3.45, 3, 10.3, true, 4)
  building(15.8, 9.1, 3.45, 2.9, 9.55, true, 2)
  building(12.35, 8.8, 2.4, 2.6, 7.7, true, 8)
  sign(-16.5, 10.8, 6.1, 3.7, 1.54, 0, true)
  sign(15.8, 9.9, 9.6, 3.4, 1.52, 1, true)
  // Vermilion lattice tower
  const tx = 7.6,
    tz = -18.6
  const layers = [
    [0, 3.1],
    [4, 1.85],
    [7, 1.24],
    [9, 0.96],
    [10.2, 0.79],
    [12.1, 0.66],
    [14, 0.48],
    [15.55, 0.34],
    [16.3, 0.3],
    [17.65, 0.2],
  ]
  const red = '#ff4622',
    warm = '#ffba68'
  for (let i = 0; i < layers.length - 1; i++) {
    const [y, a] = layers[i],
      [u, e] = layers[i + 1],
      col = i === 4 || i === 6 || i === 8 ? '#ffe2b9' : red
    for (let j = 0; j < 4; j++) {
      const point = (
        s: number,
        v: number,
        k: number,
      ): [number, number, number] => [
        tx + (k % 4 < 2 ? -s : s),
        v,
        tz + ([0, 3].includes(k % 4) ? s : -s),
      ]
      const A = point(a, y, j),
        B = point(e, u, j),
        C = point(a, y, j + 1),
        D = point(e, u, j + 1)
      beam(A, B, 0.11 + a * 0.044, col, 1)
      beam(A, C, 0.1, col, 1)
      beam(A, D, 0.076, col, 1)
      beam(C, B, 0.076, col, 1)
      beam(
        point((a + e) * 0.5, (u + y) * 0.5, j),
        point((a + e) * 0.5, (u + y) * 0.5, j + 1),
        0.064,
        warm,
        1,
      )
      light(...B, '#ff3c0a', 2.8, 0.36)
    }
  }
  for (const [y, w] of [
    [9, 2.8],
    [15.65, 1.25],
  ]) {
    add(tx, y, tz, w, 0.8, w, '#fa4724', 1)
    add(tx, y + 0.21, tz, w + 0.06, 0.37, w + 0.06, '#37233a')
    for (let i = 0; i < 9; i++)
      add(
        tx - w * 0.5 + ((i + 0.5) * w) / 9,
        y + 0.25,
        tz + w * 0.5 + 0.05,
        w / 11,
        0.22,
        0.05,
        '#ffe194',
        1,
      )
    add(tx, y + 0.7, tz, w + 0.1, 0.1, w + 0.1, '#ffbb5c', 1)
    light(tx, y + 0.5, tz + w * 0.56, '#ff5e18', 5, 0.64)
  }
  for (let i = 0; i < 8; i++) {
    const w = 0.33 - i * 0.032
    add(tx, 17.65 + i * 0.41, tz, w, 0.415, w, i % 2 ? '#fff1be' : red, 1)
  }
  light(tx, 20.91, tz, '#ff241d', 3, 1)
  add(tx, 20.91, tz, 0.12, 0.14, 0.12, '#fff8bd', 1)
  // Viaducts with illuminated guard rails
  routes.forEach(({ y, z }, k) => {
    const color = colors[k]
    for (let i = -48; i < 48; i += 0.5) {
      const track = (
        x: number,
        h: number,
        d: number,
      ): [number, number, number] => [x, y + h, z(x) + d]
      const rail = (
        h: number,
        d: number,
        w: number,
        c: string,
        l = 0,
        height = w,
      ) => beam(track(i, h, d), track(i + 0.51, h, d), w, c, l, height)
      rail(-0.28, 0, 1.39, '#282740', 0, 0.45)
      for (const s of [-1, 1]) {
        rail(0, 0.239 * s, 0.064, '#b0a0b4')
        rail(-0.04, 0.65 * s, 0.1, '#555272', 0, 0.17)
        rail(-0.18, 0.712 * s, 0.045, color, 1, 0.07)
        rail(0.18, 0.66 * s, 0.03, '#8d7c9b')
        add(i, y, z(i) + s * 0.66, 0.032, 0.19, 0.036, '#71658e')
      }
      if (i % 4 === 0) {
        add(i, 0.05, z(i), 0.32, y - 0.47, 0.62, '#37334f')
        add(i, y - 0.78, z(i), 0.68, 0.33, 1.08, '#403855')
        add(i, y - 0.53, z(i) + 0.58, 0.23, 0.12, 0.1, '#ffd797', 1)
        light(i, y - 0.45, z(i) + 0.7, '#ff7635', 2.7, 0.64)
      }
      if (i % 2 === 0) light(i, y - 0.16, z(i) + 0.76, color, 2.8, 0.38)
      if (i % 6 === 0) {
        add(i, y, z(i) - 0.61, 0.056, 1.57, 0.06, '#1b1b32')
        add(i, y + 1.54, z(i) - 0.2, 0.06, 0.055, 1, '#171731')
      }
      rail(1.52, -0.05, 0.018, '#1b1930')
    }
  })
  // Blossoming trees
  const petals = new T.IcosahedronGeometry(1, 0).getAttribute('position')
  for (let i = 0; i < 75; i++) {
    const x = (r() > 0.5 ? -1 : 1) * (4.97 + r() * 0.34),
      z = r() * 53 - 30,
      h = 0.75 + r() * 0.82
    add(x, 0.1, z, 0.11, h, 0.11, '#2a2036')
    for (let j = 0; j < 5; j++) {
      const u = x + r() * 0.72 - 0.36,
        v = h + r() * 0.61,
        w = z + r() * 0.84 - 0.42,
        a = 0.28 + r() * 0.36
      for (let t = 0; t < petals.count; t += 3) {
        const p = (k: number): [number, number, number] => [
          u + petals.getX(t + k) * a,
          v + petals.getY(t + k) * a * 0.78,
          w + petals.getZ(t + k) * a,
        ]
        b.quad(
          p(0),
          p(1),
          p(2),
          p(2),
          pick(['#b54e88', '#f28aab', '#e65597', '#7d4381']),
          undefined,
          0.74 + petals.getY(t) * 0.27,
        )
      }
    }
  }
  const group = new T.Group()
  group.add(b.mesh(mat), glow.mesh())
  const pulses = routes.map(({ y, z }, k) => {
    const g = new Halos()
    for (let i = -28; i <= 28; i += 0.52)
      g.add(i, y - 0.17, z(i) + 0.78, colors[k], 2, 0.52)
    const lights = g.mesh()
    group.add(lights)
    return lights
  })
  const trains = routes.map((route, k) => {
    const cars: T.Group[] = []
    for (let j = 0; j < 8; j++) {
      const car = new Batch(),
        g = new Halos(),
        col = colors[k],
        first = j % 4 === 0
      car.box(0, 0.075, 0, 1.96, 0.24, 0.83, '#222038')
      car.box(0, 0.23, 0, 2, 0.67, 0.85, '#f9eeed')
      car.box(0, 0.89, 0, 1.94, 0.085, 0.79, '#c3bdcb')
      car.box(0, 0.96, 0, 0.77, 0.07, 0.59, '#7b768d')
      car.box(0, 0.28, 0, 2.018, 0.14, 0.88, col, 1)
      for (const s of [-1, 1]) {
        car.box(0, 0.48, 0.433 * s, 1.97, 0.323, 0.02, '#24203e')
        for (let t = 0; t < 6; t++) {
          const x = -0.81 + t * 0.321
          car.box(
            x,
            0.52,
            0.45 * s,
            0.254,
            0.225,
            0.02,
            t % 3 ? '#ffdea3' : '#fffadf',
            1,
          )
        }
        car.box(0, 0.835, 0.43 * s, 2, 0.072, 0.025, col, 1)
        g.add(0, 0.45, 0.51 * s, col, 2.7, 0.26)
      }
      if (first) {
        car.box(1.01, 0.45, 0, 0.04, 0.34, 0.74, '#221e3e')
        for (const s of [-1, 1]) {
          car.box(1.03, 0.34, s * 0.28, 0.046, 0.092, 0.12, '#fff8d0', 1)
          g.add(1.1, 0.37, s * 0.29, '#ffdf98', 1.6, 0.85)
        }
      }
      const motor = new T.Group()
      motor.add(car.mesh(mat), g.mesh())
      group.add(motor)
      cars.push(motor)
    }
    return cars
  })
  const cars = Array.from({ length: 30 }, (_, i) => {
    const shape = new Batch(),
      g = new Halos()
    shape.box(
      0,
      0,
      0,
      0.38,
      0.18,
      0.76,
      pick(['#536299', '#ef6f5d', '#f4dace']),
    )
    shape.box(0, 0.18, 0, 0.34, 0.13, 0.43, '#434866')
    for (const s of [-1, 1]) g.add(0.14 * s, 0.13, 0.42, '#fff4b3', 1.15, 1.15)
    const car = new T.Group()
    car.add(shape.mesh(mat), g.mesh())
    group.add(car)
    return car
  })
  function move(clock: number, time: number) {
    routes.forEach(({ dir, y, z, initial }, k) => {
      trains[k].forEach((car, j) => {
        const x =
          ((initial +
            dir * (clock * 2.18 - (j % 4) * 2.07) +
            4000 +
            (j < 4 ? 32 : 64)) %
            64) -
          32
        car.position.set(x, y, z(x))
        car.rotation.y = Math.atan2(-dir * (z(x + 0.1) - z(x - 0.1)), dir * 0.2)
      })
    })
    cars.forEach((car, i) => {
      const s = i % 2 ? 1 : -1
      car.position.set(
        (i % 4 < 2 ? 1 : -1) * (5.94 + s * 0.3),
        0.15,
        (((time * (1.2 + (i % 3) * 0.28) + i * 17) % 58) - 36) * s,
      )
      car.rotation.y = s > 0 ? 0 : PI
    })
  }
  return { group, move, trains, pulses }
}
