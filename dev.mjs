import {createServer} from 'node:http'
import {watch,readFileSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import {fileURLToPath} from 'node:url'

process.chdir(fileURLToPath(new URL('.',import.meta.url)))
const port=Number(process.env.PORT||5173)
if(!Number.isInteger(port)||port<0||port>65535)throw Error('Invalid PORT')
let page,timer
function rebuild(){
 try{
  execFileSync(process.execPath,['build.mjs'],{stdio:'inherit'})
  page=readFileSync('dist/EveryDoor.html')
  console.log('Rebuilt EveryDoor. Refresh the browser to see changes.')
 }catch{
  page=null
  console.error('Build failed. Correct the error above and save a source file to retry.')
 }
}
rebuild()
const server=createServer((req,res)=>{
 res.setHeader('Cache-Control','no-store')
 res.setHeader('X-Content-Type-Options','nosniff')
 const host=req.headers.host
 if(!['localhost','127.0.0.1'].some(h=>host===h+':'+server.address().port)){
  res.writeHead(403);return res.end()
 }
 if(!['GET','HEAD'].includes(req.method)){res.writeHead(405);return res.end()}
 if(!['/','/index.html','/EveryDoor.html'].includes(req.url.split('?')[0])){
  res.writeHead(404);return res.end('Not found')
 }
 if(!page){res.writeHead(503,{'Content-Type':'text/plain'});return res.end('EveryDoor build failed. Check your terminal, fix the error and refresh.')}
 res.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Content-Length':page.length})
 res.end(page)
})
server.on('error',e=>{
 console.error(e.code==='EADDRINUSE'?'Port in use. Stop the other server or choose another PORT.':e.message)
 process.exit(1)
})
server.listen(port,'127.0.0.1',()=>{
 console.log('EveryDoor http://localhost:'+server.address().port+'/')
 for(const path of ['src','fonts','build.mjs'])watch(path,()=>{
  clearTimeout(timer);timer=setTimeout(rebuild,120)
 })
})
