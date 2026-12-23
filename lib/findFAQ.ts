import {faq} from "./faq";

const topics = [
  /where.*apply from|countr|canada|location|region|united states|outside|eligible|eligibility|\busa?\b|india|nigeria|live in|available in/i,
  /appl|opportunit|job|work with|sign in|register|join|start|workspace|project/i,
  /upload|resume|résumé|\bcv\b|pdf|document|experience/i,
  /identity|\bid\b|persona|verif|legal name/i,
  /test|retake|attempt|qualif|assess|exam|video|camera|language|retry/i,
  /interview|schedul|time zone|appointment/i,
  /score|rating|quality|task|assigned/i,
  /guarantee|passing|pay|\brates?\b|salary|compensation|\bearn/i
];
export function findFAQ(query:string) {
  const q = query.trim().toLowerCase();
  const exact = faq.find(([question])=>question.toLowerCase()===q);
  if(exact) return exact;
  const topic=[3,2,5,6,7,4,0,1].find(i=>topics[i].test(q));
  return topic === undefined ? undefined : faq[topic];
}

export function needsHuman(q:string){
 return /\b(ticket|agent|human support|speak to|talk to|person|appeal|unresolved|still stuck|not helpful|didn.t help|doesn.t help|didn.t work|not working|missing payment|my payment|my application status|locked out|can.t log in)\b/i.test(q);
}
export function fallback(q:string){
 const answer=needsHuman(q)?undefined:findFAQ(q)?.[1];
 return {ai:false,answer:answer||"I can’t resolve that from the contributor FAQ.",escalate:!answer};
}
