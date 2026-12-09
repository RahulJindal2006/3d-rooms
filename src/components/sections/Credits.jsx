import { CREDITS } from '../../content.js'

export default function Credits() {
  const { rooms, inside, built, typeface } = CREDITS
  return (
    <>
      <h2>The rooms</h2>
      <p>
        Both rooms are the 3D models from{' '}
        <a className="link" href={rooms.url}>
          {rooms.work}
        </a>{' '}
        by {rooms.by}, shared under the {rooms.licence}. They are shown here as he made them, apart from a colour correction.
      </p>
      <p>His project credits these models inside the rooms:</p>
      <ul className="credit-list">
        {inside.map(([what, who, url]) => (
          <li key={url}>
            <a className="link" href={url}>
              {what}
            </a>
            <span>{who.startsWith('an ') ? who : `by ${who}`}</span>
          </li>
        ))}
      </ul>
      <h2>The site</h2>
      <p>The pages, the labels and the code that draws the rooms were rebuilt in December 2026 with:</p>
      <ul className="credit-list">
        {built.map(([name, url]) => (
          <li key={name}>
            <a className="link" href={url}>
              {name}
            </a>
          </li>
        ))}
        <li>
          <a className="link" href={typeface[1]}>
            {typeface[0]}
          </a>
          <span>the typeface</span>
        </li>
        <li>
          <a className="link" href="/licenses.txt">
            Their licences, in full
          </a>
        </li>
      </ul>
    </>
  )
}
