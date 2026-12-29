import React from 'react'
import {createRoot} from 'react-dom/client'
import entries from './entries'
import './styles.css'
const name=new URLSearchParams(location.search).get('component')
const root=createRoot(document.getElementById('root'))
const report=status=>parent.postMessage({type:'cyvora-preview',name,status},'*')
window.addEventListener('error',()=>report('failed'))
window.addEventListener('unhandledrejection',()=>report('failed'))
document.addEventListener('click',e=>{if(e.target.closest?.('a'))e.preventDefault()},true)
document.addEventListener('error',e=>{if(e.target instanceof HTMLImageElement&&!e.target.src.includes('/play/scene'))e.target.src='/play/scene2.svg'},true)
class Stage extends React.Component{
 state={error:false}
 static getDerivedStateFromError(){return {error:true}}
 componentDidCatch(){report('failed')}
 componentDidMount(){requestAnimationFrame(()=>requestAnimationFrame(()=>{if(!this.state.error)report('ready')}))}
 render(){return this.state.error?'Preview unavailable on this device':this.props.children}
}
if(Object.hasOwn(entries,name))entries[name]().then(View=>root.render(<Stage><View/></Stage>)).catch(()=>report('failed'))
if(/\d$/.test(name)){
 const disable=()=>document.querySelectorAll('input:not([type=checkbox],[type=radio],[type=range]),textarea').forEach(el=>{el.disabled=true;el.autocomplete='off'})
 new MutationObserver(disable).observe(document.body,{subtree:true,childList:true})
 document.addEventListener('submit',e=>e.preventDefault(),true)
}
