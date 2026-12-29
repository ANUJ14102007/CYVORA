import {useEffect,useState} from 'react'
import {Network} from 'lucide-react'
import {MotionMark} from '../components/MotionMark'
import {canLink,relations,type Link,type timeline} from '../utils/trace'
import './trace.css'

type Props={
  marks:Record<number,string>
  updateMarks:(next:Record<number,string>)=>void
  events:ReturnType<typeof timeline>
  names:Map<string,string>
  links:Link[]
  update:(links:Link[])=>void
}
export function TraceBoard({events,names,links,update,marks,updateMarks}:Props){
  const [index,seek]=useState(0)
  const [playing,play]=useState(false)
  const [delay,speed]=useState(1500)
  const [from,start]=useState('')
  const [label,relation]=useState<string>('Related')
  const last=events.length-1
  const current=events[index]
  const page=Math.floor(index/12)*12
  useEffect(()=>{
    if(!playing)return
    const pause=()=>{if(document.hidden)play(false)}
    document.addEventListener('visibilitychange',pause)
    const timer=window.setTimeout(()=>{
      if(index<last)seek(index+1)
      if(index+1>=last)play(false)
    },delay)
    return ()=>{clearTimeout(timer);document.removeEventListener('visibilitychange',pause)}
  },[delay,index,last,playing])
  function move(n:number){play(false);seek(n)}
  function node(id:string){
    const edge={from,to:id,label}
    return <button type="button" aria-pressed={from===id} key={id}
      disabled={!!from&&from!==id&&!canLink(names,links,edge)}
      onClick={()=>{
        play(false)
        if(!from||id===from)start(from?'':id)
        else {update([...links,edge]);start('')}
      }}>{id} · {names.get(id)}</button>
  }
  return <section className="trace-board" aria-label="Evidence board">
    <small>LOCAL · Input order · Manual associations</small>
    <h2><MotionMark kind="security" icon={Network} size={23}/> Evidence board</h2>
    <p>{events.length} matching events · {links.length} / 128 links</p>
    {current?<><article className="trace-current">
      <small>Event {index+1} of {events.length} · E{current.index} · {current.type}</small>
      <p>{current.line}</p>
      <label>Review status<select value={marks[current.index]||''} onChange={e=>{play(false);updateMarks({...marks,[current.index]:e.target.value})}}>
      <option value="">Unmarked</option><option>Bookmarked</option><option>In review</option><option>Resolved</option></select></label>
      <input type="range" aria-label="Event position" min={0} max={last} value={index} disabled={!last} onChange={e=>move(+e.target.value)}/>
    </article>
    <div className="cy-row">
      <button disabled={!index} onClick={()=>move(index-1)}>Previous event</button>
      <button disabled={!last} onClick={()=>{if(index===last)seek(0);play(!playing)}}>{playing?'Pause playback':index===last&&last?'Replay':'Play timeline'}</button>
      <button disabled={index===last} onClick={()=>move(index+1)}>Next event</button>
      <select aria-label="Time per event" value={delay} onChange={e=>speed(+e.target.value)}>
        <option value={750}>0.75 s</option><option value={1500}>1.5 s</option><option value={3000}>3 s</option>
      </select>
    </div></>:<p>{names.size?'No matching events. Adjust search or filters.':'Add files or paste authorized logs to begin.'}</p>}
    <h3>Map a relationship</h3>
    <label>Relationship<select value={label} onChange={e=>relation(e.target.value)}>{relations.map(r=><option key={r}>{r}</option>)}</select></label>
    <p role="status">{from?'From '+from+' · Select a second item or select the first again to cancel.':'Select two items to connect them. Links reflect your interpretation.'}</p>
    <div className="trace-nodes">
      {['A','B'].filter(id=>names.has(id)).map(node)}
      {events.slice(page,page+12).map(e=>node('E'+e.index))}
    </div>
    {events.length>12&&<div className="cy-row">
      <button disabled={!page} onClick={()=>move(page-12)}>Earlier items</button>
      <button disabled={page+12>last} onClick={()=>move(page+12)}>Later items</button>
    </div>}
    {links.map((edge,i)=><div className="trace-edge" key={edge.from+edge.label+edge.to}>
      <span>{edge.from} · {names.get(edge.from)}</span>
      <strong>{edge.label} {edge.label==='Related'?'↔':'→'}</strong>
      <span>{edge.to} · {names.get(edge.to)}</span>
      <button aria-label={'Unlink '+edge.from+' '+edge.label+' '+edge.to} onClick={()=>update(links.filter((_,j)=>j!==i))}>Unlink</button>
    </div>)}
  </section>
}
