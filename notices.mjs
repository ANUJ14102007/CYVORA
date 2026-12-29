import {readFileSync,readdirSync,writeFileSync} from 'node:fs'
const packages=JSON.parse(readFileSync('package-lock.json')).packages
const rows=['CYVORA · Package notices and license information. Some packages are build dependencies only.']
for(const [dir,p] of Object.entries(packages)){
 if(!dir||dir.includes('..'))continue
 const name=dir.split('node_modules/').pop()
 let content=''
 try{for(const file of readdirSync(dir).filter(f=>/^(license|notice|copying)(\.md|\.txt)?$/i.test(f)))content+='\n'+readFileSync(dir+'/'+file,'utf8')}catch{/* optional platform package */}
 rows.push(name+' '+p.version+' · '+(p.license||'See package terms')+'\nhttps://www.npmjs.com/package/'+name+'/v/'+p.version+content)
}
writeFileSync('public/notices.txt',rows.join('\n\n--------------------\n\n'))
