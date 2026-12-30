import {studioClient} from './studioClient'

const port=Number(import.meta.env.VITE_NEXUS_PORT||8787)
export const hosted=typeof location!=='undefined'&&!['localhost','127.0.0.1','[::1]'].includes(location.hostname)
export const studioBase=hosted?'/api':'http://127.0.0.1:'+port+'/api'
export const {availability,submit}=studioClient(studioBase)
