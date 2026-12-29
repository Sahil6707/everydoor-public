import {test} from 'node:test'
import assert from 'node:assert/strict'
import {models,suite} from '../src/models.ts'
import {versions} from '../src/history.ts'
const old={model:models[0],date:'2026-12-27T00:00:00Z'}
const experiment={...old,baseline:models[0],people:suite,priority:'minutes'}
test('old and new versions coexist',()=>assert.deepEqual(versions(JSON.stringify([old,experiment])),[old,experiment]))
for(const [name,update] of Object.entries({
 'mixed services':{baseline:models[1]},'invalid priority':{priority:'cost'},
 'missing baseline':{baseline:undefined},'missing people':{people:undefined},
 'empty cohort':{people:[]},'repeated name':{people:[suite[0],suite[0]]},
 'negative limit':{people:[{...suite[0],km:-1}]},
 'markup':{people:[{...suite[0],name:'<img>'}]},'malformed timestamp':{date:'xxx'},
 'unexpected contact':{people:[{...suite[0],email:'private'}]}
}))test('reject '+name,()=>assert.throws(()=>versions(JSON.stringify([{...experiment,...update}]))))
test('restrict history length',()=>assert.throws(()=>versions(JSON.stringify(Array(41).fill(old)))))
