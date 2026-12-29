export const keys=['phone','net','printer','travel','english','laptop','match','android','otr','ref','digital','post','slip','pay','record','office','window','signature','stock'] as const
export const metrics=['minutes','rupees','km'] as const
export type Key=typeof keys[number]
export type Cost=Record<typeof metrics[number],number>
export type Person=Cost & {has:Key[],name:string,failOnce?:string}
export type Step=Cost & {id:string,title:string,hi?:string,all:Key[],any:Key[],needs:string[],retry:number,next:{to:string,when?:Key,unless?:Key}[]}
export type Model={schema:1,service:'grant'|'cbse'|'nsp'|'books',start:string,title:string,steps:Step[]}
function check(ok:unknown,msg='Invalid format'):asserts ok{if(!ok)throw Error(msg)}
function shape(o:any,fields:string[]){
 check(o&&typeof o==='object'&&!Array.isArray(o)&&Object.keys(o).every(k=>fields.includes(k)))
}
const titleOK=(s:unknown)=>typeof s==='string'&&s.trim().length&&s.length<=75&&!/[<>\x00-\x1f]/.test(s)
const validID=(s:unknown)=>typeof s==='string'&&/^[a-z][a-z0-9_-]{0,23}$/.test(s)
function distinct(xs:any[],valid:(x:any)=>boolean){
 check(Array.isArray(xs)&&xs.length===new Set(xs).size&&xs.every(valid),'Repeated or invalid entry')
}
function costCheck(o:Cost){for(const k of metrics)check(Number.isInteger(o[k])&&o[k]>=0&&o[k]<=100000,'Limits must be whole numbers from 0 to 100000')}
export function verify(p:Person){
 shape(p,['has','name','failOnce',...metrics]);costCheck(p);distinct(p.has,x=>keys.includes(x))
 check(titleOK(p.name)&&(p.failOnce===undefined||validID(p.failOnce)),'Use a fictional name')
 return p
}
export function validate(m:Model){
 shape(m,['schema','service','start','title','steps'])
 check(m.schema===1&&['grant','cbse','nsp','books'].includes(m.service)&&titleOK(m.title)&&validID(m.start))
 check(Array.isArray(m.steps)&&m.steps.length>0&&m.steps.length<=16,'Use 1 to 16 steps')
 distinct(m.steps.map(s=>s.id),validID)
 for(const s of m.steps){
  shape(s,['id','title','hi','all','any','needs','retry','next',...metrics])
  check(titleOK(s.title)&&(s.hi===undefined||titleOK(s.hi)),'Invalid title')
  costCheck(s);check(Number.isInteger(s.retry)&&s.retry>=0&&s.retry<=3,'Retry limit must be 0 to 3')
  for(const a of [s.all,s.any])distinct(a,k=>keys.includes(k))
  distinct(s.needs,validID)
  check(Array.isArray(s.next)&&s.next.length<=5,'Maximum five destinations')
  distinct(s.next.map(e=>e.to),validID)
  for(const e of s.next){
   shape(e,['to','when','unless'])
   for(const k of [e.when,e.unless])check(k===undefined||keys.includes(k))
   check(!e.when||e.when!==e.unless,'Conflicting conditions')
  }
 }
 let visits=0
 const reached=new Set<string>()
 function walk(k:string,path:string[],ready:boolean){
  check(++visits<=2048,'Too many path prefixes')
  check(!path.includes(k),'Cycle at '+k)
  const s=m.steps.find(x=>x.id===k);check(s,'Missing step '+k)
  const valid=ready&&s.needs.every(x=>path.includes(x))
  if(valid)reached.add(k)
  s.next.forEach(e=>walk(e.to,[...path,k],valid))
 }
 walk(m.start,[],true)
 check(reached.size===m.steps.length,'Unreachable step or impossible prerequisite')
 return m
}
export function decode(text:string){check(text.length<=50000,'File too large');return validate(JSON.parse(text))}
export const encode=(m:Model)=>JSON.stringify(validate(m),null,2)
