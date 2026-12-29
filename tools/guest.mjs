// Build an isolated static artifact. Never upload the full repository or dist/.
import '../build.mjs'
import {readFileSync, mkdirSync, writeFileSync, readdirSync, lstatSync} from 'node:fs'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
const bytes=readFileSync('dist/EveryDoor.html')
const html=bytes.toString('utf8')
assert.equal((html.match(/<script\b/gi)||[]).length,1)
const encoded=html.match(/src="data:text\/javascript;charset=utf-8;base64,([^"]+)"/)?.[1]
assert.ok(encoded)
const hash='sha256-'+createHash('sha256').update(Buffer.from(encoded,'base64')).digest('base64')
assert.ok(html.includes("default-src 'none'; script-src '"+hash+"';"))
assert.ok(html.includes('integrity="'+hash+'"'))
assert.doesNotMatch(html,/account\.js|connect-src|AMPLIFY_BACKEND_/)
const dir='dist/guest'
mkdirSync(dir,{recursive:true})
assert.ok(!lstatSync(dir).isSymbolicLink())
assert.ok(readdirSync(dir).every(name=>name==='index.html'&&lstatSync(dir+'/'+name).isFile()),'Unexpected file in guest directory')
writeFileSync(dir+'/index.html',bytes)
console.log('Guest index.html SHA-256',createHash('sha256').update(bytes).digest('hex'))
