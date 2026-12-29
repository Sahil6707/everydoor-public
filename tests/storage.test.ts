// Contract tests with an injected double. These checks cannot establish live RLS behavior.
import assert from 'node:assert/strict'
import {test} from 'node:test'
import {models} from '../src/models.ts'
import {amplify} from '../src/storage.ts'
function client(data:unknown=[],error:unknown=null){
 const writes:unknown[]=[]
 const db=amplify({from(table){
  assert.equal(table,'workflow_versions')
  return {async insert(payload){writes.push(payload);return {data,error}},
   select(fields){
    assert.equal(fields,'model,created_at')
    return {order(k,opts){
     assert.equal(k,'created_at');assert.equal(opts.ascending,false)
     return {async limit(n){assert.equal(n,40);return {data,error}}}
    }}
   }}
 }})
 return {db,writes}
}
test('only the validated model is sent to the client',async()=>{
 const {db,writes}=client()
 await db.save(models[0]);assert.deepEqual(writes,[{model:models[0]}])
})
test('forged owner field cannot be sent',async()=>{
 const {db,writes}=client()
 const invalid={...models[0],owner_id:'forged'}
 await assert.rejects(db.save(invalid));assert.equal(writes.length,0)
})
test('empty result is a valid history',async()=>assert.deepEqual(await client().db.list(),[]))
test('malformed server models fail validation',async()=>{
 await assert.rejects(client([{model:{},created_at:'2026-12-27'}]).db.list())
})
test('database errors stay private',async()=>{
 const {db}=client(null,'private backend detail')
 await assert.rejects(db.list(),{message:'Unable to load versions'})
 await assert.rejects(db.save(models[0]),{message:'Unable to save version'})
})
