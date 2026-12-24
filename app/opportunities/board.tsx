"use client"
import {useState} from "react"
import {Search, ArrowUpRight, ChevronDown} from "lucide-react"

type Job = {id:string,title:string,type:string,description:string,rate:number,locations:string[]}

const LOCATIONS = ["US","Canada","Nigeria"]

export default function Board({jobs}:{jobs:Job[]}){
  const [query,setQuery]=useState("")
  const [type,setType]=useState("")
  const [place,setPlace]=useState("")
  const [order,setOrder]=useState("")
  const results=jobs.filter(job=>(!type||job.type===type)&&(!place||job.locations.includes(place))&&
    [job.title,job.type,job.description].join(" ").toLowerCase().includes(query.trim().toLowerCase()))
  if(order==="rate")results.sort((a,b)=>b.rate-a.rate)
  if(order==="title")results.sort((a,b)=>a.title.localeCompare(b.title))
  return <>
    <div className="board-controls">
      <label><Search size={19}/><input aria-label="Search opportunities" type="search" placeholder="Search by role or keyword" value={query} onChange={e=>setQuery(e.target.value)}/></label>
      <label><select aria-label="Project category" value={type} onChange={e=>setType(e.target.value)}>
        <option value="">All categories</option>
        {Array.from(new Set(jobs.map(j=>j.type))).map(t=><option key={t}>{t}</option>)}
      </select><ChevronDown size={17}/></label>
      <label><select aria-label="Location" value={place} onChange={e=>setPlace(e.target.value)}>
        <option value="">All locations</option>
        {LOCATIONS.map(l=><option key={l}>{l}</option>)}
      </select><ChevronDown size={17}/></label>
      <label><select aria-label="Sort opportunities" value={order} onChange={e=>setOrder(e.target.value)}>
        <option value="">Sort by</option><option value="title">Title A–Z</option><option value="rate">Highest rate</option>
      </select><ChevronDown size={17}/></label>
    </div>
    <div className="board-count" role="status">{results.length} sample {results.length===1?"role":"roles"} · For testing only</div>
    {results.map(job=><article key={job.id}>
      <div>
        <small>{job.type}</small>
        <h2>{job.title}</h2>
        <p>{job.description}</p>
        <div className="board-meta">Remote <span>·</span> {job.locations.join(" & ")} <span>·</span> ${job.rate}/hr</div>
      </div>
      <a className="btn btn-dark" aria-label={"Apply for "+job.title} href={"/contributor#Opportunities/"+encodeURIComponent(job.id)}>Apply <ArrowUpRight size={17}/></a>
    </article>)}
    {!results.length&&<div className="board-empty">{jobs.length?<><p>No roles match your search.</p><button className="btn btn-dark" onClick={()=>{setQuery("");setType("");setPlace("")}}>Clear filters</button></>:"No roles are currently open."}</div>}
  </>
}
