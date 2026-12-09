import assert from 'node:assert/strict'
import { test } from 'node:test'
import { viewFor } from '../src/lib/frame.js'
import { POSTER, posterTransform, posterView } from '../src/lib/poster.js'
import { ROOMS, ROOM_IDS, SECTIONS, place, roomOf } from '../src/lib/rooms.js'
import { basis, between, centre, dot, fit, project, TURN_LIMIT } from '../src/lib/view.js'

const near = (a, b, by = 1e-9) => Math.abs(a - b) <= by
const corners = ({ min, max }) => [0, 1, 2, 3, 4, 5, 6, 7].map((i) => [i & 1 ? max[0] : min[0], i & 2 ? max[1] : min[1], i & 4 ? max[2] : min[2]])
const STAGES = [
  { width: 827, height: 828 },
  { width: 390, height: 405 },
  { width: 320, height: 280 },
  { width: 1200, height: 1008 },
  { width: 768, height: 492 },
]

test('the three directions of the screen are square to each other, however the room is turned', () => {
  for (const turn of [0, 0.2, -0.3, TURN_LIMIT, -TURN_LIMIT]) {
    const { right, up, back } = basis(turn)
    for (const v of [right, up, back]) assert.ok(near(dot(v, v), 1))
    assert.ok(near(dot(right, up), 0) && near(dot(right, back), 0) && near(dot(up, back), 0))
    // right-handed: right x up points at the viewer
    const cross = [right[1] * up[2] - right[2] * up[1], right[2] * up[0] - right[0] * up[2], right[0] * up[1] - right[1] * up[0]]
    assert.ok(cross.every((v, i) => near(v, back[i])))
  }
})

test('the usual view is the one the first version of the site had', () => {
  const { right, up, back } = basis(0)
  const was = { right: [0.7071, 0, 0.7071], up: [0.3153, 0.8951, -0.3153], back: [-0.6329, 0.4459, 0.6329] }
  for (const [mine, theirs] of [
    [right, was.right],
    [up, was.up],
    [back, was.back],
  ])
    assert.ok(
      mine.every((v, i) => near(v, theirs[i], 1e-4)),
      `${mine} against ${theirs}`,
    )
})

test("a view's target is drawn where the view says, and the stage's centre is found again from it", () => {
  const size = { width: 800, height: 600 }
  const view = { target: [1, 0.5, -2], zoom: 120, turn: 0.1, cx: 300, cy: 200 }
  const [x, y, depth] = project(view.target, view)
  assert.ok(near(x, 300) && near(y, 200) && near(depth, 0))
  const [mx, my] = project(centre(view, size), view)
  assert.ok(near(mx, 400, 1e-6) && near(my, 300, 1e-6))
})

test('each room, framed, lies wholly inside its stage with the space asked for left clear', () => {
  for (const id of ROOM_IDS) {
    for (const size of STAGES) {
      const pad = { top: 40, right: 20, bottom: 60, left: 30 }
      const view = fit(ROOMS[id].bounds, size, pad)
      let touches = 0
      for (const corner of corners(ROOMS[id].bounds)) {
        const [x, y] = project(corner, view)
        assert.ok(x >= pad.left - 1e-6 && x <= size.width - pad.right + 1e-6, `${id} ${size.width}: x ${x}`)
        assert.ok(y >= pad.top - 1e-6 && y <= size.height - pad.bottom + 1e-6, `${id} ${size.width}: y ${y}`)
        if (near(x, pad.left, 1e-6) || near(x, size.width - pad.right, 1e-6) || near(y, pad.top, 1e-6) || near(y, size.height - pad.bottom, 1e-6)) touches += 1
      }
      assert.ok(touches >= 2, 'it is as large as it can be')
    }
  }
})

test('every label hangs from a point inside its own room, and stays on the stage when the room is whole', () => {
  for (const id of ROOM_IDS) {
    const { bounds, places } = ROOMS[id]
    assert.equal(new Set(places.map((p) => p.id)).size, places.length)
    for (const spot of places) {
      for (const point of [spot.at, spot.look]) for (let i = 0; i < 3; i += 1) assert.ok(point[i] >= bounds.min[i] - 0.05 && point[i] <= bounds.max[i] + 0.05, `${id} ${spot.id}: ${point}`)
      for (const size of STAGES) {
        const [x, y] = project(spot.at, viewFor(id, null, size))
        assert.ok(x > 0 && x < size.width && y > 0 && y < size.height, `${id} ${spot.id} on ${size.width}`)
      }
    }
  }
})

test('going closer to a thing puts it at the middle of the stage, closer than the whole room', () => {
  const size = STAGES[0]
  for (const id of ROOM_IDS) {
    const whole = viewFor(id, null, size)
    for (const spot of ROOMS[id].places) {
      const view = viewFor(id, spot.id, size)
      assert.ok(view.zoom > whole.zoom * 1.5)
      const [x, y] = project(spot.look, view)
      assert.ok(near(x, size.width / 2) && near(y, size.height / 2))
    }
    // a part with no object in the room (the credits) leaves the room whole
    assert.deepEqual(viewFor(id, 'credits', size), whole)
  }
})

test('every part of the page is found from at least one room, and the parts that belong to a room say so', () => {
  for (const section of SECTIONS) {
    const home = roomOf(section)
    if (section === 'credits') continue
    if (home) assert.ok(place(home, section), section)
    else for (const id of ROOM_IDS) assert.ok(place(id, section), `${section} in ${id}`)
  }
  assert.equal(roomOf('projects'), 'engineering')
  assert.equal(roomOf('awards'), 'business')
  assert.equal(roomOf('about'), null)
})

test('a glide starts at one view and ends at the other, and halfway its zoom is halfway by ratio', () => {
  const a = { target: [0, 0, 0], zoom: 100, turn: 0, cx: 10, cy: 20 }
  const b = { target: [10, 2, 4], zoom: 400, turn: 0.2, cx: 30, cy: 60 }
  assert.deepEqual(between(a, b, 0), a)
  assert.deepEqual(between(a, b, 1), b)
  const mid = between(a, b, 0.5)
  assert.ok(near(mid.zoom, 200) && near(mid.target[0], 5) && near(mid.cx, 20))
})

test("a room's still picture, laid under the view it was taken with, is not moved at all", () => {
  for (const id of ROOM_IDS) {
    const view = posterView(id)
    assert.equal(posterTransform(id, view), 'translate(0.00px, 0.00px) scale(1.00000)')
    assert.equal(view.zoom, POSTER.zoom)
    // and the whole room is inside the picture
    for (const corner of corners(ROOMS[id].bounds)) {
      const [x, y] = project(corner, view)
      assert.ok(x > 0 && x < POSTER.width && y > 0 && y < POSTER.height)
    }
  }
})
