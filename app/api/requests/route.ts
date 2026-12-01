import { createHmac } from "node:crypto";
import { isIP } from "node:net";
import { z } from "zod";
import { requestSchema } from "@/lib/schema";
import { serviceClient } from "@/lib/supabase";
import { notifyCustomer, notifyRequest } from "@/lib/notify";
import { siteOrigin } from "@/lib/business";

export const runtime = "nodejs";
const result = (message: string, status: number) => Response.json({message},{status,headers:{"Cache-Control":"no-store"}});
async function readInput(request: Request) {
  const reader = request.body?.getReader();
  if (!reader) throw new Error("Missing request body");
  const decoder = new TextDecoder();
  let size = 0;
  let content = "";
  for (;;) {
    const {done,value} = await reader.read();
    if (done) break;
    size += value.length;
    if (size > 12000) {await reader.cancel(); throw new Error("Request too large");}
    content += decoder.decode(value,{stream:true});
  }
  return JSON.parse(content + decoder.decode());
}

export async function POST(request: Request) {
  const origin = request.headers.get("origin");
  const allowed = [new URL(siteOrigin()).origin];
  if (process.env.VERCEL_URL) allowed.push("https://" + process.env.VERCEL_URL);
  if (process.env.NODE_ENV === "development") allowed.push(new URL(request.url).origin);
  if (!origin || !allowed.includes(origin)) return result("Refresh the page and try again.",403);
  if (request.headers.get("content-type")?.split(";")[0] !== "application/json") return result("Use the website request form.",415);

  let input: unknown;
  try {input = await readInput(request);} catch {return result("The request could not be read.",400);}
  const parsed = requestSchema.safeParse(input);
  const key = z.object({requestKey:z.uuid()}).safeParse(input);
  if (!parsed.success || !key.success || parsed.data.website) return result("Check the request details and try again.",400);
  const database = serviceClient();
  const secret = process.env.RATE_LIMIT_SECRET;
  if (!database || !secret || secret.length < 32) return result("Online requests are currently unavailable. Please call iL Solar.",503);
  const ip = process.env.VERCEL ? request.headers.get("x-vercel-forwarded-for")?.trim() : null;
  if (process.env.VERCEL && (!ip || !isIP(ip))) return result("Online requests are currently unavailable. Please call iL Solar.",503);
  const sender = createHmac("sha256",secret).update(ip || parsed.data.phone.replace(/\D/g,"")).digest("hex");
  const data = {...parsed.data};
  delete data.website;
  const {data: saved, error} = await database.rpc("submit_request",{request_id:key.data.requestKey, sender_hash:sender, payload:data});
  if (error?.code === "P0001") return error.message.includes("already used")
    ? result("This request reference was already used. Refresh and try again.",409)
    : result("Too many attempts. Try again later or call iL Solar.",429);
  if (error || !saved) {
    console.error("Request persistence failed",error?.code);
    return result("We couldn't verify receipt. Try again or call iL Solar.",503);
  }

  if (saved.notification_status !== "sent") {
    const status = await notifyRequest(saved.id,saved.kind);
    const query = database.from("requests").update({notification_status:status}).eq("id",saved.id);
    const {error: trackingError} = await (status === "sent" ? query : query.neq("notification_status","sent"));
    if (trackingError) console.error("Notification tracking failed",trackingError.code);
  }
  if (data.kind === "appointment") {
    const {data: states} = await database.from("requests").select("customer_email_status").eq("id",saved.id).single();
    if (states && !["sent","not_requested"].includes(states.customer_email_status)) {
      const status = await notifyCustomer(saved.id,data.email);
      await database.from("requests").update({customer_email_status:status}).eq("id",saved.id).neq("customer_email_status","sent");
    }
  }
  const message = data.kind === "appointment"
    ? "Your request was received and is pending confirmation from iL Solar."
    : "Your request was received. iL Solar will contact you.";
  return Response.json({message,reference:saved.id},{status:201,headers:{"Cache-Control":"no-store"}});
}

