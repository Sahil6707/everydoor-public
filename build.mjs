import {createHash} from 'node:crypto'
import fs from 'node:fs'
import {stripTypeScriptTypes} from 'node:module'
const read=f=>fs.readFileSync(f,'utf8').replace(/^\uFEFF/,'').replace(/\r\n?/g,'\n')
const art=JSON.stringify(read('src/journey.svg'))
const scripts=['domain','engine','models','i18n','history','planner','workspace','home','experience','ui'].map(f=>stripTypeScriptTypes(read('src/'+f+'.ts')).replace(/^import .*$/gm,'').replace(/^export /gm,'')).join('\n')
const fonts=fs.readdirSync('fonts').filter(f=>f.endsWith('.woff')).sort().map(f=>'@font-face{font-family:'+f.split('_')[0]+';font-weight:'+f.split('_')[1].slice(0,3)+';src:url(data:font/woff;base64,'+fs.readFileSync('fonts/'+f).toString('base64')+') format("woff")}').join('')
const script='const art='+art+';\nconst crossing='+JSON.stringify(read('src/crossing.svg'))+';\n'+scripts
// HTML formatters can rewrite inline JS. Encode the final UTF-8 bytes as one opaque
// URL and bind exactly those bytes to both CSP and Subresource Integrity.
const bytes=Buffer.from(script,'utf8')
const hash=createHash('sha256').update(bytes).digest('base64')
const moduleTag=`<script type="module" integrity="sha256-${hash}" src="data:text/javascript;charset=utf-8;base64,${bytes.toString('base64')}"></script>`
const fallback=`<main class="wrap method" id="startup"><h1>EveryDoor</h1><p>Opening the application…</p><p>If this message stays here, the application could not start. Extract a fresh copy from the ZIP and open it in Chrome or Edge. Keep browser security enabled.</p><p>Developing locally? Run <code>npm run dev</code> in the project folder and open the address it prints.</p><noscript>JavaScript is required for the simulation.</noscript></main>`
const html='<!doctype html><html lang="en"><meta charset=utf-8><meta name="description" content="Rehearse student applications and compare how different rules affect access."><meta name=viewport content="width=device-width, initial-scale=1"><meta http-equiv="Content-Security-Policy" content="default-src \'none\'; script-src \'sha256-'+hash+'\'; style-src \'unsafe-inline\'; font-src data:; img-src data:; base-uri \'none\'; form-action \'none\'"><title>EveryDoor | Access rehearsal</title><style>'+read('src/style.css')+read('src/home.css')+read('src/experience.css')+fonts+'</style><body><div id="app">'+fallback+'</div><dialog></dialog><template>'+(read('fonts/dm-sans.OFL.txt')+read('fonts/fraunces.OFL.txt')).replaceAll('--','&#45;&#45;')+'</template>'+moduleTag+'</body></html>'
if(!html.includes(moduleTag)||!html.includes("script-src 'sha256-"+hash+"'"))throw Error('Release integrity check failed')
fs.mkdirSync('dist',{recursive:true})
fs.writeFileSync('dist/EveryDoor.html',html)
console.log(Buffer.byteLength(html)+' bytes')

