import {faq} from "../lib/faq";
import {fallback,needsHuman} from "../lib/findFAQ";

type Turn={role:"user"|"assistant";content:string};
type Context={DB:D1Database;OPENAI_API_KEY?:string;OPENAI_MODEL?:string};
const json=(body:unknown,status=200)=>Response.json(body,{status,headers:{"Cache-Control":"private, no-store"}});
const deny=()=>json({},403);

export async function answer(history:Turn[],key?:string,model="gpt-4.1-mini"){
 const last=history.at(-1)!.content;
 if(needsHuman(last)||!key)return fallback(last);
 try{
   const r=await fetch("https://api.openai.com/v1/responses",{
     method:"POST",headers:{Authorization:"Bearer "+key,"Content-Type":"application/json"},
     signal:AbortSignal.timeout(16000),
     body:JSON.stringify({
       model,store:false,max_output_tokens:350,
       instructions:"You are Mauliv contributor support. Answer briefly in plain text using only the FAQ below. Use earlier turns for follow-up context, never as evidence of policy. Ask a clarifying question if appropriate. For unresolved problems, uncertain answers, account-specific questions, or requests for human help set escalate true. Do not guess, request sensitive data, provide assessment answers, claim account access or claim to have opened a ticket. The interface will offer a ticket. FAQ: "+JSON.stringify(faq),
       input:history,text:{format:{type:"json_schema",name:"support_reply",strict:true,schema:{type:"object",properties:{answer:{type:"string"},escalate:{type:"boolean"}},required:["answer","escalate"],additionalProperties:false}}}
     })
   });
   if(!r.ok)return fallback(last);
   const data=await r.json() as {status:string;output:{type:string;content?:{type:string;text:string}[]}[]};
   const text=data.output.find(o=>o.type==="message")?.content?.find(c=>c.type==="output_text")?.text;
   if(data.status!=="completed"||!text)return fallback(last);
   const reply=JSON.parse(text);
   if(typeof reply.answer!=="string"||!reply.answer.trim()||typeof reply.escalate!=="boolean")return fallback(last);
   return {answer:reply.answer.slice(0,2000),escalate:reply.escalate,ai:true};
 }catch{return fallback(last)}
}

export async function support(req:Request,env:Context,user:string,email:string){
 if(!user||!email||req.method!=="POST"||req.headers.get("origin")!==new URL(req.url).origin||!req.headers.get("content-type")?.startsWith("application/json"))return deny();
 const body=await req.text();
 if(body.length>24000)return json({},413);
 const payload=JSON.parse(body);
 const {action}=payload;
 if(action==="inbox"){
   const digest=await crypto.subtle.digest("SHA-256",new TextEncoder().encode(email.trim().toLowerCase()));
   if(Array.from(new Uint8Array(digest),v=>v.toString(16).padStart(2,"0")).join("")!=="f54c721283ec83d15ec61d02be153ff0a9961afb079270e482ef6d422ffb8576")return deny();
   const {results}=await env.DB.prepare("SELECT id,email,summary,details,created FROM support_tickets ORDER BY created DESC LIMIT 200").all();
   return json({tickets:results});
 }
 if(!["chat","ticket"].includes(action))return deny();
 const rate=await env.DB.prepare("INSERT INTO support_usage (owner,window,calls) VALUES (?,?,1) ON CONFLICT(owner) DO UPDATE SET calls=CASE WHEN window=excluded.window THEN calls+1 ELSE 1 END, window=excluded.window RETURNING calls").bind(user+":"+action,Math.floor(Date.now()/60000)).first<{calls:number}>();
 if(!rate||rate.calls>(action==="chat"?12:4))return json({},429);
 if(action==="ticket"){
   const {id,summary,details}=payload;
   if(typeof id!=="string"||!/^[-a-f0-9]{36}$/.test(id)||typeof summary!=="string"||!summary.trim()||summary.length>100||typeof details!=="string"||!details.trim()||details.length>1600)return json({},400);
   await env.DB.prepare("INSERT INTO support_tickets (id,owner,email,summary,details,created) VALUES (?,?,?,?,?,?) ON CONFLICT(id) DO NOTHING").bind(id,user,email,summary.trim(),details.trim(),new Date().toISOString()).run();
   const saved=await env.DB.prepare("SELECT id FROM support_tickets WHERE id=? AND owner=? AND summary=? AND details=?").bind(id,user,summary.trim(),details.trim()).first();
   return saved?json({id}):json({},409);
 }
 const history=payload.history;
 if(!Array.isArray(history)||history.length>11||history.length%2!==1||history.some((m,i)=>m?.role!==(i%2?"assistant":"user")||typeof m.content!=="string"||!m.content.trim()||m.content.length>(i%2?2000:600)))return json({},400);
 return json(await answer(history.map(({role,content}:Turn)=>({role,content})),env.OPENAI_API_KEY,env.OPENAI_MODEL));
}
