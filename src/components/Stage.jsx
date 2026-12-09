import { Component, lazy, Suspense, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { ease, glide, goal, onPaint, show, turnTo } from '../lib/camera.js'
import { POSTER, posterTransform } from '../lib/poster.js'
import { NARROW, viewFor } from '../lib/frame.js'
import { ROOMS, ROOM_IDS } from '../lib/rooms.js'
import { enter, open } from '../lib/route.js'
import { set, setScene, useStore } from '../lib/store.js'
import { clamp, project, TURN_LIMIT } from '../lib/view.js'

const Scene = lazy(() => import('../scene/Scene.jsx'))

/** If the 3D scene cannot start (no WebGL, say), the page carries on with the still picture. */
class Quiet extends Component {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  componentDidCatch(error) {
    console.error('The room could not be drawn in 3D:', error)
    setScene({ failed: true })
  }
  render() {
    return this.state.failed ? null : this.props.children
  }
}

// ?picture keeps the page on its still pictures (for checking that they sit exactly where the 3D room does)
const PICTURE_ONLY = new URLSearchParams(location.search).has('picture')

/** The room's still picture, laid under whatever the view is. */
function Poster({ room }) {
  const picture = useRef(null)
  useEffect(
    () =>
      onPaint((view) => {
        if (picture.current) picture.current.style.transform = posterTransform(room, view)
      }),
    [room],
  )
  return <img ref={picture} className="poster" src={`/posters/${room}.webp`} width={POSTER.width} height={POSTER.height} alt="" decoding="async" />
}

/**
 * The labels on the things in the room. Each hangs from a point on its object by a thin line, the way parts are
 * named on a drawing, and follows that point wherever the view goes.
 */
function Callouts({ size }) {
  const room = useStore((s) => s.room)
  const section = useStore((s) => s.section)
  const near = useStore((s) => s.near)
  const layer = useRef(null)
  const spots = ROOMS[room].places

  useEffect(() => {
    if (!size) return
    const root = layer.current
    const stage = root.parentElement
    const narrow = size.width < NARROW
    const parts = spots.map((spot) => {
      const label = root.querySelector(`[data-callout="${spot.id}"]`)
      return { spot, label, line: root.querySelector(`[data-line="${spot.id}"]`), dot: root.querySelector(`[data-dot="${spot.id}"]`), w: label.offsetWidth, h: label.offsetHeight }
    })
    const GAP = 6
    const fits = (box) => box.x >= 8 && box.y >= 4 && box.x + box.w <= size.width - 8 && box.y + box.h <= size.height - 4
    const meets = (a, b) => a.x < b.x + b.w + GAP && b.x < a.x + a.w + GAP && a.y < b.y + b.h + GAP && b.y < a.y + a.h + GAP
    // moves a label clear of something it must not cover, the shortest way that keeps it on the stage
    const clear = (box, wall) => {
      if (!meets(box, wall)) return
      const ways = [
        [wall.x - GAP - box.w - box.x, 0],
        [wall.x + wall.w + GAP - box.x, 0],
        [0, wall.y - GAP - box.h - box.y],
        [0, wall.y + wall.h + GAP - box.y],
      ].sort((a, b) => Math.abs(a[0] + a[1]) - Math.abs(b[0] + b[1]))
      const way = ways.find(([dx, dy]) => fits({ ...box, x: box.x + dx, y: box.y + dy })) || ways[0]
      box.x += way[0]
      box.y += way[1]
    }
    return onPaint((view) => {
      const k = narrow ? clamp(view.zoom / 58, 0.62, 1.2) : clamp(view.zoom / 130, 0.7, 1.15)
      // what the labels must keep off: the stage's own controls, wherever they are at this size
      const origin = stage.getBoundingClientRect()
      const walls = [...stage.querySelectorAll('.rooms, .turn, .status')].map((el) => {
        const r = el.getBoundingClientRect()
        return { x: r.left - origin.left, y: r.top - origin.top, w: r.width, h: r.height }
      })
      const boxes = parts.map(({ spot, w, h }) => {
        const [ax, ay] = project(spot.at, view)
        const offset = narrow ? spot.narrow : spot.wide
        return { ax, ay, w, h, x: clamp(ax + offset[0] * k - w / 2, 8, size.width - w - 8), y: clamp(ay + offset[1] * k - h / 2, 4, size.height - h - 4) }
      })
      for (let round = 0; round < 3; round += 1) {
        for (const box of boxes) for (const wall of walls) clear(box, wall)
        for (let i = 0; i < boxes.length; i += 1) for (let j = i + 1; j < boxes.length; j += 1) clear(boxes[j], boxes[i])
      }
      parts.forEach(({ label, line, dot }, i) => {
        const { ax, ay, x, y, w, h } = boxes[i]
        const away = ax < -40 || ay < -40 || ax > size.width + 40 || ay > size.height + 40
        label.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`
        label.dataset.away = away ? '' : 'no'
        // the line runs from the object to the nearest edge of the label's plate (which is a little shorter than the button)
        const inset = (h - label.firstElementChild.offsetHeight) / 2
        line.setAttribute('x1', ax.toFixed(1))
        line.setAttribute('y1', ay.toFixed(1))
        line.setAttribute('x2', clamp(ax, x, x + w).toFixed(1))
        line.setAttribute('y2', clamp(ay, y + inset, y + h - inset).toFixed(1))
        dot.setAttribute('cx', ax.toFixed(1))
        dot.setAttribute('cy', ay.toFixed(1))
        line.style.opacity = dot.style.opacity = away ? 0 : ''
      })
    })
  }, [room, size, spots])

  const point = (id) => ({
    onPointerEnter: () => set({ near: id }),
    onPointerLeave: () => set({ near: null }),
    onFocus: () => set({ near: id }),
    onBlur: () => set({ near: null }),
  })

  return (
    <div className="callouts" ref={layer} data-shown={section ? undefined : ''} key={room}>
      <svg className="leaders" aria-hidden="true">
        {spots.map((spot) => (
          <g key={spot.id} data-near={near === spot.id ? '' : undefined}>
            <line data-line={spot.id} />
            <circle data-dot={spot.id} r="4.5" />
          </g>
        ))}
      </svg>
      {spots.map((spot) => (
        <button type="button" className="callout" key={spot.id} data-callout={spot.id} data-near={near === spot.id ? '' : undefined} tabIndex={section ? -1 : 0} onClick={() => open(spot.id)} {...point(spot.id)}>
          <span>{spot.label}</span>
        </button>
      ))}
    </div>
  )
}

function RoomSwitch() {
  const room = useStore((s) => s.room)
  return (
    <div className="rooms" role="group" aria-label="Room" data-room={room}>
      <span className="rooms-mark" aria-hidden="true" />
      {ROOM_IDS.map((id) => (
        <button type="button" key={id} aria-pressed={room === id} onClick={() => enter(id)}>
          {ROOMS[id].name}
        </button>
      ))}
    </div>
  )
}

/** Two buttons that turn the room a step: the same as dragging it, for a keyboard or a thumb. */
function Turn() {
  const [edge, setEdge] = useState(0)
  useEffect(
    () =>
      onPaint((view) => {
        const now = view.turn <= -TURN_LIMIT + 0.001 ? -1 : view.turn >= TURN_LIMIT - 0.001 ? 1 : 0
        setEdge((old) => (old === now ? old : now))
      }),
    [],
  )
  const by = (way) => {
    const from = goal()
    if (from) glide({ ...from, turn: clamp(from.turn + (way * TURN_LIMIT) / 2, -TURN_LIMIT, TURN_LIMIT) }, 360, ease.out)
  }
  return (
    <div className="turn">
      <button type="button" aria-label="Turn the room to the left" disabled={edge === 1} onClick={() => by(1)}>
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M14.5 6 8.5 12l6 6" />
        </svg>
      </button>
      <button type="button" aria-label="Turn the room to the right" disabled={edge === -1} onClick={() => by(-1)}>
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="m9.5 6 6 6-6 6" />
        </svg>
      </button>
    </div>
  )
}

function Status({ live }) {
  const scene = useStore((s) => s.scene)
  const room = useStore((s) => s.room)
  const section = useStore((s) => s.section)
  const here = scene[room]
  if (scene.failed) return <p className="status">A picture of the room: this browser could not draw it in 3D.</p>
  if (!live)
    return (
      <p className="status" role="status">
        Loading the room in 3D, {Math.round(here.loaded * 100)}%
        <span className="bar" aria-hidden="true">
          <span style={{ transform: `scaleX(${here.loaded})` }} />
        </span>
      </p>
    )
  return section ? null : <p className="status hint">Drag to turn the room.</p>
}

export default function Stage() {
  const box = useRef(null)
  const [size, setSize] = useState(null)
  const [wanted, setWanted] = useState(false)
  const [covered, setCovered] = useState(false)
  const room = useStore((s) => s.room)
  const section = useStore((s) => s.section)
  const live = useStore((s) => s.scene.live && s.scene[s.room].ready)
  const shown = useRef(null)
  const drag = useRef(null)

  useLayoutEffect(() => {
    const measure = () => {
      const rect = box.current.getBoundingClientRect()
      setSize((old) => (old && old.width === rect.width && old.height === rect.height ? old : { width: rect.width, height: rect.height }))
    }
    measure()
    const watcher = new ResizeObserver(measure)
    watcher.observe(box.current)
    return () => watcher.disconnect()
  }, [])

  // the view follows what is open: a cut when the stage changes size, a glide when the visitor picks something
  useEffect(() => {
    if (!size) return
    const next = viewFor(room, section, size)
    const before = shown.current
    shown.current = { room, section, size }
    if (!before || before.size !== size) show(next)
    else if (before.room !== room) glide(next, 1300, ease.inOut)
    else glide(next, 900, ease.out)
  }, [room, section, size])

  // the 3D code is fetched once the page itself is on screen
  useEffect(() => {
    if (PICTURE_ONLY) return
    const id = requestAnimationFrame(() => requestAnimationFrame(() => setWanted(true)))
    return () => cancelAnimationFrame(id)
  }, [])

  // the still picture stays under the 3D one until that has faded in over it
  useEffect(() => {
    if (!live) return
    const id = setTimeout(() => setCovered(true), 700)
    return () => {
      clearTimeout(id)
      setCovered(false)
    }
  }, [live])

  // dragging sideways turns the room; up and down is left to the page, so that it still scrolls under a thumb
  const down = (event) => {
    if (!live || event.button > 0 || event.target.closest('button, a')) return
    drag.current = { id: event.pointerId, x: event.clientX, turn: goal().turn, on: false }
  }
  const move = (event) => {
    const held = drag.current
    if (!held || held.id !== event.pointerId) return
    const dx = event.clientX - held.x
    if (!held.on) {
      if (Math.abs(dx) < 6) return
      held.on = true
      box.current.setPointerCapture(event.pointerId)
      box.current.dataset.turning = ''
    }
    turnTo(held.turn - dx * 0.0035)
  }
  const up = (event) => {
    if (drag.current?.on) {
      if (box.current.hasPointerCapture(event.pointerId)) box.current.releasePointerCapture(event.pointerId)
      delete box.current.dataset.turning
    }
    drag.current = null
  }

  return (
    <section className="stage" ref={box} aria-label={ROOMS[room].looks} data-live={live ? '' : undefined} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}>
      <div className="picture">
        {!covered && <Poster room={room} key={room} />}
        <div className="live">
          {wanted && size && (
            <Quiet>
              <Suspense fallback={null}>
                <Scene size={size} />
              </Suspense>
            </Quiet>
          )}
        </div>
      </div>
      {size && <Callouts size={size} />}
      <RoomSwitch />
      {live && <Turn />}
      <Status live={live} />
    </section>
  )
}
