import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getProject, getProjects } from "@/lib/supabase";
import { siteOrigin } from "@/lib/business";
import { ProjectMedia } from "@/components/project-media";
import { RequestSlot } from "@/components/interactive-slots";

type Props = {params:Promise<{slug:string}>};
export const revalidate = 300;

export async function generateMetadata({params}:Props): Promise<Metadata> {
  const project = await getProject((await params).slug);
  if (!project) return {title:"Project unavailable | iL Solar",robots:{index:false}};
  const url = "/projects/"+project.slug;
  return {title:project.title+" | iL Solar",description:project.description,alternates:{canonical:url},
    openGraph:{title:project.title,description:project.description,url,images:[{url:project.images[0],alt:project.image_alts[0] || project.title}]}};
}
export default async function ProjectPage({params}:Props) {
  const project = await getProject((await params).slug);
  if (!project) notFound();
  const related = (await getProjects()).filter(item=>item.id!==project.id && item.category===project.category).slice(0,3);
  const breadcrumbs = {"@context":"https://schema.org","@type":"BreadcrumbList",itemListElement:[
    {"@type":"ListItem",position:1,name:"iL Solar",item:new URL("/",siteOrigin()).href},
    {"@type":"ListItem",position:2,name:project.title,item:new URL("/projects/"+project.slug,siteOrigin()).href}
  ]};
  return <main id="main" className="wrap section detail-page">
    <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(breadcrumbs).replace(/</g,"\\u003c")}}/>
    <nav aria-label="Breadcrumb"><Link className="text-link" href="/#projects">Back to projects</Link></nav>
    <div className="intro"><div><p>{project.category}</p><h1>{project.title}</h1></div><div>
      <p>{project.description}</p><dl>
        {project.location && <div><dt>Location</dt><dd>{project.location}</dd></div>}
        {project.capacity_kw && <div><dt>System capacity</dt><dd>{project.capacity_kw} kW</dd></div>}
        {project.completed_on && <div><dt>Completed</dt><dd><time dateTime={project.completed_on}>{project.completed_on}</time></dd></div>}
      </dl><a className="text-link" href="#request">Request a quote for a similar project</a>
    </div></div>
    <div className="project-cover"><Image src={project.images[0]} fill preload sizes="(max-width: 1264px) 95vw, 1216px" alt={project.image_alts[0] || project.title+" solar installation"}/></div>
    <ProjectMedia project={project}/>
    {related.length>0 && <section className="section"><h2>Related projects</h2><ul>{related.map(item=><li key={item.id}><a className="text-link" href={"/projects/"+item.slug}>{item.title}</a></li>)}</ul></section>}
    <section className="section request-grid" id="request"><h2>Planning a similar installation?</h2><RequestSlot project={project.slug}/></section>
  </main>;
}

