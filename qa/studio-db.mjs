import {PGlite} from '@electric-sql/pglite'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const db=new PGlite()
await db.exec(`create role anon;create role authenticated;create schema auth;create table auth.users(id uuid primary key);create function auth.uid() returns uuid language sql as $$ select current_setting('test.uid')::uuid $$; create function auth.jwt() returns jsonb language sql as $$select jsonb_build_object('aal',current_setting('test.aal'))$$;grant usage on schema auth to authenticated;insert into auth.users values ('11111111-1111-1111-1111-111111111111'),('22222222-2222-2222-2222-222222222222');`)
await db.exec(fs.readFileSync('deploy/workspace.sql','utf8'))
const a='11111111-1111-1111-1111-111111111111',b='22222222-2222-2222-2222-222222222222'
const snapshot="insert into cyvora_studio_snapshots(projects) values ('[]')"
const claim="insert into cyvora_gpt_allowance(owner,grant_id) values ('"+a+"','"+b+"')"
await db.exec("set role authenticated;set test.uid='"+a+"';set test.aal='aal1'")
for(const stmt of [snapshot,claim])await assert.rejects(db.exec(stmt))
await db.exec("set test.aal='aal2'")
await db.exec(snapshot)
await db.exec(claim)
await assert.rejects(db.exec(claim))
await assert.rejects(db.exec(snapshot.replace('[]','{}')))
const count=async()=>Number((await db.query('select count(*) as n from cyvora_studio_snapshots')).rows[0].n)
assert.equal(await count(),1)
await db.exec("set test.uid='"+b+"'; delete from cyvora_studio_snapshots")
assert.equal(await count(),0)
await assert.rejects(db.exec(claim.replaceAll(b,'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa')))
await db.exec("set test.uid='"+a+"'")
assert.equal(await count(),1)
await db.exec("set role anon")
await assert.rejects(count())
console.log("PASS MFA, snapshot insert, malformed gallery, cross-user visibility and deletion, quota replay and anonymous denial")
await db.close()
