"use client";
import { useEffect, useState } from "react";
import { Phone, Sun, X } from "lucide-react";
import { business } from "@/lib/business";

export function VerifiedTestimonials({items}:{items:{id:string;title:string;body:string}[]}) {
  if (!items.length) return null;
  return <div className="testimonials">{items.map(item=><figure key={item.id}><blockquote>{item.body}</blockquote><figcaption>{item.title}</figcaption></figure>)}</div>;
}

export function StickyContact() {
  const [visible,setVisible] = useState(false);
  useEffect(()=>{
    const form = document.querySelector("#request");
    const hero = document.querySelector(".hero");
    if (!hero || !form) return;
    const observer = new IntersectionObserver(entries=>{
      for(const entry of entries) entry.target.setAttribute("data-contact-in-view",String(entry.isIntersecting));
      setVisible(hero.getAttribute("data-contact-in-view")==="false" && form.getAttribute("data-contact-in-view")!=="true");
    });
    observer.observe(hero);observer.observe(form);
    return ()=>observer.disconnect();
  },[]);
  if (!visible) return null;
  return <nav className="mobile-contact" aria-label="Quick contact"><a href={"tel:"+business.tel}><Phone size={17}/> Call iL Solar</a><a href="#request"><Sun size={17}/> Request a quote</a></nav>;
}

export function LocationMap() {
  const [loaded,setLoaded]=useState(false);
  return <div className="map">
    {loaded ? <iframe title="Map of iL Solar in Agraharam, Eluru" src="https://maps.google.com/maps?q=P464%2BM2W%20Agraharam%20Eluru&output=embed" loading="lazy" referrerPolicy="no-referrer-when-downgrade"/>
      : <div className="map-preview"><p>Agraharam, Eluru</p><button type="button" className="button button-outline" onClick={()=>setLoaded(true)}>Load Google map</button></div>}
    <a href={business.map} className="text-link">Open directions in Google Maps</a>
  </div>;
}

export function ReceiptToast({message,onDismiss}: {message:string;onDismiss:()=>void}) {
  return <div className="receipt-toast"><p role="status">{message}</p><button type="button" aria-label="Dismiss receipt" onClick={onDismiss}><X size={19}/></button></div>;
}

