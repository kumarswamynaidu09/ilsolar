"use client";
import Image from "next/image";
import Link from "next/link";
import * as Dialog from "@radix-ui/react-dialog";
import { X } from "lucide-react";
import { useRef, useState } from "react";
import { categories, type Project } from "@/lib/business";

export function Portfolio({ projects, showFilters = true }: { projects: Project[]; showFilters?: boolean }) {
  const [filter, setFilter] = useState("All");
  const [image, setImage] = useState(0);
  const picture=useRef<HTMLDivElement>(null);
  async function selectPhoto(index:number) {
    setImage(index);
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    try {
      const {animate}=await import("motion");
      if (picture.current) animate(picture.current,{opacity:[.72,1]},{duration:.2});
    } catch { /* Photo navigation remains available when motion cannot load. */ }
  }
  const visible = projects.filter(project => filter === "All" || project.category === filter);
  return <>
    {showFilters && <div className="filters" aria-label="Filter projects">{["All", ...categories].map(category => <button key={category} type="button" aria-pressed={filter === category} onClick={() => setFilter(category)}>{category}</button>)}</div>}
    {visible.length ? <div className="project-grid">{visible.map(project => <Dialog.Root key={project.id} onOpenChange={() => setImage(0)}>
      <Dialog.Trigger asChild><button className="project"><Image src={project.images[0]} alt="" width={600} height={400} sizes="(max-width: 720px) 100vw, 33vw" /><span>{project.category}</span><strong>{showFilters ? project.title : "Open installation gallery"}</strong></button></Dialog.Trigger>
      <Dialog.Portal><Dialog.Overlay className="overlay"/><Dialog.Content className="dialog">
        <Dialog.Close className="dialog-close" aria-label="Close project"><X/></Dialog.Close>
        <Dialog.Title>{project.title}</Dialog.Title><Dialog.Description>{project.description}</Dialog.Description>
        {showFilters && <Link className="text-link" href={"/projects/"+project.slug}>View project details</Link>}
        <div ref={picture}><Image src={project.images[image]} width={960} height={620} sizes="(max-width: 720px) 90vw, 760px" alt={project.image_alts?.[image] || project.title + " installation photo " + (image + 1)} /></div>
        {project.images.length > 1 && <div className="filters" aria-label="Choose project photo">{project.images.map((_, index) => <button key={index} type="button" aria-pressed={index === image} onClick={() => void selectPhoto(index)}>Photo {index + 1}</button>)}</div>}
      </Dialog.Content></Dialog.Portal>
    </Dialog.Root>)}</div> :
      <div key={filter} className="portfolio-empty" role="status"><strong>{filter === "All" ? "Project photographs are currently unavailable" : "No published " + filter.toLowerCase() + " projects"}</strong><p>Contact iL Solar to discuss the type of installation you’re planning.</p>{showFilters && <a className="text-link" href="#request">Discuss your site</a>}</div>}
  </>;
}


