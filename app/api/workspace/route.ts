// There is no server session yet, so this returns null and every request gets a 401.
// Return the signed-in user here to switch the API on. See "Backend guide" in README.md.
type SessionUser = { userId: string; displayName: string; email: string };
const getSessionUser = async (): Promise<SessionUser | null> => null;
import { getDb } from "../../../db";
import { workspaces,requests } from "../../../db/schema";
import { eq, and, desc } from "drizzle-orm";
import { z } from "zod";
export const dynamic = "force-dynamic";
const row = z.object({id:z.string().max(100)}).passthrough();
const stateSchema = z.object({
 profile: z.object({name:z.string().max(200),email:z.string().max(250),expertise:z.string().max(250),experience:z.string().max(4000),status:z.enum(["Not registered","Pending review","Approved","Needs revision"])}).passthrough(),
 inquiries: z.array(row).max(250), projects:z.array(row).max(250), applications:z.array(row).max(250), assessments:z.array(row).max(250), submissions:z.array(row).max(500), payments:z.array(row).max(500)
}).strict();
function response(data:unknown, status=200){return Response.json(data,{status,headers:{"Cache-Control":"no-store"}})}
import {seed} from "../../data"
import {projectView,change} from "../../permissions"
async function portal(req:Request,email:string){
 const role=new URL(req.url).searchParams.get("portal")
 if(role==="contributor")return role
 if(role!=="admin")return null
 const hash=await crypto.subtle.digest("SHA-256",new TextEncoder().encode(email.trim().toLowerCase()))
 return Array.from(new Uint8Array(hash),v=>v.toString(16).padStart(2,"0")).join("")==="f54c721283ec83d15ec61d02be153ff0a9961afb079270e482ef6d422ffb8576"?role:null
}
import {locations} from "../../../db/schema"
import {or} from "drizzle-orm"
// R2 object storage (env.BUCKET) is a Cloudflare binding, unavailable on Vercel.
// import {env} from "cloudflare:workers"
const env: { BUCKET?: R2Bucket } = {}
import {available,codes,tracks} from "../../countries"
import {type State,today,uid} from "../../data"
async function region(owner:string,email:string){
 const [row]=await getDb().select().from(locations).where(or(eq(locations.owner,owner),eq(locations.email,email.toLowerCase()))).limit(1)
 return row?.country||""
}
const deny=()=>response({error:"This action is unavailable for this account."},403)
const conflict=()=>response({error:"Your workspace has changed. Refresh the page to see the latest status."},409)
export async function GET(req:Request){
 const user=await getSessionUser()
 if(!user)return response({},401)
 const role=await portal(req,user.email);if(!role)return deny()
 const country=await region(user.userId,user.email)
 const identity={name:user.displayName,email:user.email}
 if(role==="contributor"&&!available(country))return response({identity,country,revision:0})
 const [row]=await getDb().select().from(workspaces).where(eq(workspaces.ownerId,user.userId))
 const state:State=row?JSON.parse(row.data):seed()
 if(state.profile.status==="Approved"&&!state.profile.personaVerified)state.profile.status="Pending review"
 const file=new URL(req.url).searchParams.get("file")
 if(file){
 if(!available(country))return deny()
 const key=file==="resume"?state.profile.resume?.key:state.assessments.find(a=>a.id===file)?.video
 if(!key||!key.startsWith(user.userId+"/"))return deny()
 const blob=await env.BUCKET!.get(key)
 if(!blob)return response({},404)
 return new Response(blob.body,{headers:{"Content-Type":blob.httpMetadata?.contentType||"application/octet-stream","Cache-Control":"private, no-store","Content-Disposition":file==="resume"?'attachment; filename="resume.pdf"':"inline","X-Content-Type-Options":"nosniff"}})
 }
 const inbox=role==="admin"?await getDb().select().from(requests).orderBy(desc(requests.date)):undefined
 return response({identity,country,inbox,state:projectView(state,role),revision:row?.revision||0})
}
export async function POST(req:Request){
 const user=await getSessionUser();if(!user)return response({},401)
 if(req.headers.get("origin")&&req.headers.get("origin")!==new URL(req.url).origin)return deny()
 const role=await portal(req,user.email);if(!role)return deny()
 const db=getDb(),ownerId=user.userId, url=new URL(req.url), action=url.searchParams.get("action")
 const content=req.headers.get("content-type")||""
 if(!content.startsWith("application/json")&&!["resume","video"].includes(action||""))return deny()
 try{
 const country=await region(ownerId,user.email)
 if(action==="review-request"&&role==="admin"){
 const item=z.object({id:z.string().uuid(),status:z.enum(["In review","Reviewed"])}).safeParse(await req.json())
 if(!item.success)return deny()
 const rows=await db.update(requests).set({status:item.data.status}).where(eq(requests.id,item.data.id)).returning()
 return rows.length?response({ok:true}):response({},404)
 }
 if(action==="location"&&role==="contributor"){
 const {code}=await req.json() as {code:string}
 if(country||!codes.includes(code))return deny()
 await db.insert(locations).values({owner:ownerId,email:user.email.toLowerCase(),country:code}).onConflictDoNothing()
 return response({ok:true})
 }
 if(role==="contributor"&&!available(country))return deny()
 const [row]=await db.select().from(workspaces).where(eq(workspaces.ownerId,ownerId))
 const prev:State=row?JSON.parse(row.data):seed()
 const revision=row?.revision??0
 let state:State|null=structuredClone(prev)
 let token=""
 if(action){
 if(role!=="contributor"||!state.profile.name&&action!=="resume")return deny()
 const track=url.searchParams.get("track"),desc=tracks.find(t=>t.name===track)
 const attempt=state.assessments.find(a=>(a.track||"Generalist")===track)
 if(action==="start"&&desc&&!attempt){
 token=uid()
 state.assessments.unshift({id:uid(),track,date:today(),status:"Started",token})
 }else if(action==="interview"){
 const {id,time}=await req.json() as {id:string,time:string}
 const app=state.applications.find(a=>a.id===id)
 if(!app||!["Applied","Approved"].includes(app.status)||app.interview||!(Date.parse(time)>Date.now()))return deny()
 app.interview=new Date(time).toISOString()
 }else if(action==="resume"||action==="video"){
 const pdf=action==="resume"
 const max=pdf?5242880:26214400
 if(!pdf&&(!attempt||attempt.status!=="Started"||desc?.group!=="Language"||!attempt.token||attempt.token!==req.headers.get("X-Attempt")))return deny()
 if(Number(req.headers.get("content-length"))>max)return response({error:"File too large."},413)
 const bytes=new Uint8Array(await req.arrayBuffer()),sig=Array.from(bytes.slice(0,4)).join()
 const type=sig==="37,80,68,70"?"application/pdf":sig==="26,69,223,163"?"video/webm":String.fromCharCode(...bytes.slice(4,8))==="ftyp"?"video/mp4":""
 if(!type||bytes.length>max||bytes.length<100||pdf!==(type==="application/pdf"))return response({error:"Invalid file format or size."},400)
 const key=ownerId+"/"+uid()
 await env.BUCKET!.put(key,bytes,{httpMetadata:{contentType:type}})
 if(pdf){state.profile.resume={key,date:today()};if(state.profile.name)state.profile.status="Pending review";delete state.profile.matches}
 else if(attempt){attempt.video=key;attempt.status="Under review";delete attempt.token}
 }else if(action==="answer"&&attempt&&attempt.status==="Started"&&attempt.token&&attempt.token===req.headers.get("X-Attempt")&&desc&&desc.group!=="Language"){
 const {answer}=await req.json() as {answer:string}
 if(!answer?.trim()||answer.length>5000)return deny()
 attempt.answer=answer;attempt.status="Under review";delete attempt.token
 }else return deny()
 }else{
 const input=z.object({state:stateSchema,revision:z.number()}).safeParse(await req.json())
 if(!input.success)return response({error:"Check the form details."},400)
 if(input.data.revision!==revision)return conflict()
 state=change(prev,input.data.state,role,user.email)
 if(!state)return deny()
 if(role==="admin"){
 const p=state.profile
 if(p.status==="Approved"&&(!available(country)||!p.resume||!p.matches||!p.personaVerified||!p.personaLink))return deny()
 if(state.applications.some(a=>a.status==="Assigned"&&prev.applications.find(x=>x.id===a.id)?.status!=="Assigned")&&p.status!=="Approved")return deny()
 }
 }
 if(role==="contributor"&&state.submissions.length>prev.submissions.length&&(state.profile.status!=="Approved"||!state.profile.personaVerified||!state.profile.matches||!state.profile.resume))return deny()
 const values={ownerId,revision:revision+1,data:JSON.stringify(state),updatedAt:new Date().toISOString()}
 const changed=row?await db.update(workspaces).set(values).where(and(eq(workspaces.ownerId,ownerId),eq(workspaces.revision,revision))).returning():await db.insert(workspaces).values(values).onConflictDoNothing().returning()
 if(!changed.length)return conflict()
 if(action==="resume"&&prev.profile.resume?.key?.startsWith(ownerId+"/"))await env.BUCKET!.delete(prev.profile.resume.key).catch(()=>{})
 return response({state:projectView(state,role),revision:revision+1,token})
 }catch{return response({error:"Unable to save. Check your connection and try again."},503)}
}
