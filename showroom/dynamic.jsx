import {lazy} from 'react'
export default load=>lazy(()=>load().then(defaultExport=>({default:defaultExport})))
