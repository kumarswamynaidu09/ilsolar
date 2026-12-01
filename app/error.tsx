"use client";
import Link from "next/link";
import { Button } from "@/components/ui/button";
export default function ErrorPage({reset}:{reset:()=>void}) {
  return <main id="main" className="wrap section utility-page"><h1>This page couldn’t load.</h1><p>You can retry or go back to the iL Solar homepage.</p><div className="filters"><Button onClick={reset}>Retry</Button><Link className="text-link" href="/">Home</Link></div></main>;
}

