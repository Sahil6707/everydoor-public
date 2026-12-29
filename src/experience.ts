// Public navigation stores route and scroll position only. Guide answers stay in memory.
const destinations=['home','guide','lab','method']
const browserRoutes=typeof history!=='undefined'&&typeof location!=='undefined'
let entry=0
const positions=new Map<number,number>()
function visitPage(next){
 if(!browserRoutes||next===page)return
 if(page==='guide'&&stage===0&&service>=0){
  const form=document.getElementById('access')
  if(form?.checkValidity()){
   const f=new FormData(form)
   guest=verify({...guest,has:f.getAll('has'),...Object.fromEntries(metrics.map(k=>[k,Number(f.get(k))]))})
  }
 }
 positions.set(entry,window.scrollY)
 history.pushState({entry:++entry},'', '#'+next)
}
function restorePage(){
 const route=location.hash.slice(1)
 page=destinations.includes(route)?route:'home'
 if(dialog.open)dialog.close()
 entry=history.state?.entry||0
 render()
 $('#main').focus({preventScroll:true})
 window.scrollTo(0,positions.get(entry)||0)
}
function startRoutes(){
 if(!browserRoutes)return render()
 history.scrollRestoration='manual'
 history.replaceState({entry},'',destinations.includes(location.hash.slice(1))?location.href:location.href.split('#')[0])
 window.addEventListener('popstate',restorePage)
 window.addEventListener('scroll',()=>positions.set(entry,window.scrollY),{passive:true})
 if(location.hash)restorePage()
 else render()
}

function emblem(id){
 const paths=[
 'M5 9h18l4 4h15v26H5zM5 17h37M14 23h19M14 29h11',
 'M12 34a10 10 0 1 1 9-17l18-9 3 6-4 3-1 5-6-1-7 4q0 10-12 9zm0-11v3',
 'M9 5h21l9 9v28H9zM29 5v11h10M15 16h7M15 23h16M15 30h12M15 36h8',
 'M4 11q10-4 20 2 10-6 20-2v27q-12-4-20 2-8-6-20-2zM24 13v27M10 18l8 1m-8 6 8 1m12-7 8-1m-8 8 8-1'
 ]
 return `<svg aria-hidden="true" viewBox="0 0 48 48" width="40" height="40"><path d="${paths[id]}" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round" fill="none"/></svg>`
}
function libraryScene(){
 return `<svg class="libraryScene" aria-hidden="true" viewBox="0 0 480 350">
 <defs><clipPath id="arch"><path d="M72 308V174a160 160 0 0 1 320 0v134z"/></clipPath></defs>
 <g clip-path="url(#arch)"><path fill="#f6dfad" d="M0 0h480v350H0z"/><circle cx="288" cy="122" r="68" fill="#efab38"/>
 <path fill="#fdf4d8" d="M28 120l76-7q18-30 44-23 23-38 60-5l66 9-78 8 19 7-125 14Z"/>
 <path fill="#cc8b53" d="M0 175l106-45 49 22 58-8 47 24 40-10 105-56 85 42v170H0z"/>
 <path fill="#79926a" d="M0 198l111-44 60 22 62-2 70 8 99-32 66 27v135H0Z"/>
 <path fill="#285b46" d="M0 163Q190 258 480 134v180H0Z"/>
 <g fill="#134437"><path d="M110 213q-28 0-4-114 29 112 4 114m41 10q-22-4-5-88 21 85 5 88m212-26q-30-8-2-116 25 106 2 116"/></g>
 <path d="M185 212V151l64-45 63 45v61" fill="#ffe7a6"/><path fill="#b34922" d="M165 154l84-58 83 58h-17l-66-45-67 45Z"/><circle cx="249" cy="133" r="10" fill="#905026"/>
 <path fill="#184632" d="M198 204v-32a10 10 0 0 1 20 0v32zm35 0v-30a16 16 0 0 1 32 0v30zm46 0v-32a10 10 0 0 1 20 0v32z"/>
 <path fill="#123f35" d="M52 201q105-22 202 4t162-17v130H52Z"/></g>
 <path d="M29 308h414" stroke="#143c31" stroke-width="3"/>
 <path fill="#bd5129" d="M70 258h249v49H70a24 24 0 0 1 0-49"/>
 <path fill="#ffedbd" d="M79 265h232v35H79q-19-17 0-35"/>
 <path fill="#173e33" d="M172 284l34-1v48l-18-11-16 11z"/>
 <path fill="#e9a734" d="M257 203h154a28 28 0 0 1 0 56H257z"/>
 <path d="M265 211h136q22 16 0 40H265z" fill="#fff4d6"/>
 <path stroke="#b3794b" stroke-width="2" d="M278 220h120m-70 8h78m-119 11h98M112 276h134m-35 11h92"/>
 <g transform="rotate(-11 140 240)"><path fill="#fffef2" stroke="#154337" stroke-width="4" d="M80 169h147v96H80z"/><path fill="#e4a13c" d="M95 185h27v25H95z"/><path stroke="#225346" stroke-width="4" d="M135 190h68m-68 12h43m-83 24h108m-108 13h70"/></g>
 <g transform="rotate(37 346 246)"><path fill="#d7622f" d="M339 125h15v154h-15z"/><path fill="#f3b742" d="M339 143h8v134h-8z"/><path fill="#174739" d="M339 279h15l-8 24Z"/></g></svg>`
}
function catalogue(){
 return `<div class="catalogue"><div><h1>${t('What are you<br>applying for?', 'आप किसके लिए<br>आवेदन कर रहे हैं?')}</h1>
 <p>${t('Practise the steps and take a checklist with you. No account, uploads or personal details needed.', 'आवेदन का अभ्यास करें और अपनी सूची साथ रखें। खाते, अपलोड या निजी जानकारी की ज़रूरत नहीं है।')}</p>${libraryScene()}</div>
 <div class="directory"><h2>${t('Choose a rehearsal','अभ्यास चुनें')}</h2>${models.map((m,i)=>btn('choose:'+i,emblem(i)+'<span>'+title(i)+'<small>'+(i?sources[i][0]:t('Fictional rehearsal · Start here','काल्पनिक अभ्यास · यहाँ शुरू करें'))+'</small></span>'+arrow,'wide')).join('')}
 <p>${t('A rehearsal is for preparation only. Confirm current rules with the issuer before applying.', 'यह केवल अभ्यास है। आवेदन से पहले संस्था से वर्तमान नियम पूछें।')}</p></div></div>`
}
function rail(i){
 const steps=t(['Resources','Record check','Routes','Checklist'],['संसाधन','विवरण जाँच','रास्ते','सूची'])
 return `<aside class="rail">${btn('back',t('Back','पीछे'),'plain')}<h1>${title(i)}</h1>
 <ol>${steps.map((step,j)=>`<li ${stage===j?'aria-current="step"':''} class="${j<stage?'past':''}"><b>${j<stage?'✓':j+1}</b>${step}</li>`).join('')}</ol>
 ${evidence(i)}</aside>`
}

let illustrationFixed=false
function principle(){
 const r=simulate(illustrationFixed?winner:models[0],suite[1])[0]
 const stop=r.trace.findIndex(e=>e.issues.length)
 return `<div class="caseStudy"><div>${portrait(1)}<h2>${t('Kabir has a phone. He needs a printer.', 'कबीर के पास फ़ोन है। उन्हें प्रिंटर चाहिए।')}</h2>
 <p>${t('He qualifies for a fictional book grant. He can download the form, but the office wants a printout.', 'वे काल्पनिक पुस्तक अनुदान के पात्र हैं। वे फ़ॉर्म डाउनलोड कर सकते हैं, लेकिन कार्यालय को प्रिंट चाहिए।')}</p>
 ${btn('example',illustrationFixed?t('Restore original','मूल नियम दिखाएँ'):t('Allow digital filing','डिजिटल आवेदन आज़माएँ'),'solid','aria-pressed="'+illustrationFixed+'"')}</div>
 <div role="status"><ol>${r.trace.map(({step},i)=>`<li class="${i===stop?'bad':stop>=0&&i>stop?'beyond':''}"><b>${i===stop?'×':stop>=0&&i>stop?'·':'✓'}</b>${stepTitle(step)}</li>`).join('')}</ol>
 <strong>${r.ok?t('Can apply online. Enrolment is still checked.','ऑनलाइन आवेदन संभव है। नामांकन की जाँच बनी रहती है।'):t('Blocked at printing. Later steps are projections.', 'प्रिंट पर रुकावट। अगले चरण केवल अनुमान हैं।')}</strong></div></div>`
}
function method(){
 const copy=t([
 ['Map the rules','Each step has requirements and an estimated time, cost and distance. A condition can open a different route. Each service lists its source and assumptions below.'],
 ['Follow a person','EveryDoor checks the fictional applicant’s resources and running totals at each step. It shows the first barrier and projects the rest. Routes with fewer distinct barriers come first, then your chosen priority.'],
 ['Change one thing','Run the same people through both versions. A regression means someone who could finish now cannot. The grant presets protect the enrolment check and receipt. Digital filing still needs a connection and staff review.']
 ],[
 ['नियमों का नक्शा','हर चरण में संसाधन, अनुमानित समय, खर्च और दूरी हैं। शर्तों से रास्ता बदल सकता है। स्रोत और सीमाएँ नीचे देखें।'],
 ['किसी के साथ चलें','हर चरण में उपलब्ध साधन और कुल खर्च, दूरी और समय की जाँच होती है। पहली रुकावट के बाद के चरण अनुमान हैं। पहले कम बाधाएँ, फिर चुनी हुई प्राथमिकता के अनुसार रास्ते मिलते हैं।'],
 ['एक नियम बदलें','दोनों प्रक्रियाओं में उन्हीं लोगों की तुलना करें। जो पहले पूरा कर सकता था वह अब रुक जाए तो यह नुकसान है। अनुदान में नामांकन की जाँच और रसीद सुरक्षित हैं। ऑनलाइन आवेदन में इंटरनेट और कर्मचारी चाहिए।']
 ])
 return `<h1>${t('What stands between eligibility <br>and access?', 'पात्रता और पहुँच के बीच क्या है?')}</h1>
 <div id="example">${principle()}</div>
 <div class="principles">${copy.map(([h,p],i)=>`<section>${emblem([2,0,3][i])}<h2>${h}</h2><p>${p}</p></section>`).join('')}</div>
 <div class="boundaries"><h2>${t('What a model can tell us','मॉडल की सीमाएँ')}</h2><div><p>${t('A clear route means the example fits the given limits. It cannot predict approval, decide eligibility or measure real-world impact. Time, travel and expenses include every step, even those beyond a barrier.', 'रास्ता खुला होने का अर्थ केवल इतना है कि उदाहरण तय सीमाओं में है। इससे पात्रता, स्वीकृति या वास्तविक प्रभाव तय नहीं होता। अनुमान में रुकावट के बाद के चरण भी शामिल हैं।')}</p>
 <p>${t('Guide answers stay in this tab. In the guest Lab, saved versions stay in this browser. Anyone using the same browser profile may see them. Use fictional data only. Lab is in English.', 'गाइड के उत्तर इस टैब में रहते हैं। अतिथि लैब के सेव किए गए संस्करण इसी ब्राउज़र में रहते हैं और इसी प्रोफ़ाइल के दूसरे लोग उन्हें देख सकते हैं। केवल काल्पनिक डेटा इस्तेमाल करें। लैब अंग्रेज़ी में है।')}</p>
 ${btn('explore',t('Explore the Lab','लैब खोलें')+arrow,'action solid')}</div></div>
 <section class="references"><h2>${t('Sources & assumptions','स्रोत और सीमाएँ')}</h2>${models.map((m,i)=>evidence(i).replace(/<summary>.*?<\/summary>/,'<summary>'+title(i)+'</summary>')).join('')}</section>`
}
