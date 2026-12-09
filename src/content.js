import facts from './content.data.js'

// The words that belong to the room itself. The facts about Rahul come from content.data.js, which is copied from
// his main site; nothing about him is written here that is not there.

export { facts }

export const WORDS = {
  heading: [
    ['Two', 'degrees,'],
    ['two', 'rooms.'],
  ], // two lines
  // the first sentence is the main site's own
  lead: 'I study computer science and business at Wilfrid Laurier University, both degrees at once.',
  pick: { engineering: 'This is the engineering room. Pick something in it.', business: 'This is the business room. Pick something in it.' },
  titles: { about: 'About', projects: 'Projects', skills: 'Skills', experience: 'Experience', awards: 'Awards', contact: 'Contact', credits: 'Credits' },
  back: 'Back to the room',
}

// Where the rooms come from. Andrew Woan made them and published them, with the site they were made for, under the
// MIT licence (LICENSE.md). The list of other people's models inside them is the one his project gives.
export const CREDITS = {
  rooms: {
    by: 'Andrew Woan',
    work: 'Daniel’s Home Office Portfolio',
    url: 'https://github.com/andrewwoan/daniels-home-office-portfolio',
    licence: 'MIT licence',
  },
  inside: [
    ['Interior models', 'an asset pack sold on Blender Market', 'https://blendermarket.com/products/interior-models'],
    ['Keyboard', 'Oscarherry3d', 'https://sketchfab.com/3d-models/keyboard-66f5ca31bf154c82ae5284a32a362a4e'],
    ['Computer mouse', 'LagzDesign', 'https://sketchfab.com/3d-models/computer-mouse-low-poly-95eb7d0363bb4db79bd50168280ea1c7'],
    ['Books', 'Spookyghostboo', 'https://sketchfab.com/3d-models/variety-of-books-9ecd80af3b7e4cd59efb4c141511a55b'],
    ['Books and magazines', 'Naira', 'https://sketchfab.com/3d-models/books-and-magazines-d0b76eada5bd495abcdfb2b20e6f7ee6'],
    ['Magazines', 'Mfb64', 'https://sketchfab.com/3d-models/vogue-magazines-bf47eea601784059aa52f2929a0c9ada'],
    ['Water bottle', 'Igrium', 'https://sketchfab.com/3d-models/water-bottle-885543a7679c4026abbd6499185caf08'],
  ],
  built: [
    ['React', 'https://react.dev'],
    ['three.js', 'https://threejs.org'],
    ['React Three Fiber', 'https://r3f.docs.pmnd.rs'],
    ['Vite', 'https://vite.dev'],
  ],
  typeface: ['Jost', 'https://indestructibletype.com/Jost.html'],
}
