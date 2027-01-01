import {createRequire} from 'node:module'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const require=createRequire(import.meta.url)
const {PGlite}=require(process.env.PGLITE_PATH||'@electric-sql/pglite')
const db=new PGlite()
await db.exec(`create role anon;create role authenticated;create schema auth;create table auth.users(id uuid primary key);create function auth.uid() returns uuid language sql as $$ select current_setting('test.uid')::uuid $$;create function auth.jwt() returns jsonb language sql as $$select jsonb_build_object('aal',current_setting('test.aal'))$$;grant usage on schema auth to authenticated;insert into auth.users values ('11111111-1111-1111-1111-111111111111'),('22222222-2222-2222-2222-222222222222');`)
await db.exec(fs.readFileSync('deploy/learning.sql','utf8'))
const a='11111111-1111-1111-1111-111111111111',b='22222222-2222-2222-2222-222222222222'
await db.exec(`set role authenticated;set test.uid='${a}';set test.aal='aal1'`)
await assert.rejects(db.exec(`insert into cyvora_learning_workspaces(owner,snapshot) values ('${a}', '{"lessons":[],"answers":{},"guides":[]}')`))
await db.exec(`set test.aal='aal2';insert into cyvora_learning_workspaces(owner,snapshot) values ('${a}', '{"lessons":[],"answers":{},"guides":[]}')`)
assert.equal((await db.query('select * from cyvora_learning_workspaces')).rows.length,1)
await db.exec(`update cyvora_learning_workspaces set revision=2 where revision=1`)
assert.equal((await db.query('update cyvora_learning_workspaces set revision=3 where revision=1 returning revision')).rows.length,0)
await assert.rejects(db.exec(`update cyvora_learning_workspaces set owner='${b}'`))
await assert.rejects(db.exec(`update cyvora_learning_workspaces set snapshot='{}'`))
await db.exec(`set test.uid='${b}'`)
assert.equal((await db.query('select * from cyvora_learning_workspaces')).rows.length,0)
assert.equal((await db.query(`update cyvora_learning_workspaces set revision=3 where owner='${a}' returning revision`)).rows.length,0)
await assert.rejects(db.exec(`insert into cyvora_learning_workspaces(owner,snapshot) values ('${a}', '{"lessons":[],"answers":{},"guides":[]}')`))
await db.exec('set role anon');await assert.rejects(db.query('select * from cyvora_learning_workspaces'))
await db.close();console.log('PASS owner/MFA read-write isolation, ownership reassignment denial, stale update, malformed payload and anonymous denial')
