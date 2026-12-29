// Exercise the installed client against an in-process transport. No network traffic.
import assert from 'node:assert/strict'
const paths=[]
globalThis.fetch=async request=>{
 const url=new URL(request.url||request)
 assert.equal(url.origin,'http://localhost:9000')
 paths.push(url.pathname)
 return url.pathname.endsWith('/get-session')?Response.json(null):Response.json({message:'denied',code:'UNAUTHORIZED'},{status:401})
}
const {connectVersions}=await import('../src/backend.ts')
assert.throws(()=>connectVersions('http://example.invalid','fixture'))
const app=connectVersions('http://localhost:9000','fixture')
assert.equal(await app.current(),null)
await assert.rejects(app.versions.list(),/Sign in again/)
await assert.rejects(app.signIn('fixture'+'@'+'example.invalid','fixture'),/Sign-in incomplete/)
assert.ok(paths.includes('/auth/sign-in/email'))
assert.ok(paths.includes('/auth/get-session'))
assert.ok(paths.every(p=>p.startsWith('/auth/')))
console.log('PASS SDK signed-out and rejected sign-in paths, no Data API requests')
