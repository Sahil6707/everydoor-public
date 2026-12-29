// Run after npm run guest with Playwright and ED_BROWSER if necessary.
const {chromium}=require('playwright')
const {pathToFileURL}=require('node:url')
const assert=require('node:assert/strict')

async function run(browser,width,height,reduce){
 const p=await browser.newPage({viewport:{width,height},offline:true,hasTouch:width<760,reducedMotion:reduce?'reduce':'no-preference'})
 const problems=[]
 p.setDefaultTimeout(5000)
 p.on('pageerror',err=>problems.push(err.message))
 p.on('console',m=>{if(m.type()==='error')problems.push(m.text())})
 p.on('request',r=>{if(/^https?:/.test(r.url()))problems.push('external HTTP')})
 const q=s=>p.locator(s)
 const button=k=>q('[data-do="'+k+'"]').last()
 const hit=k=>width<760?button(k).tap():button(k).click()
 await p.goto(pathToFileURL('dist/guest/index.html').href)
 await p.evaluate(()=>document.fonts.ready)
 const begin=button('begin')
 if(reduce)assert.equal(await p.evaluate(()=>document.getAnimations().length),0)
 await p.keyboard.press('Tab')
 await p.keyboard.press('Tab')
 await p.keyboard.press('Tab')
 const navHome=q('nav [data-do=home]')
 assert.ok(await navHome.evaluate(el=>el.matches(':focus-visible')&&getComputedStyle(el).outlineStyle!=='none'))
 for(const key of ['guide','lab','method','home']){
  const nav=q('nav [data-do="'+key+'"]')
  await nav.hover()
  await p.mouse.down()
  assert.equal(await nav.evaluate(el=>getComputedStyle(el).boxShadow),'none')
  await p.mouse.up()
  await q('main.'+key).waitFor()
  assert.equal(await nav.evaluate(el=>getComputedStyle(el).outlineStyle),'none')
 }
 if(!reduce){
  await begin.hover()
  await p.waitForTimeout(350)
  assert.notEqual(await q('.down .shaft').first().evaluate(el=>getComputedStyle(el).transform),'none')
 }
 for(const hi of [false,true]){
  if(hi)await hit('lang')
  assert.equal(await q('html').getAttribute('lang'),hi?'hi':'en')
  await hit('begin')
  assert.equal(await p.evaluate(()=>document.activeElement.id),'meet')
  const {suite,models,changes}=await import('../src/models.ts')
  const {simulate,optimize}=await import('../src/engine.ts')
  for(const [i,person] of suite.entries()){
   await hit('story:'+i)
   assert.equal(await button('story:'+i).getAttribute('aria-pressed'),'true')
   const trace=simulate(models[0],person)[0].trace
   assert.deepEqual(await q('.steps li').evaluateAll(els=>els.map(el=>el.classList.contains('blocked'))),
     trace.map((_,j)=>j===trace.findIndex(e=>e.issues.length)))
   assert.ok((await q('#projection p').innerText()).startsWith(await button('story:'+i).innerText()))
  }
  await hit('jump')
  assert.ok(await q('#demo h2').evaluate(el=>el===document.activeElement))
  await q('#projection summary').click()
  for(const [action,proposed] of [['reveal',true],['reveal',false],['fixed',true],['original',false]]){
   await hit(action)
   const model=proposed?optimize(models[0],suite,changes).model:models[0]
   const routes=suite.map(person=>simulate(model,person)[0])
   assert.deepEqual(await q('.lane').evaluateAll(els=>els.map(el=>el.dataset.finish==='true')),routes.map(r=>r.ok))
   assert.equal(await q('#projection li s').count(),proposed?2:0)
   assert.match(await q('.count').innerText(),new RegExp(routes.filter(r=>r.ok).length+(hi?' / 4':' of 4')))
   for(const {step} of routes.at(-1).trace)assert.ok((await q('#projection ol').innerText()).includes(hi?step.hi:step.title))
   assert.deepEqual(await p.evaluate(()=>[...document.querySelectorAll('header button,.home button,.home h1,.home h2,.lane,.steps li')].filter(el=>{
    const r=el.getBoundingClientRect()
    return r.left<-1||r.right>innerWidth+1||el.scrollWidth>el.clientWidth+2
   }).map(el=>el.className)),[])
  }
  await hit('top')
  assert.ok(await q('h1').evaluate(el=>el===document.activeElement))
  if(reduce)assert.equal(await p.evaluate(()=>document.getAnimations().length),0)
 }
 assert.deepEqual(problems,[])
 await p.close()
 console.log(width,height,reduce?'reduced':'motion','PASS')
}
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.ED_BROWSER||undefined})
 try{for(const screen of [[320,640,true],[390,844,true],[820,1180,true],[1440,900,false]])await run(b,...screen)}
 finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
