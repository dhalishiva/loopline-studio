import * as T from 'three'
export const PI = Math.PI,
  tau = PI * 2
export function random(seed: number) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return seed / 4294967296
  }
}
export function paint(w: number, h: number) {
  const el = document.createElement('canvas')
  el.width = w
  el.height = h
  return el.getContext('2d')!
}
export function texture(ctx: CanvasRenderingContext2D) {
  const t = new T.CanvasTexture(ctx.canvas)
  t.anisotropy = 4
  return t
}
export function atlas() {
  const c = paint(2048, 2048),
    r = random(43)
  c.fillStyle = '#fff'
  c.fillRect(0, 0, 2048, 2048)
  const win = ['#ffc58f', '#fff0bd', '#fca4ac', '#afcdff', '#8ebffc', '#80f1fa']
  for (let i = 0; i < 16; i++) {
    c.save()
    c.translate((i % 8) * 256, Math.floor(i / 8) * 512)
    const base = [
      '#202849',
      '#2e3259',
      '#34395a',
      '#343d69',
      '#252447',
      '#1a2446',
    ][i % 6]
    c.fillStyle = base
    c.fillRect(0, 0, 256, 512)
    const rows = 10,
      cols = [5, 7, 4, 8][i % 4],
      dx = 256 / cols,
      dy = 512 / rows
    for (let y = 0; y < rows; y++) {
      c.fillStyle = '#0e13363d'
      c.fillRect(0, y * dy, 256, 5)
      c.fillStyle = '#838cd532'
      c.fillRect(0, y * dy + 5, 256, 2)
      const tint = r(),
        lit = r()
      for (let x = 0; x < cols; x++) {
        const a = x * dx + 3,
          b = y * dy + 10,
          w = dx - (i % 3 === 0 ? 17 : 7),
          h = dy * (i % 2 ? 0.46 : 0.59)
        c.fillStyle = '#111735'
        c.fillRect(a - 2, b - 2, w + 4, h + 4)
        const hot = r() < lit * 0.77
        c.fillStyle = hot
          ? win[Math.floor((r() * 0.34 + tint * 0.66) * 6)]
          : r() < 0.48
            ? '#354577'
            : '#172145'
        c.globalAlpha = hot ? 0.55 + r() * 0.45 : 0.8
        c.fillRect(a, b, w, h)
        c.globalAlpha = 1
        if (hot) {
          c.fillStyle = '#fff8d478'
          c.fillRect(a, b, w, 3)
          c.fillStyle = '#15153555'
          c.fillRect(a, b + h * 0.62, w, h * 0.38)
        }
        if (i % 3 === 2) {
          c.fillStyle = '#111024aa'
          c.fillRect(a + w * 0.55, b, 2, h)
        }
        if (i % 4 === 0) {
          c.fillStyle = '#1a1c39'
          c.fillRect(0, b + h * 0.65, 256, 3)
          c.fillRect(a + 4, b + h * 0.65, 2, h * 0.42)
        }
      }
    }
    c.restore()
  }
  const signs = [
    '東京',
    'カラオケ',
    'ラーメン',
    'ゲーム',
    'ホテル',
    '電気',
    '居酒屋',
    'レコード',
    'ネオン',
    '未来',
    '音楽',
    '新宿',
    '喫茶',
    'アニメ',
    'ビール',
    'デパート',
  ]
  const ink = ['#ff457e', '#55f7ff', '#ff9352', '#b279ff', '#ff4d65', '#449fff']
  function signage() {
    signs.forEach((s, i) => {
      c.save()
      c.translate(i * 128, 1024)
      const col = ink[i % 6]
      c.fillStyle = '#17162f'
      c.fillRect(0, 0, 128, 512)
      c.fillStyle = i % 4 === 0 ? col : '#251d45'
      c.fillRect(6, 6, 116, 500)
      c.lineWidth = 5
      c.strokeStyle = col
      c.strokeRect(10, 10, 108, 492)
      c.textAlign = 'center'
      c.textBaseline = 'middle'
      c.font = '700 84px "Noto Sans JP",sans-serif'
      c.fillStyle = '#fff7ed'
      c.shadowColor = col
      c.shadowBlur = 12
      ;[...s].forEach((ch, j) => {
        c.fillText(ch, 64, 256 + (j - (s.length - 1) * 0.5) * 102, 93)
      })
      c.restore()
    })
    ;[
      'LOOP',
      '東京駅',
      '夜行',
      'ラムネ',
      'TOKYO',
      '音楽堂',
      'カフェ',
      'レトロ',
    ].forEach((s, i) => {
      c.save()
      c.translate((i % 4) * 512, 1536 + Math.floor(i / 4) * 224)
      const col = ink[(i + 1) % 6]
      c.fillStyle = '#191a3b'
      c.fillRect(0, 0, 512, 224)
      c.strokeStyle = col
      c.lineWidth = 7
      c.strokeRect(12, 12, 488, 200)
      c.font = '900 124px "Noto Sans JP",sans-serif'
      c.textAlign = 'center'
      c.textBaseline = 'middle'
      c.fillStyle = col
      c.shadowBlur = 17
      c.shadowColor = col
      c.fillText(s, 256, 112, 442)
      c.restore()
    })
  }
  signage()
  const map = texture(c)
  document.fonts
    .load(
      '700 84px "Noto Sans JP"',
      signs.join('') + '東京駅夜行ラムネ音楽堂カフェレトロ',
    )
    .then(() => {
      signage()
      map.needsUpdate = true
    })
    .catch(() => {})
  return map
}
export function skyArt() {
  const c = paint(3072, 1024),
    r = random(128)
  c.fillStyle = 'black'
  c.fillRect(0, 0, 3072, 1024)
  for (let i = 0; i < 1700; i++) {
    const x = r() * 3072,
      y = r() * 620,
      a = r() ** 4
    c.fillStyle = 'rgba(255,0,0,' + (0.32 + a * 0.68) + ')'
    c.beginPath()
    c.arc(x, y, 0.36 + a * 1.15, 0, tau)
    c.fill()
    if (i % 41 === 0) {
      c.fillRect(x - 0.45, y - 4, 1, 8)
      c.fillRect(x - 3, y - 0.45, 6, 1)
    }
  }
  for (let i = 0; i < 60; i++) {
    const x = r() * 3072,
      y = 310 + r() * 330,
      w = 40 + r() * 240
    c.fillStyle = 'rgba(0,255,0,' + (0.04 + r() * 0.13) + ')'
    for (let j = 0; j < 14; j++) {
      c.beginPath()
      c.ellipse(
        x + (r() - 0.5) * w,
        y + r() * 9,
        w * (0.08 + r() * 0.28),
        1 + r() ** 4 * 13,
        0,
        0,
        tau,
      )
      c.fill()
    }
  }
  for (let i = 0; i < 3; i++) {
    c.fillStyle = ['#00004c', '#000085', '#0000ad'][i]
    c.beginPath()
    c.moveTo(0, 1024)
    let drift = 0
    for (let x = 0; x <= 3072; x += 2) {
      drift = drift * 0.96 + (r() - 0.5) * 6
      const y =
        675 +
        i * 31 +
        Math.sin(x * 0.008 + i) * 23 +
        Math.sin(x * 0.027) * 6 +
        drift
      c.lineTo(x, y)
    }
    c.lineTo(3072, 1024)
    c.fill()
  }
  return texture(c)
}
export const skyVertex = `
varying vec2 vUv;
void main(){vUv=uv;gl_Position=vec4(position.xy,1.,1.);}`
export const skyFragment = `
varying vec2 vUv;
uniform sampler2D art;
uniform float day,storm,aspect,horizon,time,offset;
void main(){
 vec2 p=vec2((vUv.x-.5)*aspect,vUv.y-horizon);
 vec2 uv=vec2(fract(.5+(p.x+offset)*.32),.40+p.y);
 vec3 mask=texture2D(art,uv).rgb;
 float h=clamp(p.y*2.8+.02,0.,1.);
 vec3 a=mix(vec3(1.,.567,.602),vec3(1.,.79,.55),day);
 vec3 b=mix(vec3(.39,.29,.696),vec3(.98,.48,.48),day);
 vec3 d=mix(vec3(.033,.056,.179),vec3(.32,.25,.60),day);
 vec3 col=mix(mix(a,b,smoothstep(-.08,.155,p.y)),d,smoothstep(.03,.37,p.y));
 col+=mask.r*(1.-day)*smoothstep(.04,.3,p.y)*(.68+.22*sin(time*2.+uv.x*532.));
 vec2 moon=p-vec2(-min(.256*aspect,.54)-offset,.164);
 float l=length(moon);
 col+=vec3(1.,.69,.42)*(.33*exp(-l*10.)+.52*exp(-l*32.));
 col=mix(col,vec3(1.,.955,.827),1.-smoothstep(.046+day*.024,.0475+day*.024,l));
 col=mix(col,vec3(.98,.69,.79),mask.g*.73);
 col=mix(col,mix(vec3(.46,.35,.65),vec3(.62,.41,.62),day),mask.b);
 col=mix(col,vec3(.21,.249,.41)+vec3(.29,.25,.25)*(1.-h)+mask.g*.15,storm*.83);
 gl_FragColor=vec4(col,1.);
}`
export const cityVertex = `
attribute vec3 tint;
attribute float shine;
varying vec3 vColor;
varying vec2 vUv;
varying float depth,light;
void main(){
 vColor=tint;vUv=uv;light=shine;
 vec4 p=modelViewMatrix*vec4(position,1.);
 depth=-p.z;
 gl_Position=projectionMatrix*p;
}`
export const cityFragment = `
uniform sampler2D atlas;
uniform float day,storm;
varying vec3 vColor;
varying vec2 vUv;
varying float depth,light;
void main(){
 vec3 col=texture2D(atlas,vUv).rgb*vColor;
 col+=vec3(.27,.126,.06)*day*(1.-light);
 col*=1.+light*.18;
 float fog=1.-exp(-pow(max(0.,depth-19.)*.015,1.75));
 vec3 haze=mix(vec3(.61,.48,.78),vec3(1.,.65,.54),day);
 haze=mix(haze,vec3(.37,.43,.62),storm);
 col=mix(col,haze,fog*.91);col=pow(col,vec3(1.13,1.14,1.05));
 gl_FragColor=vec4(col,1.);
}`
