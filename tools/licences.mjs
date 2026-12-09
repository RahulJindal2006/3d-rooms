// Gathers the licences of everything that ends up in the built site into public/licenses.txt, which the site
// serves. Run it again after changing a dependency: npm run licences
import { readFileSync, writeFileSync } from 'node:fs'

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8').trim()
const version = (name) => JSON.parse(read(`node_modules/${name}/package.json`)).version
const at = (...names) => names.map((name) => `${name}@${version(name)}`).join(', ')

const parts = [
  ['The two rooms: the 3D models, from Daniel’s Home Office Portfolio by Andrew Woan', 'public/models (used as he published them)', 'https://github.com/andrewwoan/daniels-home-office-portfolio', ['LICENSE.md']],
  ['React and React DOM', at('react', 'react-dom', 'scheduler'), 'https://react.dev', ['node_modules/react/LICENSE']],
  ['three.js', at('three'), 'https://threejs.org', ['node_modules/three/LICENSE']],
  ['React Three Fiber', at('@react-three/fiber'), 'https://github.com/pmndrs/react-three-fiber', ['licences/react-three-fiber.txt']],
  [
    'What React Three Fiber brings with it',
    at('zustand', 'suspend-react', 'its-fine', 'react-use-measure', 'use-sync-external-store'),
    'https://github.com/pmndrs',
    ['node_modules/zustand/LICENSE', 'node_modules/suspend-react/LICENSE', 'node_modules/its-fine/LICENSE', 'node_modules/react-use-measure/LICENSE', 'node_modules/use-sync-external-store/LICENSE'],
  ],
  ['Draco, the unpacker for the rooms’ shapes (Google)', 'public/draco, as shipped with three.js', 'https://github.com/google/draco', ['licences/Apache-2.0.txt']],
  ['Basis Universal, the unpacker for the rooms’ pictures (Binomial LLC)', 'public/basis, as shipped with three.js', 'https://github.com/BinomialLLC/basis_universal', ['licences/Apache-2.0.txt']],
  ['Jost, the typeface (Owen Earl, indestructible type*)', 'src/fonts (the Latin part, as packaged by Fontsource)', 'https://indestructibletype.com/Jost.html', ['licences/Jost-OFL.txt']],
]

const rule = '='.repeat(78)
const out = ['Rahul Jindal’s room: the work of others that this site is built with, and their licences.', '']
for (const [name, what, home] of parts) out.push(`  ${name}\n    ${what}\n    ${home}`)
out.push('', 'The models inside the rooms that their maker credits are named on the page itself, under Credits.')
const shown = new Set()
for (const [name, , , files] of parts) {
  const fresh = files.filter((file) => !shown.has(file))
  out.push('', rule, name, rule, '')
  if (!fresh.length) out.push('Apache License 2.0: the text is given above, under Draco.', '')
  for (const file of fresh) {
    shown.add(file)
    out.push(read(file), '')
  }
}
writeFileSync(new URL('../public/licenses.txt', import.meta.url), `${out.join('\n').trim()}\n`)
console.log(`public/licenses.txt: ${parts.length} parts`)
