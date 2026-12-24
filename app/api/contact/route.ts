import {getDb} from "../../../db"
import {requests} from "../../../db/schema"
import {z} from "zod"
const field=(max:number)=>z.string().trim().min(1).max(max)
const schema=z.object({id:z.string().uuid(),name:field(150),email:z.string().trim().email().max(254),company:field(180),service:field(600),requirements:field(4000)}).strict()
export async function POST(req:Request){
 if(!req.headers.get("content-type")?.startsWith("application/json")||req.headers.get("sec-fetch-site")==="cross-site")return new Response(null,{status:403})
 if(Number(req.headers.get("content-length"))>32000)return new Response(null,{status:413})
 const input=schema.safeParse(await req.json().catch(()=>null))
 if(!input.success)return new Response(null,{status:400})
 try{
 await getDb().insert(requests).values({...input.data,date:new Date().toISOString()}).onConflictDoNothing()
 return new Response(null,{status:204})
 }catch{return new Response(null,{status:503})}
}
