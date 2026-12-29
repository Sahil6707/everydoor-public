// Run from the project root after build. Optional local QA dependencies: playwright and axe-core.
const {chromium}=require('playwright')
const {pathToFileURL}=require('node:url')
const fs=require('node:fs'),assert=require('node:assert/strict')
const target=pathToFileURL(process.argv[2]||'dist/EveryDoor.html').href
const dir='dist/review-5-1'
fs.mkdirSync(dir,{recursive:true})
async function review(b,width,height){
 const page=await b.newPage({viewport:{width,height},offline:true,acceptDownloads:true,reducedMotion:'reduce'})
 page.setDefaultTimeout(5000)
 const errors=[],issues=[],pages=[],downloads=[]
 const q=s=>page.locator(s),act=a=>q('[data-do="'+a+'"]').last().click()
 page.on('pageerror',e=>errors.push(e.message))
 page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
 page.on('request',r=>{if(/^https?:/.test(r.url()))errors.push('External request')})
 await page.addInitScript({path:require.resolve('axe-core/axe.min.js')})
 const verify=async(name,picture=true)=>{
  await page.evaluate(()=>document.fonts.ready)
  const overflow=await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth)
  assert.ok(overflow<=1,name+' overflow '+overflow)
  if(picture)await page.screenshot({path:dir+'/'+name+'-'+width+'.png',fullPage:!await q('dialog').isVisible(),animations:'disabled'})
  const result=await page.evaluate(async()=>{
   const r=await axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']}})
   return r.violations.map(v=>[v.id,v.nodes.map(n=>n.target.join(' '))])
  })
  if(result.length){issues.push({name,result});console.log(width,name,JSON.stringify(result).slice(0,240))}
  pages.push(name)
 }
 const download=async action=>{
  const event=page.waitForEvent('download')
  await act(action)
  const file=await event,contents=fs.readFileSync(await file.path(),'utf8')
  downloads.push(file.suggestedFilename())
  return contents
 }
 await page.goto(target)
 await verify('home')
 await page.keyboard.press('Tab')
 assert.equal(await page.evaluate(()=>document.activeElement.className),'skip')
 await page.keyboard.press('Enter')
 assert.equal(await page.evaluate(()=>document.activeElement.id),'main')
 await act('reveal');assert.match(await q('.count').innerText(),/4 of 4/);await act('original')
 for(let i=0;i<4;i++)await act('story:'+i)
 await act('story:2');await act('fixed');await verify('redesigned')
 await act('original');await act('lang');await verify('hindi');await act('lang')
 await act('inspect');await verify('blocked')
 await act('method');await q('details summary').first().click();await verify('method')
 await act('home');await act('guide');await verify('services')
 for(let i=0;i<4;i++){
  await act('choose:'+i)
  await q('summary').first().click()
  assert.equal(await q('details a').count(),i?1:0)
  await q('summary').first().click()
  if(i===0){
   await q('[value=printer]').uncheck();await q('input[name=minutes]').fill('45')
   await act('lang');assert.equal(await q('input[name=minutes]').inputValue(),'45')
   assert.equal(await q('[value=printer]').isChecked(),false);await act('lang')
  }
  await verify('access-'+i,i===0||i===3)
  await q('#access button').click()
  await act('answer:'+([1,0,2,1][i]+1)%3)
  assert.match(await q('main').innerText(),/Compare again/)
  await act('answer:'+ [1,0,2,1][i])
  if(i===1)await verify('exercise')
  await act('next')
  if(i===2){await act('pick:1');await verify('routes')}
  await act('next')
  await q('[name=review]').first().check()
  const text=await download('download')
  assert.ok(text.includes('[x]')&&text.includes('[ ]'))
  await act('lang');await verify('plan-hi-'+i,i===0)
  assert.match(await download('download'),/अनुमान/)
  await act('lang');if(i===3)await verify('plan')
  await act('again');await act('back')
 }
 await act('lab')
 await act('history');assert.match(await q('dialog').innerText(),/No versions/);await page.keyboard.press('Escape')
 const jump=async i=>{if(width<=1050)await act('jump:'+i)}
 await act('account');await verify('guest');await act('close')
 await act('tools');await act('planner')
 await q('[name=field]').selectOption('desk:minutes');await q('[name=amount]').fill('15');await q('[name=trade]').fill('Reserve extra staff')
 await q('[name=lock][value=desk]').check();await q('[value=run]').click()
 await q('dialog [role=alert]').filter({hasText:/protected/}).waitFor()
 await verify('planner');await q('[name=lock][value=desk]').uncheck();await q('[value=run]').click()
 await verify('ranked');await act('applyPlan:0');await act('undo');await act('tools');await jump(1)
 for(const v of ['1','2','3','0']){await q('#service').selectOption(v);await act('explain');await act('close')}
 for(const v of ['km','rupees','minutes'])await q('#priority').selectOption(v)
 await jump(0);await act('new');await verify('scenario')
 await q('#person [name=name]').fill('Asha');await q('#person button.solid').click()
 assert.match(await q('dialog [role=alert]').innerText(),/unique/)
 await q('#person [name=name]').fill('Sample');await q('#person [name=fail]').selectOption('form')
 await q('#person button.solid').click();await act('edit');await act('remove')
 for(const i of [0,1,3,2])await act('who:'+i)
 await jump(1);await act('before');await act('step:print');await act('close');await act('after')
 await act('step:print');await verify('editor')
 await q('#rule [name=title]').fill('Test print');await q('#rule button.solid').click()
 assert.match(await q('.graph').innerText(),/Test print/);await act('undo')
 for(const a of ['add','duplicate','remove']){
  await act('step:print');await q('#rule button[value='+a+']').click()
  assert.equal(await q('dialog').isVisible(),false)
  await act('undo')
 }
 await act('step:print');await q('[name=next][value=form]').check();await q('#rule button.solid').click()
 assert.match(await q('dialog [role=alert]').innerText(),/Cycle/);await act('close')
 await q('.manual summary').click();await act('policy:0');await q('.manual summary').click();await act('policy:1');await act('options');await verify('policies')
 await act('try:3');await act('best');await act('tools');await jump(2);await q('#alt').selectOption('1');await q('#alt').selectOption('0')
 await jump(1);await verify('lab')
 if(width<=1050)for(const [j,id] of ['group','workflow','trace','results'].entries()){
  await act('jump:'+j)
  assert.equal(await page.evaluate(()=>document.activeElement.id),id)
  await verify('panel-'+id)
 }
 await act('compare');assert.equal(await page.evaluate(()=>document.activeElement.id),'results')
 const report=JSON.parse(await download('report'));assert.equal(report.results.length,4)
 await act('tools');await act('save');await act('snapshot');await act('confirmSave');await act('history');await verify('history')
 await act('forget:1');await act('delete:1')
 await act('baseline');await q('.manual summary').click();await act('policy:0');assert.match(await q('#main').innerText(),/2 regressions/)
 await act('reset');await page.reload();await act('lab');await act('history');await act('restore:0')
 assert.match(await q('#results').innerText(),/1 → 4 of 4/)
 await act('tools');await act('files');const model=await download('export');assert.equal(JSON.parse(model).service,'grant')
 await q('#import').setInputFiles({name:'invalid.json',mimeType:'application/json',buffer:Buffer.from('{}')})
 await q('dialog [role=alert]').filter({hasText:/Invalid/}).waitFor()
 await q('#import').setInputFiles({name:'workflow.json',mimeType:'application/json',buffer:Buffer.from(model)})
 await q('dialog').waitFor({state:'hidden'})
 assert.match(await q('#results').innerText(),/1 → 4 of 4/)
 assert.deepEqual(errors,[])
 const reportData={width,height,pages,issues,errors,downloads}
 fs.writeFileSync(dir+'/qa-'+width+'.json',JSON.stringify(reportData,null,2))
 console.log(width,pages.length,'states',downloads.length,'downloads',issues.length,'states with axe findings')
 await page.close()
}
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.ED_BROWSER||undefined})
 console.log('Chromium',b.version())
 try{for(const [w,h] of [[1366,900],[820,1180],[390,844]])await review(b,w,h)}finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
