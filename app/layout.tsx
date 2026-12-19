import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = { title:"VEEA — Human intelligence for better AI", description:"Human-powered AI data services and a private VEEA work platform.", icons:{icon:"/favicon.svg"} };
export default function RootLayout({children}:{children:React.ReactNode}){return <html lang="en"><body>{children}</body></html>}
