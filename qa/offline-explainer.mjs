import test from 'node:test'
import assert from 'node:assert/strict'
import {explainLocally} from '../src/utils/offlineExplainer.ts'
const catalog={released:'2026-12-01',checked:1000000000000,source:'https://www.cisa.gov/sites/default/files/feeds/known_exploited_vulnerabilities.json',entries:[{id:'CVE-2026-12345',vendor:'Test',product:'Example',title:'Test advisory',added:'2026-12-01',action:'Vendor-approved update',refs:[]}]}
test('local glossary remains useful with no provider or feed',()=>{const a=explainLocally('phishing');assert.match(a,/not GPT/);assert.match(a,/Report it/);assert.match(a,/No validated advisory/);assert.throws(()=>explainLocally(' '))})
test('records preserve source date and distinguish missing identifiers',()=>{const a=explainLocally('cve-2026-12345 CVE-2026-99999',catalog,'Offline');assert.match(a,/Vendor-approved update/);assert.match(a,/feed state: Offline/);assert.match(a,/does not establish/);assert.match(a,/2026-12-01/)})
test('unvalidated feeds cannot inject advisory claims',()=>{const a=explainLocally('CVE-2026-12345',{...catalog,source:'https://evil.example'});assert.doesNotMatch(a,/Vendor-approved update/);assert.match(a,/No validated/);assert.match(explainLocally('unmatchablexyz'),/No matching entry/)})
