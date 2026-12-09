import { facts } from '../../content.js'

export default function About() {
  const { about } = facts
  return (
    <>
      <figure className="photo">
        <img src="/photos/rahul-presenting.webp" width="1200" height="675" alt="Rahul Jindal in a grey suit at a lectern, presenting a slide headed Implementation plan." />
        <figcaption>Presenting at a case competition.</figcaption>
      </figure>
      <p>{about.story}</p>
      <h2>Now</h2>
      <ul className="lines">
        <li>{about.current}</li>
        <li>{about.next}</li>
        <li>{about.studying}</li>
      </ul>
      <h2>Degrees</h2>
      <ul className="rows">
        {about.degrees.map((d) => (
          <li className="row" key={d.degree}>
            <p className="row-name">{d.degree}</p>
            <p className="row-note">
              {d.school}, {d.period}
            </p>
          </li>
        ))}
      </ul>
      <h2>Off hours</h2>
      <ul className="lines">
        {about.offHours.map((item) => (
          <li key={item}>{item.charAt(0).toUpperCase() + item.slice(1)}</li>
        ))}
      </ul>
    </>
  )
}
