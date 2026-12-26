"use client"
import {useState,useRef,type FormEvent} from "react"
import {Check,X} from "lucide-react"

const SERVICES=["LLM evaluation & feedback","Multimodal annotation","Expert & scientific reasoning","Factuality & verification","Speech & audio evaluation","Quality assurance & auditing","Other"]

export default function RequestForm(){
 const [busy,setBusy]=useState(false),[done,setDone]=useState(false),[error,setError]=useState("")
 const [services,setServices]=useState<string[]>([]),[serviceMissing,setServiceMissing]=useState(false)
 const id=useRef(""),picker=useRef<HTMLSelectElement>(null)
 const remaining=SERVICES.filter(s=>!services.includes(s))
 function add(s:string){if(s&&!services.includes(s)){setServices([...services,s]);setServiceMissing(false)}}
 function remove(s:string){setServices(services.filter(x=>x!==s));picker.current?.focus()}
 async function submit(e:FormEvent<HTMLFormElement>){
  e.preventDefault()
  if(busy)return
  if(!services.length){setServiceMissing(true);picker.current?.focus();return}
  const values=Object.fromEntries(new FormData(e.currentTarget))
  setBusy(true);setError("")
  try{
   id.current ||= crypto.randomUUID()
   const r=await fetch("/api/contact",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({...values,service:services.join(", "),id:id.current})})
   if(!r.ok){setError(r.status===400?"Please check each field and enter a valid email address.":"We couldn’t save your request. Your details are still here. Please try again.");return}
   setDone(true)
  }catch{setError("We couldn’t confirm receipt. Check your connection and try again.")}
  finally{setBusy(false)}
 }
 if(done)return <section className="form-card thanks" role="status"><span className="tick"><Check size={22} aria-hidden="true"/></span><h2>Request received</h2><p>Thank you for sharing your project. Your request is in Mauliv’s inquiry inbox.</p><a className="btn btn-dark" href="/">Return to Mauliv</a></section>
 return <form onSubmit={submit} className="form-card">
  <div className="form-row">
   <label className="field">Full name<input required name="name" autoComplete="name" maxLength={150}/></label>
   <label className="field">Email<input required name="email" type="email" autoComplete="email" maxLength={254}/></label>
  </div>
  <label className="field">Company or organization<input required name="company" autoComplete="organization" maxLength={180}/></label>
  {/* The select adds a service each time one is picked; picked services show as removable chips below it. */}
  <label className="field">What do you need help with?<select ref={picker} value="" onChange={e=>add(e.target.value)} aria-invalid={serviceMissing||undefined} aria-describedby={serviceMissing?"service-missing":undefined}>
    <option value="" disabled>{!remaining.length?"All services selected":services.length?"Add another service":"Select one or more services"}</option>
    {remaining.map(x=><option key={x}>{x}</option>)}
  </select></label>
  {services.length>0&&<ul className="service-chips" aria-label="Selected services">
   {services.map(s=><li key={s}>{s}<button type="button" aria-label={"Remove "+s} onClick={()=>remove(s)}><X size={14} aria-hidden="true"/></button></li>)}
  </ul>}
  {serviceMissing&&<p className="field-error" id="service-missing">Select at least one service.</p>}
  <label className="field">Project details<textarea rows={5} name="requirements" required maxLength={4000} placeholder="Describe your goals, data types, volume and timeline."/></label>
  <p className="helper">Please leave out confidential data and personal information about others.</p>
  {error&&<p role="alert">{error}</p>}
  <button className="btn btn-dark submit" disabled={busy}>{busy?"Sending…":"Submit project request"}</button>
 </form>
}
