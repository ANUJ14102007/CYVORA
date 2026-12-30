import {useLayoutEffect} from 'react'

// Do not steal focus from the destination of a command when closing a dialog.
export function useDialogFocus(open:boolean,selector:string){
 useLayoutEffect(()=>{
  if(!open)return
  const modal=document.querySelector<HTMLElement>(selector)
  if(!modal)return
  const previous=document.activeElement
  const fields=()=>Array.from(modal.querySelectorAll<HTMLElement>(
   'button:enabled,input:enabled,a[href],[tabindex="0"]')).filter(item=>item.getClientRects().length)
  if(!modal.contains(previous))fields()[0]?.focus({preventScroll:true})
  function keyboard(event:KeyboardEvent){
   if(event.key!=='Tab')return
   const list=fields()
   const first=list[0],last=list[list.length-1]
   if(!first||!last)return
   if(event.shiftKey&&document.activeElement===first){event.preventDefault();last.focus()}
   else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first.focus()}
  }
  modal.addEventListener('keydown',keyboard)
  return ()=>{
   modal.removeEventListener('keydown',keyboard)
   if(previous instanceof HTMLElement&&previous.isConnected&&!modal.contains(previous)&&modal.contains(document.activeElement)){
    previous.focus({preventScroll:true})
   }
  }
 },[open,selector])
}
