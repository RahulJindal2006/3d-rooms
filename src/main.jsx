import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App.jsx'
import { motion } from './lib/camera.js'
import { startRoute } from './lib/route.js'
import './styles/tokens.css'
import './styles/page.css'

const asked = new URLSearchParams(location.search)

// people who have asked their device for less motion get cuts in place of glides
const calm = matchMedia('(prefers-reduced-motion: reduce)')
motion.still = calm.matches
calm.addEventListener('change', () => {
  motion.still = calm.matches || motion.slow
})

// for the tools that check the page: its state and its view, when the address asks for them (?debug)
if (asked.has('debug')) {
  Promise.all([import('./lib/store.js'), import('./lib/camera.js'), import('./lib/view.js'), import('./lib/rooms.js'), import('./lib/poster.js'), import('./lib/frame.js')]).then((parts) => {
    window.__page = Object.assign({}, ...parts)
  })
}

startRoute()

// the entrance plays once, as the page arrives
const root = document.documentElement
root.classList.add('arriving')
setTimeout(() => root.classList.remove('arriving'), 1600)

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
