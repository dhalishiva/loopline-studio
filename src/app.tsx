import React, {
  useState,
  useEffect,
  useRef,
  CSSProperties,
  ReactNode,
} from 'react'
import { createRoot } from 'react-dom/client'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Play,
  Pause,
  SkipBack,
  ChevronDown,
  ChevronUp,
  Volume2,
  VolumeX,
  AudioLines,
  Share2,
  Sunset,
  Moon,
  CloudRain,
  Snowflake,
  CircleHelp,
  Drum,
  Guitar,
  Piano,
  Waves,
  Undo2,
  Dices,
  Minus,
  Plus,
  SlidersHorizontal,
  Maximize,
  ScanLine,
  TrainFront,
  Check,
  Copy,
  X,
  Camera,
  Trash2,
  MousePointer2,
  Music2,
  Orbit,
  Link2,
} from 'lucide-react'
import { view } from './camera'
import {
  colors,
  names,
  drumNames,
  pitches,
  Engine,
  initial,
  Mix,
  sounds,
  presets,
  encode,
  remix,
} from './music'
import '@fontsource/noto-sans-jp/700.css'
import '@fontsource-variable/manrope'
import '@fontsource-variable/space-grotesk'
import './style.css'

const World = React.lazy(() => import('./World'))
const interactive = !!document.createElement('canvas').getContext('webgl2')
const engine = new Engine(initial())
const tracks = [Drum, Guitar, Piano, Waves]
const weathers = ['Sunset', 'Midnight', 'Rain', 'Snow']
const styleColor = (c: string) => ({ '--c': c }) as CSSProperties
function Btn({
  label,
  action,
  children,
  cls = '',
  active,
  disabled,
}: {
  label: string
  action: () => void
  children: ReactNode
  cls?: string
  active?: boolean
  disabled?: boolean
}) {
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      onClick={action}
      className={cls}
      aria-pressed={active}
      disabled={disabled}
    >
      {children}
    </button>
  )
}
function Range({
  name,
  n,
  on,
  max = 1,
}: {
  name: string
  n: number
  on: (v: number) => void
  max?: number
}) {
  return (
    <input
      type="range"
      aria-label={name}
      min={0}
      max={max}
      value={n}
      step={0.01}
      style={{ '--v': (100 * n) / max + '%' } as CSSProperties}
      onChange={(e) => on(+e.target.value)}
    />
  )
}
function Logo() {
  return (
    <div className="logo">
      <svg
        viewBox="0 0 52 44"
        fill="none"
        stroke="currentColor"
        strokeWidth="5.3"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M4 29 16 9c5-8 13-2 9 5L14 32c-4 7 4 13 9 5L36 14c4-7 12-2 8 5L35 34" />
        <path d="M23 37 39 9" />
      </svg>
      Loopline
    </div>
  )
}
function App() {
  const [m, set] = useState(engine.mix),
    [playing, playState] = useState(false),
    [step, stepTo] = useState(-1)
  const [vol, volume] = useState(engine.volume),
    [panel, open] = useState(''),
    [cin, cinema] = useState(false),
    [small, collapse] = useState(false)
  const [focus, follow] = useState(-1),
    [message, notify] = useState(''),
    [edit, editor] = useState([0, 0])
  const historyRef = useRef<Mix[]>([]),
    timer = useRef(0),
    resume = useRef(0),
    last = useRef(''),
    hold = useRef(0),
    held = useRef(false),
    unmute = useRef(vol)
  const toast = (msg: string) => {
    notify(msg)
    clearTimeout(timer.current)
    timer.current = window.setTimeout(() => notify(''), 1900)
  }
  const apply = (a: Mix, key = '') => {
    if (!key || key !== last.current)
      historyRef.current = [...historyRef.current.slice(-49), engine.mix]
    last.current = key
    engine.update(a)
    set(a)
  }
  const undo = () => {
    const a = historyRef.current.pop()
    last.current = ''
    if (a) {
      set(a)
      engine.update(a)
    }
  }
  const channel = (
    k: number,
    p: 'level' | 'voice' | 'mute',
    v: number | boolean,
  ) => {
    const row = [...m[p]]
    row[k] = v
    apply({ ...m, [p]: row }, p === 'level' ? p + k : '')
  }
  const changeVolume = (v: number) => {
    if (v > 0) unmute.current = v
    volume(v)
    engine.volume = v
    engine.update(engine.mix)
  }
  const play = () => {
    if (engine.playing) {
      resume.current = Math.floor(engine.position) % 16
      engine.stop()
      playState(false)
    } else {
      engine.play(resume.current)
      playState(true)
    }
  }
  const restart = () => {
    resume.current = 0
    stepTo(-1)
    if (engine.playing) engine.play()
  }
  const choose = (k: number) => {
    view.follow = k
    follow(k)
    open('')
    if (k >= 0 && !engine.playing) play()
  }
  const reset = () => {
    Object.assign(view, { angle: 0, tilt: 0, zoom: 1 })
    choose(-1)
  }
  const movie = () => {
    view.cinema = !view.cinema
    cinema(view.cinema)
    if (view.cinema) {
      choose(-1)
      if (!engine.playing) play()
    }
  }
  const note = (k: number, i: number, n: number) => {
    const steps = m.steps.map((r) => [...r])
    steps[k][i] = n
    apply({ ...m, steps })
    if (n && !engine.playing) {
      engine.ready()
      engine.hit(k, n, engine.ctx.currentTime + 0.01)
    }
  }
  const inspect = (k: number, i: number) => {
    editor([k, i])
    open('Note')
  }
  const bpm = (n: number) =>
    apply({ ...m, bpm: Math.max(55, Math.min(180, n)) }, 'tempo')
  useEffect(() => {
    try {
      localStorage.setItem('loopline.1', encode(m))
    } catch {}
    if (location.hash) history.replaceState(null, '', location.pathname)
  }, [m])
  useEffect(() => {
    if (!playing) return
    let id = 0
    const tick = () => {
      stepTo(Math.floor(engine.position) % 16)
      id = requestAnimationFrame(tick)
    }
    tick()
    return () => cancelAnimationFrame(id)
  }, [playing])
  useEffect(() => {
    const keyboard = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (cin) movie()
        else open('')
        return
      }
      if ((e.target as HTMLElement)?.matches('input,select')) return
      if (e.code === 'Space') {
        e.preventDefault()
        if (!e.repeat) play()
      }
      if (e.key.toLowerCase() === 'z' && (e.ctrlKey || e.metaKey)) {
        e.preventDefault()
        undo()
      }
      if (interactive && !panel && e.key.toLowerCase() === 'c') movie()
    }
    window.addEventListener('keydown', keyboard)
    return () => window.removeEventListener('keydown', keyboard)
  })
  useEffect(() => {
    const load = () => {
      if (!location.hash) return
      apply(initial())
      restart()
      open('')
    }
    window.addEventListener('hashchange', load)
    return () => window.removeEventListener('hashchange', load)
  })
  const url = location.origin + location.pathname + '#' + encode(m)
  const [k, i] = edit
  const active = playing ? step : -1
  const weather = (
    <div className="weather glass">
      {[Sunset, Moon, CloudRain, Snowflake].map((Icon, j) => (
        <Btn
          key={j}
          label={weathers[j]}
          active={m.weather === j}
          action={() => apply({ ...m, weather: j })}
        >
          <Icon />
        </Btn>
      ))}
    </div>
  )
  return (
    <main className={(cin ? 'cin ' : '') + (small ? 'small' : '')}>
      <div
        className={'city ' + (!interactive ? 'still weather' + m.weather : '')}
      >
        {interactive ? (
          <React.Suspense fallback={null}>
            <World engine={engine} />
          </React.Suspense>
        ) : (
          <span className="notice">Static view · 3D requires WebGL 2</span>
        )}
      </div>
      {!cin ? (
        <>
          <header>
            <Logo />
            {weather}
            <div className="right">
              <Btn
                label="How to play"
                cls="help"
                action={() => open('How to play')}
              >
                <CircleHelp />
              </Btn>
              <Btn
                label="Share loop"
                cls="share glass"
                action={() => open('Share loop')}
              >
                <Share2 /> <span>Share</span>
              </Btn>
            </div>
          </header>
          {interactive && (
            <div className="views">
              <Btn
                label="Choose camera"
                cls="camera glass"
                action={() => open('Camera')}
              >
                {focus === -1 ? (
                  <Camera />
                ) : (
                  <TrainFront style={{ color: colors[focus] }} />
                )}
                {focus < 0 ? 'City view' : names[focus] + ' line'}
                <ChevronDown />
              </Btn>
              <div className="control glass">
                <Btn
                  label="Zoom out"
                  action={() => {
                    choose(-1)
                    view.zoom = Math.max(0.76, view.zoom - 0.17)
                  }}
                >
                  <Minus />
                </Btn>
                <Btn
                  label="Zoom in"
                  action={() => {
                    choose(-1)
                    view.zoom = Math.min(2.45, view.zoom + 0.17)
                  }}
                >
                  <Plus />
                </Btn>
                <em />
                <Btn label="Reset camera" action={reset}>
                  <ScanLine />
                </Btn>
                <em />
                <Btn label="Cinematic mode (C)" action={movie}>
                  <Maximize />
                </Btn>
              </div>
            </div>
          )}
          <section className="studio">
            <div className="transport">
              <div className="playback">
                <Btn
                  label={playing ? 'Pause' : 'Play'}
                  cls="play"
                  action={play}
                >
                  {playing ? (
                    <Pause fill="currentColor" />
                  ) : (
                    <Play fill="currentColor" />
                  )}
                </Btn>
                <Btn label="Restart loop" action={restart}>
                  <SkipBack fill="currentColor" />
                </Btn>
              </div>
              <em />
              <Btn
                label="Choose loop"
                cls="preset"
                action={() => open('Choose loop')}
              >
                <span
                  className={
                    'cover cover' + presets.findIndex((a) => a.name === m.name)
                  }
                />
                <strong>{m.name}</strong>
                <ChevronDown />
              </Btn>
              <em />
              <div className="tempo">
                <Btn label="Slower" action={() => bpm(m.bpm - 1)}>
                  <Minus />
                </Btn>
                <Btn label="Set tempo" action={() => open('Tempo')}>
                  {m.bpm} <small>BPM</small>
                </Btn>
                <Btn label="Faster" action={() => bpm(m.bpm + 1)}>
                  <Plus />
                </Btn>
              </div>
              <div className="spacer" />
              <div className="tools">
                <Btn
                  label="Undo"
                  disabled={!historyRef.current.length}
                  action={undo}
                >
                  <Undo2 />
                </Btn>
                <Btn
                  label="Randomize pattern"
                  action={() => {
                    apply(remix(m))
                    toast('New pattern · Undo to restore')
                  }}
                >
                  <Dices />
                </Btn>
                <Btn label="Mixer" cls="mixer" action={() => open('Mixer')}>
                  <SlidersHorizontal />
                  <span>Mixer</span>
                </Btn>
              </div>
              <em />
              <div className="volume">
                <Btn
                  label={vol ? 'Mute master' : 'Unmute master'}
                  action={() => changeVolume(vol ? 0 : unmute.current)}
                >
                  {vol ? <Volume2 /> : <VolumeX />}
                </Btn>
                <Range name="Master volume" n={vol} on={changeVolume} />
              </div>
              <em className="fold" />
              <Btn
                label={small ? 'Show sequencer' : 'Hide sequencer'}
                cls="fold"
                action={() => collapse(!small)}
              >
                {small ? <ChevronUp /> : <ChevronDown />}
              </Btn>
            </div>
            {!small && (
              <div className="grid">
                <div className="row count">
                  <div className="title">
                    <AudioLines /> <span>Sequencer</span>
                  </div>
                  {m.steps[0].map((_, i) => (
                    <button
                      key={i}
                      className={active === i ? 'here' : ''}
                      title={'Start at step ' + (i + 1)}
                      onClick={() => {
                        resume.current = i
                        engine.play(i)
                        playState(true)
                      }}
                    >
                      {String(i + 1).padStart(2, '0')}
                    </button>
                  ))}
                </div>
                {tracks.map((Icon, k) => (
                  <div
                    className={'row line ' + (m.mute[k] ? 'muted' : '')}
                    key={k}
                    style={styleColor(colors[k])}
                  >
                    <div className="title">
                      <Btn
                        label={names[k] + ' settings'}
                        cls="instrument"
                        action={() => open('Mixer')}
                      >
                        <Icon />
                        <span>{names[k]}</span>
                      </Btn>
                      <Btn
                        label={(m.mute[k] ? 'Unmute ' : 'Mute ') + names[k]}
                        cls="mute"
                        action={() => channel(k, 'mute', !m.mute[k])}
                      >
                        {m.mute[k] ? <VolumeX /> : <Volume2 />}
                      </Btn>
                    </div>
                    {m.steps[k].map((n, i) => (
                      <button
                        key={i}
                        aria-label={names[k] + ' step ' + (i + 1)}
                        aria-pressed={!!n}
                        title={
                          (n ? (k ? pitches : drumNames)[n - 1] + ' · ' : '') +
                          'Click to toggle, hold to edit'
                        }
                        className={
                          'pad ' +
                          (active === i ? 'now ' : '') +
                          (n ? 'on' : '')
                        }
                        onPointerDown={(e) => {
                          if (e.button !== 0) return
                          held.current = false
                          clearTimeout(hold.current)
                          hold.current = window.setTimeout(() => {
                            held.current = true
                            inspect(k, i)
                          }, 480)
                        }}
                        onPointerLeave={() => clearTimeout(hold.current)}
                        onPointerUp={() => clearTimeout(hold.current)}
                        onPointerCancel={() => clearTimeout(hold.current)}
                        onClick={(e) => {
                          if (e.shiftKey) inspect(k, i)
                          else if (!held.current || !e.detail)
                            note(
                              k,
                              i,
                              n
                                ? 0
                                : presets[0].steps[k][i] ||
                                    (k
                                      ? [1, 3, 5, 7][(i + k) % 4]
                                      : i % 4 === 0
                                        ? 1
                                        : 3),
                            )
                          held.current = false
                        }}
                        onContextMenu={(e) => {
                          e.preventDefault()
                          inspect(k, i)
                        }}
                      />
                    ))}
                  </div>
                ))}
              </div>
            )}
          </section>
        </>
      ) : (
        <Btn cls="exit glass" label="Exit cinematic mode" action={movie}>
          <X /> Exit
        </Btn>
      )}
      <AnimatePresence>
        {!!panel && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="shade"
            onMouseDown={(e) => {
              if (e.target === e.currentTarget) open('')
            }}
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-label={panel}
              initial={{ scale: 0.97, y: 10 }}
              animate={{ scale: 1, y: 0 }}
              transition={{ duration: 0.16 }}
              className="panel"
            >
              <div className="heading">
                <h2>
                  {panel === 'Note' ? names[k] + ' · Step ' + (i + 1) : panel}
                </h2>
                <Btn label="Close" action={() => open('')}>
                  <X />
                </Btn>
              </div>
              {panel === 'Choose loop' && (
                <>
                  {presets.map((a, index) => (
                    <button
                      key={index}
                      className="option"
                      onClick={() => {
                        apply({ ...a, weather: m.weather })
                        restart()
                        open('')
                      }}
                    >
                      <span className={'cover cover' + index} />
                      {a.name}
                      <small>{a.bpm} BPM</small>
                      {m.name === a.name && <Check />}
                    </button>
                  ))}
                  <button
                    className="option"
                    onClick={() => {
                      apply({
                        ...m,
                        name: 'Custom loop',
                        steps: m.steps.map((r) => r.map(() => 0)),
                      })
                      restart()
                      open('')
                    }}
                  >
                    <Trash2 />
                    Clear pattern
                  </button>
                </>
              )}
              {panel === 'Camera' &&
                ['City view', ...names.map((n) => n + ' line')].map((n, j) => (
                  <button
                    key={j}
                    className="option"
                    onClick={() => (j ? choose(j - 1) : reset())}
                  >
                    {j ? (
                      <TrainFront style={{ color: colors[j - 1] }} />
                    ) : (
                      <Camera />
                    )}
                    {n}
                    {focus === j - 1 && <Check />}
                  </button>
                ))}
              {panel === 'Share loop' && (
                <>
                  <p>
                    Anyone with this link can play and remix your version of{' '}
                    {m.name}.
                  </p>
                  <div className="link">
                    <Link2 />
                    <input
                      aria-label="Loop URL"
                      readOnly
                      value={url}
                      onFocus={(e) => e.target.select()}
                    />
                  </div>
                  <button
                    className="primary"
                    onClick={async () => {
                      try {
                        await navigator.clipboard.writeText(url)
                        open('')
                        toast('Loop link copied')
                      } catch {
                        document
                          .querySelector<HTMLInputElement>('.link input')
                          ?.select()
                        toast('Select and copy the link')
                      }
                    }}
                  >
                    <Copy /> Copy link
                  </button>
                </>
              )}
              {panel === 'How to play' && (
                <>
                  <p>
                    <Music2 />
                    Press Play or hit Space. Each line plays one instrument. The
                    numbered steps loop from 1 to 16.
                  </p>
                  <p>
                    <MousePointer2 />
                    Tap a pad to add or remove a note. Hold or right-click it to
                    choose a pitch or drum sound.
                  </p>
                  <p>
                    <Orbit />
                    Drag the city to orbit. Use City view to ride a train, or
                    press C for cinematic mode.
                  </p>
                  <p>
                    <Link2 />
                    Your last loop saves on this device. Share a link to let
                    friends remix it.
                  </p>
                  <button className="primary" onClick={() => open('')}>
                    Got it
                  </button>
                </>
              )}
              {panel === 'Tempo' && (
                <>
                  <h1>{m.bpm} BPM</h1>
                  <input
                    type="range"
                    min="55"
                    max="180"
                    aria-label="Tempo"
                    style={
                      { '--v': (m.bpm - 55) / 1.25 + '%' } as CSSProperties
                    }
                    value={m.bpm}
                    onChange={(e) => bpm(+e.target.value)}
                  />
                </>
              )}
              {panel === 'Note' && (
                <div className="pitches" style={styleColor(colors[k])}>
                  {['Off', ...(k ? pitches : drumNames)].map((a, j) => (
                    <Btn
                      key={j}
                      label={a}
                      active={m.steps[k][i] === j}
                      action={() => {
                        note(k, i, j)
                        open('')
                      }}
                    >
                      {a}
                    </Btn>
                  ))}
                </div>
              )}
              {panel === 'Mixer' && (
                <>
                  {tracks.map((Icon, j) => (
                    <div
                      key={j}
                      className="strip"
                      style={styleColor(colors[j])}
                    >
                      <div>
                        <Icon />
                        {names[j]}
                        <select
                          aria-label={names[j] + ' sound'}
                          value={m.voice[j]}
                          onChange={(e) => channel(j, 'voice', +e.target.value)}
                        >
                          {sounds[j].map((s, t) => (
                            <option key={s} value={t}>
                              {s}
                            </option>
                          ))}
                        </select>
                        <Btn
                          label={'Toggle ' + names[j]}
                          action={() => channel(j, 'mute', !m.mute[j])}
                        >
                          {m.mute[j] ? <VolumeX /> : <Volume2 />}
                        </Btn>
                      </div>
                      <Range
                        name={names[j] + ' level'}
                        n={m.level[j]}
                        on={(v) => channel(j, 'level', v)}
                      />
                    </div>
                  ))}
                  <div className="strip">
                    <div>Delay send</div>
                    <Range
                      name="Delay send"
                      n={m.echo}
                      max={0.65}
                      on={(v) => apply({ ...m, echo: v }, 'delay')}
                    />
                  </div>
                  <div className="strip">
                    <div>Master volume</div>
                    <Range name="Volume" n={vol} on={changeVolume} />
                  </div>
                </>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
      {message && (
        <div className="toast glass" role="status">
          {message}
        </div>
      )}
    </main>
  )
}
createRoot(document.getElementById('root')!).render(<App />)
