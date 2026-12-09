import { facts } from '../../content.js'
import Rich from '../Rich.jsx'

export default function Awards() {
  return (
    <ul className="rows">
      {facts.awards.map((award) => (
        <li className="row" key={award.id}>
          <p className="tag">{award.result}</p>
          <p className="row-name">{award.event}</p>
          <p className="row-note">
            {award.host}, {award.date}
          </p>
          <p>
            <Rich text={award.line} />
          </p>
        </li>
      ))}
    </ul>
  )
}
