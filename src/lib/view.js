// How a room is looked at. Both rooms are seen from the same height and, until someone turns them, from the same
// corner; the camera has no perspective, so a point in the room lands on the screen by two dot products. The 3D
// camera, the labels drawn over it and the still picture shown before it are all placed from this one description,
// which is why none of it needs a 3D library.
//
// A view is { target: [x, y, z], zoom, turn, cx, cy }:
//   target   the point in the room that the view is about
//   zoom     screen pixels to a metre of room
//   turn     how far the room has been turned from its usual corner, in radians (0 is the usual view)
//   cx, cy   where on the stage, in pixels from its top left, the target is drawn

const rad = (deg) => (deg * Math.PI) / 180

export const ELEVATION = rad(26.484) // how far above the horizon the rooms are seen from (as the first version had it)
export const AZIMUTH = rad(-45) // and from which corner
export const TURN_LIMIT = rad(22) // past this a wall gets in the way

export const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]]
export const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]]
export const scale = (a, k) => [a[0] * k, a[1] * k, a[2] * k]
export const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
export const clamp = (value, low, high) => Math.min(high, Math.max(low, value))

/** The three directions of the screen, as directions in the room: to the right, up, and out toward the viewer. */
export function basis(turn = 0) {
  const a = AZIMUTH + turn
  const ce = Math.cos(ELEVATION)
  const se = Math.sin(ELEVATION)
  return {
    right: [Math.cos(a), 0, -Math.sin(a)],
    up: [-Math.sin(a) * se, ce, -Math.cos(a) * se],
    back: [Math.sin(a) * ce, se, Math.cos(a) * ce],
  }
}

/** Where a point of the room is drawn: [x, y] in stage pixels, and how far in front of the target it is (metres). */
export function project(point, view) {
  const { right, up, back } = basis(view.turn)
  const d = sub(point, view.target)
  return [view.cx + view.zoom * dot(d, right), view.cy - view.zoom * dot(d, up), dot(d, back)]
}

/** The point of the room (on the plane through the target that faces the viewer) drawn at the stage's centre. */
export function centre(view, size) {
  const { right, up } = basis(view.turn)
  return add(view.target, add(scale(right, (size.width / 2 - view.cx) / view.zoom), scale(up, -(size.height / 2 - view.cy) / view.zoom)))
}

const corners = ({ min, max }) => [0, 1, 2, 3, 4, 5, 6, 7].map((i) => [i & 1 ? max[0] : min[0], i & 2 ? max[1] : min[1], i & 4 ? max[2] : min[2]])

/**
 * The view that shows a whole box (a room) inside a stage, as large as it fits with `pad` pixels clear on each side:
 * pad is { top, right, bottom, left }. The box is measured as it looks from the usual corner.
 */
export function fit(bounds, size, pad) {
  const { right, up } = basis(0)
  const mid = scale(add(bounds.min, bounds.max), 0.5)
  let r0 = Infinity
  let r1 = -Infinity
  let u0 = Infinity
  let u1 = -Infinity
  for (const corner of corners(bounds)) {
    const d = sub(corner, mid)
    r0 = Math.min(r0, dot(d, right))
    r1 = Math.max(r1, dot(d, right))
    u0 = Math.min(u0, dot(d, up))
    u1 = Math.max(u1, dot(d, up))
  }
  const width = Math.max(1, size.width - pad.left - pad.right)
  const height = Math.max(1, size.height - pad.top - pad.bottom)
  const zoom = Math.min(width / (r1 - r0), height / (u1 - u0))
  return {
    target: add(mid, add(scale(right, (r0 + r1) / 2), scale(up, (u0 + u1) / 2))),
    zoom,
    turn: 0,
    cx: pad.left + width / 2,
    cy: pad.top + height / 2,
  }
}

/** A view part of the way from one to another. Zoom moves by ratio, so that halfway looks halfway. */
export function between(from, to, t) {
  const mix = (a, b) => a + (b - a) * t
  return {
    target: [mix(from.target[0], to.target[0]), mix(from.target[1], to.target[1]), mix(from.target[2], to.target[2])],
    zoom: from.zoom * Math.pow(to.zoom / from.zoom, t),
    turn: mix(from.turn, to.turn),
    cx: mix(from.cx, to.cx),
    cy: mix(from.cy, to.cy),
  }
}

export const same = (a, b) => !!a && !!b && a.zoom === b.zoom && a.turn === b.turn && a.cx === b.cx && a.cy === b.cy && a.target.every((v, i) => v === b.target[i])
