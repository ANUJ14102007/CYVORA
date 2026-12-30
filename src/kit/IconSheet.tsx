import icons from './icons.js'
export default function IconSheet({names,choose,current}:{names:string[];choose:(name:string)=>void;current:string}){
 return names.map(name=>{const Icon=icons[name];return <button key={name} aria-pressed={current===name} onClick={()=>choose(name)}><Icon size={24} active={current===name}/>{name.slice(5)}</button>})
}
