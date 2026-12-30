import { useState } from 'react'
import { BookmarkPlus, Trash2 } from 'lucide-react'
import type { Workspace } from '../hooks/useWorkspace'
import { sceneObjectLabel } from '../utils/preferences'

export function SceneLibrary({ workspace }: { workspace: Workspace }) {
  const { projects: items, notify, store } = workspace
  const [name, setName] = useState('')
  const [deleting, setDeleting] = useState('')
  if (!workspace.available) return <p role="status">Scene library unavailable. Use JSON export to keep a copy.</p>

  return (
    <details data-entry="library" className="control-details library">
      <summary>My scenes ({items.length}) <span>+</span></summary>
      <form onSubmit={(event) => {
        event.preventDefault()
        const title = name.trim()
        if (!title) return
        if (items.some(item => item.name.toLowerCase() === title.toLowerCase())) {
          notify('Choose a different scene name.')
          return
        }
        void workspace.save(title).then(saved => { if (saved) setName('') })
      }}>
        <input aria-label="Scene name" placeholder="Name this scene" maxLength={40}
          value={name} onChange={event => setName(event.target.value)} />
        <button disabled={!name.trim()}><BookmarkPlus size={15} /> Save</button>
      </form>
      {items.map(item => (
        <div className="library-item" key={item.name}>
          <button type="button" onClick={() => {
            setDeleting('')
            workspace.open(item, false)
          }}>
            <i style={{ background: item.settings.color, color: item.settings.color }} />
            <span>{item.name}<small>{sceneObjectLabel(item.settings.object)}</small></span>
          </button>
          {deleting === item.name && <button type="button" onClick={() => setDeleting('')}>Cancel</button>}
          <button type="button" aria-label={deleting === item.name ? 'Confirm delete' : 'Delete ' + item.name}
            onClick={() => deleting === item.name
              ? store(items.filter(scene => scene !== item))
              : setDeleting(item.name)}>
            {deleting === item.name ? 'Delete' : <Trash2 size={14} />}
          </button>
        </div>
      ))}
    </details>
  )
}
