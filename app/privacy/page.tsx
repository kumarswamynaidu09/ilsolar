import Link from "next/link";
import type { Metadata } from "next";
import { business } from "@/lib/business";

export const metadata: Metadata = {title:"Request privacy | iL Solar",alternates:{canonical:"/privacy"}};

export default function Privacy() {
  return <main id="main" className="wrap section utility-page"><Link className="text-link" href="/">Back to iL Solar</Link><h1>Request privacy</h1><p>When you submit a request, iL Solar receives your contact and site details so staff can respond. The website uses Supabase to store the request and Resend to notify staff and send an appointment acknowledgement when you provide an email address. A short-lived abuse-prevention record helps limit repeated submissions.</p><p>Google receives your browser request when you choose to load the location map. To ask about or request deletion of your enquiry data, call <a href={"tel:" + business.tel}>{business.phone}</a>.</p></main>;
}
