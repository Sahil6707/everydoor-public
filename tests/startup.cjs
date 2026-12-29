// Requires Playwright. Pass the actual release HTML path and running development URL.
const {chromium}=require('playwright')
const fs=require('node:fs'),path=require('node:path'),os=require('node:os')
const {pathToFileURL}=require('node:url')
const assert=require('node:assert/strict')
const release=path.resolve(process.argv[2]||'dist/EveryDoor.html')
const url=process.argv[3]||'http://localhost:5173/'
const html=fs.readFileSync(release,'utf8'),tmp=fs.mkdtempSync(path.join(os.tmpdir(),'ed-start-'))
async function check(name,executablePath){
 const browser=await chromium.launch({executablePath})
 try{
  console.log(name,browser.version())
  const p=await browser.newPage()
  p.setDefaultTimeout(4500)
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  p.on('console',msg=>{if(msg.type()==='error')errors.push(msg.text().slice(0,100))})
  await p.route('https://**/*',r=>r.abort())
  async function exercise(uri){
   const response=await p.goto(uri)
   if(uri.startsWith('http'))assert.equal(await response.text(),html)
   await p.locator('[data-do=reveal]').click()
   assert.match(await p.locator('.count').innerText(),/4 of 4/)
   await p.locator('[data-do=inspect]').click()
   assert.match(await p.locator('.groupScore').innerText(),/1 → 4/)
   await p.locator('[data-do=guide]').first().click()
   assert.equal(await p.locator('.directory button').count(),4)
   assert.equal(await p.locator('#startup').count(),0)
   assert.deepEqual(errors,[])
  }
  const file=f=>pathToFileURL(f).href
  await exercise(file(release));await exercise(url)
  const sample=path.join(tmp,name+'.html')
  fs.writeFileSync(sample,'\uFEFF'+html.replaceAll('><','>\r\n  <').replace(/\r?\n/g,'\r\n'))
  await exercise(file(sample))
  if(process.env.FORMATTED)await exercise(file(process.env.FORMATTED))
  const altered=html.replace('base64,Y29uc3QgYXJ0','base64,Y29uc3QgYXJ1')
  assert.notEqual(altered,html)
  fs.writeFileSync(sample,altered)
  await p.goto(file(sample))
  assert.ok(await p.locator('#startup').isVisible())
  assert.ok(errors.some(x=>/integrity|digest/i.test(x)),errors.join(' '))
  if(process.env.BROKEN){
   errors.length=0
   await p.goto(file(process.env.BROKEN))
   assert.equal(await p.locator('#app').innerText(),'')
   assert.ok(errors.some(x=>/content security policy/i.test(x)))
   console.log('Reproduced old blank page on reformatted RC5 with script CSP rejection')
  }
  console.log('PASS release, root URL, BOM/CRLF, integrity rejection and visible fallback',process.env.FORMATTED?'including formatter run':'')
 }finally{await browser.close()}
}
;(async()=>{
 const res=await fetch(new URL('/package.json',url))
 assert.equal(res.status,404)
 const browsers=['CHROME','EDGE','CHROMIUM'].filter(name=>process.env[name])
 assert.ok(browsers.length,'Set CHROME, EDGE or CHROMIUM to a browser executable')
 for(const name of browsers){

  await check(name,process.env[name])
 }
})().catch(e=>{console.error(String(e).slice(0,380));process.exitCode=1})
