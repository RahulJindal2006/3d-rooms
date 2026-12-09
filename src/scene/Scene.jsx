import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { useEffect } from 'react'
import { Matrix4, Raycaster, SRGBColorSpace, TextureLoader, Vector2, Vector3 } from 'three'
import { current, motion, moving, painted, setPainter, watch } from '../lib/camera.js'
import { ROOMS, other } from '../lib/rooms.js'
import { screenPictures } from '../lib/screens.js'
import { get, setRoomProgress, setScene, subscribe, useStore } from '../lib/store.js'
import { basis, centre } from '../lib/view.js'
import { loadRoom, modest } from './load.js'

// The rooms in 3D. This file and everything it brings in (three.js) is fetched after the page is on screen; until
// it has drawn a room, and wherever it cannot, the page shows a still picture of the same view instead.
//
// A frame is drawn only when the view changes or a picture arrives: a room that is not being moved costs nothing.

const debug = new URLSearchParams(location.search)
const DISTANCE = 60 // how far back the camera stands; with no perspective this changes nothing that is seen
const BUDGET = 1.6e6 // pixels drawn per frame, at most
const matrix = new Matrix4()
const axes = [new Vector3(), new Vector3(), new Vector3()]

function aim(camera, view, size) {
  const { right, up, back } = basis(view.turn)
  const c = centre(view, size)
  camera.position.set(c[0] + back[0] * DISTANCE, c[1] + back[1] * DISTANCE, c[2] + back[2] * DISTANCE)
  matrix.makeBasis(axes[0].fromArray(right), axes[1].fromArray(up), axes[2].fromArray(back))
  camera.quaternion.setFromRotationMatrix(matrix)
  camera.zoom = view.zoom
  camera.updateProjectionMatrix()
}

// How many pixels are drawn for each one of the page's: up to one and a half on a sharp screen, less on a large
// stage (the budget), and one on a machine that has shown it cannot keep up.
const sharpness = (size, slow) => (slow ? 1 : Math.max(1, Math.min(window.devicePixelRatio || 1, 1.5, Math.sqrt(BUDGET / (size.width * size.height)))))

/** Keeps the 3D camera on the page's view, and tells the labels where things are in the very frame it is drawn. */
function Rig() {
  const camera = useThree((three) => three.camera)
  const size = useThree((three) => three.size)
  const invalidate = useThree((three) => three.invalidate)

  useEffect(
    () =>
      watch((view) => {
        aim(camera, view, size)
        invalidate()
      }),
    [camera, size, invalidate],
  )

  // A machine that cannot keep up with a glide is given cuts instead, and a plainer picture: timed over the first
  // frames of real movement.
  useFrame(() => {
    const now = performance.now()
    const view = current()
    if (view) painted(view)
    frames.count += 1
    if (moving() && frames.last && !motion.still && debug.get('motion') !== 'keep') {
      frames.gaps.push(now - frames.last)
      const middle = [...frames.gaps].sort((a, b) => a - b)[frames.gaps.length >> 1]
      // three frames at under ten a second, or eight at under twenty, and it is plainly not keeping up
      if ((frames.gaps.length >= 3 && middle > 100) || (frames.gaps.length >= 8 && middle > 50)) {
        motion.slow = true
        motion.still = true
        setScene({ slow: true })
      }
      if (frames.gaps.length >= 8) frames.gaps.length = 0
    }
    frames.last = moving() ? now : 0
  })
  return null
}
const frames = { count: 0, last: 0, gaps: [] }

const pictures = new Map()
const pictureLoader = new TextureLoader()

/**
 * Puts a picture on one of a room's screens. A screen that already shows one dims, changes and comes back, the way
 * a monitor does when its input changes; the first picture, and every picture on a machine that is given cuts,
 * is simply there.
 */
function showOn(mesh, url, tint, invalidate) {
  if (!mesh || !url || mesh.userData.url === url) return
  const first = !mesh.userData.url
  mesh.userData.url = url
  const put = (texture) => {
    if (mesh.userData.url !== url) return
    const material = mesh.material
    if (first || motion.still) {
      material.map = texture
      material.color.set(tint)
      material.needsUpdate = true
      invalidate()
      return
    }
    const start = performance.now()
    const tick = (now) => {
      if (mesh.userData.url !== url) return
      const t = Math.min(1, (now - start) / 280)
      if (t >= 0.4) material.map = texture
      material.color.set(tint).multiplyScalar(t < 0.4 ? 1 - (t / 0.4) * 0.85 : 0.15 + ((t - 0.4) / 0.6) * 0.85)
      invalidate()
      if (t < 1) requestAnimationFrame(tick)
    }
    requestAnimationFrame(tick)
  }
  if (pictures.has(url)) return put(pictures.get(url))
  pictureLoader.load(url, (texture) => {
    texture.colorSpace = SRGBColorSpace
    texture.flipY = false // the models' surfaces count a picture's rows from the top
    texture.anisotropy = 4
    pictures.set(url, texture)
    put(texture)
  })
}

function Rooms() {
  const gl = useThree((three) => three.gl)
  const scene = useThree((three) => three.scene)
  const camera = useThree((three) => three.camera)
  const invalidate = useThree((three) => three.invalidate)

  useEffect(() => {
    let gone = false
    const have = {}

    const dress = () => {
      const state = get()
      for (const id in have) {
        const room = ROOMS[id]
        const wanted = screenPictures(id, state)
        for (const name in wanted) showOn(have[id].screens[name], wanted[name], room.screenTint, invalidate)
      }
    }

    const frame = () => new Promise((done) => requestAnimationFrame(done))
    const asked = {}

    function bring(id) {
      if (!asked[id]) asked[id] = fetchRoom(id)
      return asked[id]
    }

    async function fetchRoom(id) {
      const room = ROOMS[id]
      const made = await loadRoom(room, gl, (part) => setRoomProgress(id, { loaded: Math.min(part, 0.99) }))
      if (gone) return
      scene.add(made.group)
      have[id] = made
      dress()
      // its pictures go to the graphics card now, one a frame, and its shaders are built, so that nothing stalls
      // when the room first comes into view
      for (const map of made.maps) {
        gl.initTexture(map)
        await frame()
      }
      if (gl.compileAsync) await gl.compileAsync(scene, camera)
      invalidate()
      await frame()
      await frame()
      if (!gone) setRoomProgress(id, { loaded: 1, ready: true })
    }

    const fail = (error) => {
      console.error('The room could not be drawn in 3D:', error)
      if (!gone) setScene({ failed: !get().scene.live })
    }

    // The room the page opened in comes first. The one next door follows by itself on a machine with memory to
    // spare, and on a modest one only when the visitor goes there.
    const first = get().room
    bring(first)
      .then(() => {
        if (gone) return
        setScene({ live: true })
        setPainter(true)
        if (!modest() || get().room !== first) return bring(other(first))
      })
      .catch(fail)

    const off = subscribe((state) => {
      if (have[first] && !asked[state.room]) bring(state.room).catch(fail)
      dress()
    })

    // the graphics card can drop the page's pictures (a laptop waking up, too many tabs): the still picture comes
    // back until it has them again
    const canvas = gl.domElement
    const lost = (event) => {
      event.preventDefault()
      setPainter(false)
      setScene({ live: false })
    }
    const back = () => {
      setScene({ live: true })
      setPainter(true)
      invalidate()
    }
    canvas.addEventListener('webglcontextlost', lost)
    canvas.addEventListener('webglcontextrestored', back)

    if (debug.has('debug')) {
      const ray = new Raycaster()
      window.__room = {
        // the point of the room under a stage pixel
        pick(x, y) {
          const rect = canvas.getBoundingClientRect()
          ray.setFromCamera(new Vector2((x / rect.width) * 2 - 1, -(y / rect.height) * 2 + 1), camera)
          const hit = ray.intersectObjects(scene.children, true)[0]
          return hit ? { at: hit.point.toArray().map((v) => Math.round(v * 1000) / 1000), name: hit.object.name } : null
        },
        screens: () => Object.fromEntries(Object.entries(have).flatMap(([, room]) => Object.entries(room.screens).map(([name, mesh]) => [name, { url: mesh.userData.url || null, shown: !!mesh.material.map }]))),
        info: () => ({ frames: frames.count, calls: gl.info.render.calls, triangles: gl.info.render.triangles, textures: gl.info.memory.textures, dpr: gl.getPixelRatio(), still: motion.still }),
        redraw: () => invalidate(),
      }
    }

    return () => {
      gone = true
      setPainter(false)
      off()
      canvas.removeEventListener('webglcontextlost', lost)
      canvas.removeEventListener('webglcontextrestored', back)
    }
  }, [gl, scene, camera, invalidate])

  return null
}

export default function Scene({ size }) {
  const slow = useStore((s) => s.scene.slow)
  return (
    <Canvas
      orthographic
      frameloop="demand"
      dpr={sharpness(size, slow)}
      gl={{ antialias: true, alpha: false, stencil: false, powerPreference: 'high-performance' }}
      camera={{ near: 0.1, far: 400, zoom: 100, position: [0, 30, 0] }}
      resize={{ debounce: 0, scroll: false }}
      aria-hidden="true"
    >
      <Rig />
      <Rooms />
    </Canvas>
  )
}
