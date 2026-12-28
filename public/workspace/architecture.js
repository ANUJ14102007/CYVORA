const controls=[
 ['Collect','Limit the form to skills and goals','Full résumé, including phone and address','Only skills and goals reach the service','Unnecessary personal details travel with every request.'],
 ['Authorise','Check ownership on the server','Access depends on a hidden button','The server checks each requested record','A hidden control does not enforce ownership.'],
 ['Process','Require approval for external actions','The assistant can send results automatically','Drafts wait for recipient and content review','An incorrect suggestion could send a report to the wrong person.'],
 ['Store','Expire raw submissions after processing','Raw files remain in storage indefinitely','Raw files expire after the task ends','Old uploads add to the impact of a future data exposure.'],
 ['Observe','Keep only redacted operational records','Logs include prompts and uploaded text','Logs record timing, status and a random request ID','Logs create a second copy of the information.'],
 ['Recover','Rehearse recovery with synthetic records','Backups have never been restored','A test restore checks data and permissions','A completed backup does not prove recovery will work.']
]
export function architecture(root,compact=false){
 const enabled=new Set([0,3])
 root.innerHTML='<div class="arch"><div class="arch-head"><span>Résumé assistant · Design simulation</span><output aria-live="polite"></output></div><div class="arch-stream"></div><div class="arch-detail"></div><div class="arch-actions"><button data-apply>Apply all controls</button><button data-reset>Reset</button><a href="'+(compact?'cyvora.html#blueprint':'#cases')+'">'+(compact?'Open full model':'Try a case')+' ↗</a></div></div>'
 const $=s=>root.querySelector(s)
 const rows=compact?controls.slice(0,3):controls
 let selected=1
 rows.forEach(([name],i)=>{
   const b=document.createElement('button')
   b.innerHTML='<small>0'+(i+1)+'</small>'+name+'<strong></strong>'
   b.onclick=()=>{selected=i;draw()}
   $('.arch-stream').append(b)
 })
 $('.arch-stream').style.setProperty('--nodes',rows.length)
 function draw(){
   const count=rows.filter((_,i)=>enabled.has(i)).length
   $('output').textContent=count+' / '+rows.length+' controls on'
   ;[...$('.arch-stream').children].forEach((b,i)=>{
     b.setAttribute('aria-pressed',String(i===selected))
     b.querySelector('strong').textContent=enabled.has(i)?'✓ On':'○ Off'
     b.dataset.on=String(enabled.has(i))
   })
   const [name,action,before,after,why]=rows[selected]
   const active=enabled.has(selected)
   $('.arch-detail').innerHTML='<h3>'+action+'</h3><p>'+why+'</p><div class="arch-change"><span>'+before+'</span><b>→</b><span>'+after+'</span></div><button data-toggle></button>'
   $('.arch-change').children[active?2:0].className='chosen'
   $('[data-toggle]').textContent=(active?'Disable':'Enable')+' control'
   $('[data-toggle]').onclick=()=>{if(active)enabled.delete(selected);else enabled.add(selected);draw();$('[data-toggle]').focus({preventScroll:true})}
   if(!compact){
     const status=document.createElement('p')
     status.textContent=count===rows.length?'All six example controls are enabled. A real release would still need testing and review.':'Next review · '+rows.find((_,i)=>!enabled.has(i))[1]
     $('.arch-detail').append(status)
   }
 }
 $('[data-apply]').onclick=()=>{rows.forEach((_,i)=>enabled.add(i));draw()}
 $('[data-reset]').onclick=()=>{enabled.clear();enabled.add(0);enabled.add(3);selected=1;draw()}
 draw()
}
const about=document.querySelector('#security-story')
if(about)architecture(about,true)
