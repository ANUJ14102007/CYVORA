import {go,type Route} from './routes'

const destinations=new Map<string,Route>([
  ['एआई हब','ai-hub'],['होम','home'],['सेटिंग्स','settings'],['settings','settings'],['ai hub','ai-hub'],['cybersecurity','security'],['cyber security','security'],
  ['performance monitor','performance'],['explore','explore'],['studio','studio'],
  ['gallery','gallery'],['home','home'],['laboratory','laboratory']
])
export function voiceAction(text:string){
  const phrase=text.trim().toLowerCase().replace(/[.!?।]+$/,'').replace(/\s+/g,' ')
  const target=phrase.replace(/^(open |navigate |go to |show )/,'').replace(/ (kholo|खोलो)$/,'')
  const route=destinations.get(target)
  if(route)return {label:'Open '+target,run:()=>go(route)}
  const pages=new Map([['live monitor','operations'],['command center','operations'],['guard','phishing'],['academy','academy'],['अकादमी','academy'],['arena','arena'],['reports','reports'],['saved reports','reports'],['vault','vault'],['awareness','awareness'],['cortex','cortex'],['shield','shield'],['latest advisories','intel'],['गार्ड','phishing'],['trace','forensics'],['ट्रेस','forensics'],['forensics','forensics'],['verify','verify'],['intel','intel'],['इंटेल','intel'],['sentinel','sentinel'],['सेंटिनल','sentinel']])
  const page=pages.get(target)
  if(page)return {label:'Open '+target,run:()=>{location.hash='/security/'+page}}
  if(target==='atlas'||target==='एटलस')return {label:'Open Atlas',run:()=>{location.hash='/security/globe'}}
  if(['enable battery saver','battery saver'].includes(phrase))return {label:'Battery Saver',command:'battery'}
  if(['switch to matrix green','matrix green'].includes(phrase))return {label:'Matrix Green',command:'matrix'}
  if(phrase==='stop speaking')return {label:'Stop speaking',command:'quiet'}
  if(['pause animation','pause','freeze','animation roko'].includes(phrase))return {label:'Pause animation',command:'pause'}
  if(['resume animation','resume','play','continue','animation chalao'].includes(phrase))return {label:'Resume animation',command:'resume'}
  if(['change visual theme','change theme','theme','theme badlo'].includes(phrase))return {label:'Change theme',command:'theme'}
}
