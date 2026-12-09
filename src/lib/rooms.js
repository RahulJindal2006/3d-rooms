// The two rooms, and the things in each that open a part of the page.
//
// Measurements are in the models' own units (metres), in the space both rooms share: the engineering room stands
// at the origin and the business room about 25 m along x.
//
//   bounds   the box the room fills, used to frame it
//   places   what a visitor can pick: `at` is the point on the object that its label hangs from, `look` the point
//            the view settles on when it is open and `close` how much closer than the whole-room view it goes;
//            `label` is where the label sits from its point, in pixels, on a wide stage and on a narrow one

export const ROOMS = {
  engineering: {
    id: 'engineering',
    name: 'Engineering',
    title: 'The engineering room',
    looks: 'The engineering room, drawn in 3D: a dark office with a desk, a curved monitor and a laptop, a sofa, framed pictures, and lit shelves along one wall.',
    models: ['dark/first.glb', 'dark/second.glb', 'dark/third.glb', 'dark/fourth.glb'],
    lift: -0.02, // the first version set every piece of this room 2 cm lower, and so does this one
    graded: true, // its blue cast is taken out as it is drawn (see scene/grade.js)
    bounds: { min: [-2.06, -0.1, -1.53], max: [2.04, 2.5, 2.33] },
    screens: { Computer_Screen: 'monitor', Mac_Screen: 'laptop' },
    screenTint: '#8a8a8a',
    ground: '#070707',
    places: [
      { id: 'projects', label: 'Projects', where: 'on the desk', at: [-0.29, 1.085, 0.63], look: [-0.47, 0.82, 0.75], close: 2.7, wide: [104, -58], narrow: [84, 34] },
      { id: 'skills', label: 'Skills', where: 'on the shelves', at: [1.9, 1.25, 0.3], look: [1.85, 1.15, 0.25], close: 2.0, wide: [120, -150], narrow: [48, -62] },
      { id: 'about', label: 'About', where: 'on the wall', at: [0.7, 1.8, -1.49], look: [0.75, 1.5, -1.3], close: 2.3, wide: [-96, -112], narrow: [-40, -58] },
      { id: 'contact', label: 'Contact', where: 'on the sofa', at: [-0.6, 0.62, -1.15], look: [-0.6, 0.6, -1.0], close: 2.1, wide: [-176, 64], narrow: [-52, 62] },
    ],
  },
  business: {
    id: 'business',
    name: 'Business',
    title: 'The business room',
    looks: 'The business room, drawn in 3D: a bright room with a white desk and a computer, a bookshelf, a painting, a sofa under a window and a low table.',
    models: ['light/first.glb', 'light/second.glb', 'light/third.glb', 'light/fourth.glb'],
    lift: 0,
    graded: true,
    bounds: { min: [22.98, -0.1, -1.92], max: [26.97, 2.55, 1.96] },
    screens: { Desktop_Screen: 'desktop', iPhone_Screen: 'phone' },
    screenTint: '#f6f6f6',
    ground: '#cecbc8',
    places: [
      { id: 'experience', label: 'Experience', where: 'on the desk', at: [24.37, 1.13, -1.55], look: [24.4, 0.85, -1.3], close: 2.5, wide: [-176, 22], narrow: [-44, 78] },
      { id: 'awards', label: 'Awards', where: 'on the bookshelf', at: [23.5, 1.92, -1.6], look: [23.65, 1.6, -1.5], close: 2.3, wide: [-150, -60], narrow: [-22, -52] },
      { id: 'about', label: 'About', where: 'on the wall', at: [24.9, 2.02, -1.74], look: [24.95, 1.7, -1.6], close: 2.3, wide: [40, -130], narrow: [30, -62] },
      { id: 'contact', label: 'Contact', where: 'on the sofa', at: [26.2, 0.62, 0.2], look: [26.1, 0.5, 0.3], close: 2.0, wide: [24, 112], narrow: [60, 62] },
    ],
  },
}

export const ROOM_IDS = ['engineering', 'business']
export const other = (room) => (room === 'engineering' ? 'business' : 'engineering')

/** The room a section belongs to, or null when it can be read from either (About, Contact, Credits). */
export function roomOf(section) {
  if (section === 'projects' || section === 'skills') return 'engineering'
  if (section === 'experience' || section === 'awards') return 'business'
  return null
}

export const SECTIONS = ['about', 'projects', 'skills', 'experience', 'awards', 'contact', 'credits']

export const place = (room, section) => ROOMS[room].places.find((p) => p.id === section) || null
