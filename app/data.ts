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
  {id:"p1",title:"LLM Response Quality",type:"General AI",description:"Compare AI-generated responses for accuracy, helpfulness and instruction adherence.",rate:24,unit:"hour",status:"Open",client:"Sample AI lab",deadline:"Flexible",progress:68,target:500,assigned:340,locations:["US","Canada"],contract:"Hourly",hours:"10–20 hrs/week"},
  {id:"p2",title:"Multimodal Image Evaluation",type:"Multimodal AI",description:"Evaluate image-to-text alignment and visual quality against an original rubric.",rate:22,unit:"hour",status:"Open",client:"Sample vision team",deadline:"Flexible",progress:32,target:250,assigned:80,locations:["US"],contract:"Hourly",hours:"Under 10 hrs/week"},
  {id:"p3",title:"STEM Reasoning Review",type:"Expert AI",description:"Review scientific explanations for correctness, clarity and evidence.",rate:35,unit:"hour",status:"Open",client:"Sample research team",deadline:"Flexible",progress:12,target:100,assigned:12,locations:["US","Canada"],contract:"Fixed term",hours:"20+ hrs/week"},
  {id:"p4",title:"French Speech Evaluation",type:"Multimodal AI",description:"Rate French voice recordings for pronunciation, naturalness and transcript accuracy.",rate:27,unit:"hour",status:"Open",client:"Sample speech team",deadline:"Flexible",progress:5,target:300,assigned:15,locations:["Canada"],contract:"Fixed term",hours:"Under 10 hrs/week"},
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

/** Everything a contributor can edit on their own profile. Verification results are never in this list. */
export const profileFields=["name","phone","linkedin","expertise","years","education","experience","languages","dataTypes","tasks","skills","tools","region","city","timezone","authorization","workplace","hours","start","days","window","projectTypes","contractTypes","minRate","sensitive","equipment","notify","urgent"];
/** Applies a contributor's edit. Changing what a screener checked sends the profile back for review. */
export function editProfile(old:State["profile"],patch:Record<string,any>,email:string):State["profile"]{
 const next:State["profile"]={...old,email};
 for(const k of profileFields)if(typeof patch[k]==="string")next[k]=patch[k].trim().slice(0,k==="experience"?4000:400);
 const {avatar}=patch; // small square JPEG made in the browser, or "" to remove it
 if(avatar===""||typeof avatar==="string"&&/^data:image\/jpeg;base64,/.test(avatar)&&avatar.length<60000)next.avatar=avatar;
 const recheck=["name","expertise","experience"].some(k=>next[k]!==(old[k]||""));
 if(recheck)next.matches=false;
 if(next.name!==old.name)next.personaVerified=false;
 if(recheck||old.status!=="Approved")next.status=next.name&&next.expertise&&next.experience?"Pending review":"Not registered";
 return next;
}
/** Preview sign-in only: sample records so each part of the contributor workspace has something to show. */
export const demoState=():State=>({...seed(),
 applications:[
  {id:"s1",sample:true,projectId:"sample-1",title:"Search Relevance Review",type:"General AI",status:"Assigned",date:"Nov 24, 2026",rate:26,contract:"Hourly",hours:"Up to 20 hrs/week",start:"Dec 7, 2026",
   prompt:"Explain to a first-time renter what a security deposit is and when they should get it back.",
   a:"A security deposit is money you pay up front in case of damage or unpaid rent. If you leave the place in good condition, you should get it back after you move out. The deadline depends on where you live, so check your lease and local rules.",
   b:"A security deposit is your last month's rent paid early. The landlord always returns it within seven days of you moving out.",
   rubric:"Judge factual accuracy first, then how clear the answer is for a first-time renter."},
  {id:"s2",sample:true,projectId:"sample-2",title:"Medical Q&A Fact Check",type:"Expert AI",status:"Offered",date:"Dec 14, 2026",rate:38,contract:"Fixed term",hours:"10–15 hrs/week",start:"Jan 11, 2027"},
  {id:"s3",sample:true,projectId:"sample-3",title:"Video Caption Accuracy",type:"Multimodal AI",status:"Applied",date:"Dec 18, 2026",rate:23,contract:"Hourly",hours:"Under 10 hrs/week"},
 ],
 payments:[
  {id:"s4",sample:true,project:"Search Relevance Review",date:"Dec 18, 2026",amount:312,status:"Pending",note:"12 hours"},
  {id:"s5",sample:true,project:"Search Relevance Review",date:"Dec 11, 2026",amount:208,status:"Paid",note:"8 hours"},
 ]});
