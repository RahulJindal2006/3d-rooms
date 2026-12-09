import { useSyncExternalStore } from 'react'

// What the page is showing. The page's words, the labels over the room and the 3D scene (which is fetched apart
// from the page) all read from here.
//
//   room      'engineering' or 'business': which room is on the stage
//   section   the section open beside it (null: the room's own introduction)
//   project   which project is on the desk's monitor
//   near      the place whose label or list row is under the pointer or focused (null: none)
//   picked    the visitor has opened or closed a part (so what shows next comes in with a short fade;
//             what the page arrives with does not)
//   scene     how the 3D room is coming along: per room { loaded: 0..1, ready }, and
//             live (it is being drawn in 3D), failed (it cannot be: the still picture stays),
//             slow (the machine could not keep up with a glide: it is given cuts and a plainer picture)

let state = {
  room: 'engineering',
  section: null,
  project: 'optima',
  near: null,
  picked: false,
  scene: { engineering: { loaded: 0, ready: false }, business: { loaded: 0, ready: false }, live: false, failed: false, slow: false },
}
const listeners = new Set()

export const get = () => state

export function set(patch) {
  const next = typeof patch === 'function' ? patch(state) : patch
  let changed = false
  for (const key in next) if (next[key] !== state[key]) changed = true
  if (!changed) return
  state = { ...state, ...next }
  for (const listener of listeners) listener(state)
}

export function subscribe(listener) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

/** One part of the state, for a component: it draws again only when that part changes. */
export function useStore(pick) {
  return useSyncExternalStore(
    subscribe,
    () => pick(state),
    () => pick(state),
  )
}

export function setScene(patch) {
  set((s) => ({ scene: { ...s.scene, ...patch } }))
}

export function setRoomProgress(room, patch) {
  set((s) => ({ scene: { ...s.scene, [room]: { ...s.scene[room], ...patch } } }))
}
