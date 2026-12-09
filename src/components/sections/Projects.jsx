import { facts } from '../../content.js'
import { set, useStore } from '../../lib/store.js'

const COUNT = ['No', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine']

/** The builds on the desk. The one that is open is the one on the room's monitor. */
export default function Projects() {
  const chosen = useStore((s) => s.project)
  const { projects } = facts
  return (
    <>
      <p className="lead">{COUNT[projects.length] || projects.length} builds. The one you open is on the monitor.</p>
      <ul className="rows">
        {projects.map((p) => {
          const isOpen = p.id === chosen
          return (
            <li className="row fold" key={p.id} data-open={isOpen ? '' : undefined}>
              <button type="button" className="fold-head" aria-expanded={isOpen} aria-controls={`project-${p.id}`} onClick={() => set({ project: p.id })}>
                <span className="row-name">{p.name}</span>
                <span className="row-kind">{p.kind}</span>
              </button>
              <div className="fold-body" id={`project-${p.id}`} hidden={!isOpen}>
                <p className="fold-tag">{p.tag}</p>
                <p className="row-note">{p.when}</p>
                <p className="row-note">{p.stack.join(', ')}</p>
                <div className="actions">
                  {p.live && (
                    <a className="button filled" href={p.live}>
                      Open live site
                    </a>
                  )}
                  {p.source && (
                    <a className="button outlined" href={p.source}>
                      View source
                    </a>
                  )}
                  <a className="link" href={p.more}>
                    Read more on the main site
                  </a>
                </div>
              </div>
            </li>
          )
        })}
      </ul>
    </>
  )
}
