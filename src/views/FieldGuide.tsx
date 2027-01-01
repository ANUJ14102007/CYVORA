import {useEffect,useRef} from 'react'
import {mount} from '../legacy/library.js'
import './field-guide.css'
const destinations:Record<string,string>={library:'security/academy',directory:'security',academy:'security/academy',path:'security/academy',cases:'security/arena',blueprint:'security/labs',intel:'security/intel',atlas:'security/globe',studio:'studio',ai:'ai-hub',sentinel:'security/sentinel',guard:'security/verify',verify:'security/phishing',shield:'security/shield',trace:'security/forensics',vault:'security/vault',cortex:'security/cortex',reports:'security/reports',awareness:'security/awareness',command:'security/operations',arena:'security/arena'}
export default function FieldGuide(){
 const root=useRef<HTMLDivElement>(null)
 useEffect(()=>{const el=root.current!;mount(el);const navigate=(event:MouseEvent)=>{const a=(event.target as Element).closest('a');if(!a)return;const href=a.getAttribute('href')||'';if(href==='#library')return;if(href.startsWith('#academy/')){event.preventDefault();location.hash='/security/academy?module=academy&item='+encodeURIComponent(href.slice(9));return;}if(href.startsWith('#')){const target=destinations[href.slice(1).split('/')[0]];if(target){event.preventDefault();location.hash='/'+target}}};el.addEventListener('click',navigate);return()=>{el.removeEventListener('click',navigate);el.replaceChildren()}},[])
 return <section className="prism merged-guide" aria-label="Multilingual field guide"><div ref={root}/></section>
}
