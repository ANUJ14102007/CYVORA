import {useEffect,useState} from 'react'
import {localList,remember} from '../utils/hubHistory'

type Check={at:number;states:string[]}
const key='cyvora.atlas.availability'
const names=['CISA KEV','NVD','Microsoft']
const values=['Synced','Offline','Unavailable','Stale']
function samples(){
  return localList(key).filter((x):x is Check=>!!x&&typeof x==='object'&&'at' in x&&typeof x.at==='number'&&
    x.at>0&&x.at<=Date.now()&&'states' in x&&Array.isArray(x.states)&&x.states.length===3&&x.states.every(v=>values.includes(v))).slice(0,48)
}
export default function SourceHistory({states}:{states:string}){
  const [history,set]=useState(samples)
  const [temporary,warn]=useState(false)
  useEffect(()=>{
    const result=states.split(',')
    if(!result.every(v=>values.includes(v)))return
    // Coalesce the independent refreshes. Never issue extra network requests.
    const timer=setTimeout(()=>{
      const prior=samples()
      const at=Date.now()
      if(prior[0]&&at-prior[0].at<30000&&prior[0].states.join(',')===states)return
      const next=[{at,states:result},...prior].slice(0,48)
      warn(!remember(key,next));set(next)
    },500)
    return ()=>clearTimeout(timer)
  },[states])
  return <details><summary>Source reliability · {history.length} local samples</summary>
    <small>Successful syncs observed in Atlas, including cached API responses. Upstream uptime is unknown. Last 48 samples on this device.</small>
    {temporary&&<p>Storage unavailable.</p>}
    {history.length>0&&<>
      {names.map((name,i)=>{
        const n=history.filter(h=>h.states[i]==='Synced').length
        return <p key={name}>{name} · {n}/{history.length}<progress aria-label={name+' syncs'} max={history.length} value={n}/></p>
      })}
      <div className="at-samples">{history.map(row=><small key={row.at}>{new Date(row.at).toLocaleString()} · {row.states.join(' / ')}</small>)}</div>
      <button onClick={()=>{warn(!remember(key,[]));set([])}}>Clear samples</button>
    </>}
  </details>
}
