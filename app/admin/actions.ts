"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { authClient, serviceClient } from "@/lib/supabase";
import { requireAdmin } from "@/lib/admin";
import { projectSchema } from "@/lib/schema";
import { notifyCustomer, notifyRequest } from "@/lib/notify";
import { appointmentStatuses, leadStatuses, statuses as statusValues } from "@/lib/lead-tools";

const loginSchema = z.object({email:z.email().max(254),password:z.string().min(1).max(128)});
export async function adminLogin(form: FormData) {
  const client = await authClient();
  const fields = loginSchema.safeParse({email:form.get("email"),password:form.get("password")});
  if (!client || !fields.success) redirect("/admin/login?error=1");
  const {data,error} = await client.auth.signInWithPassword(fields.data);
  if (error || data.user?.app_metadata.role !== "admin") {
    if (data.session) await client.auth.signOut();
    redirect("/admin/login?error=1");
  }
  redirect("/admin");
}
export async function adminLogout() {
  await (await authClient())?.auth.signOut();
  redirect("/admin/login");
}

const uuid = z.uuid();
const statuses = z.enum(statusValues);
export async function updateStatus(form: FormData) {
  const client = await requireAdmin();
  const id = uuid.safeParse(form.get("id"));
  const status = statuses.safeParse(form.get("status"));
  const oldStatus = statuses.safeParse(form.get("oldStatus"));
  if (!id.success || !status.success || !oldStatus.success) redirect("/admin?result=invalid");
  const {data: entry} = await client.from("requests").select("kind,scheduled_date,scheduled_time,updated_at").eq("id",id.data).maybeSingle();
  if (!entry) redirect("/admin?result=error");
  const appointment = entry.kind === "appointment";
  if (!(appointment ? appointmentStatuses : leadStatuses).includes(status.data)) redirect("/admin?result=invalid");
  const slot = status.data === "confirmed" || status.data === "rescheduled";
  const date = z.iso.date().safeParse(form.get("scheduledDate"));
  const time = z.string().regex(/^(?:[01]\d|2[0-3]):00$/).safeParse(form.get("scheduledTime"));
  if (slot && (!date.success || !time.success)) redirect("/admin?result=slot");
  const fields = {status:status.data,scheduled_date:slot ? date.data : entry.scheduled_date,scheduled_time:slot ? time.data : entry.scheduled_time};
  const {error,data} = await client.from("requests").update(fields).eq("id",id.data).eq("status",oldStatus.data).eq("updated_at",String(form.get("updatedAt"))).select("id").maybeSingle();
  if (error?.code === "23505") redirect("/admin?result=conflict");
  if (error?.code === "23514") redirect("/admin?result=slot");
  revalidatePath("/admin");
  redirect("/admin?result=" + (error || !data ? "error" : "saved"));
}

export async function retryNotification(form: FormData) {
  const client = await requireAdmin();
  const id = uuid.safeParse(form.get("id"));
  if (!id.success) redirect("/admin?result=invalid");
  const {data} = await client.from("requests").select("id,kind,notification_status,customer_email_status,details").eq("id",id.data).maybeSingle();
  const service = serviceClient();
  if (!data || !service) redirect("/admin?result=error");
  if (form.get("audience") === "customer") {
    if (data.kind !== "appointment" || !data.details.email || data.customer_email_status === "sent") redirect("/admin?result=invalid");
    const status = await notifyCustomer(data.id,data.details.email);
    const {error} = await service.from("requests").update({customer_email_status:status}).eq("id",data.id).neq("customer_email_status","sent");
    redirect("/admin?result=" + (status === "sent" && !error ? "sent" : "email"));
  }
  if (data.notification_status === "sent") redirect("/admin?result=sent");
  const status = await notifyRequest(data.id,data.kind);
  const {error} = await service.from("requests").update({notification_status:status}).eq("id",data.id).neq("notification_status","sent");
  revalidatePath("/admin");
  redirect("/admin?result=" + (status === "sent" && !error ? "sent" : "email"));
}

function approvedImage(url: string) {
  try {
    const candidate = new URL(url);
    const source = new URL(process.env.SUPABASE_URL || "");
    return candidate.origin === source.origin && candidate.protocol === "https:" &&
      candidate.pathname.startsWith("/storage/v1/object/public/portfolio/") &&
      /\.(jpe?g|png|webp|avif)$/i.test(candidate.pathname) && !candidate.search && !candidate.hash;
  } catch {return false;}
}

export async function saveProject(form: FormData) {
  const client = await requireAdmin();
  const parsed = projectSchema.safeParse({
    id:form.get("id") || undefined, title:form.get("title"), category:form.get("category"), description:form.get("description"),
    images:String(form.get("images") || "").split(/\r?\n/).map(url => url.trim()).filter(Boolean),
    slug:form.get("slug"),location:form.get("location") || "",
    capacity_kw:form.get("capacity") ? Number(form.get("capacity")) : null,
    completed_on:form.get("completedOn") || null,
    image_alts:String(form.get("imageAlts") || "").split(/\r?\n/).map(alt=>alt.trim()).filter(Boolean),
    comparison_images:form.get("before") || form.get("after") ? [form.get("before"),form.get("after")] : null,
    published:form.get("published") === "on",
  });
  if (!parsed.success || ![...parsed.data.images,...(parsed.data.comparison_images ?? [])].every(approvedImage) ||
    (parsed.data.published && (parsed.data.image_alts.length !== parsed.data.images.length || form.get("verified") !== "on"))) redirect("/admin?result=invalid");
  const {id,...data} = parsed.data;
  const values = {...data,updated_at:new Date().toISOString()};
  const query = id ? client.from("projects").update(values).eq("id",id) : client.from("projects").insert(values);
  const {data: saved,error} = await query.select("id").maybeSingle();
  revalidatePath("/");
  revalidatePath("/sitemap.xml");
  revalidatePath("/projects/[slug]","page");
  revalidatePath("/admin");
  redirect("/admin?result=" + (error || !saved ? "error" : "saved") + "#portfolio-admin");
}

const editorialSchema = z.object({
  id:z.uuid().optional(),kind:z.enum(["service","testimonial","setting"]),
  title:z.string().trim().min(2).max(120),body:z.string().trim().min(2).max(1500),
  evidence:z.string().trim().max(700),published:z.boolean(),
});
export async function saveEditorial(form: FormData) {
  const client = await requireAdmin();
  const result = editorialSchema.safeParse({
    id:form.get("id")||undefined,kind:form.get("kind"),title:form.get("title"),body:form.get("body"),
    evidence:form.get("evidence")||"",published:form.get("published")==="on"
  });
  if (!result.success || (result.data.published && result.data.evidence.length<3)) redirect("/admin?result=invalid#editorial");
  const {id,...fields}=result.data;
  const values={...fields,updated_at:new Date().toISOString()};
  const query=id ? client.from("editorial").update(values).eq("id",id) : client.from("editorial").insert(values);
  const {data,error}=await query.select("id").maybeSingle();
  revalidatePath("/");
  redirect("/admin?result="+(data&&!error?"saved":"error")+"#editorial");
}
