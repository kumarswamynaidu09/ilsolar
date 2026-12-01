import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";

export default function NotFound() {
  return <main id="main" className="wrap section utility-page"><h1>Page unavailable</h1><p>Visit the iL Solar homepage to browse published projects or make an enquiry.</p><Link className={buttonVariants()} href="/">Back to iL Solar</Link></main>;
}

