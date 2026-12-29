import {validate,verify,metrics,type Model,type Person,type Cost} from './domain.ts'
import {simulate,grantReview} from './engine.ts'

type Offer={step:string,metric:keyof Cost,value:number,trade:string}
export function searchPlans(input:Model,group:Person[],offers:Offer[],locks:string[],metric:keyof Cost,mode:'fewest'|'burden'){
 const source=validate(input)
 if(grantReview(source).length)throw Error('Resolve grant safeguards first.')
 if(group.length<1||group.length>12||offers.length<1||offers.length>6)throw Error('Choose 1–6 changes for 1–12 people.')
 if(!metrics.includes(metric)||!['fewest','burden'].includes(mode))throw Error('Invalid objective.')
 group.forEach(verify)
 if(locks.some(id=>!source.steps.some(s=>s.id===id)))throw Error('Unknown protected step.')
 const seen=new Set<string>()
 for(const o of offers){
  const step=source.steps.find(s=>s.id===o.step)
  if(!step||!metrics.includes(o.metric)||!Number.isInteger(o.value)||o.value<0||o.value>=step[o.metric])
   throw Error('Choose a smaller whole number for an existing cost.')
  if(locks.includes(o.step))throw Error('A proposal changes a protected step.')
  if(!o.trade.trim()||o.trade.length>100)throw Error('Explain each trade-off.')
  const field=o.step+':'+o.metric
  if(seen.has(field))throw Error('Choose only one target per step and measure.')
  seen.add(field)
 }
 // Deliberately narrow write surface. Conditions, evidence and the graph never change.
 return Array.from({length:2**offers.length},(_,mask)=>{
  const model=structuredClone(source),selected=offers.filter((_,j)=>mask&(1<<j))
  for(const o of selected)model.steps.find(s=>s.id===o.step)![o.metric]=o.value
  const runs=group.map(p=>simulate(model,p,metric)[0])
  return {mask,model,selected,passes:runs.filter(r=>r.ok).length,
   blocks:runs.reduce((n,r)=>n+r.issues.length,0),burden:runs.reduce((n,r)=>n+r.cost[metric],0)}
 }).sort((a,b)=>b.passes-a.passes||a.blocks-b.blocks||
  (mode==='burden'?a.burden-b.burden:a.selected.length-b.selected.length)||
  a.selected.length-b.selected.length||a.burden-b.burden||a.mask-b.mask)
}
