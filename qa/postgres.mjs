import {PGlite} from '@electric-sql/pglite'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const db=new PGlite()
await db.exec(`create role anon;create role authenticated;create schema auth;create table auth.users(id uuid primary key);create function auth.uid() returns uuid language sql as $$ select current_setting('test.uid')::uuid $$; create function auth.jwt() returns jsonb language sql as $$select jsonb_build_object('aal',current_setting('test.aal'))$$;grant usage on schema auth to authenticated;insert into auth.users values ('11111111-1111-1111-1111-111111111111'),('22222222-2222-2222-2222-222222222222');`)
await db.exec(fs.readFileSync('deploy/cloud.sql','utf8'))
await db.exec("set role authenticated;set test.uid='11111111-1111-1111-1111-111111111111';set test.aal='aal1'")
const insert="insert into cyvora_progress_v7(lessons) values ('{1,3,42}')"
await assert.rejects(db.exec(insert))
await db.exec("set test.aal='aal2'")
await db.exec(insert)
assert.equal((await db.query('select * from cyvora_progress_v7')).rows.length,1)
await assert.rejects(db.exec("update cyvora_progress_v7 set lessons='{99}'"))
await db.exec("set test.uid='22222222-2222-2222-2222-222222222222'")
assert.equal((await db.query('select * from cyvora_progress_v7')).rows.length,0)
await db.exec("set role anon")
await assert.rejects(db.exec('select * from cyvora_progress_v7'))
console.log('Postgres migration, MFA gate, owner access, invalid lessons, other user isolation and anonymous denial passed')
await db.close()
