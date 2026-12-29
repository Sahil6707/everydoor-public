import {keys,type Key,type Step,type Model,type Person} from './domain.ts'
import type {Change} from './engine.ts'
function step(id:string,title:string,hi:string,minutes:number,all:Key[],dest:string[],extra:Partial<Step>={}):Step{
 return {id,title,hi,minutes,all,next:dest.map(to=>({to})),any:[],needs:[],km:0,rupees:0,retry:1,...extra}
}
export const models:Model[]=[
 {schema:1,service:'grant',title:'Campus book grant',start:'form',steps:[
 step('form','Get the grant form','अनुदान फ़ॉर्म लें',8,['net'],['check'],{any:['phone','laptop']}),
 step('check','Match enrolment details','नामांकन विवरण मिलाएँ',5,['record','match'],['print']),
 step('print','Print the application','आवेदन प्रिंट करें',12,['printer'],['desk'],{rupees:20}),
 step('desk','Visit the campus office','कॉलेज कार्यालय जाएँ',65,['travel','office'],['finish'],{rupees:60,km:14,needs:['check']}),
 step('finish','Keep a receipt','रसीद रखें',3,[],[])]},
 {schema:1,service:'nsp',title:'NSP — Find or finish an OTR',start:'status',steps:[
 step('status','Check your OTR status','ओटीआर की स्थिति देखें',5,['phone'],[],{next:[{to:'existing',when:'otr'},{to:'apps',unless:'otr'}]}),
 step('existing','Find your OTR in SMS or Know your OTR','संदेश या Know your OTR में खोजें',5,[],['portal']),
 step('apps','Install Face RD and NSP OTR','Face RD और NSP OTR इंस्टॉल करें',15,['ref','android','net'],['verify']),
 step('verify','Select eKYC with FaceAuth','eKYC with FaceAuth चुनें',10,['match','net'],['portal'],{needs:['apps']}),
 step('portal','Open NSP with your OTR','ओटीआर से पोर्टल खोलें',5,['net'],[])]},
 {schema:1,service:'cbse',title:'CBSE duplicate certificate',start:'choose',steps:[
 step('choose','Open the DADS portal','DADS पोर्टल खोलें',5,['net'],[],{any:['phone','laptop'],next:[{to:'locker',when:'digital'},{to:'request'}]}),
 step('locker','Retrieve a digital copy from DigiLocker','डिजिलॉकर से डिजिटल प्रति लें',8,['record','net'],['save']),
 step('request','Request a printed document online','मुद्रित प्रति का ऑनलाइन आवेदन करें',15,['record','match','pay'],['mail','collect']),
 step('mail','Choose Speed Post and check charges','स्पीड पोस्ट और शुल्क जाँचें',4,['post'],['save'],{rupees:45}),
 step('collect','Bring the acknowledgement to the regional office','पावती लेकर क्षेत्रीय कार्यालय जाएँ',75,['slip','travel','office'],['save'],{rupees:70,km:18}),
 step('save','Save the copy or tracking details','प्रति या ट्रैकिंग विवरण रखें',3,[],[])]},
 {schema:1,service:'books',title:'JNGEC book bank loan',start:'term',steps:[
 step('term','Check the issue window with the library','पुस्तक वितरण की तारीख पूछें',5,['window'],['list']),
 step('list','List up to five requested titles','अधिकतम पाँच पुस्तकों की सूची बनाएँ',10,['record'],['sign']),
 step('sign','Date and sign the declaration','घोषणा पर तारीख और हस्ताक्षर करें',3,['signature'],['issue']),
 step('issue','Confirm allocation and collect books','आवंटन की पुष्टि कर पुस्तकें लें',20,['stock','travel','office'],['return'],{km:4,needs:['sign']}),
 step('return','Return books within a week of exams ending','परीक्षाएँ खत्म होने के एक सप्ताह में पुस्तकें लौटाएँ',20,['travel','office'],[],{km:4,needs:['issue']})]}
]
export function person(name:string,lacks:Key[]=[],minutes=120,rupees=120,km=24):Person{
 return {name,has:keys.filter(k=>!lacks.includes(k)),minutes,rupees,km}
}
export const suite=[person('Asha'),person('Kabir',['printer','android']),person('Meera',['travel','digital','post'],45,100,0),person('Dev',['office','otr','printer'],60,30,5)]
export const changes:Change[]=[
 {label:'Accept a digital copy',apply(m){
 const n=m.steps.find(s=>s.id==='print')!
 n.title='Prepare a paper or digital copy';n.hi='कागज़ी या डिजिटल प्रति बनाएँ';n.all=[];n.any=['phone','printer','laptop'];n.rupees=0;n.minutes=4
 }},
 {label:'Add remote submission',apply(m){
 m.steps.find(s=>s.id==='print')!.next.push({to:'send',when:'net'})
 m.steps.splice(-1,0,step('send','Submit online','ऑनलाइन जमा करें',7,['net'],['finish'],{any:['phone','laptop'],needs:['check']}))
 }}
]
