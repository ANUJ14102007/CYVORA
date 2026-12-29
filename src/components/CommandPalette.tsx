import {useDialogFocus} from '../hooks/useDialogFocus'
import { AnimatePresence, motion } from 'framer-motion'
import { Command as CommandIcon, Search, X } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import type { KeyboardEvent, ReactNode } from 'react'

import { capabilities } from '../utils/availability'
import { commandsFor } from '../utils/commands'
import type { Workspace } from '../hooks/useWorkspace'

export interface PaletteCommand {
  id: string
  title: string
  description: string
  icon: ReactNode
  shortcut?: string
  run: () => void
}

interface CommandPaletteProps {
  onFeature:(id:string)=>void
  workspace: Workspace
  open: boolean
  executeLocal:(s:string)=>void
  commands: PaletteCommand[]
  onClose: () => void
}

export function CommandPalette({ onFeature, open, commands: base, workspace, executeLocal, onClose }: CommandPaletteProps) {
  useDialogFocus(open,'.command-palette')
  const commands = useMemo(() => open ? commandsFor(workspace, base) : base, [open, workspace, base])
  const [recent]=useState<string[]>(()=>{try{const ids=JSON.parse(localStorage.getItem('nexus.commands')||'[]');return Array.isArray(ids)?ids.filter(id=>typeof id==='string').slice(0,20):[]}catch{return []}})
  const [registry,setRegistry]=useState<typeof import('../utils/features')>()
  useEffect(()=>{
    if(!open)return
    let live=true
    import('../utils/features').then(data=>{if(live)setRegistry(data)}).catch(()=>{/* retain built-in commands */})
    return ()=>{live=false}
  },[open])
  const [query, setQuery] = useState('')
  const [activeIndex, setActiveIndex] = useState(0)
  const filtered = useMemo(() => {
    const normalized = query.trim().toLowerCase()
    const results = normalized
      ? commands.filter((command) =>
          `${command.title} ${command.description}`.toLowerCase().includes(normalized),
        )
      : [...recent.flatMap(id=>commands.filter(c=>c.id===id)),...commands.filter(c=>!recent.includes(c.id))]
    if(!registry||!normalized)return results
    const caps=capabilities(workspace.settings.object,commands.some(c=>c.id==='voice'),
      document.fullscreenEnabled,!!document.querySelector('.scene-wrap canvas'),workspace.canRecord,workspace.available,workspace.projects.length)
    const names=new Set(results.map(c=>c.title.toLowerCase()))
    for(const item of registry.features){
      if(item.id==='commands'||!registry.matches(item,normalized))continue
      const duplicate=names.has(item.title.toLowerCase())
      // Preserve quick commands while exposing their distinct destination on an exact search.
      if(duplicate&&(item.title.toLowerCase()!==normalized||'command' in item.target||'theme' in item.target))continue
      const parent=item.parent&&registry.features.find(f=>f.id===item.parent)
      if((item.requires&&!caps[item.requires])||(parent&&parent.requires&&!caps[parent.requires]))continue
      names.add(item.title.toLowerCase())
      results.push({id:'feature-'+item.id,title:duplicate?'Open '+item.title:item.title,description:parent?parent.title:item.description,
        icon:<item.icon size={16}/>,run:()=>onFeature(item.id)})
    }
    return results
  }, [commands,query,recent,registry,workspace,onFeature])

  const execute = (command: PaletteCommand) => {
    try{localStorage.setItem('nexus.commands',JSON.stringify([command.id,...recent.filter(id=>id!==command.id)].slice(0,6)))}catch{ /* optional history */ }
    command.run()
    onClose()
  }

  const handleKeys = (event: KeyboardEvent<HTMLInputElement>) => {
    if(event.key==='Enter'&&query.trim()&&(!filtered.length||event.shiftKey)){
      event.preventDefault();executeLocal(query);onClose();return
    }
    if (event.key === 'ArrowDown') {
      event.preventDefault()
      setActiveIndex((index) => Math.max(0,Math.min(index + 1, filtered.length - 1) ))
    } else if (event.key === 'ArrowUp') {
      event.preventDefault()
      setActiveIndex((index) => Math.max(index - 1, 0))
    } else if (event.key === 'Enter' && filtered[activeIndex]) {
      event.preventDefault()
      execute(filtered[activeIndex])
    } else if (event.key === 'Escape') {
      event.preventDefault()
      onClose()
    }
  }

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="command-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) onClose()
          }}
        >
          <motion.section
            className="command-palette"
            role="dialog"
            aria-modal="true"
            aria-labelledby="command-title"
            initial={{ opacity: 0, y: -14, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.98 }}
            transition={{ type: 'spring', stiffness: 430, damping: 34 }}
          >
            <header className="command-search">
              <Search size={16} aria-hidden="true" />
              <input
                id="command-search"
                name="command-search"
                type="search"
                placeholder="Search commands..."
                aria-label="Search commands"
                value={query}
                onChange={(event) => {
                  setQuery(event.currentTarget.value)
                  setActiveIndex(0)
                }}
                onKeyDown={handleKeys}
              />
              <kbd>CTRL K</kbd>
              <button type="button" className="command-close" aria-label="Close command palette" onClick={onClose}>
                <X size={15} />
              </button>
            </header>
            <div className="command-list-title" id="command-title">
              <CommandIcon size={13} /> LOCAL RULES · RECENT FIRST
            </div>
            <div className="command-list" role="listbox" aria-label="Available commands">
              {filtered.map((command, index) => (
                <button
                  ref={element=>{if(element&&index===activeIndex)element.scrollIntoView({block:'nearest',behavior:'instant'})}}
                  type="button"
                  key={command.id} data-command={command.id}
                  className={index === activeIndex ? 'command-option active' : 'command-option'}
                  role="option"
                  aria-selected={index === activeIndex}
                  onMouseEnter={() => setActiveIndex(index)}
                  onClick={() => execute(command)}
                >
                  <span className="command-option-icon">{command.icon}</span>
                  <span className="command-option-copy">
                    <strong>{command.title}</strong>
                    <small>{command.description}</small>
                  </span>
                  {command.shortcut && <kbd>{command.shortcut}</kbd>}
                </button>
              ))}
              {query.trim()&&<button className="command-option" onClick={()=>{executeLocal(query);onClose()}}>Run local command · Shift + Enter</button>}
              {filtered.length === 0 && (
                <div className="command-empty">
                  <span>No matching commands</span>
                  <small>Try another search term.</small>
                </div>
              )}
            </div>
            <footer className="command-footer"><span>↑↓ navigate</span><span>↵ run command</span><span>esc close</span></footer>
          </motion.section>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
