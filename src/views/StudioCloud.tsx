import {useState} from 'react'
import type {SupabaseClient} from '@supabase/supabase-js'
import {decode,type Workspace,type Project} from '../hooks/useWorkspace'
function portable(scene:Project){
 const {name,settings,palette,favorite,created,updated}=decode(scene)
 return {name,settings,palette,favorite,created:Number.isFinite(created)?created:undefined,updated:Number.isFinite(updated)?updated:undefined}
}
type Snapshot={id:string;saved_at:string}
export default function StudioCloud({client,w}:{client:SupabaseClient;w:Workspace}){
 const [history,list]=useState<Snapshot[]>([])
 const [busy,wait]=useState(false)
 const [msg,say]=useState('')
 async function run(action:'backup'|'list'|'merge'|'delete',id?:string){
  if(busy)return
  wait(true)
  try{
   const user=await client.auth.getUser()
   const owner=user.data.user?.id
   if(!owner)throw Error('Please sign in again.')
   const table=client.from('cyvora_studio_snapshots')
   if(action==='backup'){
    if(!w.available||!w.projects.length)throw Error('Save a scene in Studio first.')
    if(!confirm('Back up '+w.projects.length+' scenes with their names, settings and palettes? Images and conversations stay on this device.'))return
    const r=await table.insert({projects:w.projects.map(portable)})
    if(r.error)throw r.error
   }else if(action==='delete'&&id){
    if(!confirm('Delete this cloud snapshot only?'))return
    const r=await table.delete().eq('owner',owner).eq('id',id).select('id').single()
    if(r.error)throw r.error
   }else if(action==='merge'&&id){
    const r=await table.select('projects').eq('owner',owner).eq('id',id).single()
    if(r.error)throw r.error
    if(!Array.isArray(r.data.projects)||r.data.projects.length>48)throw Error('Invalid cloud snapshot.')
    const scenes:Project[]=r.data.projects.map(portable)
    const names=new Set(w.projects.map(x=>x.name))
    const additions=scenes.filter(x=>{
     if(names.has(x.name))return false
     names.add(x.name)
     return true
    })
    if(!additions.length)throw Error('All scene names already exist locally. No changes made.')
    if(!w.available||additions.length+w.projects.length>48)throw Error('Not enough room in the local gallery.')
    if(!confirm('Import '+additions.length+' scenes? '+(scenes.length-additions.length)+' matching names will be skipped.'))return
    if(!w.store([...w.projects,...additions]))throw Error('Library changed or full. Refresh before retrying.')
    say('Imported '+additions.length+' scenes. Existing scenes were preserved.')
    return
   }
   const r=await table.select('id,saved_at').eq('owner',owner).order('saved_at',{ascending:false}).limit(25)
   if(r.error)throw r.error
   list(r.data)
   say((action==='backup'?'Saved. ':action==='delete'?'Deleted. ':'')+r.data.length+' recent snapshots')
  }catch(e){say(e && typeof e==='object' && 'message' in e && typeof e.message==='string'?e.message:'Transfer unavailable. Verify MFA and connectivity.')}
  finally{wait(false)}
 }
 return <fieldset disabled={busy}><legend>Studio cloud sync</legend>
 <p>Manual snapshots · no images, passwords or chat transcripts</p>
 <button type="button" onClick={()=>run('backup')}>Back up scenes</button>
 <button type="button" onClick={()=>run('list')}>Refresh snapshots</button>
 <p role="status">{busy?'Working…':msg}</p>
 {history.map(v=><div key={v.id}>{new Date(v.saved_at).toLocaleString()} <button type="button" onClick={()=>run('merge',v.id)}>Merge into Gallery</button> <button type="button" onClick={()=>run('delete',v.id)}>Delete snapshot</button></div>)}
 </fieldset>
}
