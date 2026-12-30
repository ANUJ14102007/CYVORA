const key='cyvora.terms.1'
let temporary=false
export function accepted(){
  try{return temporary||localStorage.getItem(key)==='yes'}catch{return temporary}
}
export function confirmUse(resume){
  const d=document.getElementById('agreement')
  const check=d.querySelector('input'),submit=d.querySelector('[data-agree]')
  check.checked=false;submit.disabled=true
  check.onchange=()=>submit.disabled=!check.checked
  function decline(){d.close();location.hash='directory'}
  d.oncancel=e=>{e.preventDefault();decline()}
  d.querySelector('[data-leave]').onclick=decline
  submit.onclick=()=>{
    if(!check.checked)return
    try{localStorage.setItem(key,'yes')}catch{temporary=true}
    d.close();resume()
  }
  d.showModal()
}
const reset=document.getElementById('withdraw')
if(reset){
  const status=document.getElementById('consent-status')
  status.textContent=accepted()?'Accepted in this browser.':'No saved acceptance in this browser.'
  reset.onclick=()=>{
    try{localStorage.removeItem(key);status.textContent='Acceptance reset. Other saved data is unchanged.'}
    catch{status.textContent='This browser did not allow storage changes.'}
  }
}
