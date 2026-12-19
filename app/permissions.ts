import {seed,type State,type Row} from "./data"
function same(a:unknown,b:unknown){const order=(_:string,v:any)=>v&&typeof v==="object"&&!Array.isArray(v)?Object.fromEntries(Object.entries(v).sort(([a],[b])=>a.localeCompare(b))):v;return JSON.stringify(a,order)===JSON.stringify(b,order)}
export function projectView(state:State,role:string):State{
 if(role==="admin")return state
 if(role==="client")return {...seed(),inquiries:state.inquiries,projects:state.projects.filter(p=>/^p[123]$/.test(p.id)),payments:[],submissions:[]}
 return {...state,assessments:state.assessments.map(({token,score,answers,...entry})=>({...entry,status:entry.status||"Submitted"})),inquiries:[],projects:state.projects.map(({client,...project})=>project),payments:state.payments.filter(p=>!p.status.startsWith("Sample"))}
}
export function change(old:State,next:State,role:string,email:string){
 if(role==="admin")return next
 const prior=projectView(old,role)
 const diff=(Object.keys(prior) as (keyof State)[]).filter(k=>!same(prior[k],next[k]))
 if(diff.length!==1)return null
 const key=diff[0]
 if(role==="client"&&key!=="inquiries"||role==="contributor"&&key==="inquiries")return null
 if(key==="profile"){
 const p=next.profile
 if(p.email!==email||!p.name.trim()||!p.experience.trim()||!p.expertise.trim()||p.status!=="Pending review")return null
 return {...old,profile:{name:p.name,email:p.email,expertise:p.expertise,experience:p.experience,status:p.status,resume:old.profile.resume}}
 }
 if(role==="contributor"&&!old.profile.name)return null
 const [item,...rest]=next[key]
 if(!item||!same(rest,prior[key])||rest.some(x=>x.id===item.id))return null
 function append(row:Row){return {...old,[key]:[row,...old[key] as Row[]]}}
 const {id,date}=item
 if(typeof date!=="string")return null
 if(key==="inquiries"){
 const {company,name,email,requirements,service}=item
 if(![company,name,email,requirements,service].every(x=>typeof x==="string"&&x.trim()))return null
 return append({id,date,company,name,email,requirements,service,status:"New"})
 }
 if(key==="applications"){
 const project=old.projects.find(p=>p.id===item.projectId&&p.status==="Open")
 if(!project||rest.some(a=>a.projectId===project.id)||item.status!=="Applied"||"rating" in item)return null
 return append({id,date,title:project.title,projectId:project.id,status:"Applied"})
 }
 if(key==="assessments")return null
 if(key==="submissions"){
 const assigned=old.applications.find(a=>a.projectId===item.projectId&&a.status==="Assigned"&&a.prompt&&a.a&&a.b)
 const {choice,accuracy,reason}=item
 if(!assigned||typeof reason!=="string"||reason.trim().length<20||!["Response A","Response B","Tie"].includes(choice)||!["Accurate","Partially accurate","Inaccurate"].includes(accuracy))return null
 return append({id,date,choice,accuracy,reason,status:"Submitted",projectId:assigned.projectId,title:assigned.title})
 }
 return null
}
