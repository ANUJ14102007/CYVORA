import {copyFileSync,mkdirSync} from 'node:fs'
import {join} from 'node:path'
const dir=process.cwd()
for(const path of ['api','lib/server','lib/src/utils'])mkdirSync(join(dir,path),{recursive:true})
for(const file of ['server/openai.js','server/chat.js','src/intelligence.js','src/types.js','src/utils/chatWire.js','src/utils/localContract.js','server/intel.js','src/utils/kev.js','src/utils/intelSources.js'])copyFileSync('.api-build/'+file,join(dir,'lib',file))
copyFileSync('public/cloud.json',join(dir,'lib/cloud.json'))
copyFileSync('deploy/gpt.js',join(dir,'lib/gpt.js'))

copyFileSync('deploy/monitoring.js',join(dir,'lib/monitoring.js'))
