import { z } from "zod";
import { categories } from "./business";

const optional = (limit: number) => z.string().trim().max(limit).optional();
export const requestSchema = z.object({
  kind: z.enum(["quotation", "appointment", "enquiry"]),
  name: z.string().trim().min(2,"Enter your name.").max(100),
  phone: z.string().trim().regex(/^\+?[0-9 ()-]{8,22}$/, "Enter a valid phone number.").refine(value => /^(?:\d{8,15})$/.test(value.replace(/\D/g,"")), "Enter 8 to 15 digits."),
  email: z.union([z.email("Enter a valid email address.").max(254),z.literal("")]).optional(),
  location: z.string().trim().min(2,"Enter your site location.").max(180),
  details: optional(2000),
  website: optional(200),
  visitType: z.enum(["consultation","site_visit"]).optional(),
  preferredDate: z.union([z.iso.date(),z.literal("")]).optional(),
  preferredTime: z.union([z.string().regex(/^(?:[01]\d|2[0-3]):00$/, "Choose a time on the hour."),z.literal("")]).optional(),
  propertyType: z.enum(["residential","commercial","industrial","land","other"]).optional(),
  monthlyBill: z.string().regex(/^(?:\d{1,8}(?:\.\d{1,2})?)?$/, "Enter a valid bill amount.").optional(),
  roofArea: z.string().regex(/^(?:\d{1,7}(?:\.\d{1,2})?)?$/, "Enter a valid area.").optional(),
  serviceNeeds: optional(300),
  project: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/).max(90).optional(),
  consent: z.boolean().refine(value => value, "Confirm that iL Solar can contact you."),
}).superRefine((value, context) => {
  if (value.kind !== "appointment") return;
  if (!value.visitType) context.addIssue({code:"custom",path:["visitType"],message:"Choose a visit type."});
  const today = new Intl.DateTimeFormat("en-CA",{timeZone:"Asia/Kolkata",year:"numeric",month:"2-digit",day:"2-digit"}).format(new Date());
  if (value.preferredDate && value.preferredDate < today) context.addIssue({code:"custom",path:["preferredDate"],message:"Choose today or a future date."});
  if (value.preferredTime && !value.preferredDate) context.addIssue({code:"custom",path:["preferredDate"],message:"Choose a date with your preferred time."});
  const now = new Intl.DateTimeFormat("en-GB",{timeZone:"Asia/Kolkata",hour:"2-digit",minute:"2-digit",hourCycle:"h23"}).format(new Date());
  if (value.preferredDate === today && value.preferredTime && value.preferredTime <= now) context.addIssue({code:"custom",path:["preferredTime"],message:"Choose a future time in India."});
});
export type RequestInput = z.input<typeof requestSchema>;
export const projectSchema = z.object({
  id: z.uuid().optional(),
  title: z.string().trim().min(3).max(100),
  category: z.enum(categories),
  description: z.string().trim().min(10).max(1500),
  images: z.array(z.url().max(700)).min(1).max(8),
  slug: z.string().max(90).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  location: z.string().trim().max(180),
  capacity_kw: z.number().positive().max(1000000).nullable(),
  completed_on: z.iso.date().nullable(),
  image_alts: z.array(z.string().trim().min(2).max(180)).max(8),
  comparison_images: z.tuple([z.url(),z.url()]).nullable(),
  published: z.boolean(),
});

