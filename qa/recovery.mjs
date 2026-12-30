import {accounts} from '../.api-build/server/accounts.js'
import {mkdtempSync} from 'node:fs'
import {join} from 'node:path'
import {tmpdir} from 'node:os'
import {execFileSync} from 'node:child_process'
import assert from 'node:assert/strict'
const folder=mkdtempSync(join(tmpdir(),'cyvora-qa-'))
const path=join(folder,'test.sqlite'),out=join(folder,'copy.sqlite'),fresh=join(folder,'restored.sqlite')
const user={login:'fixture',password:'test only qa fixture'}
const app=accounts(path)
const {session}=await app.handle({...user,action:'register'})
await app.handle({action:'update',session,name:'Demo',goal:'Review'})
app.close()
execFileSync(process.execPath,['backup.mjs','save',out],{env:{...process.env,CYVORA_DATABASE:path}})
execFileSync(process.execPath,['backup.mjs','restore',out,fresh])
const restored=accounts(fresh)
await assert.rejects(restored.handle({action:'profile',session}))
assert.equal((await restored.handle({...user,action:'login'})).goal,'Review')
restored.close()
console.log('Backup, clean restore, invalidated sessions and durable login passed')
