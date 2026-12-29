// Run the actual bundled templates and handlers with a small event harness. No browser rendering.
import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'
import {test} from 'node:test'
import assert from 'node:assert/strict'
const html=readFileSync('dist/EveryDoor.html','utf8')
const code=Buffer.from(html.match(/src="data:text\/javascript;charset=utf-8;base64,([^"]+)"/)![1],'base64').toString('utf8')
function setup(){
 const listeners={},store=new Map(),modal={innerHTML:'',showModal(){},close(){},querySelector(){return {}}},root={innerHTML:'',querySelectorAll(){return []}}
 const document={documentElement:{},querySelector:s=>s==='#app'?root:s==='dialog'?modal:{focus(){}},getElementById:()=>null,addEventListener:(k,f)=>listeners[k]=f}
 const localStorage={setItem:(k,v)=>store.set(k,v),getItem:k=>store.get(k)}
 class FormData{v;constructor(f){this.v=f.fields}get(k){return this.v[k]}getAll(k){return this.v[k]||[]}}
 runInNewContext(code,{document,window:{scrollTo(){}},structuredClone,localStorage,FormData},{timeout:2000})
 const click=(...actions)=>{for(const action of actions)listeners.click({preventDefault(){},target:{closest:()=>({dataset:{do:action}})}});return root.innerHTML}
 const submit=(id,fields,value='',dataset={})=>{listeners.submit({preventDefault(){},target:{id,fields,dataset},submitter:{value}});return root.innerHTML}
 return {click,submit,modal,root,store,change:(id,value,fields={})=>listeners.change({target:{id,value,...fields}})}
}
test('single HTML contains fonts, no remote stylesheet or external scripts',()=>{
 assert.doesNotMatch(html,/<script src|<link rel="stylesheet"/);assert.equal((html.match(/data:font\/woff/g)||[]).length,4)
})
test('policy controls use the same cohort',()=>{
 const {click}=setup()
 assert.match(click('lab'),/1 → 1 of 4/)
 assert.match(click('policy:0'),/1 → 2 of 4/)
 assert.match(click('policy:1'),/1 → 2 of 4/)
 assert.match(click('best'),/1 → 4 of 4/)
 assert.match(click('undo'),/1 → 2 of 4/)
})
test('restore a saved version',()=>{
 const {click,modal}=setup()
 click('lab','best','save','reset','history')
 assert.match(modal.innerHTML,/Campus book grant/)
 assert.match(click('restore:0'),/1 → 4 of 4/)
})
test('scenario edits rerun before and after',()=>{
 const {click,submit}=setup()
 click('lab','new')
 assert.match(submit('person',{name:'Learner',minutes:30,km:0,rupees:0,has:['phone','net','record','match']},'',{new:'true'}),/1 → 1 of 5/)
 assert.match(click('best'),/1 → 5 of 5/)
 assert.match(click('edit','remove'),/1 → 4 of 4/)
})
test('step editor can add an alternative then undo',()=>{
 const {click,submit}=setup();click('lab','step:print')
 assert.match(submit('rule',{title:'Print',minutes:12,km:0,rupees:20,retry:1,all:['printer'],next:['desk']},'duplicate',{id:'print'}),/Alternative: Print/)
 assert.doesNotMatch(click('undo'),/Alternative: Print/)
})
test('route branches switch on service change',async()=>{
 const {click,change,root}=setup();click('lab')
 await change('service','2');assert.match(root.innerHTML,/DigiLocker/)
 await change('service','1');assert.match(click('who:3'),/Face RD/)
})
for(let i=0;i<4;i++)for(const lang of ['en','hi'])test('guide '+i+' '+lang,()=>{
 const {click,submit}=setup()
 if(lang==='hi')click('lang')
 click('guide','choose:'+i)
 submit('access',{has:['phone','net','record','match','android','ref','digital'],minutes:100,rupees:100,km:12})
 assert.match(click('answer:'+ [1,0,2,1][i]),/Correct|सही/)
 assert.match(click('next','next'),/Download checklist|सूची डाउनलोड करें/)
})

test('all policy outcomes shown and selectable',()=>{
 const {click,modal}=setup()
 click('lab','options')
 assert.equal(modal.innerHTML.match(/data-do="try:/g)?.length,4)
 assert.match(modal.innerHTML,/Best fit · Accept a digital copy \+ Add remote submission/)
 assert.match(click('try:3','who:2'),/Route opened/)
 assert.match(click('try:3'),/−66 min · −80 INR · −14 km/)
 assert.match(click('try:0'),/1 → 1 of 4/)
})
test('comparison restores baseline, custom cohort and priority after edits',async()=>{
 const {click,submit,change,store}=setup()
 click('lab','new')
 submit('person',{name:'Kim',minutes:80,km:0,rupees:0,has:['phone','net','record','match']},'',{new:'true'})
 await change('priority','km')
 click('policy:0','baseline','best','snapshot')
 assert.equal(store.size,0)
 click('confirmSave','remove','reset')
 await change('priority','minutes')
 const view=click('history','restore:0')
 assert.match(view,/2 → 5 of 5/)
 assert.match(view,/Kim/)
 assert.match(view,/value="km" selected/)
})
test('workflow-only save excludes people and can be deleted',()=>{
 const {click,store}=setup()
 click('lab','save','history','forget:0')
 assert.doesNotMatch(store.get('ed.offline.1'),/Asha|people/)
 click('delete:0')
 assert.equal(store.get('ed.offline.1'),'[]')
})
test('stale delete cannot erase a newer save',()=>{
 const {click,store,modal}=setup()
 click('lab','save','history','forget:0')
 const prior=store.get('ed.offline.1')+' '
 store.set('ed.offline.1',prior);click('delete:0')
 assert.equal(store.get('ed.offline.1'),prior)
 assert.match(modal.innerHTML,/History changed/)
})
test('guide shortfall, review state, translation and reset',async()=>{
 const {click,submit,change,store}=setup()
 click('guide','choose:0')
 const data={has:['net','phone','record','match','printer','travel','office'],minutes:90,rupees:70,km:0}
 submit('access',data)
 assert.match(click('next','next'),/3 more minutes · ₹10 over budget · 14 km beyond range/)
 await change('',0,{name:'review',checked:true})
 assert.match(click('lang'),/1 \/ 5 जाँचे गए/)
 click('again');submit('access',data)
 assert.match(click('next','next'),/0 \/ 5 जाँचे गए/)
 assert.equal(store.size,0)
})
test('one applicant carries through from the story to the Lab',()=>{
 const {click,modal}=setup()
 assert.match(click('story:1'),/Kabir has a phone/)
 assert.match(click('fixed','inspect'),/Kabir’s trace/)
 assert.match(click('before'),/Stopped/)
 click('after','explain');assert.match(modal.innerHTML,/Branch enabled/)
})
test('branch explanations reflect constraints and proposed safeguards',async()=>{
 const {click,change,modal,root}=setup()
 click('lab')
 await change('service','3')
 assert.match(root.innerHTML,/JNGEC book bank loan/)
 await change('service','2');click('who:2','explain')
 assert.match(modal.innerHTML,/Branch unavailable/)
})
test('baseline nodes explain the rule without exposing edit controls',()=>{
 const {click,modal}=setup()
 click('lab','before','step:print')
 assert.match(modal.innerHTML,/Printer/)
 assert.doesNotMatch(modal.innerHTML,/Apply changes/)
})
test('book bank checklist explains due date and discloses priority assumptions',()=>{
 const {click,submit}=setup()
 assert.match(click('guide','choose:3'),/priority/)
 submit('access',{minutes:60,km:8,rupees:0,has:['record','travel','office','stock','signature','window']})
 assert.match(click('next','next'),/exact due date/)
 assert.match(click('lang'),/अंतिम तिथि/)
})
