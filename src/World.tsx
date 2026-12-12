import { Canvas, useFrame, useThree } from '@react-three/fiber'
import * as T from 'three'
import { useEffect, useMemo } from 'react'
import {
  atlas,
  skyArt,
  skyVertex,
  skyFragment,
  cityVertex,
  cityFragment,
  random,
} from './art'
import { buildCity } from './city'
import type { Engine } from './music'
import { view } from './camera'
const clamp = T.MathUtils.clamp
function City({ engine }: { engine: Engine }) {
  const { gl, camera, scene, size, setDpr } = useThree()
  const cam = camera as T.PerspectiveCamera
  const state = useMemo(() => {
    const uniforms = {
      atlas: { value: atlas() },
      art: { value: skyArt() },
      day: { value: 0 },
      storm: { value: 0 },
      time: { value: 0 },
      horizon: { value: 0.7 },
      aspect: { value: 2 },
      offset: { value: 0 },
      snow: { value: 0 },
    }
    const mat = new T.ShaderMaterial({
      vertexShader: cityVertex,
      fragmentShader: cityFragment,
      uniforms,
      side: T.DoubleSide,
    })
    const { group, move, trains, pulses } = buildCity(mat)
    const sky = new T.Mesh(
      new T.PlaneGeometry(2, 2),
      new T.ShaderMaterial({
        uniforms,
        vertexShader: skyVertex,
        fragmentShader: skyFragment,
        depthWrite: false,
      }),
    )
    sky.frustumCulled = false
    sky.renderOrder = -10
    group.add(sky)
    const rt = new T.WebGLRenderTarget(640, 320),
      mirror = new T.PerspectiveCamera()
    const water = new T.Mesh(
      new T.PlaneGeometry(10, 90),
      new T.ShaderMaterial({
        uniforms: { ...uniforms, reflection: { value: rt.texture } },
        vertexShader: `varying vec4 screen;varying vec2 p;
 void main(){p=position.xy;screen=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_Position=screen;}`,
        fragmentShader: `varying vec4 screen;varying vec2 p;
 uniform sampler2D reflection;uniform float time,day,storm;
 void main(){
 vec2 uv=screen.xy/screen.w*.5+.5;
 float wave=sin(p.y*74.+time*3.+sin(p.x*13.2+p.y*8.))*sin(p.y*11.-time*2.);
 float s=sin(p.y*164.+p.x*4.+time*3.);
 uv+=vec2(.004*s,.012*wave+.005*s)*(1.+storm);
 vec3 color=texture2D(reflection,vec2(uv.x,1.-uv.y)).rgb;
 gl_FragColor=vec4(color*vec3(.64,.64,.86)+vec3(.017,.035,.088)+smoothstep(.84,1.,wave)*.14,1.);
 }`,
      }),
    )
    water.rotation.x = -Math.PI / 2
    group.add(water)
    const r = random(21),
      pts = new Float32Array(6000)
    for (let i = 0; i < pts.length; i++) pts[i] = r()
    const geom = new T.BufferGeometry()
    geom.setAttribute('position', new T.BufferAttribute(pts, 3))
    const weather = new T.Points(
      geom,
      new T.ShaderMaterial({
        uniforms,
        transparent: true,
        depthTest: false,
        depthWrite: false,
        vertexShader: `
 uniform float time,snow;
 varying float v;
 void main(){
 v=position.z;
 float y=fract(position.y-time*(.5+v)*mix(1.14,.08,snow));
 float x=fract(position.x+y*.075+sin(position.z*72.+time+position.y*3.)*.02*snow);
 gl_Position=vec4(x*2.-1.,y*2.-1.,0.,1.);
 gl_PointSize=mix(14.+v*13.,1.4+v*4.,snow);
 }`,
        fragmentShader: `
 uniform float storm,snow;
 varying float v;
 void main(){
 vec2 p=gl_PointCoord-.5;
 float a=mix(max(0.,1.-abs(p.x+.12*p.y)*25.)*.35,1.-smoothstep(.15,.5,length(p)),snow);
 gl_FragColor=vec4(.84,.92,1.,a*storm*(.2+v*.62));}`,
      }),
    )
    weather.frustumCulled = false
    weather.renderOrder = 20
    group.add(weather)
    const halos: T.Points<T.BufferGeometry, T.ShaderMaterial>[] = []
    group.traverse((o) => {
      if (o instanceof T.Points && o !== weather) halos.push(o)
    })
    return {
      uniforms,
      mat,
      group,
      move,
      trains,
      pulses,
      water,
      mirror,
      weather,
      rt,
      halos,
      slow: 0,
      clock: 0,
      prev: 0,
      angle: 0,
      tilt: 0,
      zoom: 1,
      focus: new T.Vector3(),
      frame: 0,
    }
  }, [])
  useEffect(() => {
    const el = gl.domElement
    let px = 0,
      py = 0,
      down = false
    const press = (e: PointerEvent) => {
      down = true
      px = e.clientX
      py = e.clientY
      el.setPointerCapture(e.pointerId)
    }
    const drag = (e: PointerEvent) => {
      if (!down || view.follow >= 0 || view.cinema) return
      view.angle = clamp(view.angle - (e.clientX - px) * 0.003, -1.16, 1.16)
      view.tilt = clamp(view.tilt + (e.clientY - py) * 0.002, -0.11, 0.72)
      px = e.clientX
      py = e.clientY
    }
    const end = () => (down = false)
    const wheel = (e: WheelEvent) => {
      e.preventDefault()
      view.zoom = clamp(view.zoom * Math.exp(-e.deltaY * 0.001), 0.76, 2.45)
    }
    el.addEventListener('pointerdown', press)
    el.addEventListener('pointermove', drag)
    el.addEventListener('lostpointercapture', end)
    el.addEventListener('wheel', wheel, { passive: false })
    return () => {
      el.removeEventListener('pointerdown', press)
      el.removeEventListener('pointermove', drag)
      el.removeEventListener('lostpointercapture', end)
      el.removeEventListener('wheel', wheel)
      state.rt.dispose()
    }
  }, [gl, state])
  useFrame(({ clock }, delta) => {
    const t = clock.elapsedTime,
      s = state,
      u = s.uniforms,
      dt = Math.min(delta, 0.1),
      blend = 1 - Math.exp(-dt * 4),
      m = engine.mix
    const aspect = size.width / size.height
    // Give slower GPUs a smaller render target after startup.
    if (s.frame > 12 && s.frame < 100 && delta > 0.045 && ++s.slow === 20)
      setDpr(0.85)
    u.time.value = t
    u.aspect.value = aspect
    u.day.value += ((m.weather === 0 ? 1 : 0) - u.day.value) * dt * 2
    u.storm.value += ((m.weather > 1 ? 1 : 0) - u.storm.value) * dt * 2
    u.snow.value += ((m.weather === 3 ? 1 : 0) - u.snow.value) * dt * 2
    s.weather.visible = u.storm.value > 0.01
    const pos = engine.position
    if (engine.playing) {
      s.clock += Math.max(0, pos - s.prev) * 0.34
    }
    s.prev = pos
    s.move(s.clock, t)
    s.pulses.forEach((p, k) => {
      const power =
        engine.playing && !m.mute[k] && m.steps[k][Math.floor(pos) % 16]
          ? Math.exp(-3.8 * (pos % 1)) * m.level[k]
          : 0
      p.visible = power > 0.012
      p.material.uniforms.pulse.value = power
      s.trains[k].forEach((car) => {
        ;(
          car.children[1] as T.Points<T.BufferGeometry, T.ShaderMaterial>
        ).material.uniforms.pulse.value = m.mute[k] ? 0.08 : 1 + power * 3
      })
    })
    const follow = view.follow >= 0,
      cin = view.cinema
    const target = follow
      ? s.trains[view.follow]
          .filter((_, i) => i % 4 === 1)
          .sort((a, b) => Math.abs(a.position.x) - Math.abs(b.position.x))[0]
          .position.clone()
      : new T.Vector3(aspect < 1 ? 2 : 0, 8.6, 0)
    if (follow) {
      target.y += 0.6
      target.x = clamp(target.x, -9, 9)
    }
    s.focus.lerp(target, s.frame ? blend : 1)
    s.angle +=
      ((follow ? 0.32 : cin ? 0.39 * Math.sin(t * 0.13) : view.angle) -
        s.angle) *
      blend
    s.tilt +=
      ((follow ? 0.24 : cin ? 0.095 + 0.09 * Math.sin(t * 0.19) : view.tilt) -
        s.tilt) *
      blend
    s.zoom +=
      ((follow ? 2.12 : cin ? 1.13 + Math.sin(t * 0.25) * 0.16 : view.zoom) -
        s.zoom) *
      blend
    const pitch = 0.066 + s.tilt,
      dist = 40 / s.zoom
    const fov = aspect < 1.38 ? Math.min(51, 34 + (1.38 - aspect) * 18) : 34
    cam.fov = fov
    cam.aspect = aspect
    cam.updateProjectionMatrix()
    cam.position
      .set(
        Math.sin(s.angle) * Math.cos(pitch),
        Math.sin(pitch),
        Math.cos(s.angle) * Math.cos(pitch),
      )
      .multiplyScalar(dist)
      .add(s.focus)
    cam.lookAt(s.focus)
    u.horizon.value =
      0.5 + Math.tan(pitch) / (2 * Math.tan((fov * Math.PI) / 360))
    u.offset.value = -s.angle * 1.43
    const px = gl.domElement.height / (2 * Math.tan((fov * Math.PI) / 360))
    s.halos.forEach((o) => (o.material.uniforms.pixels.value = px))
    if (s.frame++ % (s.slow >= 20 ? 4 : 2) === 0) {
      s.mirror.copy(cam)
      s.mirror.position.y *= -1
      s.mirror.lookAt(s.focus.x, -s.focus.y, s.focus.z)
      s.water.visible = false
      const show = s.weather.visible
      s.weather.visible = false
      gl.setRenderTarget(s.rt)
      gl.render(scene, s.mirror)
      gl.setRenderTarget(null)
      s.water.visible = true
      s.weather.visible = show
    }
    gl.render(scene, cam)
  }, 1)
  return <primitive object={state.group} />
}
export default function World({ engine }: { engine: Engine }) {
  return (
    <Canvas
      dpr={[1, 1.6]}
      gl={{
        antialias: true,
        alpha: false,
        powerPreference: 'high-performance',
      }}
      camera={{ near: 0.15, far: 190 }}
    >
      <City engine={engine} />
    </Canvas>
  )
}
