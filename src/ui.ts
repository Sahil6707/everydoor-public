const root=document.querySelector('#app')!,dialog=document.querySelector('dialog')!
const $=s=>document.querySelector(s)
const esc=x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#39;')
let hi=false,page='home',fixed=false,service=-1,stage=0,guest=person('Guest'),answer=-1,pick=0
let draft=models[0],base=draft,people=structuredClone(suite),idx=0,priority='minutes',past=[],before=false,notice='',alt=0
const t=(a,b)=>hi&&page!=='lab'?b:a
const label=k=>k.startsWith('needs:')?'Complete step '+k.slice(6):k.split('|').map(x=>t(names,hindi)[[...keys,...metrics].indexOf(x)]||({branch:'No matching route',exhausted:'Retry exhausted',retry:'Retry'}[x])||x).join(t(' or ',' या '))
const cost=p=>p.minutes+t(' min',' मिनट')+' / ₹'+p.rupees+' / '+p.km+t(' km',' किमी')
const btn=(action,name,cls='',attrs='')=>`<button data-do="${action}" class="${cls}" ${attrs}>${name}</button>`
const sel=(a,n,on)=>btn(a,n,'','aria-pressed="'+on+'"')
const opts=(arr,v,fn=x=>x)=>arr.map(k=>`<option value="${k}" ${v===k?'selected':''}>${esc(fn(k))}</option>`).join('')
const evidence=i=>`<details><summary>${t('Sources & assumptions','स्रोत और सीमाएँ')}</summary><p>${t(sources[i][2],sources[i][3])}</p>${i?`<a href="${sources[i][1]}" target="_blank" rel="noreferrer">${sources[i][0]}</a> / 27 Dec 2026`:''}<p>${t('Time, fees and distance are examples. Verify current rules with the issuer.','समय, शुल्क और दूरी उदाहरण हैं। संस्था से वर्तमान नियम जाँचें।')}</p></details>`
const avatar=i=>`<svg class="face" viewBox="0 0 50 50" aria-hidden="true"><circle cx="25" cy="25" r="25" fill="${['#efcf91','#b4d5c6','#edbca9','#cad5df'][i%4]}"/><path fill="#163e33" d="${i%2?'M13 23Q4 10 16 10Q19 2 29 7Q46 4 36 25Z':'M9 39Q5 6 25 6Q42 6 41 39Z'}"/><path fill="${i%2?'#ae5228':'#225346'}" d="M6 51Q9 35 25 35T44 51"/><path fill="#d18c58" d="M21 30h8v8q-4 4-8 0ZM15 19Q24 18 27 11L35 18Q36 34 25 34Q14 34 15 19"/><path d="M20 21v2m10-2v2m-8 5q3 3 6 0" fill="none" stroke="#103f35" stroke-width="1.5"/></svg>`
const winner=optimize(models[0],suite,changes).model
let lead=2
const stories=[
 ['Asha can print the form and reach campus.','आशा फॉर्म प्रिंट कर सकती है और कॉलेज जा सकती है।'],
 ['Kabir has a phone but no printer.','कबीर के पास फोन है पर प्रिंटर नहीं।'],
 ['Meera has 45 minutes and no transport.','मीरा के पास 45 मिनट हैं और यात्रा की सुविधा नहीं है।'],
 ['Dev has no printer and cannot visit during office hours.','देव के पास प्रिंटर नहीं और वह कार्यालय के समय नहीं आ सकता।']
]
function tracePanel(r){
 const stop=r.trace.findIndex(e=>e.issues.some(k=>k!=='retry'))
 return '<ol class="timeline">'+r.trace.map(({step,total,issues,attempt},i)=>{
  const later=stop>=0&&i>stop
  const caption=later?'Projected':i===stop?'Stopped':issues.includes('retry')?'Retry':'Passed'
  const rule=[...step.all.map(label),step.any.length?label(step.any.join('|')):''].filter(Boolean).join(', ')
  return `<li style="--order:${i}" class="${later?'later':i===stop?'barrier':''}"><small>${caption} / ${cost(total)}</small><b>${esc(step.title)}${attempt>1?' (retry)':''}</b>
   ${issues.length?'<strong class="bad">'+esc(issues.map(label).join(', '))+'</strong>':''}
   ${rule?'<small>Requires '+esc(rule)+'</small>':''}</li>`
 }).join('')+'</ol>'
}
const tradeoffs=[
 'Paper and an office visit exclude people without a printer or transport.',
 'Staff must accept digital files at the desk. Applicants still travel.',
 'Online submission still requires a printed form in this proposal. The office route remains.',
 'Remote filing needs a connected device and staff review of digital records. Keep the desk option.'
]
const checks=(name,arr,current,fn=label)=>`<div class="checks">${arr.map(k=>`<label><input type="checkbox" name="${name}" value="${k}" ${current.includes(k)?'checked':''}>${esc(fn(k))}</label>`).join('')}</div>`
const limits=p=>`<div class="numbers">${metrics.map(k=>`<label>${label(k)}<input type="number" name="${k}" value="${p[k]}" min="0" max="100000" required></label>`).join('')}</div>`
const title=i=>t(models[i].title,titles[i])
const guideRoutes=()=>simulate(models[service],guest)
const stepTitle=s=>t(s.title,s.hi||s.title)
const gaps=r=>r.issues.map(label).join(', ')||t('No modeled barriers','कोई बाधा नहीं')
function shortfall(r){
 const extra=metrics.map(k=>Math.max(0,r.cost[k]-guest[k]))
 return [extra[0]?extra[0]+t(' more minutes',' अतिरिक्त मिनट'):'',extra[1]?'₹'+extra[1]+t(' over budget',' बजट से अधिक'):'',extra[2]?extra[2]+t(' km beyond range',' किमी सीमा से अधिक'):''].filter(Boolean).join(' · ')
}
function guidance(r){
 const first=r.trace.find(x=>x.issues.length)
 if(!first)return t('All modeled steps fit your sample limits.','सभी चरण आपकी चुनी हुई सीमाओं में हैं।')
 return t('First check','पहले जाँचें')+' — '+stepTitle(first.step)+' · '+first.issues.map(label).join(', ')+(shortfall(r)?' / '+shortfall(r):'')
}
const done=new Set<number>()
const tipFor=s=>hints[s.id]?t(...hints[s.id]):''
function checklist(route){
 const lines=planLines(route)
 return `<p class="advice">${esc(guidance(route))}</p><fieldset class="ready"><legend>${t('Preparation checklist','तैयारी की सूची')}</legend>
 <progress id="reviewBar" aria-label="${t('Reviewed','जाँचे गए')}" max="${lines.length}" value="${done.size}"></progress><small id="progress" role="status">${done.size} / ${lines.length} ${t('reviewed','जाँचे गए')}</small>
 ${lines.map((v,j)=>`<label class="item"><input type="checkbox" name="review" value="${j}" ${done.has(j)?'checked':''}><span class="${route.trace[j].issues.length?'bad':''}">${esc(v)}<small>${esc(tipFor(route.trace[j].step))}</small></span></label>`).join('')}</fieldset>`
}
function guide(){
 if(service<0)return catalogue()
 return `<div class="lesson">${rail(service)}<section class="sheet">${guideStage()}<aside class="guideHint">${t(...helpNotes[service])}</aside></section></div>`
}
function guideStage(){
 const i=service,m=models[i],routes=guideRoutes(),route=routes[pick],correct=answer===[1,0,2,1][i]
 const html=`<div class="guideNumber">${emblem(i)} ${t('Step ','चरण ')}${stage+1} / 4</div>`
 if(stage===0)return html+`<h2>${t('What’s available?','आपके पास क्या है?')}</h2><p>${t('Start with a sample student. Uncheck anything unavailable and adjust the limits. Leave personal details out.','जो उपलब्ध नहीं है उसे हटाएँ। केवल उदाहरण की सीमाएँ भरें।')}</p><form id="access">${checks('has',keys.filter(k=>m.steps.some(s=>[...s.all,...s.any,...s.next.flatMap(e=>[e.when,e.unless])].includes(k))),guest.has)}<h3>${t("How far can you go?","आपकी सीमाएँ क्या हैं?")}</h3>${limits(guest)}<button class="solid">${t('Start rehearsal','अभ्यास शुरू करें')}</button></form>`
 if(stage===1)return html+`<h2>${t('Spot the mismatch','अंतर पहचानें')}</h2><p>${t('Optional practice with fictional records. Which field differs between the two?','वैकल्पिक अभ्यास। इन काल्पनिक विवरणों में क्या अंतर है?')}</p><div class="samples">${[0,1].map(j=>`<div>${j?t('Application','आवेदन'):t('Student record','छात्र रिकॉर्ड')}<h3>${i===1?'Pia Das':i===2?'Ravi Dev':j?'Kiran Sah':'Kiran Shah'}</h3>${i===1&&j?2023:2024} / ${i===2&&j?'D':'B'}</div>`).join('')}</div><div class="row">${t(['Year','Name','Section'],['वर्ष','नाम','अनुभाग']).map((s,j)=>sel('answer:'+j,s,j===answer)).join('')}</div><p role="status">${correct?t('Correct. Ask the issuer about corrections before submitting.','सही। संस्था से सुधार की प्रक्रिया पूछें।'):answer<0?'':t('Compare again. Read both fields from left to right.','फिर से देखें। दोनों विवरण ध्यान से पढ़ें।')}</p>${btn('next',correct?t('Compare routes','रास्ते देखें'):t('Skip exercise','अभ्यास छोड़ें'),'solid')}`
 if(stage===2)return html+`<h2>${routes.length>1?t('Choose a route','रास्ता चुनें'):t('Your route','आपका रास्ता')}</h2><p>${routes.length>1?t('Fewest barriers first, then shortest time. All costs are illustrative.','पहले कम बाधाएँ, फिर कम समय। खर्च अनुमानित हैं।'):t('One route matches these answers. Estimates cover all steps, even those beyond a barrier.','इन उत्तरों के लिए एक रास्ता है। अनुमान में रुकावट के बाद के चरण भी शामिल हैं।')}</p>${routes.map((r,j)=>btn('pick:'+j,`<b>${pick===j?'✓ ':''}${t('Route ','रास्ता ')}${j+1} · ${cost(r.cost)}</b><span class="miniRoute">${r.trace.map(x=>stepTitle(x.step)).join(' → ')}</span><small>${guidance(r)}</small>`,'wide','aria-pressed="'+(pick===j)+'"')).join('')}${btn('next',t('Prepare my plan','योजना बनाएँ'),'solid')}`
 return html+`<h2>${t('Your preparation plan','आपकी तैयारी की योजना')}</h2><p>${cost(route.cost)} / ${t('Full route estimates','पूरे रास्ते का अनुमान')}</p>${checklist(route)}${route.ok?'':'<p>'+t('Confirm support for the missing items with the issuer before travelling.','यात्रा से पहले संस्था से ज़रूरी मदद की पुष्टि करें।')+'</p>'}<div class="row">${btn('download',t('Download checklist','सूची डाउनलोड करें'),'solid')}${btn('again',t('Change access','सुविधाएँ बदलें'))}</div>`
}
function planLines(route){return route.trace.map(({step:s,issues})=>[stepTitle(s),...s.all.map(label),s.any.length?label(s.any.join('|')):'',issues.length?t('Check first / ','पहले जाँचें / ')+issues.map(label).join(', '):''].filter(Boolean).join(' · '))}

function graph(m,r){
 const rank=new Map()
 function visit(id,d){if((rank.get(id)??-1)>=d)return;rank.set(id,d);m.steps.find(s=>s.id===id).next.forEach(e=>visit(e.to,d+1))}
 visit(m.start,0)
 const levels=Array.from({length:Math.max(...rank.values())+1},(_,i)=>m.steps.filter(s=>rank.get(s.id)===i))
 const ids=r.trace.map(t=>t.step.id),stop=r.trace.findIndex(t=>t.issues.some(k=>k!=='retry'))
 function pos(id){const i=rank.get(id),row=levels[i];return [(row.findIndex(s=>s.id===id)+.5)*600/row.length,106*i]}
 const height=levels.length*106
 const edges=m.steps.flatMap(s=>s.next.map(e=>{
 const [x,y]=pos(s.id),[a,b]=pos(e.to),hot=ids.includes(e.to)&&ids.includes(s.id)&&ids.indexOf(e.to)===ids.lastIndexOf(s.id)+1&&(stop<0||ids.indexOf(s.id)<stop)
 return `<path d="M${x} ${y+78}V${y+91} ${b-y>106?'H'+(x<300?5:595)+'V'+(b-11):''}H${a}V${b}" fill="none" class="${hot?'flow':''}" stroke="${hot?'#164839':'#7a8980'}" stroke-width="2" stroke-dasharray="${hot?'none':'5 4'}"/>`
 })).join('')
 return `<div class="scroller" tabindex="0" role="region" aria-label="Workflow map"><div class="graph" style="height:${height}px;min-width:${Math.max(...levels.map(l=>l.length))*140}px"><svg viewBox="0 0 600 ${height}" width="100%" height="${height}" preserveAspectRatio="none" aria-hidden="true">${edges}</svg>${m.steps.map(s=>{
 const [x,y]=pos(s.id),i=ids.indexOf(s.id),status=i<0||stop>=0&&i>stop?'idle':stop===i?'bad':'ok'
 return btn('step:'+s.id,(status==='bad'?'Blocked / ':status==='ok'?'✓ ':'')+esc(s.title)+'<small>'+cost(s)+'</small>','node '+status,`style="left:${x/6}%;top:${y}px;width:min(95%,${96/levels[rank.get(s.id)].length}%,265px)"`)
 }).join('')}</div></div>`
}
const results=()=>compare(base,draft,people,priority)
function firstStop(r){
 const hit=r.trace.find(t=>t.issues.some(k=>k!=='retry'))
 return hit?esc(hit.step.title)+' · '+esc(hit.issues.map(label).join(', ')):'Clear'
}
function choices(){
 const ranked=alternatives(models[0],people,changes)
 return '<p>Four policies tested against the same fictional group. More completions rank first, then fewer barriers, then fewer edits. Each starts from the original grant. Every choice retains enrolment verification and a receipt. Select a row to try it.</p>'+ranked.map(({selected,runs,passes,blocks},i)=>{
  const mask=selected.reduce((n,c)=>n|(1<<changes.indexOf(c)),0)
  const missed=people.filter((_,j)=>!runs[j].ok)
  return btn('try:'+mask,(i?'':'Best fit · ')+(selected.map(c=>c.label).join(' + ')||'Original process')+
  '<small>'+passes+' of '+people.length+' can finish · '+blocks+' barriers</small><small>'+
  (missed.length?'Blocked applicants — '+missed.map(p=>esc(p.name)).join(', '):'Nobody blocked in this test group')+'</small><small>'+tradeoffs[mask]+'</small>','wide')
 }).join('')
}
function difference(b,a){
 const signed=n=>n<0?'−'+Math.abs(n):n?'+'+n:'0'
 return signed(a.minutes-b.minutes)+' min · '+signed(a.rupees-b.rupees)+' INR · '+signed(a.km-b.km)+' km'
}
function comparisonFocus(row){
 const {before:b,after:a,p}=row
 const headline=b.ok?(a.ok?'Still clear':'New barrier'):(a.ok?'Route opened':'Still blocked')
 return `<section class="impact" aria-live="polite"><div><small>Student · ${esc(p.name)}</small><h3>${headline}</h3></div>
 <div><small>First barrier before</small>${firstStop(b)}</div><div><small>First barrier after</small>${firstStop(a)}</div>
 <div><small>Full route change</small><b>${difference(b.cost,a.cost)}</b></div></section>`
}
const toolHint=text=>'<small aria-hidden="true">'+text+'</small>'
function lab(){
 const review=grantReview(draft)
 const rows=results(),current=before?base:draft,rs=simulate(current,people[idx],priority),r=rs[alt]||rs[0],j=models.findIndex(m=>m.service===draft.service)
 return `<div class="spread labTitle"><div><h1>Workflow lab</h1><p>${esc(draft.title)} · ${people.length} fictional scenarios</p></div><div class="row">${btn('history','History')}${btn('account',window.edConnect?'Account':'Guest mode')}${btn('tools',emblem(0)+'Tools','', 'aria-expanded="'+toolsOpen+'" aria-controls="tools"')}</div></div>
 <div id="tools" ${toolsOpen?'':'hidden'}><div class="row">${btn('files','Files'+toolHint('Import or export JSON'))}${btn('save','Save version'+toolHint('Workflow only'))}${btn('snapshot','Save comparison'+toolHint('Both versions and group'))}${btn('planner','Design a policy test'+toolHint('Rank up to 64 combinations'),'solid')}</div>
 <div class="spread controls"><select id="service" aria-label="Service">${opts(models.map((_,i)=>i),j,i=>models[i].title)}</select><label>Optimize for <select id="priority">${opts(metrics,priority,label)}</select></label> ${j?btn('undo','Undo','',past.length?'':'disabled'):''}</div>
 </div>
 <p class="notice" role="status">${esc(notice||(j?'Practice model. Your proposals do not change the published procedure.':'Choose a student, then try a fix. All scenarios are fictional.'))}</p>
 ${j?'':`<div class="policyBox"><div class="row policies">${btn('best','Find smallest fix','solid')}${btn('options','Compare all four')}${btn('undo','Undo','',past.length?'':'disabled')}</div>
 <details class="manual"><summary>Try a single change</summary><div class="row">${changes.map((c,i)=>btn('policy:'+i,c.label)).join('')}</div><p>Each grant preset starts from the original. Undo restores your draft.</p></details></div>`}
 ${review.length?'<p class="bad advice" role="alert">Proposal fails the grant safeguards. '+review.join(' ')+'</p>':''}
 <div class="groupScore"><b>${rows.filter(r=>r.before.ok).length} → ${rows.filter(r=>r.after.ok).length} of ${people.length} can finish</b><span>Before → After</span><div aria-hidden="true" class="dots">${rows.map(row=>`<i class="${row.after.ok?'pass':'fail'}">${row.after.ok?'✓':'×'}</i>`).join('')}</div></div>
 ${comparisonFocus(rows[idx])}
 ${!j&&!review.length?'<p class="safety">Record check and receipt retained. '+(draft.steps.some(s=>s.id==='send')?'Remote filing needs internet and staff review.':'')+'</p>':''}
 <div class="workspace" data-panel="${panel}">
 <div class="jumps" role="group" aria-label="Lab shortcuts">${['Group','Workflow','Trace','Results'].map((n,i)=>sel('jump:'+i,n,panel===i)).join('')}</div>
 <div class="bench"><section id="group" tabindex="-1"><h2>Test group</h2><p>Choose someone to trace their route.</p>${people.map((p,i)=>btn('who:'+i,portrait(i%4)+'<span>'+esc(p.name)+'<small>'+cost(p)+'</small></span><b class="'+(rows[i][before?'before':'after'].ok?'ok">✓<span class="sr">Can finish</span>':'bad">×<span class="sr">Blocked</span>')+'</b>','who','aria-pressed="'+(idx===i)+'"')).join('')}
 <div class="row">${btn('new','+ Scenario','',people.length>=12?'disabled':'')}${btn('edit','Edit')}</div>${evidence(j)}</section>
 <section id="workflow" tabindex="-1" class="map"><div class="spread"><b>Workflow</b><div class="seg">${sel('before','Before',before)}${sel('after','After',!before)}</div></div><p>${before?'Baseline is read-only.':'Select a step to edit its rules.'} Dashed lines show inactive or projected paths. ${btn('explain','Explain branches','plain')}</p>${graph(current,r)}</section>
 <section id="trace" tabindex="-1"><h2>${esc(people[idx].name)}’s trace</h2>${rs.length>1?`<select id="alt" aria-label="Route">${opts(rs.map((_,i)=>i),alt,i=>(i?'Route '+(i+1):'Best route')+' / '+rs[i].issues.length+' barriers')}</select>`:''}<p>${cost(r.cost)} projected</p>
 ${r.ok?'':`<div class="reason"><b>First barrier</b>${firstStop(r)}</div>`}${tracePanel(r)}<p>${r.ok?'Can finish in this model.':'The first unresolved barrier stops progress. Later costs and barriers are projections.'}</p></section></div>
 <div class="outcomes"><div class="spread"><h2 id="results" tabindex="-1" aria-live="polite">${rows.filter(r=>r.before.ok).length} → ${rows.filter(r=>r.after.ok).length} of ${people.length} can finish</h2>${btn('report','Download report')}</div>
 <p>${rows.filter(r=>r.regression).length} regressions. Totals cover the full route, even if blocked. Smallest fix maximizes completions, then minimizes barriers and edits.</p>
 ${rows.map(({p,before:b,after:a,regression})=>`<div class="comparison"><b>${esc(p.name)}${regression?' (regression)':''}</b>${[b,a].map((v,i)=>`<div>${i?'After':'Before'} / ${v.ok?'Clear':'Blocked'}<small>${cost(v.cost)}</small></div>`).join('')}<div>${esc(gaps(a))}<small>${difference(b.cost,a.cost)}</small></div></div>`).join('')}
 <div class="row">${btn('baseline','Set draft as baseline')}${btn('reset','Restore original service')}</div></div></div>`
}
function showModal(header,body){dialog.setAttribute?.('aria-label',header);dialog.innerHTML=btn('close','Close','close')+'<h2>'+header+'</h2>'+body+'<p role="alert" class="bad"></p>';dialog.scrollTop=0;if(!dialog.open)dialog.showModal();else dialog.querySelector('button').focus()}
function conditions(model,p){
 return model.steps.filter(s=>s.next.length>1||s.next.some(e=>e.when||e.unless)).map(s=>{
  return '<h3>'+esc(s.title)+'</h3>'+s.next.map(e=>{
   const enabled=(!e.when||p.has.includes(e.when))&&(!e.unless||!p.has.includes(e.unless))
   const test=[e.when?'Requires '+label(e.when):'',e.unless?'Unavailable with '+label(e.unless):''].filter(Boolean).join(', ')
   return '<p class="item"><b>'+esc(model.steps.find(n=>n.id===e.to).title)+'</b><small>'+esc(test||'Unconditional')+'</small>'+ (enabled?'Branch enabled':'Branch unavailable')+'</p>'
  }).join('')
 }).join('')||'<p>There is a single path with no conditional branches.</p>'
}
function editStep(id){
 const s=draft.steps.find(n=>n.id===id),others=draft.steps.filter(n=>n.id!==id)
 showModal('Edit step',`<form id="rule" data-id="${id}"><label>Step name<input name="title" required maxlength="75" value="${esc(s.title)}"></label>${limits(s)}<label>Retry limit<input name="retry" type="number" value="${s.retry}" min="0" max="3" required></label>
 <details><summary>Require all</summary>${checks('all',keys,s.all)}</details><details><summary>Require one of</summary>${checks('any',keys,s.any)}</details><details><summary>Prior steps</summary>${checks('needs',others.map(x=>x.id),s.needs,k=>others.find(x=>x.id===k).title)}</details>
 <h3>Outgoing routes</h3><p>Tick a destination to connect it. A route opens only when its required resource is present and its excluded resource is absent. All matching routes are tested.</p>${others.map(n=>{const edge=s.next.find(e=>e.to===n.id);return `<label><input name="next" type="checkbox" value="${n.id}" ${edge?'checked':''}>${esc(n.title)}</label><div class="checks">${['when','unless'].map(k=>`<label>${k}<select name="${k}-${n.id}">${opts(['',...keys],edge?.[k]||'',v=>v?label(v):'No condition')}</select></label>`).join('')}</div>`}).join('')}
 <div class="row"><button class="solid">Apply changes</button><button value="add">Insert step after</button>${id===draft.start?'':'<button value="duplicate">Duplicate as alternative</button><button value="remove">Remove step</button>'}</div></form>`)
}
function editPerson(add){
 const p=add?person('Applicant '+(people.length+1)):people[idx]
 showModal('Applicant scenario',`<form id="person" data-new="${add}"><label>Fictional name<input required maxlength="24" name="name" value="${esc(p.name)}"></label>${checks('has',keys,p.has)}${limits(p)}<label>Simulate one failed attempt<select name="fail">${opts(['',...draft.steps.map(n=>n.id)],p.failOnce||'',k=>k?draft.steps.find(s=>s.id===k).title:'None')}</select></label><div class="row"><button class="solid">Run scenario</button>${!add&&people.length>1?btn('remove','Remove scenario'):''}</div></form>`)
}

function confirmedDemo(){
 const changed=JSON.stringify(people)!==JSON.stringify(suite)||past.length||base!==models[0]||draft!==models[0]&&draft!==winner
 return !changed||window.confirm(t('Open the demo and replace the current Lab draft and group? Save a comparison first to keep both.','डेमो खोलने पर लैब का ड्राफ़्ट और समूह बदल जाएगा। दोनों रखने के लिए पहले तुलना सेव करें। जारी रखें?'))
}
function render(focus=''){
 document.documentElement.lang=t('en','hi')
 root.innerHTML=`<a class="skip" data-do="skip" href="#main">${t('Skip to content','मुख्य भाग पर जाएँ')}</a><header><div class="wrap spread"><a href="#home" class="brand" data-do="home"><svg width="36" height="42" viewBox="0 0 40 44" aria-hidden="true"><path fill="#103f35" d="M2 39V20a17 17 0 0 1 34 0v19h-6V20a11 11 0 0 0-22 0v19Z"/><path fill="#edab3d" d="M11 17 25 10v32l-14-4Z"/><circle cx="21" cy="28" r="1.6"/></svg>EveryDoor</a><nav>${['home','guide','lab','method'].map((k,i)=>btn(k,t(['Home','Guide','Lab','How it works'],['होम','गाइड','लैब','विधि'])[i],'plain',page===k?'aria-current="page"':'')).join('')}</nav>${page==='lab'?btn('compare','Compare','plain'):btn('lang',globe+(hi?'English':'हिन्दी'),'lang')}</div></header>
 <main tabindex="-1" class="wrap ${page}" id="main">${page==='home'?home():page==='guide'?guide():page==='lab'?lab():method()}</main><footer class="wrap spread">${page==='home'?closing():''}${t('Practice only. Verify current rules with the issuer.','केवल अभ्यास। वर्तमान नियम संस्था से जाँचें।')}<span>${window.edConnect?t('Guest mode available','अतिथि मोड उपलब्ध'):t('Guest edition · Works offline','अतिथि संस्करण · ऑफ़लाइन उपलब्ध')}</span></footer>`
 document.title='EveryDoor · '+t({home:'Access rehearsal',lab:'Workflow lab',method:'How it works',guide:'Student guide'}[page],{home:'अभ्यास',method:'यह कैसे काम करता है',guide:'गाइड'}[page])
 watchStory()
 if(['guide','home','lab','explore','method','inspect','next','choose','back','again'].includes(focus)){
  $('#main').classList?.add('arrive')
  return $('#main').focus({preventScroll:true})
 }
 const target=[...root.querySelectorAll('[data-do]')].find(n=>n.dataset.do===focus)
 if(target)target.focus({preventScroll:true})
 else if(focus)$('#main').focus({preventScroll:true})
}
function saveFile(name,body){
 const a=document.createElement('a')
 a.download=name;a.href=URL.createObjectURL(new Blob([body],{type:name.endsWith('json')?'application/json':'text/plain;charset=utf-8'}));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)
}
const historyList=()=>versions(localStorage.getItem('ed.offline.1'))
let viewing=''
function savedView(){
 if(viewing!==localStorage.getItem('ed.offline.1'))throw Error('History changed in another window. Close and reopen History.')
 return versions(viewing)
}
function change(m,note='Updated. All scenarios rerun.'){
 validate(m);past=[...past.slice(-19),draft];draft=m;before=false;alt=0;notice=note
}
function loadModel(m){
 validate(m);draft=m;base=models.find(n=>n.service===m.service);past=[];before=false;alt=0;notice=''
}
function error(e){
 if(['SecurityError','QuotaExceededError'].includes(e.name))e=new Error('Browser storage is unavailable or full. Your open draft is unchanged. Export a file from Tools to keep your work.')

 if(dialog.open){const alert=dialog.querySelector('[role=alert]');alert.textContent=e.message;alert.scrollIntoView?.({block:'nearest'})}
 else showModal('Check your input','<p>'+esc(e.message)+'</p>')
}
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-do]');if(!b)return;e.preventDefault()
 const [a,k]=b.dataset.do.split(':'),i=Number(k)
 try{
 if(a==='example'){
 illustrationFixed=!illustrationFixed
 $('#example').innerHTML=principle()
 return $('[data-do="example"]').focus({preventScroll:true})
 }
 if(a==='skip')return $('#main').focus()
 if(['home','guide','method','lab','inspect','explore'].includes(a)){
 if(a==='inspect'&&!confirmedDemo())return
 const next=['inspect','explore'].includes(a)?'lab':a
 visitPage(next)
 page=next
 if(a==='inspect'){panel=2;toolsOpen=false;people=structuredClone(suite);idx=lead;priority='minutes';loadModel(fixed?winner:models[0])}
 if(a==='guide'){service=-1;stage=0}window.scrollTo(0,0)
 }
 if(page==='home'&&storyAction(a,i))return
 if(a==='tools')toolsOpen=!toolsOpen
 if(a==='account')return accountPanel()
 if(['logout','remoteList','retrieve','cloudModel','cloudPair'].includes(a))return accountPanel(a,null,i)
 if(a==='planner'){planRows=[{key:'',amount:'',trade:''}];locked=[];return planForm()}
 if(a==='revise')return planForm()
 if(a==='applyPlan'){const plan=plans[i];change(plan.model,'Proposal applied. '+(plan.selected.map(o=>o.trade).join(' · ')||'No edits needed.'));dialog.close();toolsOpen=false;panel=3}
 if(a==='lang'){
 if(page==='guide'&&stage===0&&service>=0){
  const form=document.getElementById('access')
  if(form){
   if(!form.reportValidity())return
   const f=new FormData(form)
   guest=verify({...guest,has:f.getAll('has'),...Object.fromEntries(metrics.map(k=>[k,Number(f.get(k))]))})
  }
 }
 hi=!hi
 }
 if(a==='choose'){done.clear();service=i;guest=person('Guest',i===1?['otr']:[]);answer=-1;pick=stage=0}
 if(a==='answer')answer=i
 if(a==='pick'){if(pick!==i)done.clear();pick=i}
 if(a==='back'){if(stage)stage--;else service=-1}
 if(a==='next')stage++
 if(a==='again')stage=0
 if(['next','back','again','choose'].includes(a))window.scrollTo(0,0)
 if(a==='download'){const r=guideRoutes()[pick];return saveFile('EveryDoor-checklist.txt',[title(service),sources[service][hi?3:2],sources[service][1],cost(r.cost),t('Estimates only. Verify current rules.','केवल अनुमान। वर्तमान नियम जाँचें।'),guidance(r),...planLines(r).map((x,j)=>(done.has(j)?'[x] ':'[ ] ')+x+' — '+tipFor(r.trace[j].step))].join('\n'))}
 if(a==='close')return dialog.close()
 if(a==='jump')return showPanel(i)
 if(a==='compare')return showPanel(3)
 if(a==='who'){idx=i;alt=0}
 if(a==='explain')return showModal('Route conditions',conditions(before?base:draft,people[idx]))
 if(a==='before'||a==='after'){before=a==='before';alt=0}
 if(a==='policy'){const x=structuredClone(models[0]);changes[i].apply(x);change(x,changes[i].label+' applied to the original grant.')}
 if(a==='best'){const x=optimize(models[0],people,changes);change(x.model,'Best of four designs. '+(x.selected.map(c=>c.label).join(' + ')||'No change needed'))}
 if(a==='step'){
 if(!before)return editStep(k)
 const step=base.steps.find(n=>n.id===k)
 return showModal('Baseline step','<h3>'+esc(step.title)+'</h3><p>'+cost(step)+'</p><p>All required — '+esc(step.all.map(label).join(', ')||'None')+'</p><p>One of — '+esc(step.any.map(label).join(', ')||'None')+'</p><p>Select After to edit your proposal.</p>')
 }
 if(a==='new'||a==='edit')return editPerson(a==='new')
 if(a==='remove'&&people.length>1){people.splice(idx,1);idx=alt=0;dialog.close()}
 if(a==='undo'&&past.length){draft=past.pop();alt=0;before=false;notice='Edit undone.'}
 if(a==='baseline'){base=draft;alt=0;notice='Current draft is now the baseline.'}
 if(a==='reset')loadModel(models.find(m=>m.service===draft.service))
 if(a==='options')return showModal('Why this fix?',choices())
 if(a==='try'){
 const m=structuredClone(models[0]);changes.forEach((c,n)=>{if(i&(1<<n))c.apply(m)})
 change(m,'Policy applied to the original grant. Compare with your baseline.');dialog.close()
 }
 if(a==='snapshot')return showModal('Save this comparison?', '<p>This copies your baseline, draft, route preference and fictional test group into this browser. Anyone using this browser profile may see the saved names. Use fictional names only. Guide answers are never included.</p>'+btn('confirmSave','Save locally','solid'))
 if(a==='save'||a==='confirmSave'){
 const full=a==='confirmSave'
 const v=readVersion({model:draft,date:new Date().toISOString(),...(full?{baseline:base,people,priority}:{})})
 localStorage.setItem('ed.offline.1',JSON.stringify([v,...historyList()].slice(0,40)))
 if(full)dialog.close()
 notice=full?'Comparison saved with the fictional test group.':'Workflow saved. Save comparison to include the test group.'
 }
 if(a==='history')viewing=localStorage.getItem('ed.offline.1')
 if(a==='history')return showModal('Saved workflows',savedView().map((v,j)=>btn('restore:'+j,esc(v.model.title)+' / '+esc(new Date(v.date).toLocaleString())+'<small>'+(v.people?v.people.length+' scenarios · Restores the full comparison':'Workflow only · Keeps your test group')+'</small>','wide')+btn('forget:'+j,'Delete version '+(j+1),'plain')).join('')||'<div class="empty">'+emblem(0)+'<h3>No versions saved yet.</h3><p>In Tools, save a version to keep a workflow or save a comparison to keep both workflows and your group. Saved work stays in this browser.</p></div>')
 if(a==='forget')return showModal('Delete saved version?', '<p>Your open draft stays available. This cannot be undone.</p>'+btn('delete:'+i,'Delete saved version'))
 if(a==='delete'){const entries=savedView();entries.splice(i,1);localStorage.setItem('ed.offline.1',JSON.stringify(entries));notice='Saved version deleted.';dialog.close()}
 if(a==='restore'){
 panel=3
 const v=savedView()[i];loadModel(v.model)
 if(v.people){people=v.people;base=v.baseline;priority=v.priority;idx=0;notice='Comparison restored. Results recalculated.'}
 dialog.close()
 }
 if(a==='files')return showModal('Model files',btn('export','Export model')+'<label>Import workflow JSON<input id="import" type="file" accept=".json"></label><p>Import replaces your draft. Reports contain all fictional scenarios.</p>')
 if(a==='export')return saveFile('EveryDoor-model.json',encode(draft))
 if(a==='report')return saveFile('EveryDoor-report.json',JSON.stringify({notice:'Fictional simulation. Costs include blocked steps.',base,proposal:draft,priority,safeguardWarnings:grantReview(draft),results:results()},null,2))
 render(b.dataset.do)
 }catch(err){error(err)}
})
document.addEventListener('change',async e=>{
 const el=e.target
 try{
 if(el.name==='review'){
 if(el.checked)done.add(+el.value);else done.delete(+el.value)
 $('#reviewBar').value=done.size
 $('#progress').textContent=done.size+' / '+guideRoutes()[pick].trace.length+' '+t('reviewed','जाँचे गए')
 return
 }
 if(el.id==='import'){
 const f=el.files[0];if(!f)return;if(f.size>150000)throw Error('File too large')
 loadModel(decode(await f.text()));dialog.close()
 }else if(el.id==='priority'){priority=el.value;alt=0}
 else if(el.id==='service'){loadModel(models[+el.value]);panel=1}
 else if(el.id==='alt')alt=+el.value
 else return
 render();document.getElementById(el.id)?.focus({preventScroll:true})
 }catch(err){error(err)}
})
document.addEventListener('submit',e=>{
 e.preventDefault()
 const form=e.target,f=new FormData(form),get=k=>String(f.get(k)||'').trim(),all=k=>f.getAll(k),values=Object.fromEntries(metrics.map(k=>[k,+get(k)]))
 try{
 if(form.id==='auth')return accountPanel(e.submitter?.value||'signIn',f)
 if(form.id==='planner')return submitPlan(f,e.submitter.value)
 if(form.id==='access'){guest=verify({...guest,...values,has:all('has')});done.clear();stage=1;pick=0;window.scrollTo(0,0)}
 if(form.id==='person'){
 const isNew=form.dataset.new==='true',j=isNew?people.length:idx
 const p=verify({...values,name:get('name'),has:all('has'),failOnce:get('fail')||undefined})
 if(people.some((q,l)=>q.name===p.name&&l!==j))throw Error('Use a unique fictional name')
 people[j]=p;idx=j;alt=0;notice='Scenario applied to both versions.'
 }
 if(form.id==='rule'){
 const x=structuredClone(draft),s=x.steps.find(n=>n.id===form.dataset.id)
 Object.assign(s,values,{title:get('title'),hi:undefined,retry:+get('retry'),all:all('all'),any:all('any'),needs:all('needs'),next:all('next').map(to=>({to,when:get('when-'+to)||undefined,unless:get('unless-'+to)||undefined}))})
 const id='s'+Date.now(),action=e.submitter?.value
 if(action==='add'){x.steps.push(step(id,'New step','नया चरण',5,[],[],{next:s.next}));s.next=[{to:id}]}
 if(action==='duplicate'){
 for(const n of x.steps){const edge=n.next.find(v=>v.to===s.id);if(edge)n.next.push({...edge,to:id})}
 x.steps.push({...s,id,title:('Alternative: '+s.title).slice(0,75)})
 }
 if(action==='remove'){
 if(s.next.length>1||s.next[0]?.when||s.next[0]?.unless)throw Error('Reconnect conditional branches first.')
 x.steps=x.steps.filter(n=>n!==s)
 for(const n of x.steps){n.next=n.next.flatMap(a=>a.to===s.id?s.next.map(e=>({...a,to:e.to})):a);n.needs=n.needs.filter(v=>v!==s.id)}
 }
 change(x)
 }
 dialog.close();render(form.id==='rule'?'step:'+form.dataset.id:form.id==='person'?'who:'+idx:'updated')
 }catch(err){error(err)}
})
startRoutes()

dialog.addEventListener?.('close',clearAccount)
