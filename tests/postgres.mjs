// Real in-memory PostgreSQL with a synthetic identity provider. No AWS credentials.
import {PGlite} from '@electric-sql/pglite'
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {models,suite} from '../src/models.ts'
const db=new PGlite()
const query=(sql,...p)=>db.query(sql,p)
const select='select owner_id from workflow_versions'
const insert='insert into workflow_versions(model) values ($1)'
const save=m=>query(insert,JSON.stringify(m))
const denied=async(p,code='42501')=>assert.rejects(p,{code})
try{
 await db.exec(`create role anon; create role authenticated; create schema auth;
 create table auth."user"(id text primary key);
 insert into auth."user" values ('first'),('second');
 create function auth.uid() returns text language sql stable as $$select nullif(current_setting('app.test_subject',true),'')$$;
 grant usage on schema auth to authenticated;`)
 for(const file of ['20261228090000_workflow_versions','20261228090100_comparisons'])await db.exec(readFileSync('migrations/'+file+'.sql','utf8'))
 const snapshot={model:models[0],baseline:models[0],people:suite,priority:'minutes',date:new Date().toISOString()}
 const store=(v=snapshot)=>query('insert into comparisons(snapshot) values ($1)',JSON.stringify(v))
 await db.exec('set role anon')
 await denied(store());await denied(query('select * from comparisons'))
 await denied(query(select));await denied(save(models[0]))
 await db.exec('set role authenticated')
 await denied(save(models[0]))
 await db.exec("set app.test_subject='first'")
 await store()
 await denied(store({...snapshot,model:{}}),'23514')
 await denied(store({...snapshot,people:[]}),'23514')
 await denied(query('update comparisons set snapshot=snapshot'))
 assert.equal((await query('select * from comparisons')).rows.length,1)
 for(const m of models)await save(m)
 assert.equal((await query(select)).rows.length,4)
 await denied(save({}),'23514')
 await denied(query("insert into workflow_versions(owner_id,model) values ('second',$1)",JSON.stringify(models[0])))
 await denied(query('update workflow_versions set model = model'))
 await db.exec("set app.test_subject='second'")
 assert.equal((await query(select)).rows.length,0)
 assert.equal((await query('delete from workflow_versions')).affectedRows,0)
 assert.equal((await query('select * from comparisons')).rows.length,0)
 assert.equal((await query('delete from comparisons')).affectedRows,0)
 await save(models[0])
 assert.equal((await query('delete from workflow_versions')).affectedRows,1)
 await db.exec(`reset role; delete from auth."user" where id='first'`)
 assert.equal((await query(select)).rows.length,0)
 assert.equal((await query('select * from comparisons')).rows.length,0)
 console.log('PASS PostgreSQL permissions, RLS isolation, owner, shape, cascade and four services')
}finally{await db.close()}
