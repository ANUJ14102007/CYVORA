// Run from project root after npm run prepare:local. Deploy only the staged directory.
import {copyFileSync,cpSync,mkdirSync,writeFileSync,mkdtempSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
const dir=mkdtempSync(join(tmpdir(),'cyvora-web-'))
for(const path of ['api','lib/server','lib/src/utils'])mkdirSync(join(dir,path),{recursive:true})
for(const file of ['server/openai.js','server/chat.js','src/intelligence.js','src/types.js','src/utils/chatWire.js','src/utils/localContract.js','server/intel.js','src/utils/kev.js','src/utils/intelSources.js'])copyFileSync('.api-build/'+file,join(dir,'lib',file))
copyFileSync('public/cloud.json',join(dir,'lib/cloud.json'))
copyFileSync('deploy/gpt.js',join(dir,'lib/gpt.js'))
copyFileSync('deploy/gateway.js',join(dir,'api/gateway.js'))
copyFileSync('deploy/vercel.json',join(dir,'vercel.json'))
writeFileSync(join(dir,'package.json'),JSON.stringify({private:true,type:'module'}))
cpSync('dist',join(dir,'public'),{recursive:true,filter:file=>!file.endsWith('.gz')||file.endsWith('traineddata.gz')})
console.log(dir)

copyFileSync('deploy/monitoring.js',join(dir,'lib/monitoring.js'))
