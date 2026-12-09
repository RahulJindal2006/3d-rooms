import { between, clamp, TURN_LIMIT } from './view.js'

// The view on screen right now, and the way from it to the next one. Everything that draws the room listens here:
// the 3D camera, the labels, the still picture. A change is either a cut (show) or a glide that takes a set time
// however many frames the machine manages in it.

let view = null
let move = null
let frame = 0
const listeners = new Set()

/**
 * still: every change is a cut. Set for people who ask for less motion, and on a machine too slow to glide (slow).
 */
export const motion = { still: false, slow: false }

export const ease = {
  out: (t) => 1 - Math.pow(1 - t, 4),
  inOut: (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2),
}

export const current = () => view
export const moving = () => move !== null
/** Where the view is headed (or is, when it is at rest). */
export const goal = () => (move ? move.to : view)

export function watch(listener) {
  listeners.add(listener)
  if (view) listener(view)
  return () => listeners.delete(listener)
}

function tell() {
  for (const listener of listeners) listener(view)
  if (!drawnIn3d) painted(view)
}

// The labels over the room are moved in the same frame as the room itself. While the 3D scene is drawing, that is
// the frame it draws (it calls painted); otherwise it is the moment the view changes.
const painters = new Set()
let drawnIn3d = false

export function onPaint(listener) {
  painters.add(listener)
  if (view) listener(view)
  return () => painters.delete(listener)
}

export function painted(shown) {
  for (const painter of painters) painter(shown)
}

export function setPainter(scene) {
  drawnIn3d = scene
  if (!scene && view) painted(view)
}

function stop() {
  if (frame) cancelAnimationFrame(frame)
  frame = 0
  move = null
}

/** Cut to a view. */
export function show(next) {
  stop()
  view = next
  tell()
}

function step(now) {
  frame = 0
  if (!move) return
  const t = clamp((now - move.start) / move.ms, 0, 1)
  view = t >= 1 ? move.to : between(move.from, move.to, move.ease(t))
  if (t >= 1) move = null
  tell()
  if (move) frame = requestAnimationFrame(step)
}

/** Glide to a view over `ms` milliseconds. */
export function glide(next, ms, easing = ease.out) {
  if (!view || motion.still || ms <= 0) return show(next)
  stop()
  move = { from: view, to: next, start: performance.now(), ms, ease: easing }
  frame = requestAnimationFrame(step)
}

/** Turn the room to an angle (radians from its usual corner), as far as the walls allow. */
export function turnTo(turn) {
  if (!view) return
  const next = { ...goal(), turn: clamp(turn, -TURN_LIMIT, TURN_LIMIT) }
  show(next)
}
