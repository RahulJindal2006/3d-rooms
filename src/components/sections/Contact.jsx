import { useState } from 'react'
import { facts } from '../../content.js'

export default function Contact() {
  const [copied, setCopied] = useState(false)
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(facts.email)
      setCopied(true)
      setTimeout(() => setCopied(false), 2400)
    } catch {
      // the browser would not copy: the address is on the page to select
      window.getSelection()?.selectAllChildren(document.getElementById('email'))
    }
  }
  return (
    <>
      <p className="lead" id="email">
        {facts.email}
      </p>
      <div className="actions">
        <button type="button" className="button filled" onClick={copy}>
          Copy email
        </button>
        <a className="button outlined" href={`mailto:${facts.email}`}>
          Write an email
        </a>
        <span className="said" role="status">
          {copied ? 'Email copied.' : ''}
        </span>
      </div>
      <ul className="rows links">
        <li className="row">
          <a className="link" href={facts.linkedin}>
            LinkedIn
          </a>
        </li>
        <li className="row">
          <a className="link" href={facts.github}>
            GitHub
          </a>
        </li>
        <li className="row">
          <a className="link" href={facts.resume}>
            Résumé (PDF)
          </a>
        </li>
        <li className="row">
          <a className="link" href={facts.site}>
            Main site
          </a>
        </li>
      </ul>
      <p className="row-note">{facts.location}</p>
    </>
  )
}
