import {useEffect,useState} from 'react'
import {MusicPlayer} from './components/ui/music-player'
import {VoiceTestimonial} from './components/ui/voice-testimonials'
function Media({voice}){
 const [tracks,set]=useState([])
 const [caption,write]=useState('')
 useEffect(()=>()=>tracks.forEach(t=>URL.revokeObjectURL(t.src)),[tracks])
 return <div className="grid gap-8 p-6">
 <label>Choose your own {voice?'voice recording':'audio files'} · private to this preview
 <input className="block my-4 max-w-full" type="file" multiple={!voice} accept="audio/*" onChange={e=>set([...e.target.files].slice(0,20).map(f=>({title:f.name,artist:'Local file',src:URL.createObjectURL(f)})))}/></label>
 {voice?<><textarea className="border p-2" placeholder="Optional transcript" value={caption} onChange={e=>write(e.target.value)}/><VoiceTestimonial name="Voice note" audioSrc={tracks[0]?.src} text={caption||'Add a transcript to follow the words during playback.'}/></>:tracks.length>0&&<MusicPlayer key={tracks[0].src} tracks={tracks}/>}
 </div>
}
export const Voice=()=> <Media voice/>
export const Player=()=> <Media/>
