// Homepage only. The selected proposal is also the model opened by Inspect in Lab.
const globe='<svg aria-hidden="true" viewBox="0 0 24 24" width="18" height="18" stroke="currentColor" stroke-width="1.6" fill="none"><circle cx="12" cy="12" r="10"/><ellipse cx="12" cy="12" rx="4" ry="10"/><path d="M2 12H22"/></svg>'
const arrow='<svg aria-hidden="true" class="shaft" viewBox="0 0 24 24" width="21" height="21" stroke="currentColor" stroke-width="1.8" fill="none"><path d="M2 12h19m-8-8 8 8-8 8"/></svg>'
const studentName=i=>t(suite[i].name,['आशा','कबीर','मीरा','देव'][i])

function portrait(i){
 const [paper,skin,shirt]=[
  ['#ecd2a3','#b86b3e','#236755'],['#b5d3cb','#915131','#a53722'],
  ['#f3c2a1','#c27442','#edac30'],['#c1cbdc','#a46241','#235370']
 ][i]
 const hair=[
 'M15 83Q9 52 21 29Q22 7 49 8Q80 6 81 39L86 87Z',
 'M26 53Q20 48 22 39Q9 33 19 23Q17 11 33 14Q39 2 51 9Q67 1 72 16Q89 19 78 35L74 53Z',
 'M24 53Q5 65 8 82L32 84L39 53Q25 7 18 23Q7 33 19 44ZM25 46Q11 14 49 10Q80 8 76 49Z',
 'M23 52L19 28Q16 19 26 18L20 9Q35 16 48 8Q68 2 72 19Q88 22 75 51Z'
 ][i]
 return `<svg class="portrait" aria-hidden="true" viewBox="0 0 100 100">
  <path fill="${paper}" d="M0 0h100v100H0z"/><path fill="#182f2c" d="${hair}"/>
  <path fill="${shirt}" d="M4 105Q10 76 41 72h18q34 3 37 33z"/>
  <path fill="${skin}" d="M40 56h20v21q-10 15-20 0Z"/>
  <path fill="#693321" opacity=".55" d="M40 61h20v8L40 76Z"/>
  <g fill="${skin}"><circle cx="28" cy="47" r="6"/><circle cx="72" cy="47" r="6"/>
   <path d="M27 37Q${i===0?'47 32 46 17Q55 34 73 34':i===2?'41 36 60 20L73 36':'29 27 43 27Q62 30 70 22L73 37'}Q74 68 50 69Q26 68 27 37Z"/></g>
  <path fill="none" stroke="#432e22" stroke-linecap="round" stroke-width="2" d="M34 39q4-3 9-1m14 0q6-2 10 1M39 44v2m22-2v2M46 58q5 4 10-1"/>
  <path fill="none" stroke="#76351e" d="M51 44l-3 8h5"/>
  ${i%2?'<path fill="#f2e1bd" d="M38 70l12 12 12-12 5 4-9 16-8-7-8 7-9-15Z"/>':'<circle fill="#ffdc64" cx="25" cy="53" r="3"/><circle fill="#ffdc64" cx="75" cy="53" r="3"/>'}
  ${i===0||i===3?'<g stroke="#132e2d" stroke-width="2" fill="none"><circle cx="39" cy="45" r="9"/><circle cx="61" cy="45" r="9"/><path d="M48 43h4m-22 0-5-1m45 1 5-1"/></g>':''}
  ${i===2?'<path fill="#c74722" d="M28 75q24 9 39-3l7 8q-21 21-51 4Z"/><path fill="#11372d" d="M17 83l7-4 10 21h-8zm62-3 6 5-6 15h-7z"/>':''}
 </svg>`
}

function originalPath(){
 const r=simulate(models[0],suite[lead])[0]
 const stop=r.trace.findIndex(e=>e.issues.length)
 const visit=models[0].steps.find(s=>s.id==='desk')!
 const detail=[
  t('The printout and the trip fit within her time and budget. She can submit the form and keep a receipt.','प्रिंट और यात्रा उनके समय और बजट के अंदर हैं। वे फ़ॉर्म जमा करके रसीद ले सकती हैं।'),
  t('The form is on his phone. The office only accepts it on paper.','फ़ॉर्म उनके फ़ोन पर है। कार्यालय केवल कागज़ की प्रति स्वीकार करता है।'),
  t('She can print the form. The office visit alone takes '+visit.minutes+' minutes and requires a '+visit.km+' km trip.','वे प्रिंट ले सकती हैं। सिर्फ़ कार्यालय जाने के लिए '+visit.minutes+' मिनट और '+visit.km+' किमी की यात्रा चाहिए।'),
  t('The printer is his first hurdle. Even with a printout, the office visit is out of reach.','पहली बाधा प्रिंटर है। प्रिंट मिल भी जाए तो कार्यालय जाना संभव नहीं है।')
 ]
 return `<div class="vignette"><h3>${t(...stories[lead])}</h3><p>${detail[lead]}</p></div>
 <ol class="steps">${r.trace.map(({step},j)=>{
  const blocked=stop===j,later=stop>=0&&j>stop
  const status=blocked?t('Stops here','यहाँ रुके'):later?t('Not reached','यहाँ तक नहीं पहुँचे'):t('Passed','पूरा')
  return `<li style="--i:${j}" class="${blocked?'blocked':later?'pending':''}"><span aria-hidden="true">${blocked?'×':later?j+1:'✓'}</span>${stepTitle(step)}<small class="${blocked?'bad':'assist'}">${status}</small></li>`
 }).join('')}</ol>`
}

// The track ends at the first failed requirement. When comparing routes,
// start the animation at the previous stop rather than replaying from zero.
function reach(route){
 const index=route.trace.findIndex(entry=>entry.issues.length)
 return index<0?100:(index+1)*100/route.trace.length
}
function board(previous=null){
 const selected=fixed?winner:models[0]
 const rows=compare(models[0],selected,suite)
 const passed=key=>rows.filter(r=>r[key].ok).length
 const total=suite.length
 return `<div class="score">
  <h3 class="count">${fixed?`<span class="initial">${passed('before')}</span><span class="assist">${t(' before, now ',' पहले, अब ')}</span> → `:''}${passed('after')}${t(' of '+total+' can apply', ' / '+total+' आवेदन कर सकते हैं')}</h3>
  ${rows.map(({after:r},i)=>{
   const stop=r.trace.findIndex(e=>e.issues.length)
   const start=previous?reach(simulate(previous,suite[i])[0]):0
   const result=r.ok?t('Can submit','जमा कर सकते हैं'):r.trace[stop].step.id==='print'?t('No printer','प्रिंटर नहीं है'):t('Can’t reach office','कार्यालय जाना संभव नहीं')
   return `<div class="lane" style="--i:${i};--from:${start}%;--reach:${reach(r)}%" data-finish="${r.ok}">
    ${portrait(i)}<b>${studentName(i)}</b><span class="track" aria-hidden="true"><i>${r.ok?'✓':'×'}</i></span><span>${result}</span></div>`
  }).join('')}
  <div id="projection">${projection(rows[lead])}</div>
 </div>`
}

function projection(row){
 const {before,after}=row
 return `<p>${studentName(lead)+t(' · Projected full route',' · पूरे रास्ते का अनुमान')}<br><b>${fixed?`<s>${cost(before.cost)}</s> → `:''}${cost(after.cost)}</b></p>
 <details><summary>${t('See '+studentName(lead)+'’s steps',studentName(lead)+' के चरण देखें')}</summary>
 <ol>${after.trace.map(({step},i)=>{
  const original=before.trace[i]?.step
  const changed=original&&original.title!==step.title
  return `<li>${changed?`<s>${stepTitle(original)}</s> → `:''}${stepTitle(step)} · ${step.minutes+t(' min',' मिनट')}</li>`
 }).join('')}</ol>
 <small>${t('Includes steps beyond any barrier.','रुकावट के बाद के चरण भी शामिल हैं।')}</small></details>`
}

function comparison(){
 return `<div class="wrap experiment">
 <div><h2>${t('What if the form could travel instead?', 'अगर फ़ॉर्म ख़ुद पहुँच जाए तो?')}</h2>
 <p>${t('Accept a digital copy and let students submit online. Keep the enrolment check and the receipt. Everyone’s eligibility stays the same.', 'डिजिटल प्रति और ऑनलाइन आवेदन स्वीकार करें। नामांकन की जाँच और रसीद बरकरार रहें। किसी की पात्रता नहीं बदलती।')}</p>
 ${btn('reveal',actionText(),'switch action')}
 </div>
 <div class="results">
 <div class="choice">${sel('original',t('Original','मूल प्रक्रिया'),!fixed)}${sel('fixed',t('Redesigned','बदली प्रक्रिया'),fixed)}</div>
 <div role="status" aria-atomic="true" id="outcome">${board()}</div></div>
 <div class="aside"><p>${t('Online filing needs internet access and staff who can review digital records. The campus desk stays open. These results describe four fictional students, not real approval rates.', 'ऑनलाइन आवेदन के लिए इंटरनेट और डिजिटल दस्तावेज़ जाँचने वाले कर्मचारी चाहिए। कार्यालय का विकल्प भी रहेगा। ये चार काल्पनिक विद्यार्थियों के परिणाम हैं, वास्तविक स्वीकृति दर नहीं।')}</p>
 ${btn('inspect',t('Inspect in Lab','लैब में जाँचें')+arrow,'textLink action')}</div></div>`
}
function actionText(){
 return (fixed?t('Undo both changes','दोनों बदलाव हटाएँ'):t('Try both changes','दोनों बदलाव आज़माएँ'))+arrow
}
function doorway(i){
 const icon=i?'<path d="M-50 38Q-48-6 0-2T50-47M-50 38Q-5 38 0-2T-21-47" stroke="#103f35" stroke-width="5" fill="none"/><circle cx="-50" cy="38" r="11" fill="#103f35"/><circle cx="-21" cy="-47" r="11" fill="#b64823"/><circle cx="50" cy="-47" r="15" fill="#faf8f0" stroke="#103f35" stroke-width="4"/><path d="M42-47l6 5 10-11" fill="none" stroke="#103f35" stroke-width="4"/>':
 '<g transform="rotate(-12)"><path fill="#1e5744" d="M-56-55H34V72H-56Z"/><path fill="#fff9e6" stroke="#103f35" stroke-width="2" d="M-44-66H49V60H-44Z"/><path stroke="#c54c29" stroke-width="4" fill="none" d="M-30-25l6 6 12-16M-30 9l6 6L-12-1M-30 38l6 6 12-16"/><path stroke="#386252" stroke-width="4" d="M-4-25h36M-4 7h36M-4 36h29"/><path fill="#e3a53e" d="M-17-73h40v15h-40z"/></g>'
 return `<svg viewBox="-90 -90 180 180" aria-hidden="true"><path d="M-82 79V0a82 82 0 0 1 164 0v79Z" fill="${i?'#b7cebb':'#f6ca74'}"/>${icon}</svg>`
}
function home(){
 return `<section class="opening">${crossing}
 <div class="wrap"><h1>${t('All four qualify.<br>Who gets through?', 'चारों पात्र हैं।<br>आवेदन कौन कर पाएगा?')}</h1>
 <p>${t('Four students, one book grant. Follow their paths and see how a simple form can stand in the way.', 'चार विद्यार्थी, एक पुस्तक अनुदान। देखिए कैसे एक साधारण सा फ़ॉर्म भी उनके रास्ते में आ सकता है।')}</p>
 ${btn('begin',t('Follow their paths','उनके साथ चलें')+arrow,'solid action down')}</div></section>
 <section id="students" class="wrap chapter" aria-labelledby="meet">
 <h2 id="meet" tabindex="-1">${t('Same grant, different journeys.', 'अनुदान एक, रास्ते अलग।')}</h2>
 <p>${t('This fictional grant requires a printed form, delivered in person. Choose a student to follow the original process.', 'इस काल्पनिक अनुदान के लिए प्रिंट किया हुआ फ़ॉर्म ख़ुद जमा करना होता है। मूल प्रक्रिया देखने के लिए विद्यार्थी चुनें।')}</p>
 <div class="portraits">${suite.map((_,i)=>btn('story:'+i,portrait(i)+studentName(i),'student','aria-pressed="'+(i===lead)+'"')).join('')}</div>
 <div id="journey" aria-live="polite" aria-atomic="true">${originalPath()}</div>
 ${btn('jump',t('Change the process','प्रक्रिया बदलें')+arrow,'action down solid')}
 </section>
 <section id="demo">${comparison()}</section>
 <section class="wrap destinations"><h2>${t('Where do you want to start?', 'आप कहाँ से शुरू करेंगे?')}</h2>
 <div><article>${doorway(0)}<div><h3>${t('Prepare with Guide','गाइड से तैयारी करें')}</h3><p>${t('Practise an application and take away a checklist of what you’ll need.', 'आवेदन का अभ्यास करें और ज़रूरी चीज़ों की सूची साथ ले जाएँ।')}</p>${btn('guide',t('Open Guide','गाइड खोलें')+arrow,'action solid')}</div></article>
 <article>${doorway(1)}<div><h3>${t('Experiment in Lab','लैब में प्रयोग करें')}</h3><p>${t('Edit a process, test other routes and compare who can finish each one.', 'प्रक्रिया बदलें, दूसरे रास्ते आज़माएँ और परिणामों की तुलना करें। लैब अंग्रेज़ी में है।')}</p>${btn('lab',t('Open Lab','लैब खोलें')+arrow,'action outline')}</div></article></div>
 </section>`
}
function closing(){
 return `<div class="closing spread"><strong>${t('Change the process, not the people.', 'प्रक्रिया बदलें, लोगों को नहीं।')}</strong>${btn('top',t('Back to top','ऊपर जाएँ')+arrow,'action up textLink')}</div>`
}

// Keep the surrounding page and keyboard focus intact when a single route changes.
function storyAction(action,index){
 if(['begin','jump','top'].includes(action)){
  const target=$(action==='begin'?'#meet':action==='jump'?'#demo h2':'h1')
  target.tabIndex=-1
  target.focus({preventScroll:true})
  const behavior=window.matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'
  if(action==='top')window.scrollTo({top:0,behavior})
  else if(action==='jump')$('#demo').scrollIntoView({behavior,block:'start'})
  else target.scrollIntoView({behavior,block:'start'})
  return true
 }
 if(action==='story'){
  lead=index
  const portraits=root.querySelectorAll('.student')
  if(!portraits.length)return false
  portraits.forEach((el,i)=>el.setAttribute('aria-pressed',String(i===lead)))
  $('#journey').innerHTML=originalPath()
  $('.steps').classList.add('entered')
  const [row]=compare(models[0],fixed?winner:models[0],[suite[lead]])
  $('#projection').innerHTML=projection(row)
  return true
 }
 if(['reveal','fixed','original'].includes(action)){
  const previous=fixed?winner:models[0]
  fixed=action==='reveal'?!fixed:action==='fixed'
  const choices=root.querySelectorAll('.choice button')
  if(!choices.length)return false
  $('.switch').innerHTML=actionText()
  choices.forEach(el=>el.setAttribute('aria-pressed',String((el.dataset.do==='fixed')===fixed)))
  if(previous!==(fixed?winner:models[0])){
   const open=$('#projection details').open
   $('#outcome').innerHTML=board(previous)
   $('#projection details').open=open
  }
  if(action==='reveal'&&window.matchMedia('(max-width:760px)').matches){
   const behavior=window.matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'
   if($('#outcome').getBoundingClientRect().bottom>window.innerHeight)$('.switch').scrollIntoView({block:'start',behavior})
  }
  return true
 }
 return false
}

let chapterObserver
function watchStory(){
 chapterObserver?.disconnect()
 if(page!=='home'||!window.IntersectionObserver||window.matchMedia('(prefers-reduced-motion: reduce)').matches)return
 chapterObserver=new IntersectionObserver(entries=>{
  for(const entry of entries)if(entry.isIntersecting){
   entry.target.classList.add('entered')
   chapterObserver.unobserve(entry.target)
  }
 },{threshold:.12})
 root.querySelectorAll('.portraits,.steps,.results,.destinations').forEach(el=>chapterObserver.observe(el))
}
