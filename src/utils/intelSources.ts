import {cve,validDate} from './kev.ts'

export const nvdSource='https://services.nvd.nist.gov/rest/json/cves/2.0'
export const updateSource='https://api.msrc.microsoft.com/cvrf/v3.0/updates'
export const recentLimit=40
export const levels=['CRITICAL','HIGH','MEDIUM','LOW','NONE'] as const
export type Bulletin={severity?:string;id:string;text:string;published:string;modified:string}
export type BulletinFeed={source:string;checked:number;released:string;entries:Bulletin[]}

export function timestamp(value:string){
  return typeof value==='string'&&/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(?:\.\d+)?Z$/.test(value)&&
    validDate(value.slice(0,10))&&Number.isFinite(Date.parse(value))
}

export function validBulletins(data:BulletinFeed,source:string){
  const nvd=source===nvdSource
  return !!data&&data.source===source&&(nvd||source===updateSource)&&timestamp(data.released)&&
    Number.isSafeInteger(data.checked)&&data.checked>0&&Array.isArray(data.entries)&&
    data.entries.length>0&&data.entries.length<=(nvd?recentLimit:12)&&
    data.entries.every(e=>e&&typeof e.id==='string'&&(nvd?cve:/^[a-zA-Z0-9-]{1,40}$/).test(e.id)&&
      (e.severity===undefined||nvd&&levels.some(x=>x===e.severity))&&typeof e.text==='string'&&e.text.trim()&&e.text.length<=(nvd?8192:256)&&
      timestamp(e.published)&&timestamp(e.modified)&&Date.parse(e.modified)>=Date.parse(e.published))&&
    new Set(data.entries.map(e=>e.id)).size===data.entries.length
}
