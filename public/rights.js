document.getElementById('download').onclick=()=>{
 const values=['page','reason','reply'].map(id=>document.getElementById(id).value.trim())
 const notice=document.getElementById('notice')
 if(values.some(value=>!value)){notice.textContent='Please complete all three fields.';return}
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob([['CYVORA · report draft','Page or component',values[0],'Description',values[1],'Contact',values[2],'Review, sign and email to aunjgoyal1410@gmail.com.'].join('\n\n')],{type:'text/plain'}))
 a.download='CYVORA-report-draft.txt'
 a.click()
 setTimeout(()=>URL.revokeObjectURL(a.href),3000)
 notice.textContent='Download requested. No email has been sent.'
}
