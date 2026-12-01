"use client";
import Link from "next/link";
import { Menu, Sun, X } from "lucide-react";
import { useState } from "react";
import { buttonVariants } from "@/components/ui/button";

export function Navigation() {
  const [open, setOpen] = useState(false);
  return <header className="header"><div className="wrap nav-row">
    <Link href="/" className="brand"><Sun size={29} strokeWidth={1.65}/> iL Solar</Link>
    <button className="menu-toggle" aria-label={open ? "Close menu" : "Open menu"} aria-controls="site-nav" aria-expanded={open} onClick={() => setOpen(!open)}>{open ? <X/> : <Menu/>}</button>
    <nav id="site-nav" aria-label="Main" className={open ? "nav-links is-open" : "nav-links"} onKeyDown={event => {if (open && event.key === "Escape") {setOpen(false); document.querySelector<HTMLButtonElement>(".menu-toggle")?.focus();}}}>
      {[["About", "about"], ["Services", "services"], ["Portfolio", "projects"], ["Savings", "savings"], ["Contact", "contact"]].map(([label, id]) => <a key={id} href={"#" + id} onClick={() => setOpen(false)}>{label}</a>)}
      <a href="#request" className={buttonVariants({variant:"outline"})} onClick={() => setOpen(false)}>Get a quote</a>
    </nav>
  </div></header>;
}


