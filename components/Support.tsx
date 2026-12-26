"use client";
import {useEffect,useRef,useState} from "react";
import {MessageCircle,Minimize2,Send} from "lucide-react";
import {faq} from "@/lib/faq";
import {fallback} from "@/lib/findFAQ";

type Turn={role:"user"|"assistant",content:string};
type Ticket={id:string,summary:string,details:string,created:string,email:string};
async function request<T>(payload:object):Promise<T>{
 const result=await fetch("/api/support",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(payload),signal:AbortSignal.timeout(25000)});
 if(!result.ok)throw Error();
 return result.json() as Promise<T>;
}

export default function Support(){
 const [open,setOpen]=useState(false);
 const [messages,setMessages]=useState<Turn[]>([]);
 const [topics,setTopics]=useState(false);
 const [query,setQuery]=useState("");
 const [busy,setBusy]=useState(false);
 const [prompt,setPrompt]=useState(false);
 const [draft,setDraft]=useState<{id:string,summary:string,details:string}|null>(null);
 const [error,setError]=useState("");
 const [receipt,setReceipt]=useState("");
 const [mode,setMode]=useState("Answers from Mauliv’s contributor FAQ");
 const input=useRef<HTMLInputElement>(null);
 const button=useRef<HTMLButtonElement>(null);
 const log=useRef<HTMLDivElement>(null);
 useEffect(()=>{
   // touch screens skip the focus so the keyboard doesn't cover the chat as it opens
   if(open&&!draft&&!busy&&matchMedia("(hover: hover)").matches)input.current?.focus({preventScroll:true});
   if(log.current)log.current.scrollTop=log.current.scrollHeight;
 },[open,messages,draft,busy,receipt]);
 function close(){setOpen(false);button.current?.focus({preventScroll:true})}
 async function ask(value:string){
   const q=value.trim();
   if(!q||busy)return;
   const history:Turn[]=[...messages.slice(-10),{role:"user",content:q}];
   setMessages(history);setBusy(true);setQuery("");setPrompt(false);setTopics(false);setReceipt("");
   let reply;
   try{reply=await request<{ai:boolean,answer:string,escalate:boolean}>({action:"chat",history});if(!reply.answer)throw Error()}
   catch{reply=fallback(q)}
   setMode(reply.ai?"AI reply based on Mauliv’s FAQ":"FAQ mode · AI unavailable");
   setMessages([...history,{role:"assistant",content:reply.answer}]);
   setPrompt(reply.escalate);setBusy(false);
 }
 function ticket(){
   setError("");setReceipt("");
   setDraft({id:crypto.randomUUID(),summary:"",details:messages.filter(m=>m.role==="user").at(-1)?.content||""});
 }
 async function submit(e:React.FormEvent){
   e.preventDefault();if(!draft||busy)return;
   setBusy(true);setError("");
   try{
     const result=await request<{id:string}>({action:"ticket",...draft});
     if(result.id!==draft.id)throw Error();
     setReceipt("Ticket received · "+result.id.slice(0,8).toUpperCase());
     setDraft(null);setPrompt(false);
   }catch{setError("Submission could not be confirmed. Your draft is still here. Please try again.")}
   finally{setBusy(false)}
 }
 // One box: closed it is the icon, hovered it shows the label, open it is the chat. The bar at the top is the same button throughout.
 return <aside className={open?"faq-chat open":"faq-chat"} aria-label="Contributor support" onKeyDown={e=>{if(e.key==="Escape"&&open)close()}}>
   <button className="chat-bar" ref={button} aria-expanded={open} aria-controls="support-chat" aria-label={open?"Minimize support":"Support"} onClick={()=>open?close():setOpen(true)}>
     <MessageCircle size={20}/><span>Support</span><Minimize2 size={17}/>
   </button>
   <div className="chat-body" id="support-chat" inert={!open}>
     {draft?<form className="ticket-form" onSubmit={submit}>
       <strong>Create a support ticket</strong>
       <small>Mauliv support receives your account email and the fields below. Your chat history stays out of the ticket.</small>
       <label>Subject<input required maxLength={100} value={draft.summary} onChange={e=>setDraft({...draft,summary:e.target.value})}/></label>
       <label>Details<textarea required maxLength={1600} rows={4} value={draft.details} onChange={e=>setDraft({...draft,details:e.target.value})}/></label>
       <small>Leave out passwords, ID numbers and payment details.</small>
       {error&&<small role="alert">{error}</small>}
       <button disabled={busy||!draft.summary.trim()||!draft.details.trim()}>{busy?"Submitting…":"Submit ticket"}</button>
       <button type="button" disabled={busy} onClick={()=>setDraft(null)}>Back to chat</button>
     </form>:<>
       <div className="chat-scroll" ref={log}>
         <p>How can I help with your contributor workspace?</p>
         <small>Questions may be processed by OpenAI. Please leave out sensitive information.</small>
         <div role="log" aria-live="polite">{messages.map((m,i)=><p key={i} className={m.role==="user"?"mine":""}>{m.content}</p>)}</div>
         {busy&&<p role="status">Checking…</p>}
         {receipt&&<p role="status">{receipt}</p>}
         {prompt&&<p>Would you like to create a ticket for the support team?</p>}
         <div className="chat-topics">
           {(topics?faq:messages.length?[]:faq.slice(0,2)).map(([q])=><button key={q} disabled={busy} onClick={()=>ask(q)}>{q}</button>)}
           <button disabled={busy} onClick={()=>setTopics(!topics)}>{topics?"Hide topics":"All topics"}</button>
           <button className={prompt?"escalate":""} disabled={busy} onClick={ticket}>Create ticket</button>
         </div>
       </div>
       <form className="chat-compose" onSubmit={e=>{e.preventDefault();ask(query)}}>
        <div>
         <input ref={input} aria-label="Ask support" placeholder="Ask a question…" autoComplete="off" maxLength={600} value={query} onChange={e=>setQuery(e.target.value)}/>
         <button aria-label="Send question" disabled={busy||!query.trim()}><Send size={17}/></button>
        </div>
        <small>{mode}</small>
       </form>
     </>}
   </div>
 </aside>
}

export function TicketInbox(){
 const [rows,setRows]=useState<Ticket[]>([]);
 const [status,setStatus]=useState("Loading tickets…");
 useEffect(()=>{request<{tickets:Ticket[]}>({action:"inbox"}).then(({tickets})=>{setRows(tickets);setStatus(tickets.length?"":"No tickets yet.")}).catch(()=>setStatus("Tickets are unavailable. Owner access is required."))},[]);
 return <section className="panel"><h1>Support tickets</h1><p>{status}</p>{rows.map(t=><article className="ticket-row" key={t.id}>
   <strong>{t.id.slice(0,8).toUpperCase()} · {t.summary}</strong>
   <p>{t.email} · {new Date(t.created).toLocaleString()}</p><p>{t.details}</p>
 </article>)}</section>
}
