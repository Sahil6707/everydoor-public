let panel=0,toolsOpen=false,plans=[],planRows=[],locked=[],objective='fewest'
const panelIds=['group','workflow','trace','results']
function showPanel(i){
 panel=i
 render()
 const el=document.getElementById(panelIds[i])
 el?.focus({preventScroll:true})
 el?.scrollIntoView({block:'start'})
}
function planForm(){
 const targets=draft.steps.flatMap(s=>metrics.filter(k=>s[k]>0).map(k=>({key:s.id+':'+k,text:s.title+' · '+label(k)+' ('+s[k]+')'})))
 if(!targets.length)throw Error('This workflow has no positive costs to reduce.')
 showModal('Design a policy test',`<p>Hypothetical edits to the current draft. All evidence, route conditions and checks stay mandatory where required. Lock steps that cannot change. Propose up to six lower time, cost or travel estimates. Every combination is tested against your group, including the unchanged draft. This is a simulation.</p>
 <form id="planner"><fieldset><legend>Protect entire steps from edits</legend>
 ${draft.steps.map(s=>`<label><input type="checkbox" name="lock" value="${s.id}" ${locked.includes(s.id)?'checked':''}> ${esc(s.title)}</label>`).join('')}</fieldset>
 ${planRows.map((r,i)=>`<fieldset><legend>Change ${i+1}</legend><label>Measure (current value)<select name="field">${opts(targets.map(t=>t.key),r.key,k=>targets.find(t=>t.key===k).text)}</select></label>
 <label>Proposed value<input name="amount" type="number" required min="0" max="99999" value="${esc(r.amount)}"></label>
 <label>Trade-off<input name="trade" required maxlength="100" placeholder="What resources or effort would this require?" value="${esc(r.trade)}"></label>
 <button value="drop:${i}" formnovalidate>Remove change ${i+1}</button></fieldset>`).join('')}
 <label>After completions and barriers, prefer<select name="goal">${opts(['fewest','burden'],objective,x=>x==='fewest'?'Fewest edits':'Lowest total '+label(priority))}</select></label>
 <div class="row"><button value="run" class="solid" ${planRows.length?'':'disabled'}>Rank combinations</button><button value="more" formnovalidate ${planRows.length>=6?'disabled':''}>Add change</button></div></form>`)
}
function submitPlan(f,action){
 locked=f.getAll('lock');objective=f.get('goal')
 planRows=f.getAll('field').map((key,i)=>({key,amount:f.getAll('amount')[i],trade:f.getAll('trade')[i]}))
 if(action==='more'){planRows.push({key:'',amount:'',trade:''});return planForm()}
 if(action.startsWith('drop:')){planRows.splice(+action.split(':')[1],1);return planForm()}
 const offers=planRows.map(row=>{
  const [step,metric]=row.key.split(':')
  return {step,metric,value:Number(row.amount),trade:row.trade}
 })
 plans=searchPlans(draft,people,offers,locked,priority,objective)
 const original=plans.find(p=>p.mask===0),best=plans[0]
 showModal('Ranked proposals',`<div class="ranked"><b>${original.passes} → ${best.passes} of ${people.length} can finish</b><br>${original.blocks} → ${best.blocks} barriers · ${best.selected.length} edits</div><p>${plans.length} combinations, including the unedited draft. Most completions first, then fewest barriers, then ${objective==='fewest'?'fewest edits, then total burden':'lowest total burden, then fewest edits'}. Totals include projected steps. Select a result to apply it.</p>${btn('revise','Edit candidates')}${plans.map((p,i)=>btn('applyPlan:'+i,
 (i?'':'Best fit · ')+p.passes+' of '+people.length+' finish · '+p.blocks+' barriers<small>'+p.burden+' '+label(priority)+' across the group</small>'+
 (p.selected.map(o=>{const s=draft.steps.find(s=>s.id===o.step);return '<small>'+esc(s.title)+' / '+label(o.metric)+' '+s[o.metric]+' → '+o.value+' · '+esc(o.trade)+'</small>'}).join('')||'Unedited draft'),'wide')).join('')}`)
}

// Account actions are explicit. Guest data is never uploaded during sign-in.
let backend,accountEpoch=0,accountSubject='',remoteEntries=[]
function clearAccount(){
 accountEpoch++;accountSubject='';remoteEntries=[]
}
function accountPanel(action='open',fields=null,index=-1){
 const subject=accountSubject,epoch=++accountEpoch
 const message=(title,body)=>{if(epoch===accountEpoch)showModal(title,body)}
 if(!window.edConnect)return message('Guest workspace','<p>This guest edition works without an account. Guide answers stay in memory. Use Tools to save Lab work in this browser or export a file. No cloud sync is active.</p>')
 if(!navigator.onLine){clearAccount();return showModal('You are offline','<p>Your session cannot be checked. Continue as a guest and retry when online.</p>'+btn('account','Retry'))}
 const entry=remoteEntries[index]
 remoteEntries=[];accountSubject=''
 message('Account','<p role="status">Checking your session…</p>')
 const run=async()=>{
  backend??=window.edConnect()
  if(action==='logout'){
   await backend.signOut()
   people=structuredClone(suite);idx=0;priority='minutes';panel=0
   loadModel(models[0]);plans=[];planRows=[];locked=[]
   notice='Signed out. Workspace reset.';render()
  }
  if(fields)await backend[action](fields.get('email').trim(),fields.get('password'))
  const session=await backend.current()
  if(epoch!==accountEpoch)return
  if(!session)return message('Designer account',`<p>${action==='register'?'Check your inbox for a verification link if required.':'Sign in to save across devices. Guest versions stay on this device.'}</p>
  <form id="auth"><label>Email<input type="email" name="email" autocomplete="username" required></label><label>Password<input type="password" name="password" autocomplete="current-password" required></label>
  <div class="row"><button value="signIn" class="solid">Sign in</button><button value="register">Create account</button></div></form>`)
  if(subject&&subject!==session.subject)throw Error('Changed session')
  if(action==='retrieve'){
   if(!entry)throw Error('Missing entry')
   loadModel(entry.model)
   if(entry.people){people=entry.people;base=entry.baseline;priority=entry.priority;idx=0}
   notice='Account version restored. Results recalculated.'
   dialog.close();render('account');return
  }
  const saving=action==='cloudModel'||action==='cloudPair'
  if(saving)await backend.store(subject,{model:draft,date:new Date().toISOString(),...(action==='cloudPair'?{people,baseline:base,priority}:{})})
  if(epoch!==accountEpoch)return
  const entries=action==='remoteList'?await backend.recent(session.subject):[]
  if(epoch!==accountEpoch)return
  accountSubject=session.subject;remoteEntries=entries
  message('Designer account',`<p role="status">${saving?'Saved to your account.':'Signed in.'}</p><p>Save a workflow alone or include both versions and your fictional group. Never enter real names. Guide answers stay private.</p>
  <div class="row">${btn('cloudModel','Save workflow')}${btn('cloudPair','Save with group')}${btn('remoteList','Account history','solid')}${btn('logout','Sign out and reset draft')}</div>
  ${action==='remoteList'?'<p>Latest 40 saves. Selecting a version replaces the current draft.</p>'+ (entries.map((v,j)=>btn('retrieve:'+j,esc(v.model.title)+'<small>'+(v.people?'Comparison':'Workflow')+' · '+esc(new Date(v.date).toLocaleString())+'</small>','wide')).join('')||'No account versions yet.') :''}`)
 }
 const timer=setTimeout(()=>{if(epoch===accountEpoch){clearAccount();showModal('Request timed out','<p>Check history before retrying any save. Your local draft is unchanged.</p>'+btn('account','Retry'))}},12000)
 run().catch(()=>message('Account unavailable','<p>Check your connection and sign-in details. An operation may be incomplete. Check account history before retrying. You can still use the guest workspace.</p>'+btn('account','Retry')+btn('logout','Sign out and reset draft'))).finally(()=>clearTimeout(timer))
}
