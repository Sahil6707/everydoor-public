import {validate, verify, metrics, type Model, type Person, type Cost} from './domain.ts'

type Version = {model:Model,date:string}
type Experiment = Version & {baseline:Model, people:Person[], priority:keyof Cost}

export function readVersion(v:Version|Experiment){
 if(!v || typeof v.date!=='string'||!Number.isFinite(Date.parse(v.date)))throw Error('Invalid version date')
 const model=validate(v.model),date=v.date
 if(!('baseline' in v)){
  if('people' in v || 'priority' in v)throw Error('Incomplete comparison')
  return {model,date}
 }
 const baseline=validate(v.baseline)
 if(baseline.service!==model.service || !metrics.includes(v.priority))throw Error('Invalid comparison settings')
 if(!Array.isArray(v.people)||!v.people.length||v.people.length>12)throw Error('Use 1 to 12 scenarios')
 const people=v.people.map(verify)
 if(new Set(people.map(p=>p.name)).size!==people.length)throw Error('Duplicate scenario name')
 return {model,date,baseline,people,priority:v.priority}
}
export function versions(raw:string|null){
 const entries=JSON.parse(raw??'[]')
 if(!Array.isArray(entries)||entries.length>40)throw Error('Cannot read saved versions')
 return entries.map(readVersion)
}
