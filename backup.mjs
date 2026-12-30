// Offline SQLite profile backup. Restore to a NEW file only.
import { DatabaseSync, backup } from 'node:sqlite'
import { openSync,closeSync,existsSync } from 'node:fs'
import { homedir } from 'node:os'
import { join } from 'node:path'
const [action,file,destination]=process.argv.slice(2)
if(!file||!['save','restore'].includes(action))throw Error('Use node backup.mjs save OUTPUT or node backup.mjs restore BACKUP NEW_FILE')
const source=action==='save'?process.env.CYVORA_DATABASE||join(homedir(),'.cyvora','accounts.sqlite'):file
const target=action==='save'?file:destination
if(!target||!existsSync(source)||existsSync(target))throw Error('Choose an existing source and an unused destination.')
const original=new DatabaseSync(source,{readOnly:true})
function verify(db){
 if(db.prepare('PRAGMA integrity_check').get().integrity_check!=='ok')throw Error('Database integrity check failed')
 db.prepare('SELECT login,name,goal,salt,verifier FROM profiles LIMIT 0').all()
}
verify(original)
closeSync(openSync(target,'wx',0o600))
await backup(original,target)
original.close()
const copy=new DatabaseSync(target)
copy.exec('DELETE FROM sessions;VACUUM;')
verify(copy)
copy.close()
console.log('Profile database verified. No active sessions retained. Store securely outside the project.')
