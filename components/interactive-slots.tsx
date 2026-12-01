"use client";
import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";

function LoadingBlock({label}:{label:string}) {
  return <div className="interactive-loading" role="status"><span>{label}</span><div aria-hidden="true"/><div aria-hidden="true"/></div>;
}
const RequestPanel = dynamic(() => import("./request-panel").then(module=>module.RequestPanel),{ssr:false,loading:()=> <LoadingBlock label="Loading request form…"/>});
const Calculator = dynamic(() => import("./savings-calculator").then(module=>module.Calculator),{ssr:false,loading:()=> <LoadingBlock label="Loading solar estimate…"/>});

function useProximity() {
  const ref=useRef<HTMLDivElement>(null);
  const [ready,setReady]=useState(false);
  useEffect(()=>{
    const node=ref.current;
    if (!node) return;
    const observer=new IntersectionObserver(entries=>{
      if (entries.some(entry=>entry.isIntersecting)) {setReady(true);observer.disconnect();}
    },{rootMargin:"440px 0px"});
    observer.observe(node);
    return ()=>observer.disconnect();
  },[]);
  return {ref,ready};
}

export function RequestSlot({project}:{project?:string}) {
  const {ref,ready}=useProximity();
  return <div ref={ref} className="interactive-slot">{ready ? <RequestPanel project={project}/> : <LoadingBlock label="Request a quotation or visit"/>}</div>;
}
export function CalculatorSlot() {
  const {ref,ready}=useProximity();
  return <div ref={ref} className="interactive-slot">{ready ? <Calculator/> : <LoadingBlock label="Solar savings estimate"/>}</div>;
}

