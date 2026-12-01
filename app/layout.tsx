import type { Metadata } from "next";
import { business, siteOrigin } from "@/lib/business";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(siteOrigin()),
  title: "iL Solar | Solar Power Plant Construction in Eluru",
  description: "Discuss solar power plant construction, request a quotation or arrange a site visit with iL Solar in Eluru, Andhra Pradesh.",
  alternates: { canonical: "/" },
  openGraph: { type: "website", locale: "en_IN", siteName: business.name, images: [{url:"/solar-field.jpg",alt:"Illustrative solar installation"}] },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <html lang="en-IN"><body><a className="skip" href="#main">Skip to content</a>{children}</body></html>;
}
