import { Group, MeshBasicMaterial } from 'three'
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { KTX2Loader } from 'three/examples/jsm/loaders/KTX2Loader.js'
import sizes from 'virtual:model-sizes'
import { grade } from './grade.js'

// A room comes as four files: its shapes packed with Draco and its pictures as GPU textures (KTX2) or WebP. Both
// unpackers are served by this site (public/draco, public/basis), so nothing is asked of anyone else.

let loader = null

function gltf(renderer) {
  if (!loader) {
    const draco = new DRACOLoader().setDecoderPath('/draco/').setWorkerLimit(2)
    const ktx2 = new KTX2Loader().setTranscoderPath('/basis/').setWorkerLimit(2).detectSupport(renderer)
    loader = new GLTFLoader().setDRACOLoader(draco).setKTX2Loader(ktx2)
  }
  return loader
}

/** A phone, or a machine short of memory: it is given smaller pictures and only the room it is looking at. */
export const modest = () => matchMedia('(max-width: 859px)').matches || (navigator.deviceMemory || 8) <= 4

/**
 * Three of the business room's pictures are 4,096 pixels square and not packed for the graphics card, which makes
 * them about 85 MB each once there. On a modest device they are halved first: a quarter of the memory, and still
 * more detail than a small screen shows.
 */
function lighten(map) {
  const image = map.image
  if (map.isCompressedTexture || !image || image.width <= 2048) return
  const canvas = document.createElement('canvas')
  canvas.width = 2048
  canvas.height = Math.round((image.height / image.width) * 2048)
  canvas.getContext('2d').drawImage(image, 0, 0, canvas.width, canvas.height)
  image.close?.()
  map.image = canvas
  map.needsUpdate = true
}

/**
 * A room's lighting is already painted into its pictures, so each surface only has to show its picture: no lights,
 * no shading. The screens are kept apart (by name) so that the page can put its own pictures on them.
 */
function prepare(part, room, renderer, screens, maps) {
  const sharp = Math.min(8, renderer.capabilities.getMaxAnisotropy())
  const small = modest()
  const made = new Map()
  part.traverse((mesh) => {
    if (!mesh.isMesh) return
    if (room.screens[mesh.name]) {
      mesh.material = new MeshBasicMaterial({ color: '#000000', toneMapped: false })
      screens[room.screens[mesh.name]] = mesh
      return
    }
    const from = mesh.material
    if (!made.has(from)) {
      if (from.map) {
        from.map.anisotropy = sharp // the floors are seen at a slant; this keeps their boards crisp
        if (small) lighten(from.map)
        maps.add(from.map)
      }
      const flat = new MeshBasicMaterial({ map: from.map, transparent: from.transparent, alphaTest: from.transparent ? 0.1 : 0 })
      made.set(from, room.graded ? grade(flat) : flat)
      from.dispose()
    }
    mesh.material = made.get(from)
  })
}

/**
 * Fetches a room and makes it ready to draw. onProgress is told how much has arrived, from 0 to 1.
 * Gives { group, screens, maps }: screens are the room's screen surfaces by name, maps its pictures.
 */
export async function loadRoom(room, renderer, onProgress) {
  const total = room.models.reduce((sum, file) => sum + (sizes[file] || 0), 0)
  const got = {}
  const tell = () => onProgress(Math.min(1, Object.values(got).reduce((a, b) => a + b, 0) / total))
  const parts = await Promise.all(
    room.models.map(
      (file) =>
        new Promise((resolve, reject) =>
          gltf(renderer).load(
            `/models/${file}`,
            (result) => {
              got[file] = sizes[file]
              tell()
              resolve(result.scene)
            },
            (event) => {
              got[file] = Math.min(event.loaded, sizes[file])
              tell()
            },
            reject,
          ),
        ),
    ),
  )
  const group = new Group()
  group.name = room.id
  group.position.y = room.lift
  const screens = {}
  const maps = new Set()
  for (const part of parts) {
    prepare(part, room, renderer, screens, maps)
    group.add(part)
  }
  return { group, screens, maps: [...maps] }
}
