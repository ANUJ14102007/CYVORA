export const sources=[
 'https://www.cisa.gov/sites/default/files/feeds/known_exploited_vulnerabilities.json',
 'https://raw.githubusercontent.com/cisagov/kev-data/develop/known_exploited_vulnerabilities.json'
] as const
export type Advisory={id:string;vendor:string;product:string;title:string;added:string;action:string;summary?:string;refs:string[]}
export type Catalog={released:string;checked:number;source:string;entries:Advisory[]}
export const cve=/^CVE-\d{4}-\d{4,12}$/
export function validDate(day:string){
 return /^\d{4}-\d{2}-\d{2}$/.test(day)&&Number.isFinite(Date.parse(day))&&new Date(day).toISOString().slice(0,10)===day
}
// Keep only public publisher references. Never follow a link during ingestion.
const publishers=['microsoft.com','apple.com','google.com','googleblog.com','mozilla.org','adobe.com','cisco.com',
 'fortinet.com','paloaltonetworks.com','ivanti.com','oracle.com','juniper.net','vmware.com','broadcom.com',
 'apache.org','atlassian.com','citrix.com','sap.com','sophos.com','redhat.com','linux.org','cisa.gov','sonicwall.com','f5.com']
export function publisher(link:string){
 if(typeof link!=='string')return false
 try{
   const url=new URL(link)
   return url.protocol==='https:'&&!url.port&&!url.username&&!url.password&&link.length<1024&&
     publishers.some(host=>url.hostname===host||url.hostname.endsWith('.'+host))
 }catch{return false}
}
export function validCatalog(data:Catalog){
 return !!data&&sources.some(source=>source===data.source)&&Number.isFinite(data.checked)&&data.checked>0&&
   Number.isFinite(Date.parse(data.released))&&Array.isArray(data.entries)&&data.entries.length>0&&data.entries.length<=10000&&
   data.entries.every(e=>e&&typeof e.id==='string'&&cve.test(e.id)&&typeof e.added==='string'&&validDate(e.added)&&
    (e.summary===undefined||typeof e.summary==='string'&&e.summary.length<=8192)&&
    [e.title,e.product,e.vendor,e.action].every(v=>typeof v==='string'&&v.trim()&&v.length<=4096)
    &&Array.isArray(e.refs)&&e.refs.length<=3&&e.refs.every(publisher))
}
