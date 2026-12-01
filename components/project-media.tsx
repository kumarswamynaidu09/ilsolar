"use client";
import Image from "next/image";
import { useState } from "react";
import { Portfolio } from "./portfolio";
import type { Project } from "@/lib/business";

export function ProjectMedia({project}: {project: Project}) {
  const [split,setSplit] = useState(50);
  const comparison = project.comparison_images;
  return <>
    <Portfolio projects={[project]} showFilters={false}/>
    {comparison && comparison.length === 2 && <section className="section"><h2>Before and after</h2>
      <div className="comparison">
        <Image src={comparison[0]} fill sizes="(max-width: 700px) 95vw, 950px" alt={project.title+" before installation"}/>
        <Image src={comparison[1]} fill sizes="(max-width: 700px) 95vw, 950px" alt={project.title+" after installation"} style={{clipPath:"inset(0 "+(100-split)+"% 0 0)"}}/>
      </div>
      <label>Reveal the completed installation <input type="range" min={0} max={100} value={split} onChange={event=>setSplit(Number(event.target.value))}/></label>
    </section>}
  </>;
}

