import { CREDITS } from '../content.js'
import { open } from '../lib/route.js'

export default function Foot() {
  return (
    <footer className="foot">
      <p>
        The rooms are 3D models by {CREDITS.rooms.by}.{' '}
        <a
          className="link"
          data-place="credits"
          href="#credits"
          onClick={(event) => {
            event.preventDefault()
            open('credits')
          }}
        >
          Credits
        </a>
      </p>
    </footer>
  )
}
