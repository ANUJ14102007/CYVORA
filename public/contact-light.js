// Follow the contact point on interactive surfaces, including dynamically mounted routes.
(() => {
  const controls = 'button:not(:disabled),a[href],summary,[role="button"],.tile,.feature-card'
  let active
  let origin
  const light = document.createElement('span')
  light.setAttribute('aria-hidden','true')
  light.style.cssText = 'position:fixed;pointer-events:none;z-index:9999;display:none;background:radial-gradient(circle 65px at var(--x) var(--y),rgba(137,230,255,.3),transparent);'
  function clear() {
    light.style.display = 'none'
    active = undefined
    origin = undefined
  }
  function paint(event) {
    const target = event.target.closest?.(controls)
    if (!target || target.closest('[aria-disabled="true"]')) return clear()
    if (event.pointerType !== 'mouse' && event.type !== 'pointerdown') {
      if (origin && Math.hypot(event.clientX-origin.x,event.clientY-origin.y)>8) clear()
      return
    }
    const box = target.getBoundingClientRect()
    if (!light.isConnected) document.body.append(light)
    active = target
    if (event.type === 'pointerdown') origin = {x:event.clientX,y:event.clientY}
    Object.assign(light.style,{display:'block',left:box.left+'px',top:box.top+'px',width:box.width+'px',height:box.height+'px',borderRadius:getComputedStyle(target).borderRadius})
    light.style.setProperty('--x',(event.clientX-box.left)+'px')
    light.style.setProperty('--y',(event.clientY-box.top)+'px')
  }
  for (const type of ['pointerdown','pointermove']) document.addEventListener(type,paint,{passive:true})
  document.addEventListener('pointerout',event=>{if(active && !active.contains(event.relatedTarget))clear()})
  for(const type of ['pointerup','pointercancel','scroll','visibilitychange']) document.addEventListener(type,clear,true)
  window.addEventListener('blur',clear)
  window.addEventListener('hashchange',clear)
})()
