import { ROOMS } from './rooms.js'
import { fit, project } from './view.js'

// Each room has a still picture of itself (public/posters), taken from the usual corner. It is what the stage shows
// until the 3D room has arrived, and what it keeps showing where 3D cannot run. Because the picture was taken with
// a known view, it can be laid exactly under any other view from that corner by moving and scaling it, so the
// labels stay on their objects and going closer to the desk still goes closer to the desk.

export const POSTER = { width: 2000, height: 1250, zoom: 170 }

/** The view each still picture was taken with (tools/poster.py takes them with exactly this). */
export function posterView(room) {
  const whole = fit(ROOMS[room].bounds, POSTER, { top: 0, right: 0, bottom: 0, left: 0 })
  return { target: whole.target, zoom: POSTER.zoom, turn: 0, cx: POSTER.width / 2, cy: POSTER.height / 2 }
}

/** The CSS transform (from the picture's top left corner) that lays a room's picture under a view. */
export function posterTransform(room, view) {
  const made = posterView(room)
  const [x, y] = project(made.target, view)
  const k = view.zoom / made.zoom
  return `translate(${(x - made.cx * k).toFixed(2)}px, ${(y - made.cy * k).toFixed(2)}px) scale(${k.toFixed(5)})`
}
