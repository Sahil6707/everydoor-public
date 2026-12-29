// Read every reachable commit, annotated tag, path and unique blob. Never print matches.
const {execFileSync}=require('node:child_process')
const git=(...args)=>execFileSync('git',args,{maxBuffer:32*1024*1024})
const lines=(...args)=>git(...args).toString().trim().split('\n').filter(Boolean)
const checks={
 aws:/\b(?:AKIA|ASIA|AIDA|AROA)[A-Z0-9]{16}\b|arn:aws[^\s]*:\d{12}:|(?:aws_secret_access_key|aws_session_token|aws_access_key_id)\s*[:=]/i,
 token:/\b(?:gh[pousr]_|github_pat_|sk_live_|xox[baprs]-)[\w-]{12,}|eyJ[\w-]{5,}\.[\w-]+\.[\w-]+|-----BEGIN [A-Z ]*PRIVATE KEY-----|x-amz-(signature|credential)=|[?&](?:token|code_challenge|access_token)=|(?:password|secret|token|api_key)\s*[:=]\s*["'][^"']{6,}/i,
 contact:/[a-z0-9.+_-]+@[a-z0-9.-]+\.[a-z]{2,}|[a-z]:[\\/]users[\\/]|\/home\/[a-z0-9_-]+\/|\b(?:\d{10}|\d{12})\b|\b\d{4} \d{4} \d{4}\b/i,
 sensitive:/\b(?:upi id|aadhaar number|account id|outstanding balance)\s*[:=]\s*\S|https?:\/\/[^/\s]+:[^/\s]+@/i
}
const forbidden=/(?:^|\/)(?:\.env[^/]*|\.aws|\.amplify|credentials|private|secrets?|\.secrets|billing[^/]*|amplify_outputs.json)(?:\/|$)|\.(?:pem|env|cer|key|p12|pfx|kdbx|log|sqlite|har|zip|bundle|png|jpg|webp|pdf)$/i
// Only the manually reviewed, metadata-stripped screenshots may pass.
const images=new Map([
 ['docs/images/method.webp','655061f22067674141e5e8b044a3d44cfb455407bf3bd0077c174ef6457e44d7'],
 ['docs/images/opening.webp','a534fb2be763c038cc34c313488ca22023024928c0fbf73113ca49e132157145'],
 ['docs/images/pocket.webp','670c3a1f3a15d53542abd39dbfac646ddd19a4a3c0ab565f9061013b1e8ee0fb'],
 ['docs/images/prepare.webp','98b85bacd5508cb56f94e55b2f672d207cd8835d62f4a8a05065ca03cea47f5e'],
 ['docs/images/workspace.webp','6ddb39c65b8d044781399fb8246b22ceff08a09d596aeb7fe331ac938f59ef71'],
 ['docs/images/home.webp','41b5ea6fa9729576727b28a7791651848891cab6a7843d02ae280e80d5b855ad'],
 ['docs/images/mobile.webp','9f5be00ed1fb9cb309bb96cb86f2cf2b734f5c3348a91f0de436a3dd6c8e5f1a']
])
const reviewed=new Set()
let issues=0,blobs=0,commits=0,fonts=0
function flag(id,k){console.error(id.slice(0,10),k);issues++}
function scan(id,text){
 text=text.replaceAll('local@everydoor.invalid','')
 for(const [name,re] of Object.entries(checks))if(re.test(text))flag(id,name)
}
for(const ref of lines('for-each-ref','--format=%(refname)'))scan('ref',ref)
for(const row of lines('rev-list','--objects','--all')){
 const [id]=row.split(' '),kind=git('cat-file','-t',id).toString().trim()
 if(kind==='tree')continue
 if(kind==='commit'){
  commits++
  for(const path of git('ls-tree','-rz','--name-only',id).toString().split('\0')){
   if(images.has(path)){
    const img=git('show',id+':'+path)
    if(require('node:crypto').createHash('sha256').update(img).digest('hex')!==images.get(path))flag(id,'image')
    else reviewed.add(path)
   }else if(forbidden.test(path))flag(id,'path')
   scan(id,path)
  }
 }
 const data=git('cat-file',kind,id)
 if(kind==='blob'){
  blobs++
  const file=row.slice(id.length+1)
  if(images.has(file)&&require('node:crypto').createHash('sha256').update(data).digest('hex')===images.get(file))continue
  if(data.includes(0)){
   if(!/^fonts\/(DMSans|Fraunces)_(400Regular|700Bold)\.woff$/.test(row.slice(id.length+1))||data.toString('ascii',0,4)!=='wOFF')flag(id,'binary')
   else fonts++
  }
 }
 scan(id,kind==='commit'?data.toString().replace(/^(author|committer)(.*>) [0-9]+ ([-+][0-9]{4})$/gm,'$1$2'):data.toString('latin1'))
}
console.log({commits,blobs,fonts,reviewedScreenshots:reviewed.size,issues})
if(issues)process.exitCode=1
