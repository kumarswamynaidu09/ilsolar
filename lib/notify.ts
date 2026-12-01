import "server-only";
import { Resend } from "resend";
import { siteOrigin } from "./business";

export async function notifyCustomer(id: string, to?: string) {
  if (!to) return "not_requested";
  const {RESEND_API_KEY, REQUEST_EMAIL_FROM} = process.env;
  if (!RESEND_API_KEY || !REQUEST_EMAIL_FROM) return "unconfigured";
  try {
    const {error} = await new Resend(RESEND_API_KEY).emails.send({
      from:REQUEST_EMAIL_FROM, to,
      subject:"iL Solar received your appointment request",
      text:"Reference: " + id + "\nYour appointment is pending. iL Solar will contact you to confirm availability. If you did not request an appointment, you can disregard this email.",
    },{idempotencyKey:"ilsolar-customer-"+id});
    return error ? "failed" : "sent";
  } catch {return "failed";}
}

export async function notifyRequest(id: string, kind: string): Promise<"sent" | "failed" | "unconfigured"> {
  const {RESEND_API_KEY, REQUEST_EMAIL_FROM, REQUEST_EMAIL_TO} = process.env;
  if (!RESEND_API_KEY || !REQUEST_EMAIL_FROM || !REQUEST_EMAIL_TO) return "unconfigured";
  try {
    const {error} = await new Resend(RESEND_API_KEY).emails.send({
      from:REQUEST_EMAIL_FROM,
      to:REQUEST_EMAIL_TO,
      subject:"New iL Solar " + kind + " request",
      text:"Request " + id + " is available in the administrator dashboard: " + new URL("/admin",siteOrigin()).href,
    },{idempotencyKey:"ilsolar-request-" + id});
    return error ? "failed" : "sent";
  } catch {return "failed";}
}

