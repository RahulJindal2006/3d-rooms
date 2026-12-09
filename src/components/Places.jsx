import { ROOMS, other } from '../lib/rooms.js'
import { enter, open } from '../lib/route.js'
import { set, useStore } from '../lib/store.js'

/**
 * The things to pick in the room that is on the stage, as a list: the same choices as the labels over the room,
 * for a keyboard, a screen reader, or a phone where the room is small. Its last row leads next door.
 * Under a part that is open, the list leaves that part out.
 */
export default function Places({ without = null }) {
  const room = useStore((s) => s.room)
  const near = useStore((s) => s.near)
  const next = ROOMS[other(room)]
  const point = (id) => ({
    onPointerEnter: () => set({ near: id }),
    onPointerLeave: () => set({ near: null }),
    onFocus: () => set({ near: id }),
    onBlur: () => set({ near: null }),
  })
  return (
    <ul className="places">
      {ROOMS[room].places
        .filter((spot) => spot.id !== without)
        .map((spot) => (
          <li key={spot.id}>
            <button type="button" className="place" data-place={spot.id} data-near={near === spot.id ? '' : undefined} onClick={() => open(spot.id)} {...point(spot.id)}>
              <span className="place-name">{spot.label}</span>
              <span className="place-where">{spot.where}</span>
            </button>
          </li>
        ))}
      <li>
        <button type="button" className="place" data-place="next" onClick={() => enter(next.id)}>
          <span className="place-name">{next.title}</span>
          <span className="place-where">next door</span>
        </button>
      </li>
    </ul>
  )
}
