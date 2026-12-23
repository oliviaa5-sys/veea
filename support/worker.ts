import {support} from "./server";
declare const assets:Record<string,[string,string]>;
export default {
 async fetch(req:Request,env:Parameters<typeof support>[1]){
   const path=new URL(req.url).pathname;
   if(path==="/api/support"){
     try{return await support(req,env,req.headers.get("oai-authenticated-user-id")||"",req.headers.get("oai-authenticated-user-email")||"")}
     catch{return new Response(null,{status:503})}
   }
   if(path==="/api/workspace")return Response.json({},{status:401});
   if(path==="/api/contact")return new Response(null,{status:503});
   const asset=assets[path.replace(/\/$/,"")||"/"];
   if(!asset||!["GET","HEAD"].includes(req.method))return new Response(null,{status:404});
   return new Response(req.method==="HEAD"?null:Uint8Array.from(atob(asset[1]),c=>c.charCodeAt(0)),{headers:{"Content-Type":asset[0],"Cache-Control":path.startsWith("/_next/")?"private,max-age=31536000,immutable":"private,no-store"}});
 }
};
