import { ROOMS, place } from './rooms.js'
import { fit } from './view.js'

export const NARROW = 560 // a stage narrower than this (a phone) gets smaller labels, set closer to their objects

/**
 * The view for a room, or for one of the things in it, on a stage of this size. The whole room is framed with space
 * left for what lies over the stage: on a wide stage the room switch above it, on a narrow one the controls below.
 */
export function viewFor(room, section, size) {
  const pad = size.width < NARROW ? { top: 40, right: 12, bottom: 72, left: 12 } : { top: 56, right: 48, bottom: 64, left: 48 }
  const whole = fit(ROOMS[room].bounds, size, pad)
  const spot = section ? place(room, section) : null
  if (!spot) return whole
  return { target: spot.look, zoom: whole.zoom * spot.close, turn: 0, cx: size.width / 2, cy: size.height / 2 }
}
