import { useEffect, useRef } from 'react'
import Foot from './components/Foot.jsx'
import Header from './components/Header.jsx'
import Intro from './components/Intro.jsx'
import Section from './components/Section.jsx'
import Stage from './components/Stage.jsx'
import { WORDS } from './content.js'
import { open } from './lib/route.js'
import { useStore } from './lib/store.js'

const TITLE = document.title
const NAME = TITLE.split(':')[0]
const BARE = new URLSearchParams(location.search).has('stage')
const THEME = { engineering: '#0d0d0c', business: '#f5f4f1' }

export default function App() {
  const room = useStore((s) => s.room)
  const section = useStore((s) => s.section)
  const picked = useStore((s) => s.picked)

  // the page takes the colours of the room that is on the stage
  useEffect(() => {
    const root = document.documentElement
    if (root.dataset.room === room) return
    root.classList.add('switching')
    root.dataset.room = room
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', THEME[room])
    const id = setTimeout(() => root.classList.remove('switching'), 700)
    return () => clearTimeout(id)
  }, [room])

  // the tab and the browser's history name what is open
  useEffect(() => {
    document.title = section ? `${WORDS.titles[section]}: ${NAME}` : TITLE
  }, [section])

  // Escape closes what is open, and whoever closed it lands back on the row that opened it
  const before = useRef(null)
  useEffect(() => {
    const was = before.current
    before.current = section
    if (was && !section) document.querySelector(`.intro [data-place="${was}"], .foot [data-place="${was}"]`)?.focus({ preventScroll: true })
    if (!section) return
    const key = (event) => {
      if (event.key === 'Escape') open(null)
    }
    addEventListener('keydown', key)
    return () => removeEventListener('keydown', key)
  }, [section])

  // the room alone, filling the window: how its still pictures are taken (tools/poster.py)
  if (BARE) return <Stage />

  return (
    <>
      <Header />
      <main className="page" data-open={section ? '' : undefined}>
        <div className="words">
          <div className={picked ? 'words-in swap' : 'words-in'} key={section || 'intro'}>
            {section ? <Section id={section} /> : <Intro />}
          </div>
          <Foot />
        </div>
        <Stage />
      </main>
    </>
  )
}
