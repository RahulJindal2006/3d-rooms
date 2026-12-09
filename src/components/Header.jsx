import { facts } from '../content.js'
import { enter } from '../lib/route.js'
import { useStore } from '../lib/store.js'

export default function Header() {
  const room = useStore((s) => s.room)
  return (
    <header className="top">
      <div className="top-in">
        <a
          className="name"
          href="/"
          onClick={(event) => {
            event.preventDefault()
            enter(room)
            window.scrollTo(0, 0)
          }}
        >
          {facts.name}
        </a>
        <a className="link" href={facts.site}>
          Main site
        </a>
      </div>
    </header>
  )
}
