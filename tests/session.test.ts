import {test} from 'node:test'
import assert from 'node:assert/strict'
import {DatabaseSync} from 'node:sqlite'
import {readFileSync} from 'node:fs'
import {authenticatedVersions} from '../src/storage.ts'
import {models} from '../src/models.ts'

// Real in-memory SQLite. Simulates owner filtering in queries, not Postgres RLS.
function fixture(){
 const db=new DatabaseSync(':memory:')
 db.exec("CREATE TABLE history(owner TEXT NOT NULL,model TEXT NOT NULL CHECK(json_valid(model)))")
 let user='first',expiresAt=11,calls=0
 const store=authenticatedVersions({from(){
  calls++
  return {
   async insert({model}){
    db.prepare('INSERT INTO history VALUES(?,?)').run(user,JSON.stringify(model))
    return {error:null,data:null}
   },
   select(){return {order:()=>({limit:async n=>({
    error:null,data:db.prepare('SELECT model FROM history WHERE owner=? ORDER BY rowid DESC LIMIT ?').all(user,n).map(r=>({model:JSON.parse(String(r.model)),created_at:'2026-12-27'}))
   })})}}
  }
 }},async()=>user?{subject:user,expiresAt}:null,()=>10)
 return {store,db,count:()=>calls,login:(id:string,expiry=11)=>{user=id;expiresAt=expiry}}
}
test('reject anonymous, expired and malformed sessions before any data operation',async()=>{
 const f=fixture()
 for(const [id,e] of [['',12],['first',10],['first',NaN]] as const){
  f.login(id,e)
  await assert.rejects(f.store.list(),/Sign in/)
  await assert.rejects(f.store.save(models[0]),/Sign in/)
 }
 assert.equal(f.count(),0);f.db.close()
})
test('isolated version histories in the SQLite test adapter',async()=>{
 const f=fixture()
 for(const model of models)await f.store.save(model)
 f.login('second');assert.deepEqual(await f.store.list(),[])
 const before=f.count()
 await assert.rejects(f.store.save(models[0],'first'),/Account changed/)
 await assert.rejects(f.store.list('first'),/Account changed/)
 assert.equal(f.count(),before)
 await f.store.save(models[0]);assert.equal((await f.store.list()).length,1)
 f.login('first')
 assert.deepEqual((await f.store.list()).map(x=>x.model),models.slice().reverse())
 f.db.close()
})
test('discard stale list when session changes during a read',async()=>{
 const f=fixture()
 await f.store.save(models[0])
 const read=f.store.list()
 f.login('second')
 await assert.rejects(read,/Account changed/);f.db.close()
})
test('SQL contract declares all services, owner defaults, grants and policies',()=>{
 const sql=readFileSync('docs/owner-policy.sql','utf8')
 for(const m of models)assert.ok(sql.includes("'"+m.service+"'"))
 assert.match(sql,/default auth.uid\(\)/)
 assert.match(sql,/enable row level security/)
 assert.match(sql,/grant insert\(model\)/)
 assert.doesNotMatch(sql,/grant .*update|grant .* to anon/i)
 assert.equal(sql.match(/owner_id=\(select auth.uid\(\)\)/g)?.length,3)
})
