import { ROOM_IDS, SECTIONS, roomOf } from './rooms.js'
import { get, set, subscribe } from './store.js'

// The address says what is open: #business or #engineering for a room, #projects, #about and so on for a part of the
// page. The first version of this site had /about, /projects and /contact as pages; those still land in the right
// place. On the business address the business room is the one the page opens in.

const home = /business/.test(location.hostname) ? 'business' : 'engineering'
const OLD = { '/about': 'about', '/projects': 'projects', '/contact': 'contact' }

function read() {
  const name = decodeURIComponent(location.hash.replace(/^#\/?/, ''))
  if (ROOM_IDS.includes(name)) return { room: name, section: null }
  if (SECTIONS.includes(name)) return { room: roomOf(name) || get().room, section: name }
  return name === '' && !started ? { room: home, section: null } : { section: null }
}

const hashFor = (state) => (state.section ? `#${state.section}` : state.room === home ? '' : `#${state.room}`)

let started = false

export function startRoute() {
  const old = OLD[location.pathname.replace(/\/+$/, '')]
  if (old) history.replaceState(null, '', `/#${old}`)
  set(read())
  started = true
  addEventListener('hashchange', () => set(read()))
  subscribe((state) => {
    const wanted = hashFor(state)
    if (wanted === location.hash) return
    // a plain address for a room's own introduction, without a trailing #
    if (wanted) location.hash = wanted
    else history.pushState(null, '', location.pathname + location.search)
  })
}

/** Open a part of the page (null: back to the room). A part that lives in the other room takes the visitor there. */
export function open(section) {
  set({ section, room: (section && roomOf(section)) || get().room, near: null, picked: true })
}

export function enter(room) {
  set({ room, section: null, near: null })
}
