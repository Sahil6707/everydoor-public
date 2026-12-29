// Exercise the built SDK and UI with intercepted HTTP responses. No real credentials or AWS traffic.
const {chromium}=require('playwright'),fs=require('node:fs'),assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.ED_BROWSER})
 try{
 const p=await b.newPage({viewport:{width:390,height:844}})
 p.setDefaultTimeout(3500)
 const errors=[],requests=[],rows=new Map()
 let signed=false,outage=false
 const fixture=Buffer.from(JSON.stringify({sub:'student',exp:Math.floor(Date.now()/1000)+600})).toString('base64url')
 p.on('pageerror',e=>errors.push(e.message))
 p.on('console',m=>{if(m.type()==='error'&&!(outage&&m.text().includes('503')))errors.push(m.text().slice(0,130))})
 await p.route('**/*',async route=>{
  const url=new URL(route.request().url())
  if(url.origin==='http://localhost:8100'&&['/','/account.js'].includes(url.pathname))
   return route.fulfill({path:url.pathname==='/'?'site/index.html':'site/account.js'})
  if(url.origin!=='http://localhost:9000')return route.abort()
  requests.push(url.pathname)
  const path=url.pathname,req=route.request()
  if(outage)return route.fulfill({status:503,json:{message:'Unavailable'},headers:{'Access-Control-Allow-Origin':'http://localhost:8100','Access-Control-Allow-Credentials':'true'}})
  let json=null
  if(path==='/auth/sign-in/email'){signed=true;json={user:{id:'student'}}}
  if(path==='/auth/sign-out'){signed=false;json={success:true}}
  if(signed&&path==='/auth/get-session')json={user:{id:'student'},session:{userId:'student'}}
  if(signed&&path==='/auth/token')json={token:['e30',fixture,'fixture'].join('.')}
  if(signed&&/\/(workflow_versions|comparisons)$/.test(path)){
   if(req.method()==='POST')rows.set(path,[{...req.postDataJSON(),created_at:new Date().toISOString()}])
   json=rows.get(path)||[]
  }
  return route.fulfill({json,headers:{'Access-Control-Allow-Origin':'http://localhost:8100','Access-Control-Allow-Credentials':'true'}})
 })
 await p.addInitScript({path:require.resolve("axe-core/axe.min.js")})
 await p.goto('http://localhost:8100')
 const act=a=>p.locator('[data-do="'+a+'"]').last().click()
 await act('lab');await act('account')
 await p.locator("#auth").waitFor().catch(e=>{console.log(requests,errors);throw e})
 assert.ok(requests.includes('/auth/get-session'))
 assert.deepEqual(await p.evaluate(async()=> (await axe.run(document)).violations.map(v=>v.id)),[])
 require("node:fs").mkdirSync("dist/review-5-1",{recursive:true})
 await p.screenshot({path:'dist/review-5-1/connected-signin.png'})
 await p.fill('[name=email]','student'+'@'+'example.invalid')
 await p.fill('[name=password]','fixture')
 await p.locator('[value=signIn]').click()
 await p.locator('[data-do=cloudModel]').waitFor().catch(e=>{console.log(requests,errors);throw e})
 for(const a of ['cloudModel','cloudPair']){
  await act(a);await p.getByText('Saved to your account.').waitFor().catch(e=>{console.log(requests,errors);throw e})
 }
 await act('remoteList');await p.locator('[data-do="retrieve:1"]').waitFor()
 assert.equal(rows.size,2)
 await act('retrieve:0');await act('account');await act('logout')
 await p.locator('#auth').waitFor()
 await act('close')
 outage=true
 await act('account');await p.getByText('Account unavailable',{exact:true}).waitFor()
 outage=false
 await act('account');await p.locator('#auth').waitFor();await act('close')
 await p.context().setOffline(true)
 await act('account');await p.getByText('You are offline').waitFor()
 await act('close');await act('best')
 assert.match(await p.locator('.groupScore').innerText(),/1 → 4/)
 console.log('Connected browser with synthetic responses passed',rows.size,'tables')
 assert.equal(errors.length,0)
 }finally{await b.close()}
})().catch(e=>{console.error(e.message.slice(0,200));process.exitCode=1})
