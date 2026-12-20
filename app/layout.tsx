import type { Metadata } from "next";
import { GeistSans } from "geist/font/sans";
import "./globals.css";
export const metadata: Metadata = { title:"VEEA \u2014 Human intelligence for better AI", description:"Human-powered AI data services and a private VEEA work platform.", icons:{icon:"/favicon.svg"} };
export default function RootLayout({children}:{children:React.ReactNode}){return <html lang="en" className={GeistSans.variable}><body>{children}</body></html>}
