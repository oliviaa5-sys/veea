"use client"
import {useEffect,useRef,useState} from "react"
import {codes,tracks} from "./countries"
import {type State,type Row} from "./data"
const names=new Intl.DisplayNames(["en"],{type:"region"})
type Act=(action:string,body:any,track?:string,token?:string)=>Promise<string>
export function Region({country,act,email}:{country:string,act:Act,email:string}){
 const [code,pick]=useState(""),[check,setCheck]=useState(false)
 return <main className="gate"><div className="gate-box"><strong className="logo"><i className="vmark"/>VEEA.</strong>
 {country?<><h1>VEEA isn’t available in {names.of(country)} yet.</h1><p>Please try again later. We’ll check availability for the location saved to {email}.</p><button className="button" onClick={()=>location.reload()}>Recheck availability</button></>:<><h1>Where do you live?</h1><p>We currently accept contributors in the United States and Canada. Your country will be fixed for {email}.</p><label className="field">Country of residence<select value={code} onChange={e=>{pick(e.target.value);setCheck(false)}}><option value="">Select country</option>{["US","CA",...codes.filter(c=>!["US","CA"].includes(c)).sort((a,b)=>names.of(a)!.localeCompare(names.of(b)!))].map(c=><option key={c} value={c}>{names.of(c)}</option>)}</select></label>{code&&<label><input type="checkbox" checked={check} onChange={e=>setCheck(e.target.checked)}/> I live in {names.of(code)} and understand I cannot change this selection.</label>}<button className="button" disabled={!check} onClick={()=>act("location",{code})}>Confirm country</button><a href="/">Back to VEEA</a></>}
 </div></main>
}
export function Screening({country,data,admin,act,update,endpoint}:{country:string,data:State,admin:boolean,act:Act,update:(patch:any)=>void,endpoint:string}){
 const p=data.profile
 return <section className="panel intake"><h2>Location and verification</h2><p>Country of residence · {country?names.of(country):"Pending"} (locked)</p>
 <h3>Résumé</h3>{p.resume&&<a className="text-button" href={endpoint+"&file=resume"}>Download PDF · {p.resume.date}</a>}
 {!admin&&<form onSubmit={e=>{e.preventDefault();const f=new FormData(e.currentTarget).get("resume") as File;if(f.size>5242880)return alert("Choose a PDF under 5 MB.");act("resume",f)}}><label className="field">Upload a PDF up to 5 MB<input type="file" name="resume" required accept=".pdf,application/pdf"/></label><button className="button">{p.resume?"Replace résumé":"Upload résumé"}</button></form>}
 <h3>Identity check</h3>
 {admin?<><form onSubmit={e=>{e.preventDefault();const link=String(new FormData(e.currentTarget).get("link"));if(!/^https:\/\/(?:inquiry\.withpersona\.com|withpersona\.com)\//.test(link))return alert("Use an official Persona hosted link.");update({personaLink:link,personaVerified:false,matches:false,status:"Pending review"})}}><label className="field">Individual Persona inquiry link<input name="link" type="url" required defaultValue={p.personaLink}/></label><button className="button">Save invitation</button></form>
 {p.status==="Approved"&&p.personaVerified?<strong>Verified and approved</strong>:p.resume&&p.personaLink?<form onSubmit={e=>{e.preventDefault();update({personaVerified:true,matches:true,status:"Approved"})}}><label><input required type="checkbox"/> I verified the approved inquiry in Persona and matched the legal name and country.</label><label><input required type="checkbox"/> I checked the résumé against the profile, field and experience and resolved any discrepancies.</label><button className="button">Approve screening</button></form>:<p>Approval requires a résumé and a Persona invitation.</p>}</>:p.status==="Approved"?<p>Identity and résumé verified.</p>:<><p>Use your legal name as it appears on your ID. A screener will compare it with your résumé and profile and review your field and experience. Only submit ID documents through Persona.</p>{p.personaLink?<a href={p.personaLink} target="_blank" rel="noreferrer" className="button">Verify with Persona</a>:<p>Awaiting a Persona invitation from a screener.</p>}</>}
 </section>
}
export function Qualifications({data,act}:{data:State,act:Act}){
 const [name,choose]=useState(""),[ticket,setTicket]=useState(""),[answer,write]=useState(""),[clip,setClip]=useState<Blob|null>(null),[recording,record]=useState(false),[ready,setReady]=useState(false),[busy,setBusy]=useState(false),[error,setError]=useState("")
 const camera=useRef<HTMLVideoElement>(null),stream=useRef<MediaStream|null>(null),rec=useRef<MediaRecorder|null>(null)
 const test=tracks.find(t=>t.name===name),video=test?.group==="Language"
 function close(){stream.current?.getTracks().forEach(t=>t.stop());stream.current=null}
 useEffect(()=>()=>close(),[])
 useEffect(()=>{if(!ticket)return;const warn=(event:BeforeUnloadEvent)=>{event.preventDefault();event.returnValue=true};window.addEventListener("beforeunload",warn);return()=>window.removeEventListener("beforeunload",warn)},[ticket])
 async function setup(){try{setError("");if(!window.MediaRecorder)throw Error();stream.current=await navigator.mediaDevices.getUserMedia({video:{width:640,height:480},audio:true});camera.current!.srcObject=stream.current;rec.current=new MediaRecorder(stream.current,{videoBitsPerSecond:800000});setReady(true)}catch{close();setError("Enable your camera and microphone in a supported browser. Your attempt hasn’t started.")}}
 async function begin(){
 setBusy(true)
 const key=await act("start",{},name);setBusy(false);if(!key)return
 setTicket(key)
 if(video&&rec.current){
 const r=rec.current,parts:Blob[]=[]
 r.ondataavailable=e=>{if(e.data.size)parts.push(e.data)}
 r.onstop=()=>{record(false);close();setClip(new Blob(parts,{type:r.mimeType}))}
 try{r.start()}catch{close();setError("Recording could not start. Your single attempt has been used.");return}record(true);setTimeout(()=>{if(r.state==="recording")r.stop()},120000)
 }}
 async function finish(){setBusy(true);const done=await act(video?"video":"answer",video?clip:{answer},name,ticket);setBusy(false);if(done){setTicket("");choose("");write("");setReady(false);setClip(null)}}
 return <><header className="page-heading"><div><h1>Qualifications</h1><p>Each qualification allows one attempt. Assessment results are separate from project quality.</p></div></header>
 {test?<section className="panel intake"><h2>{name} · {video?"Video assessment":"Written assessment"}</h2>
 {!ticket&&<p>Starting uses your only attempt. Stay on this page until you submit. {video?"Check your camera and microphone first. Recording begins when you start and ends after two minutes or when you stop. Your video will be shared with a screener on submission.":""}</p>}
 {video&&!clip&&<video ref={camera} muted playsInline autoPlay/>}{error&&<p role="alert">{error}</p>}
 {!ticket?<div className="button-row"><button disabled={busy} className="button secondary" onClick={()=>{close();setReady(false);choose("");setError("")}}>Cancel</button>{video&&!ready?<button className="button" onClick={setup}>Check camera and microphone</button>:<button className="button" disabled={busy} onClick={begin}>{video?"Start recording":"Start assessment"}</button>}</div>:<><h3>{test.prompt}</h3>{video?recording?<button className="button" onClick={()=>rec.current?.stop()}>Stop recording</button>:<p>{clip?"Recording complete. Submit this take for review.":"Preparing recording…"}</p>:<textarea aria-label="Your response" rows={7} maxLength={5000} value={answer} onChange={e=>write(e.target.value)}/>}<button className="button" disabled={busy||(video?!clip:!answer.trim())} onClick={finish}>Submit for review</button></>}
 </section>:["Generalist","Experts","Language"].map(group=><details key={group} className="panel fold"><summary>{group}</summary>{tracks.filter(t=>t.group===group).map(t=>{const a=data.assessments.find(a=>(a.track||"Generalist")===t.name);return <div className="between" key={t.name}><div><strong>{t.name}</strong><p>{group==="Language"?"Video interview":"Written response"}</p></div>{a?<span>{a.status==="Started"?"Attempt used":a.status||"Submitted"}</span>:<button className="button" onClick={()=>choose(t.name)}>View details</button>}</div>})}</details>)}</>
}
export function Interviews({apps,act}:{apps:Row[],act:Act}){
 return <>{apps.filter(a=>["Applied","Approved"].includes(a.status)).map(a=><section className="panel intake" key={a.id}><h2>Schedule interview · {a.title}</h2>{a.interview?<p>{a.confirmed?"Confirmed":"Requested"} · {new Date(a.interview).toLocaleString()}</p>:<form onSubmit={e=>{e.preventDefault();const date=new Date(String(new FormData(e.currentTarget).get("time")));if(date.getTime()<=Date.now())return alert("Choose a future time.");act("interview",{id:a.id,time:date.toISOString()})}}><label className="field">Preferred date and time ({Intl.DateTimeFormat().resolvedOptions().timeZone})<input type="datetime-local" required name="time"/></label><button className="button">Request interview time</button></form>}</section>)}</>
}
