export type Role = "contributor"|"client"|"admin";
export type Row = {id:string;[key:string]:any};
export type State = {profile:{[key:string]:any;name:string;email:string;expertise:string;experience:string;status:"Not registered"|"Pending review"|"Approved"|"Needs revision"};inquiries:Row[];projects:Row[];applications:Row[];assessments:Row[];submissions:Row[];payments:Row[]};
export const services = [
 {icon:"message",name:"LLM evaluation",description:"Evaluate factuality, reasoning, instruction following and human preference with structured rubrics.",tags:["Factuality","RLHF","Preference ranking"]},
 {icon:"layers",name:"Multimodal annotation",description:"Assess visual, audio and video content for accuracy, consistency and relevance.",tags:["Image","Video","Audio"]},
 {icon:"flask",name:"Expert intelligence",description:"Domain-specific reasoning and evaluation with qualified specialists in STEM and beyond.",tags:["Biology","Chemistry","Expert sourcing"]},
 {icon:"shield",name:"Quality assurance",description:"Independent reviews, rubric development and dataset validation for reliable training data.",tags:["Auditing","Quality control"]}
];
export const seed = ():State => ({
 profile:{name:"",email:"",expertise:"",experience:"",status:"Not registered"},
 inquiries:[],
 projects:[
  {id:"p1",title:"LLM Response Quality",type:"General AI",description:"Compare AI-generated responses for accuracy, helpfulness and instruction adherence.",rate:24,unit:"hour",status:"Open",client:"Sample AI lab",deadline:"Flexible",progress:68,target:500,assigned:340},
  {id:"p2",title:"Multimodal Image Evaluation",type:"Multimodal AI",description:"Evaluate image-to-text alignment and visual quality against an original rubric.",rate:22,unit:"hour",status:"Open",client:"Sample vision team",deadline:"Flexible",progress:32,target:250,assigned:80},
  {id:"p3",title:"STEM Reasoning Review",type:"Expert AI",description:"Review scientific explanations for correctness, clarity and evidence.",rate:35,unit:"hour",status:"Open",client:"Sample research team",deadline:"Flexible",progress:12,target:100,assigned:12},
 ],
 applications:[],assessments:[],submissions:[],payments:[
  {id:"pay1",project:"LLM Response Quality",date:"Dec 12, 2026",amount:96,status:"Sample · Paid",note:"Illustrative ledger entry"},
  {id:"pay2",project:"Multimodal Image Evaluation",date:"Dec 16, 2026",amount:44,status:"Sample · Pending",note:"Illustrative ledger entry"},
 ]});
export const money=(n:number)=>new Intl.NumberFormat("en-US",{style:"currency",currency:"USD",maximumFractionDigits:2}).format(n||0);
export const today=()=>new Date().toLocaleDateString("en-US",{month:"short",day:"numeric",year:"numeric"});
export const uid=()=>globalThis.crypto?.randomUUID?.()??Date.now().toString(36)+Math.random().toString(36).slice(2,7);
export function quality(apps:Row[]){
 const ratings=apps.filter(a=>a.status==="Completed"&&Number.isFinite(a.rating)&&a.rating>=1&&a.rating<=5)
 return ratings.length?(ratings.reduce((n,a)=>n+a.rating,0)/ratings.length).toFixed(1)+"/5":"-/5"
}
