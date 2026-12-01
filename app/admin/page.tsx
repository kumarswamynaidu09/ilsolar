import type { Metadata } from "next";
import { categories, type Project } from "@/lib/business";
import { requireAdmin } from "@/lib/admin";
import { Button } from "@/components/ui/button";
import { appointmentStatuses, leadStatuses, leadSearch, requestKinds as kinds, statuses } from "@/lib/lead-tools";
import { adminLogout, retryNotification, saveEditorial, saveProject, updateStatus } from "./actions";

export const metadata: Metadata = {title:"iL Solar admin",robots:{index:false,follow:false}};
export const dynamic = "force-dynamic";
const feedback: Record<string,string> = {
  invalid:"Check the fields and use HTTPS image URLs from the Supabase portfolio bucket.",
  error:"The change could not be saved. Refresh and try again.",
  slot:"Choose a future date and time in India.", conflict:"That confirmed time is already assigned. Choose another time.",
  saved:"Changes saved.", sent:"Notification sent.", email:"Notification could not be sent. Check the Resend configuration and retry.",
};
const statusLabel=(value:string)=>value[0].toUpperCase()+value.slice(1).replaceAll("_"," ");
const formatter = new Intl.DateTimeFormat("en-IN",{dateStyle:"medium",timeStyle:"short",timeZone:"Asia/Kolkata"});
type Request = {id:string;kind:string;status:string;notification_status:string;customer_email_status:string;created_at:string;updated_at:string;scheduled_date:string|null;scheduled_time:string|null;details:{name:string;phone:string;email?:string;location:string;details?:string;visitType?:string;preferredDate?:string;preferredTime?:string;project?:string;propertyType?:string;monthlyBill?:string;roofArea?:string;serviceNeeds?:string}};
type AdminProject = Project & {published:boolean};

function ProjectForm({project}: {project?: AdminProject}) {
  return <form action={saveProject} className="admin-form">
    {project && <input type="hidden" name="id" value={project.id}/>}
    <label>Project title<input name="title" defaultValue={project?.title} required maxLength={100}/></label>
    <label>URL slug<input name="slug" defaultValue={project?.slug} required maxLength={90} pattern="[a-z0-9]+(-[a-z0-9]+)*"/></label>
    <label>Location (optional)<input name="location" defaultValue={project?.location ?? ""} maxLength={180}/></label>
    <label>Verified capacity in kW (optional)<input name="capacity" type="number" min=".01" step="any" defaultValue={project?.capacity_kw ?? ""}/></label>
    <label>Completion date (optional)<input name="completedOn" type="date" defaultValue={project?.completed_on ?? ""}/></label>
    <label>Category<select name="category" defaultValue={project?.category}>{categories.map(category => <option key={category}>{category}</option>)}</select></label>
    <label>Project description<textarea name="description" defaultValue={project?.description} required maxLength={1500}/></label>
    <label>Approved image URLs, one per line<textarea name="images" defaultValue={project?.images.join("\n")} required rows={3} maxLength={5600}/></label>
    <label>Image descriptions, one per line<textarea name="imageAlts" defaultValue={project?.image_alts.join("\n")}/></label>
    <label>Verified before image URL (optional)<input name="before" type="url" defaultValue={project?.comparison_images?.[0]}/></label>
    <label>Verified after image URL (optional)<input name="after" type="url" defaultValue={project?.comparison_images?.[1]}/></label>
    <label className="check"><input name="verified" type="checkbox"/> I verified the facts, ownership and publication permission.</label>
    <label className="check"><input name="published" type="checkbox" defaultChecked={project?.published}/> Publish approved project</label>
    <Button type="submit">{project ? "Save project" : "Create project"}</Button>
  </form>;
}
type Editorial = {id:string;kind:string;title:string;body:string;evidence:string;published:boolean};
function EditorialForm({item}:{item?:Editorial}) {
  return <form className="admin-form" action={saveEditorial}>
    {item && <input type="hidden" name="id" value={item.id}/>}
    <label>Content type<select name="kind" defaultValue={item?.kind}><option value="service">Service</option><option value="testimonial">Testimonial</option><option value="setting">Business setting</option></select></label>
    <label>Title or customer display name<input name="title" required maxLength={120} defaultValue={item?.title}/></label>
    <label>Public text<textarea name="body" required maxLength={1500} defaultValue={item?.body}/></label>
    <label>Private approval or source reference<input name="evidence" maxLength={700} defaultValue={item?.evidence}/></label>
    <label className="check"><input type="checkbox" name="published" defaultChecked={item?.published}/> Publish approved content</label>
    <Button type="submit">Save content</Button>
  </form>;
}

export default async function Admin({searchParams}: {searchParams:Promise<{result?:string;kind?:string;page?:string;q?:string;status?:string}>}) {
  const client = await requireAdmin();
  const params = await searchParams;
  const kind = kinds.find(item => item === params.kind) || "all";
  const page = /^\d{1,4}$/.test(params.page || "") ? Number(params.page) : 0;
  const q=leadSearch(typeof params.q === "string" ? params.q : "");
  const status=statuses.find(value=>value===params.status);
  const filterParams = new URLSearchParams({kind,...(q?{q}:{}),...(status?{status}:{})});
  let query = client.from("requests").select("id,kind,status,notification_status,customer_email_status,created_at,updated_at,scheduled_date,scheduled_time,details",{count:"exact"}).order("created_at",{ascending:false}).order("id").range(page*25,page*25+24);
  if (kind !== "all") query = query.eq("kind",kind);
  if (status) query = query.eq("status",status);
  if (q) query = query.or(["name","phone","email","location"].map(field=>"details->>"+field+".ilike.*"+q+"*").join(","));
  const [requests,projects,editorial, pending] = await Promise.all([
    query,client.from("projects").select("*").order("updated_at",{ascending:false}),
    client.from("editorial").select("*").order("updated_at",{ascending:false}),
    client.from("requests").select("id",{head:true,count:"exact"}).eq("status","pending"),
  ]);
  return <main id="main" className="wrap section admin-shell">
    <div className="admin-toolbar"><h1>iL Solar admin</h1><form action={adminLogout}><Button variant="secondary">Sign out</Button></form></div>
    <nav className="filters" aria-label="Dashboard sections"><a className="text-link" href="#requests">Requests</a><a className="text-link" href="#portfolio-admin">Portfolio</a><a className="text-link" href="#editorial">Content and settings</a></nav>
    <dl className="admin-overview"><div><dt>Pending requests</dt><dd>{pending.count ?? "—"}</dd></div><div><dt>Published projects</dt><dd>{projects.data?.filter(project=>project.published).length ?? "—"}</dd></div></dl>
    {params.result && Object.hasOwn(feedback,params.result) && <p role="status">{feedback[params.result]}</p>}
    <section className="section" id="requests"><h2>Requests</h2>
      <form action="/admin" className="lead-search">
        <input type="hidden" name="kind" value={kind}/>
        <label>Search contact or site<input name="q" type="search" defaultValue={q} maxLength={90}/></label>
        <label>Status<select name="status" defaultValue={status ?? ""}><option value="">Any status</option>{statuses.map(value=><option key={value} value={value}>{statusLabel(value)}</option>)}</select></label>
        <Button type="submit">Filter</Button>
        <a className="text-link" href={"/admin/export?"+filterParams}>Export filtered CSV</a>
      </form>
      <nav className="filters" aria-label="Filter requests">{kinds.map(item => <a className="button button-outline" key={item} href={"/admin?kind="+item} aria-current={kind === item ? "page" : undefined}>{item[0].toUpperCase()+item.slice(1)}</a>)}</nav>
      {requests.error && <p role="alert">Requests could not be loaded.</p>}
      {!requests.error && !requests.data?.length && <p>No requests on this page.</p>}
      <div className="admin-list">{((requests.data || []) as Request[]).map(request => <article key={request.id}>
        <h3>{request.details.name} ({request.kind})</h3>
        <p>{formatter.format(new Date(request.created_at))} IST. Contact {request.details.phone}{request.details.email ? " or " + request.details.email : ""}.</p>
        <p>Site: {request.details.location}</p><p>Reference: {request.id}</p>{request.details.details && <p>{request.details.details}</p>}
        <dl>{[["Property",request.details.propertyType],["Monthly bill (₹)",request.details.monthlyBill],["Roof area (m²)",request.details.roofArea],["Needs",request.details.serviceNeeds],["Project",request.details.project]].filter(([,value])=>value).map(([label,value])=><div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
        {request.kind === "appointment" && <p>{request.details.visitType === "site_visit" ? "Site visit" : "Consultation"}{request.details.preferredDate && ", preferred date " + request.details.preferredDate}{request.details.preferredTime && " at " + request.details.preferredTime} IST. Customer acknowledgement: {request.customer_email_status}.</p>}
        <p>Staff email: {request.notification_status}</p>
        <form action={updateStatus}>
          <input type="hidden" name="id" value={request.id}/><input type="hidden" name="oldStatus" value={request.status}/><input type="hidden" name="updatedAt" value={request.updated_at}/>
          <label>Status<select name="status" defaultValue={request.status}>{(request.kind === "appointment" ? [...new Set([request.status,...appointmentStatuses])] : leadStatuses).map(value => <option key={value} value={value}>{statusLabel(value)}</option>)}</select></label>
          {request.kind === "appointment" && <><label>Scheduled date in IST<input name="scheduledDate" type="date" defaultValue={request.scheduled_date ?? request.details.preferredDate}/></label><label>Scheduled time in IST<input name="scheduledTime" type="time" step={3600} defaultValue={request.scheduled_time?.slice(0,5) ?? request.details.preferredTime}/></label></>}
          <Button type="submit">Update status</Button>
        </form>
        {request.notification_status !== "sent" && <form action={retryNotification}><input type="hidden" name="id" value={request.id}/><Button variant="secondary">Retry staff email</Button></form>}
        {request.kind==="appointment" && request.details.email && request.customer_email_status!=="sent" && <form action={retryNotification}><input type="hidden" name="id" value={request.id}/><input type="hidden" name="audience" value="customer"/><Button variant="secondary">Retry customer acknowledgement</Button></form>}
      </article>)}</div>
      <nav className="filters" aria-label="Request pages">{page > 0 && <a className="text-link" href={`/admin?${filterParams}&page=${page-1}`}>Previous page</a>}{(requests.count ?? 0) > (page+1)*25 && <a className="text-link" href={`/admin?${filterParams}&page=${page+1}`}>Next page</a>}</nav>
    </section>
    <section id="portfolio-admin"><h2>Portfolio</h2><p>Upload approved photographs to the Supabase portfolio bucket before adding their public URLs. Clear the publish checkbox to withdraw a project.</p>
      <ProjectForm/>
      {projects.error && <p role="alert">Projects could not be loaded.</p>}
      {((projects.data || []) as AdminProject[]).map(project => <details key={project.id}><summary>{project.title} ({project.published ? "Published" : "Draft"})</summary><ProjectForm project={project}/></details>)}
    </section>
    <section id="editorial" className="section"><h2>Content and settings</h2><p>For settings, use enquiry_intro or hours_note as the title. Approval references are private.</p>
    {editorial.error && <p role="alert">Content could not be loaded.</p>}<EditorialForm/>
    {((editorial.data ?? []) as Editorial[]).map(item=><details key={item.id}><summary>{item.title} ({item.kind})</summary><EditorialForm item={item}/></details>)}
    </section>
  </main>;
}
