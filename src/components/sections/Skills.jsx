import { facts } from '../../content.js'

export default function Skills() {
  return (
    <>
      <dl className="groups">
        {facts.skills.map((group) => (
          <div key={group.group}>
            <dt>{group.group}</dt>
            <dd>{group.items.join(', ')}</dd>
          </div>
        ))}
      </dl>
      <h2>Certificates</h2>
      <ul className="rows">
        {facts.certifications.map((c) => (
          <li className="row" key={c.code}>
            <p className="row-name">{c.name}</p>
            <p className="row-note">
              {c.score} of {c.max}, {c.issued}
            </p>
            <p>
              <a className="link" href={c.url}>
                Verify on {c.verifyOn}
              </a>
            </p>
          </li>
        ))}
      </ul>
    </>
  )
}
