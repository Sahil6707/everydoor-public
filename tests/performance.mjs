import {performance} from 'node:perf_hooks'
import {alternatives,compare} from '../src/engine.ts'
import {models,suite,changes} from '../src/models.ts'
const m=models[0],cohort=[...suite,...suite,...suite].map((p,i)=>({...p,name:'Fixture '+i}))
const samples=[]
for(let i=0;i<220;i++){
 const start=performance.now()
 const best=alternatives(m,cohort,changes)[0]
 compare(m,best.model,cohort)
 if(i>=20)samples.push(performance.now()-start)
}
samples.sort((a,b)=>a-b)
console.log(process.version,process.platform,'12 simulated applicants, 4 policies and comparison, 200 samples after 20 warm-ups, engine only')
console.log('Median ms',samples[99].toFixed(3),'p95 ms',samples[189].toFixed(3))
