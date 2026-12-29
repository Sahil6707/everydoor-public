// Hosted build only. No AWS calls. Only the public browser key goes into the site.
import './build.mjs'
import {build} from 'esbuild'
import fs from 'node:fs'
const endpoint=process.env.AMPLIFY_BACKEND_URL
const key=process.env.AMPLIFY_BACKEND_PUBLISHABLE_KEY
if(!endpoint||!key)throw Error('Require Amplify backend URL and publishable key')
const url=new URL(endpoint)
if((url.protocol!=='https:'&&!(url.protocol==='http:'&&['localhost','127.0.0.1'].includes(url.hostname)))||url.username||url.password||url.hash||url.search)throw Error('Unsafe endpoint')
const html=fs.readFileSync('dist/EveryDoor.html','utf8')
 .replace("script-src ","connect-src "+url.origin+"; script-src 'self' ")
 .replace('<script type="module"', '<script src="./account.js" defer></script><script type="module"')
// Preserve the hashed guest script byte-for-byte.
await build({stdin:{contents:`import {connectVersions} from './src/backend.ts';window.edConnect=()=>connectVersions(${JSON.stringify(endpoint)},${JSON.stringify(key)})`,resolveDir:process.cwd()},bundle:true,minify:true,platform:'browser',outfile:'site/account.js'})
fs.writeFileSync('site/index.html',html)
