import * as T from 'three'
type V = [number, number, number]
export const rgb = (hex: string) =>
  [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
const white = [2016, 2016, 1, 1]
export class Batch {
  positions: number[] = []
  colors: number[] = []
  lights: number[] = []
  uv: number[] = []
  idx: number[] = []
  quad(
    a: V,
    b: V,
    c: V,
    d: V,
    color: string,
    map = white,
    shade = 1,
    light = 0,
  ) {
    const i = this.positions.length / 3,
      [x, y, w, h] = map,
      co = rgb(color).map((v) => v * shade)
    this.positions.push(...a, ...b, ...c, ...d)
    this.idx.push(i, i + 1, i + 2, i, i + 2, i + 3)
    this.uv.push(
      x / 2048,
      1 - (y + h) / 2048,
      (x + w) / 2048,
      1 - (y + h) / 2048,
      (x + w) / 2048,
      1 - y / 2048,
      x / 2048,
      1 - y / 2048,
    )
    for (let j = 0; j < 4; j++) {
      this.colors.push(...co)
      this.lights.push(light)
    }
  }
  box(
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    color: string,
    light = 0,
    tex = -1,
  ) {
    const a = x - w / 2,
      b = x + w / 2,
      c = z - d / 2,
      e = z + d / 2,
      f = y + h
    const face =
      tex < 0
        ? white
        : [
            (tex % 8) * 256 + 1,
            Math.floor(tex / 8) * 512 + 1,
            254,
            Math.min(510, Math.ceil((h / w) * 5) * 51),
          ]
    this.quad([a, y, e], [b, y, e], [b, f, e], [a, f, e], color, face, 1, light)
    this.quad(
      [b, y, c],
      [a, y, c],
      [a, f, c],
      [b, f, c],
      color,
      face,
      0.86,
      light,
    )
    this.quad(
      [a, y, c],
      [a, y, e],
      [a, f, e],
      [a, f, c],
      color,
      face,
      0.8,
      light,
    )
    this.quad(
      [b, y, e],
      [b, y, c],
      [b, f, c],
      [b, f, e],
      color,
      face,
      0.68,
      light,
    )
    this.quad(
      [a, f, e],
      [b, f, e],
      [b, f, c],
      [a, f, c],
      tex < 0 ? color : '#555477',
      white,
      1.13,
      light,
    )
    this.quad(
      [a, y, c],
      [b, y, c],
      [b, y, e],
      [a, y, e],
      tex < 0 ? color : '#17172e',
      white,
      0.54,
      light,
    )
  }
  beam(a: V, b: V, width: number, color: string, light = 0, height = width) {
    const dir = new T.Vector3(...b).sub(new T.Vector3(...a)).normalize()
    const s = new T.Vector3(0, 1, 0).cross(dir)
    if (s.lengthSq() < 0.0001) s.set(1, 0, 0)
    s.normalize()
    const t = dir
      .clone()
      .cross(s)
      .normalize()
      .multiplyScalar(height * 0.5)
    s.multiplyScalar(width * 0.5)
    const ring = (p: V) =>
      [
        [-1, -1],
        [1, -1],
        [1, 1],
        [-1, 1],
      ].map(
        ([k, j]) =>
          new T.Vector3(...p)
            .addScaledVector(s, k)
            .addScaledVector(t, j)
            .toArray() as V,
      )
    const A = ring(a),
      B = ring(b)
    for (let i = 0; i < 4; i++) {
      const j = (i + 1) % 4
      this.quad(
        A[i],
        A[j],
        B[j],
        B[i],
        color,
        white,
        [0.62, 0.86, 1, 0.92][i],
        light,
      )
    }
  }
  mesh(mat: T.Material) {
    const g = new T.BufferGeometry()
    const attr = (key: string, p: number[], n = 3) =>
      g.setAttribute(key, new T.Float32BufferAttribute(p, n))
    attr('position', this.positions)
    attr('uv', this.uv, 2)
    attr('tint', this.colors)
    attr('shine', this.lights, 1)
    g.setIndex(this.idx)
    return new T.Mesh(g, mat)
  }
}
export class Halos {
  pos: number[] = []
  co: number[] = []
  sizes: number[] = []
  add(x: number, y: number, z: number, c: string, s: number, a = 0.45) {
    this.pos.push(x, y, z)
    this.co.push(...rgb(c).map((v) => v * a))
    this.sizes.push(s)
  }
  mesh() {
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.Float32BufferAttribute(this.pos, 3))
    g.setAttribute('tint', new T.Float32BufferAttribute(this.co, 3))
    g.setAttribute('size', new T.Float32BufferAttribute(this.sizes, 1))
    const mat = new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
      uniforms: { pixels: { value: 1000 }, pulse: { value: 1 } },
      vertexShader: `
 attribute float size;
 attribute vec3 tint;
 varying vec3 color;
 uniform float pixels,pulse;
 void main(){
 vec4 p=modelViewMatrix*vec4(position,1.);
 gl_PointSize=min(400.,size*pixels/max(1.,-p.z));p.z+=.12;
 gl_Position=projectionMatrix*p;color=tint*pulse;
 }`,
      fragmentShader: `
 varying vec3 color;
 void main(){
 float r=length(gl_PointCoord-.5)*2.;
 gl_FragColor=vec4(color,pow(max(0.,1.-r),3.));
 }`,
    })
    return new T.Points(g, mat)
  }
}
