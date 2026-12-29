import {test} from 'node:test'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {readFileSync} from 'node:fs'
const html=readFileSync('dist/EveryDoor.html','utf8')
test('CSP authorizes exactly the bundled script and no remote connection',()=>{
 const data=html.match(/src="data:text\/javascript;charset=utf-8;base64,([^"]+)"/)![1]
 const script=Buffer.from(data,'base64')
 const hash=createHash('sha256').update(script).digest('base64')
 assert.ok(html.includes('integrity="sha256-'+hash+'"'))
 assert.ok(html.includes('id="startup"'))
 assert.doesNotMatch(script.toString('utf8'),/\r/)
 assert.doesNotMatch(html,/script-src[^;]*(unsafe-inline|unsafe-eval|data:)/)
 assert.ok(html.includes("default-src 'none'; script-src 'sha256-"+hash+"';"))
 assert.equal(html.match(/<script/g)?.length,1)
})
test('main text, secondary text and warning colors contrast with paper',()=>{
 const css=readFileSync('src/style.css','utf8')
 function light(key:string){
  const rgb=css.match(new RegExp('--'+key+':#([a-f0-9]{6})'))![1].match(/../g)!
  return rgb.reduce((s,h,i)=>{
   const v=parseInt(h,16)/255
   return s+[.2126,.7152,.0722][i]*(v<=.04045?v/12.92:((v+.055)/1.055)**2.4)
  },0)
 }
 for(const ink of ['body','ink','bad','muted'])for(const paper of ['paper','white','wash','warm']){
  const ratio=(light(paper)+.05)/(light(ink)+.05)
  assert.ok(ratio>=4.5,ink+' against '+paper)
 }
})
