import {build} from "esbuild";
import {mkdirSync,readFileSync,readdirSync,writeFileSync,copyFileSync} from "node:fs";
import {join,extname} from "node:path";
const out=process.argv[2]||"dist";
const assets={};
const add=(route,file,type)=>{assets[route]=[type,readFileSync(file).toString("base64")]};
for(const page of "index company contact faq opportunities operations contributor client security blogs".split(" ")){
  add(page==="index"?"/":"/"+page,".next/server/app/"+page+".html","text/html;charset=utf-8")
}
add("/favicon.svg","public/favicon.svg","image/svg+xml");
for(const f of readdirSync(".next/static",{recursive:true,withFileTypes:true})){
 if(!f.isFile())continue;
 const path=join(f.parentPath,f.name).replaceAll("\\","/");
 const type={".js":"text/javascript",".css":"text/css",".woff2":"font/woff2",".svg":"image/svg+xml"}[extname(path)];
 if(type)add("/_next/"+path.split(".next/").at(-1),path,type);
}
mkdirSync(out+"/server",{recursive:true});
mkdirSync(out+"/.openai/drizzle",{recursive:true});
copyFileSync("support/0000_support.sql",out+"/.openai/drizzle/0000_support.sql");
const result=await build({entryPoints:["support/worker.ts"],bundle:true,format:"esm",target:"es2022",write:false});
writeFileSync(out+"/server/index.js","const assets="+JSON.stringify(assets)+";\n"+result.outputFiles[0].text);
