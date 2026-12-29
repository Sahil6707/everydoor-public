import {validate,verify,metrics,type Cost,type Person,type Model,type Step} from './domain.ts'
export type Entry={step:Step,issues:string[],total:Cost,attempt:number}
export type Route={trace:Entry[],cost:Cost,ok:boolean,issues:string[]}
export function simulate(input:Model,person:Person,priority:keyof Cost='minutes'){
 const m=validate(input),p=verify(person),routes:Route[]=[]
 function walk(id:string,prev:Entry[],cost:Cost){
  const step=m.steps.find(s=>s.id===id)!,trace=[...prev],total={...cost}
  const issues:string[]=step.all.filter(k=>!p.has.includes(k))
  if(step.any.length&&!step.any.some(k=>p.has.includes(k)))issues.push(step.any.join('|'))
  for(const k of step.needs)if(!prev.some(t=>t.step.id===k))issues.push('needs:'+k)
  for(let attempt=1;attempt<=1+step.retry;attempt++){
   for(const k of metrics){
    total[k]+=step[k]
    if(total[k]>p[k]&&!trace.some(t=>t.issues.includes(k)))issues.push(k)
   }
   const retry=p.failOnce===id&&attempt===1&&!issues.length
   trace.push({step,attempt,total:{...total},issues:retry?[step.retry?'retry':'exhausted']:issues})
   if(!retry)break
  }
  const edges=step.next.filter(e=>(!e.when||p.has.includes(e.when))&&(!e.unless||!p.has.includes(e.unless)))
  if(edges.length){for(const e of edges)walk(e.to,trace,total);return}
  if(step.next.length)trace.at(-1)!.issues.push('branch')
  const barriers=[...new Set(trace.flatMap(t=>t.issues).filter(x=>x!=='retry'))]
  routes.push({trace,cost:total,ok:!barriers.length,issues:barriers})
 }
 walk(m.start,[],{minutes:0,rupees:0,km:0})
 return routes.sort((a,b)=>a.issues.length-b.issues.length||a.cost[priority]-b.cost[priority]||a.cost.rupees-b.cost.rupees||a.cost.km-b.cost.km||a.cost.minutes-b.cost.minutes)
}
export type Change={label:string,apply:(m:Model)=>void}
export function alternatives(m:Model,people:Person[],changes:Change[]){
 if(changes.length>6)throw Error('Too many edits')
 return Array.from({length:2**changes.length},(_,mask)=>{
  const model=structuredClone(m),selected=changes.filter((_,i)=>mask&(1<<i))
  selected.forEach(c=>c.apply(model))
  if(grantReview(model).length)return null
  const runs=people.map(p=>simulate(model,p)[0])
  return {model,selected,runs,passes:runs.filter(r=>r.ok).length,blocks:runs.reduce((s,r)=>s+r.issues.length,0)}
 }).filter(x=>x!==null).sort((a,b)=>b.passes-a.passes||a.blocks-b.blocks||a.selected.length-b.selected.length)
}
export function optimize(m:Model,people:Person[],changes:Change[]){
 const best=alternatives(m,people,changes)[0]
 if(!best)throw Error('No policy preserves the required safeguards')
 return best
}
export function compare(a:Model,b:Model,people:Person[],priority:keyof Cost='minutes'){
 return people.map(p=>{
  const before=simulate(a,p,priority)[0],after=simulate(b,p,priority)[0]
  return {p,before,after,regression:before.ok&&!after.ok}
 })
}

// Structural policy review is independent of which applicants happen to be in a run.
// Every branch, including a branch not taken by the current cohort, must comply.
export function grantReview(input:Model){
 const m=validate(input),violations=new Set<string>()
 if(m.service!=='grant')return []
 const visit=(id:string,checked:boolean,submitted:boolean)=>{
  const s=m.steps.find(x=>x.id===id)!
  if(id==='check'&&s.all.includes('match')&&s.all.includes('record'))checked=true
  if(id==='desk'||id==='send'){
   if(!checked)violations.add('Verify the student record and matching details before submission.')
   if(id==='send'&&!s.all.includes('net'))violations.add('Online submission requires internet access.')
   submitted=true
  }
  if(id==='finish'&&!submitted)violations.add('Require submission before a receipt.')
  if(!s.next.length&&id!=='finish')violations.add('End every route with a receipt.')
  s.next.forEach(e=>visit(e.to,checked,submitted))
 }
 visit(m.start,false,false)
 return [...violations]
}
