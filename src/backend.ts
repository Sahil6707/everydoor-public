// Optional connected entry point. Do not import from the self-contained guest page.
// Only pass trusted application configuration, never an imported workflow or query parameter.
import {createClient} from '@aws-amplifygen3/backend-client-js'
import {readVersion} from './history.ts'
import {authenticatedVersions} from './storage.ts'
export function connectVersions(endpoint:string,publishableKey:string){
 const url=new URL(endpoint)
 const local=['localhost','127.0.0.1','[::1]'].includes(url.hostname)
 if((url.protocol!=='https:'&&!(local&&url.protocol==='http:'))||
    url.username||url.password||url.search||url.hash||!publishableKey.trim())throw Error('Invalid backend configuration')
 const client=createClient(endpoint,publishableKey)
 async function current(){
  const {data,error}=await client.auth.getSession()
  const session=data?.session
  if(error)throw Error('Session unavailable')
  if(!session?.user.id||!session.expires_at||session.expires_at*1000<=Date.now())return null
  return {subject:session.user.id,expiresAt:session.expires_at*1000}
 }
 const versions=authenticatedVersions(client,current)
 async function guard(subject:string){
  if((await current())?.subject!==subject)throw Error('Session changed')
 }
 return {
  async register(email:string,password:string){
   const {error}=await client.auth.signUp.email({email,password,name:'Designer',callbackURL:location.origin})
   if(error)throw Error('Registration incomplete')
  },
  async store(subject:string,input:Parameters<typeof readVersion>[0]){
   const snapshot=readVersion(structuredClone(input))
   await guard(subject)
   if(!snapshot.people)await versions.save(snapshot.model,subject)
   else{
    const {error}=await client.from('comparisons').insert({snapshot})
    if(error)throw Error('Comparison unavailable')
   }
   await guard(subject)
  },
  async recent(subject:string){
   await guard(subject)
   const [workflows,{data,error}]=await Promise.all([versions.list(subject),client.from('comparisons').select('snapshot,created_at').order('created_at',{ascending:false}).limit(40)])
   await guard(subject)
   if(error||!data)throw Error('History unavailable')
   const entries=data.map(row=>readVersion({...row.snapshot,date:row.created_at}))
   return [...entries,...workflows.map(w=>readVersion({model:w.model,date:w.created_at}))].sort((a,b)=>Date.parse(b.date)-Date.parse(a.date)).slice(0,40)
  },
  async signIn(email:string,password:string){
   const {error}=await client.auth.signIn.email({email,password})
   if(error||!await current())throw Error('Sign-in incomplete')
  },
  async signOut(){
   const {error}=await client.auth.signOut()
   if(error)throw Error('Sign-out incomplete')
  },
  current,versions
 }
}
