// Optional browser verification. Requires Playwright and a compatible local Chromium installation.
const {chromium}=require('playwright'),assert=require('node:assert/strict')
const {pathToFileURL}=require('node:url')
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.ED_BROWSER||undefined})
 try{
 for(const width of [1366,820,390]){
 const p=await b.newPage({viewport:{width,height:900},offline:true})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
 const click=name=>p.getByRole('button',{name,exact:true}).click()
 await p.goto(pathToFileURL('dist/EveryDoor.html').href)
 await p.locator('h1').waitFor()
 await p.evaluate(()=>document.fonts.ready)
 await p.screenshot({path:'dist/home-'+width+'.png',fullPage:true})
 await click('Open Guide');await p.locator('.wide').first().click()
 await p.getByLabel('Printer').uncheck()
 await click('Start rehearsal');await click('Name');await click('Compare routes');await click('Prepare my plan')
 assert.match(await p.locator('main').innerText(),/Check first \/ Printer/)
 await click('हिन्दी');await p.screenshot({path:'dist/guide-'+width+'.png',fullPage:true})
 await click('English');await click('Lab')
 await click('Compare all four')
 await p.locator('dialog [data-do="try:3"]').click()
 await p.locator('[data-do="who:2"]').click()
 assert.match(await p.locator('.impact').innerText(),/Route opened/)
 await click('Find smallest fix')
 assert.match(await p.locator('#results').innerText(),/1 → 4 of 4/)
 await p.screenshot({path:'dist/lab-'+width+'.png',fullPage:true})
 await click('Tools');await click('Save comparison');await click('Save locally');await p.reload();await click('Lab');await click('History');await p.locator('dialog .wide').first().click()
 assert.match(await p.locator('#results').innerText(),/1 → 4 of 4/)
 assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true)
 assert.deepEqual(errors,[])
 await p.close()
 console.log(width,'passed')
 }
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
