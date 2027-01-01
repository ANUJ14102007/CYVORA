import {useState} from 'react'
const cities=[
  ['India','New Delhi',77.21,28.61,'Asia/Kolkata','www.cert-in.org.in'],
  ['Australia','Canberra',149.13,-35.28,'Australia/Sydney','www.cyber.gov.au'],
  ['Brazil','Brasília',-47.89,-15.79,'America/Sao_Paulo','www.cert.br'],
  ['Canada','Ottawa',-75.7,45.42,'America/Toronto','www.cyber.gc.ca'],
  ['France','Paris',2.35,48.86,'Europe/Paris','www.cert.ssi.gouv.fr'],
  ['Germany','Berlin',13.4,52.52,'Europe/Berlin','www.bsi.bund.de'],
  ['Japan','Tokyo',139.69,35.68,'Asia/Tokyo','www.jpcert.or.jp'],
  ['Kenya','Nairobi',36.8,-1.28,'Africa/Nairobi','ke-cirt.go.ke'],
  ['New Zealand','Wellington',174.78,-41.29,'Pacific/Auckland','www.ncsc.govt.nz'],
  ['Singapore','Singapore',103.85,1.28,'Asia/Singapore','www.csa.gov.sg'],
  ['South Africa','Pretoria',28.19,-25.74,'Africa/Johannesburg','www.cybersecurityhub.gov.za'],
  ['Spain','Madrid',-3.7,40.42,'Europe/Madrid','www.incibe.es'],
  ['United Kingdom','London',-.12,51.5,'Europe/London','www.ncsc.gov.uk'],
  ['United States','Washington, DC',-77.04,38.9,'America/New_York','www.cisa.gov']
] as const
export default function HandoffClock(){
 const [utc,setUtc]=useState(()=>new Date().toISOString().slice(0,16)),[country,setCountry]=useState('India')
 const selected=cities.find(c=>c[0]===country)!,date=new Date(utc+'Z'),valid=Number.isFinite(+date)&&utc>='1970-01-01T00:00'&&utc<='2099-12-31T23:59'
 return <section className="prism" aria-label="Incident handoff clock"><h2>Incident handoff</h2><p>Convert a confirmed event time for a response team. Reference cities do not represent attacks or traffic.</p><div className="pr-controls"><label>Event time (UTC)<input type="datetime-local" value={utc} onInput={e=>setUtc(e.currentTarget.value)} min="1970-01-01T00:00" max="2099-12-31T23:59"/></label><button onClick={()=>setUtc(new Date().toISOString().slice(0,16))}>Use current time</button><label>Reference country<select value={country} onChange={e=>setCountry(e.target.value)}>{cities.map(c=><option key={c[0]}>{c[0]}</option>)}</select></label></div><output aria-live="polite">{valid?selected[1]+' · '+date.toLocaleString('en-GB',{timeZone:selected[4],dateStyle:'full',timeStyle:'long'}):'Enter a valid UTC date and time.'}</output><p>{selected[4]} · Browser time-zone rules include daylight-saving changes.</p><a href={'https://'+selected[5]+'/'} target="_blank" rel="noopener noreferrer">National cyber resource ↗</a></section>
}
