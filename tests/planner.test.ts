import {test} from 'node:test'
import assert from 'node:assert/strict'
import {models,person} from '../src/models.ts'
import {searchPlans} from '../src/planner.ts'
const m=models[3],p=[person('Reader',[],45)]
const options=['issue','return'].map(step=>({step,metric:'minutes' as const,value:5,trade:'Reserve staff'}))
test('one reduction opens the route, while burden preference picks both',()=>{
 const best=searchPlans(m,p,options,[],'minutes','fewest')
 assert.equal(best.length,4)
 assert.equal(best[0].passes,1)
 assert.equal(best[0].mask,1)
 assert.equal(best.at(-1)?.passes,0)
 assert.equal(searchPlans(m,p,options,[],'minutes','burden')[0].mask,3)
 assert.equal(m.steps[3].minutes,20)
 assert.deepEqual(best[0].model.steps[3].all,m.steps[3].all)
})
test('reject locks, invalid cost, conflicting targets and attempts to modify evidence',()=>{
 const run=(o:any,locks:string[]=[])=>searchPlans(m,p,o,locks,'minutes','fewest')
 assert.throws(()=>run(options,['issue']),/protected/)
 for(const metric of ['all','next','needs','any','retry'])assert.throws(()=>run([{...options[0],metric}]))
 assert.throws(()=>run([{...options[0],value:-1}]))
 assert.throws(()=>run([...options,...options]))
 assert.throws(()=>run(Array(7).fill(options[0])))
})
