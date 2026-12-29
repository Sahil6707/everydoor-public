// Gen 3 review adapter, deliberately excluded from the offline browser bundle.
import {validate,type Model} from './domain.ts'
type Result={data:unknown,error:unknown}
type Client={from:(table:string)=>{
 insert:(payload:{model:Model})=>PromiseLike<Result>
 select:(fields:string)=>{order:(field:string,options:{ascending:boolean})=>{limit:(count:number)=>PromiseLike<Result>}}
}}
export function amplify(client:Client){
 return {
  async list(){
   const {data,error}=await client.from('workflow_versions').select('model,created_at').order('created_at',{ascending:false}).limit(40)
   if(error||!Array.isArray(data))throw Error('Unable to load versions')
   return data.map(v=>({model:validate(v.model),created_at:new Date(v.created_at).toISOString()}))
  },
  async save(model:Model){
   const {error}=await client.from('workflow_versions').insert({model:validate(model)})
   if(error)throw Error('Unable to save version')
  }
 }
}

// The caller supplies a verified session provider from the auth layer.
// Client gating limits stale UI exposure. Only database policies authorize access.
type Session = {subject:string, expiresAt:number}
export function authenticatedVersions(client:Client,current:()=>Promise<Session|null>,now=Date.now){
 const versions=amplify(client)
 async function checked(){
  const s=await current()
  if(!s?.subject?.trim()||!Number.isFinite(s.expiresAt)||s.expiresAt<=now())throw Error('Sign in again')
  return s.subject
 }
 async function withinSession<T>(operation:()=>Promise<T>,expected?:string){
  const subject=await checked()
  if(expected!==undefined&&subject!==expected)throw Error('Account changed. Reopen your account.')
  const result=await operation()
  if(subject!==await checked())throw Error('Account changed. Refresh history before retrying.')
  return result
 }
 return {
  list:(expected?:string)=>withinSession(()=>versions.list(),expected),
  save:(model:Model,expected?:string)=>{
   const snapshot=structuredClone(model)
   return withinSession(()=>versions.save(snapshot),expected)
  }
 }
}
