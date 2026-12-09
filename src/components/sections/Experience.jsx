import { facts } from '../../content.js'
import Rich from '../Rich.jsx'

const STATUS = { upcoming: 'Upcoming', current: 'Now' }

function Roles({ list }) {
  return (
    <ul className="rows">
      {list.map((role) => (
        <li className="row" key={role.id}>
          {STATUS[role.status] && <p className="tag">{STATUS[role.status]}</p>}
          <p className="row-name">{role.role}</p>
          <p className="row-note">
            {role.org}
            <br />
            {role.period}
            {role.loc ? `, ${role.loc}` : ''}
          </p>
          <p>
            <Rich text={role.line} />
          </p>
        </li>
      ))}
    </ul>
  )
}

export default function Experience() {
  return (
    <>
      <h2>Work</h2>
      <Roles list={facts.experience} />
      <h2>Leadership</h2>
      <Roles list={facts.leadership} />
    </>
  )
}
