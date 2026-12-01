import Image from "next/image";
import { ArrowDown, Building2, Compass, MapPin, MessageCircle, Phone, PlugZap, ScanLine, Sun, SunMedium } from "lucide-react";
import { business, siteOrigin } from "@/lib/business";
import { getEditorial, getProjects } from "@/lib/supabase";
import { LocationMap, StickyContact, VerifiedTestimonials } from "@/components/editorial-ui";
import { HeroViewer } from "@/components/hero-viewer";
import { Navigation } from "@/components/navigation";
import { Portfolio } from "@/components/portfolio";
import { CalculatorSlot, RequestSlot } from "@/components/interactive-slots";
import { buttonVariants } from "@/components/ui/button";

export const revalidate = 300;

const services = [
  { icon: ScanLine, title: "Site assessment", text: "Discuss available space, site access and electricity demand before defining the scope." },
  { icon: Building2, title: "Solar plant construction", text: "Explore rooftop or ground-mounted layouts, mounting and electrical installation." },
  { icon: PlugZap, title: "Commissioning", text: "Discuss inspection, testing, handover and the steps needed for grid connection." },
];
const processSteps = [
  ["Share your requirements", "Start with the site location and a recent electricity bill."],
  ["Assess the site", "Review shading, usable area, structural constraints and grid access."],
  ["Agree on the scope", "Review the proposed system, quotation and installation plan."],
  ["Build and commission", "Install the system, complete checks and coordinate handover."],
];
const questions = [
  ["What should I bring to a consultation?", "A recent electricity bill, the site address and any roof plans or land details give us a starting point."],
  ["How much space will a solar plant need?", "Space depends on system size, panel layout, access, shading and the structure or land available. A site assessment helps establish what fits."],
  ["How long does installation take?", "Timing depends on plant size, equipment availability, site readiness and any approvals. Discuss a proposed schedule during quotation."],
  ["Does requesting a visit confirm my appointment?", "Your request stays pending until iL Solar contacts you to confirm availability."],
];

export default async function Home() {
  const [projects,editorial] = await Promise.all([getProjects(),getEditorial()]);
  const verifiedServices=editorial.filter(item=>item.kind==="service");
  const testimonials=editorial.filter(item=>item.kind==="testimonial");
  const setting=(key:string)=>editorial.find(item=>item.kind==="setting" && item.title===key)?.body;
  const whatsapp = process.env.WHATSAPP_VERIFIED === "true" ? "https://wa.me/919440316267" : null;
  const structured = {
    "@context": "https://schema.org", "@type": "LocalBusiness", name: business.name,
    url: siteOrigin(), telephone: business.tel, hasMap: business.map,
    ...(setting("hours_note") ? {} : {openingHours:"Mo-Su 00:00-24:00"}),
    address: { "@type": "PostalAddress", streetAddress: "P464+M2W, Agraharam", addressLocality: "Eluru", addressRegion: "Andhra Pradesh", postalCode: "534002", addressCountry: "IN" },
  };
  return <>
    <script type="application/ld+json" dangerouslySetInnerHTML={{__html: JSON.stringify(structured).replace(/</g, "\\u003c")}} />
    {verifiedServices.length>0 && <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(verifiedServices.map(item=>({"@context":"https://schema.org","@type":"Service",name:item.title,description:item.body,provider:{"@type":"LocalBusiness",name:business.name,url:siteOrigin()}}))).replace(/</g,"\\u003c")}}/>}
    <Navigation />
    <main id="main">
      <section className="hero" aria-labelledby="hero-title">
        <picture className="hero-media">
          <source media="(max-width: 700px)" type="image/avif" srcSet="/solar-portrait.avif" />
          <source type="image/avif" srcSet="/solar-wide-960.avif 960w, /solar-wide.avif 1536w" sizes="100vw" />
          <Image src="/solar-field.jpg" fill unoptimized alt="" loading="eager" fetchPriority="high" className="hero-photo" />
        </picture>
        <div className="hero-shade" />
        <div className="wrap hero-content">
          <h1 id="hero-title">Built for<br />the sun.</h1>
          <p>Solar power plant construction in Eluru, Andhra Pradesh.</p>
          <a href="#request" className={buttonVariants()}>Request a quotation</a>
        </div>
        <div className="wrap hero-bottom"><a href="#about" className="hero-scroll" aria-label="Explore iL Solar"><ArrowDown size={19} /></a><span>Illustrative solar installation</span><HeroViewer /></div>
      </section>
      <div className="location-band"><div className="wrap location-inner"><span><MapPin size={19} /> Based in Eluru, Andhra Pradesh</span><a href={"tel:" + business.tel}><Phone size={18} /> {business.phone}</a></div></div>
      <section id="about" className="wrap section intro">
        <div><h2>Solar construction starts with the site.</h2></div>
        <div><p>iL Solar is a solar power plant construction company based in Agraharam, Eluru. Tell us about your property, electricity use and plans so we can discuss what your site can support.</p><a className="text-link" href="#request">Talk to iL Solar</a></div>
      </section>
      <section id="services" className="section white"><div className="wrap">
        <h2 className="section-reveal">{verifiedServices.length ? "Solar services" : "Plan your installation"}</h2><p className="lede">{verifiedServices.length ? "Ask how these services can fit the requirements of your site." : "Discuss the scope for your site with iL Solar."}</p>
        <div className="services">{(verifiedServices.length ? verifiedServices.map(item=>({icon:Sun,title:item.title,text:item.body})) : services).map(({ icon: Icon, title, text }) => <article key={title}><h3><Icon size={26} strokeWidth={1.6}/>{title}</h3><p>{text}</p></article>)}</div>
      </div></section>
      <section id="projects" className="wrap section"><h2 className="section-reveal">Project portfolio</h2><Portfolio projects={projects} /></section>
      <section id="process" className="dark section"><div className="wrap process"><div><Compass size={32} strokeWidth={1.5}/><h2>From first conversation to commissioning.</h2></div><ol>{processSteps.map(([title, detail]) => <li key={title}><h3>{title}</h3><p>{detail}</p></li>)}</ol></div></section>
      <section id="savings" className="wrap section savings"><div><SunMedium size={38} strokeWidth={1.5}/><h2>Make daylight work for you.</h2><ul className="benefits"><li>Use your roof or available land to generate electricity on site.</li><li>Reduce grid purchases when generation overlaps with demand.</li><li>Estimate the portion of your energy costs that solar could offset.</li></ul></div><CalculatorSlot /></section>
      <section className="white section" id="reviews"><div className="wrap intro"><h2>Google listing rating</h2><div><div className="rating"><span aria-hidden="true">★★★★★</span><strong>5.0 out of 5</strong></div><p>Based on five reviews recorded in the Google listing.</p><a className="text-link" href={business.map}>Find the business on Google Maps</a></div></div>{testimonials.length>0 && <div className="wrap"><VerifiedTestimonials items={testimonials}/></div>}</section>
      <section className="wrap section intro" id="faq"><h2 className="section-reveal">Frequently asked questions</h2><div>{questions.map(([question, answer]) => <details key={question}><summary>{question}</summary><p>{answer}</p></details>)}</div></section>
      <section className="dark section" id="request"><div className="wrap request-grid"><div><h2>Tell us about your solar plans.</h2><p>{setting("enquiry_intro") || "Share the site location and how much electricity you use to start a conversation."}</p><a className="contact-link" href={"tel:" + business.tel}><Phone size={18} /> {business.phone}</a></div><RequestSlot /></div></section>
      <section className="wrap section intro" id="contact">
        <div>
          <h2>Find iL Solar in Eluru.</h2>
          <p><strong>{business.ceo}</strong><br />CEO, iL Solar</p>
          <address>
            {business.address}<br />
            <a className="text-link" href={"tel:" + business.tel}>Call {business.phone}</a>
            {whatsapp && <><br /><a className="text-link" href={whatsapp}><MessageCircle size={17} /> WhatsApp iL Solar</a></>}
          </address>
          <p>{setting("hours_note") || "Google listing hours: Open 24 hours"}</p>
        </div>
        <LocationMap />
      </section>
    </main>
    <StickyContact/>
    <footer className="dark footer"><div className="wrap footer-inner"><div><a className="brand" href="#"><Sun size={27}/> iL Solar</a><p>Solar power plant construction in Eluru.</p></div><nav aria-label="Footer"><a href="#services">Services</a><a href="#projects">Portfolio</a><a href="#contact">Contact</a><a href="/privacy">Privacy</a></nav></div></footer>
  </>;
}
