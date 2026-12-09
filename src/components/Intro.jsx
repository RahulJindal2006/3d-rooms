import { WORDS } from '../content.js'
import { useStore } from '../lib/store.js'
import Places from './Places.jsx'

export default function Intro() {
  const room = useStore((s) => s.room)
  return (
    <div className="intro">
      <h1 className="title" aria-label={WORDS.heading.flat().join(' ')}>
        {WORDS.heading.map((line, row) => (
          <span className="line" key={row} aria-hidden="true">
            {line.map((word, i) => [
              i > 0 && ' ',
              <span className="word" key={word}>
                <span style={{ '--i': row * 2 + i }}>{word}</span>
              </span>,
            ])}
          </span>
        ))}
      </h1>
      <p className="lead rise" style={{ '--i': 0 }}>
        {WORDS.lead} {WORDS.pick[room]}
      </p>
      <nav className="rise" style={{ '--i': 1 }} aria-label="In this room">
        <Places />
      </nav>
    </div>
  )
}
