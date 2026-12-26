import Nav from "@/components/Nav"
import Footer from "@/components/Footer"
import {seed} from "../data"
import Board from "./board"

export const metadata = {title:"Contributor opportunities | Mauliv"}

export default function Page(){
  const jobs = seed().projects.filter(p=>p.status==="Open")
    .map(({id,title,type,description,rate,locations})=>({id,title,type,description,rate,
      locations:Array.isArray(locations)&&locations.length?locations:["US","Canada"]}))
  return <div className="corporate job-board">
    <Nav/>
    <main className="wrap">
      <div className="eyebrow">Contributors</div>
      <h1>Browse opportunities</h1>
      <p className="lead">Remote projects for contributors in the United States and Canada.</p>
      <Board jobs={jobs}/>
    </main>
    <Footer/>
  </div>
}
