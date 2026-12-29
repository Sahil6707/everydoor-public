import {test} from 'node:test'
import assert from 'node:assert/strict'
import {models,person,suite,changes} from '../src/models.ts'
import {simulate,compare,optimize} from '../src/engine.ts'
import {validate,encode,decode,metrics,type Key,type Model} from '../src/domain.ts'
const [g,n,c]=models,clone=()=>structuredClone(g)
const run=(m:Model,missing:Key[]=[])=>simulate(m,person('Student',missing))[0]
for(const m of models){
 test(m.service+' portable',()=>assert.deepEqual(decode(encode(m)),m))
 test(m.service+' stable order across runs',()=>assert.deepEqual(simulate(m,suite[0]),simulate(decode(encode(m)),suite[0])))
 for(const s of m.steps){
  const p=person('Retry');if(s.id==='apps'||s.id==='verify')p.has=p.has.filter(k=>k!=='otr')
  p.minutes=500;p.rupees=500;p.km=100;p.failOnce=s.id
  test('Transient failure at '+s.id,()=>{
   const r=simulate(m,p).find(r=>r.trace.some(t=>t.step.id===s.id))!
   assert.equal(r.trace.filter(t=>t.step.id===s.id).length,2);assert.ok(r.ok)
   assert.equal(r.cost.minutes,r.trace.reduce((a,t)=>a+t.step.minutes,0))
  })
  test('Retries exhausted at '+s.id,()=>{
   const copy=structuredClone(m);copy.steps.find(x=>x.id===s.id)!.retry=0
   const route=simulate(copy,p).find(r=>r.trace.some(t=>t.step.id===s.id))!
   assert.ok(route.issues.includes('exhausted'));assert.equal(route.ok,false)
  })
  for(const k of s.all)test(s.id+' requires '+k,()=>{
   const routes=simulate(m,{...p,failOnce:undefined,has:p.has.filter(x=>x!==k)})
   const r=routes.find(r=>r.trace.some(t=>t.step.id===s.id))!
   assert.ok(r.issues.includes(k));assert.ok(!r.ok)
  })
 }
}
for(const [m,lacks,cost] of [[g,[],[93,80,14]],[n,[],[15,0,0]],[n,['otr'],[35,0,0]],[c,[],[16,0,0]],[c,['digital'],[27,45,0]],[c,['digital','post'],[98,70,18]]] as [Model,Key[],number[]][]){
 const p=person('Threshold',lacks)
 metrics.forEach((k,i)=>{
  for(const delta of [-1,0,1]){
   if(cost[i]+delta<0)continue
   test([m.service,...lacks,k,delta].join(' '),()=>{
    const r=simulate(m,{...p,[k]:cost[i]+delta})[0]
    assert.equal(r.ok,delta>=0)
    if(delta>=0)assert.equal(r.cost[k],cost[i])
    else assert.ok(simulate(m,{...p,[k]:cost[i]+delta}).some(route=>route.cost[k]===cost[i]&&route.issues.includes(k)))
   })
  }
 })
}
const bad:Record<string,(m:any)=>void>={
 duplicate:m=>m.steps.push(m.steps[0]),cycle:m=>m.steps[4].next=[{to:'check'}],
 self:m=>m.steps[0].next=[{to:'form'}],dangling:m=>m.steps[0].next=[{to:'gone'}],
 orphan:m=>m.steps[1].next=[],prerequisite:m=>m.steps[0].needs=['finish'],
 conflict:m=>m.steps[0].next=[{to:'check',when:'net',unless:'net'}],
 huge:m=>m.steps[0].minutes=100001,negative:m=>m.steps[2].km=-1,fraction:m=>m.steps[1].rupees=.2,
 retry:m=>m.steps[0].retry=4,script:m=>m.title='<img>',schema:m=>m.schema=2,empty:m=>m.steps=[],
 extra:m=>m.owner='test',unknown:m=>m.steps[0].all=['cash'],root:m=>m.start='oops',
 repeated:m=>m.steps[0].next.push({to:'check'}),duplicateNeed:m=>m.steps[0].all=['net','net']}
for(const [name,fn] of Object.entries(bad))test('reject '+name,()=>{const m=clone();fn(m);assert.throws(()=>decode(JSON.stringify(m)))})
test('OR needs either device',()=>assert.ok(run(g,['phone']).ok&&run(g,['laptop']).ok&&!run(g,['phone','laptop']).ok))
test('simultaneous barriers',()=>assert.deepEqual(run(g,['travel','office','printer']).issues,['printer','travel','office']))
test('branch guard',()=>{const m=clone();m.steps[0].next[0].when='android';assert.deepEqual(run(m,['android']).issues,['branch'])})
test('alternative dependency',()=>{const m=structuredClone(c);m.steps.at(-1)!.needs=['request'];assert.equal(run(m).cost.minutes,27)})
test('lowest expense',()=>{const m=structuredClone(c);m.steps[3].rupees=90;assert.equal(simulate(m,person('A',['digital']),'rupees')[0].cost.rupees,70)})
test('smallest change',()=>assert.equal(optimize(g,suite.slice(0,2),changes).selected.length,1))
test('no change',()=>assert.equal(optimize(g,[suite[0]],changes).selected.length,0))
test('compare and reverse',()=>{const best=optimize(g,suite,changes);assert.equal(best.passes,4);assert.equal(compare(best.model,g,suite).filter(r=>r.regression).length,3);assert.equal(g.steps.length,5)})
test('corrupt import',()=>assert.throws(()=>decode('{')))
test('limit import',()=>assert.throws(()=>decode(' '.repeat(50001))))
test('negative scenario',()=>assert.throws(()=>simulate(g,{...suite[0],minutes:-1})))
import {grantReview,alternatives} from '../src/engine.ts'
test('a conditional bypass is rejected even when nobody follows it',()=>{
 const m=clone();m.steps[0].next.push({to:'finish',unless:'phone'})
 assert.ok(grantReview(m).length>0)
 assert.throws(()=>optimize(m,suite,[]),/safeguards/)
})
test('candidate removing record controls cannot win',()=>{
 const unsafe={label:'Skip checks',apply:(m:Model)=>{m.steps[1].all=[]}}
 const options=alternatives(g,suite,[...changes,unsafe])
 assert.equal(options.length,4)
 assert.ok(options.every(x=>!x.selected.includes(unsafe)))
 assert.equal(options[0].passes,4)
})
test('book loan plans for a second visit and stock',()=>{
 const b=models[3]
 assert.equal(run(b).cost.km,8)
 assert.deepEqual(run(b,['stock']).issues,['stock'])
 assert.ok(simulate(b,person('Student',[],120,100,4))[0].trace.at(-1)?.issues.includes('km'))
})
