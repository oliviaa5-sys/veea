import Nav from "@/components/Nav"
import {seed} from "../data"
import Board from "./board"

export const metadata = {title:"Contributor opportunities | VEEA"}

export default function Page(){
  const jobs = seed().projects.filter(p=>p.status==="Open")
    .map(({id,title,type,description,rate})=>({id,title,type,description,rate}))
  return <div className="corporate job-board">
    <Nav/>
    <main className="wrap">
      <div className="eyebrow">Contributors</div>
      <h1>Browse opportunities</h1>
      <p>Remote projects for contributors in the United States and Canada.</p>
      <Board jobs={jobs}/>
    </main>
  </div>
}
