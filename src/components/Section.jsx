import { useEffect, useRef } from 'react'
import { WORDS } from '../content.js'
import { open } from '../lib/route.js'
import Places from './Places.jsx'
import About from './sections/About.jsx'
import Awards from './sections/Awards.jsx'
import Contact from './sections/Contact.jsx'
import Credits from './sections/Credits.jsx'
import Experience from './sections/Experience.jsx'
import Projects from './sections/Projects.jsx'
import Skills from './sections/Skills.jsx'

const BODY = { about: About, projects: Projects, skills: Skills, experience: Experience, awards: Awards, contact: Contact, credits: Credits }

/** One part of the page, open beside the room. */
export default function Section({ id }) {
  const Body = BODY[id]
  const title = useRef(null)

  // whoever opened it with a keyboard or a screen reader is taken to its heading
  useEffect(() => {
    title.current?.focus({ preventScroll: true })
    window.scrollTo(0, 0)
  }, [id])

  return (
    <article className="section" aria-labelledby="section-title">
      <button type="button" className="button outlined back" onClick={() => open(null)}>
        {WORDS.back}
      </button>
      <h1 id="section-title" className="part-title" ref={title} tabIndex={-1}>
        {WORDS.titles[id]}
      </h1>
      <Body />
      <nav className="also" aria-label="Also in this room">
        <Places without={id} />
      </nav>
    </article>
  )
}
