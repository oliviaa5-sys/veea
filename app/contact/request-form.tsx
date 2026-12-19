"use client"
import {useState,useRef,type FormEvent} from "react"
export default function RequestForm(){
 const [busy,setBusy]=useState(false),[done,setDone]=useState(false),[error,setError]=useState("")
 const id=useRef("")
 async function submit(e:FormEvent<HTMLFormElement>){
  e.preventDefault()
  if(busy)return
  const values=Object.fromEntries(new FormData(e.currentTarget))
  setBusy(true);setError("")
  try{
   id.current ||= crypto.randomUUID()
   const r=await fetch("/api/contact",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({...values,id:id.current})})
   if(!r.ok){setError(r.status===400?"Please check each field and enter a valid work email.":"We couldn’t save your request. Your details are still here. Please try again.");return}
   setDone(true)
  }catch{setError("We couldn’t confirm receipt. Check your connection and try again.")}
  finally{setBusy(false)}
 }
 if(done)return <section className="form-card thanks" role="status"><span className="tick">✓</span><h2>Request received</h2><p>Thank you for sharing your project. Your request is in VEEA’s inquiry inbox.</p><a className="btn btn-dark" href="/">Return to VEEA</a></section>
 return <form onSubmit={submit} className="form-card">
  <div className="form-row">
   <label className="field">Full name<input required name="name" autoComplete="name" maxLength={150}/></label>
   <label className="field">Work email<input required name="email" type="email" autoComplete="email" maxLength={254}/></label>
  </div>
  <label className="field">Company or organization<input required name="company" autoComplete="organization" maxLength={180}/></label>
  <label className="field">What do you need help with?<select required name="service" defaultValue="">
    <option value="" disabled>Select a service</option>
    {["LLM evaluation & feedback","Multimodal annotation","Expert & scientific reasoning","Factuality & verification","Speech & audio evaluation","Quality assurance & auditing","Multiple services or other"].map(x=><option key={x}>{x}</option>)}
  </select></label>
  <label className="field">Project details<textarea rows={5} name="requirements" required maxLength={4000} placeholder="Describe your goals, data types, volume and timeline."/></label>
  <p className="helper">Please leave out confidential data and personal information about others.</p>
  {error&&<p role="alert">{error}</p>}
  <button className="btn btn-dark submit" disabled={busy}>{busy?"Sending…":"Submit project request"}</button>
 </form>
}
