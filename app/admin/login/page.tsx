import Link from "next/link";
import type { Metadata } from "next";
import { adminLogin } from "../actions";
import { supabaseConfig } from "@/lib/supabase";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {title:"Administrator sign-in | iL Solar",robots:{index:false,follow:false}};

export default async function Login({searchParams}: {searchParams: Promise<{error?: string}>}) {
  const {error} = await searchParams;
  return <main id="main" className="wrap section utility-page">
    <Link href="/" className="text-link">Back to iL Solar</Link>
    <h1>Admin sign-in</h1>
    {supabaseConfig() ? <form className="admin-form" action={adminLogin}>
      <label>Email<input name="email" type="email" autoComplete="username" maxLength={254} required/></label>
      <label>Password<input name="password" type="password" autoComplete="current-password" maxLength={128} required/></label>
      <Button type="submit">Sign in</Button>
      {error && <p role="alert">Sign-in failed. Check your credentials and administrator access.</p>}
    </form> : <p>Administrator sign-in is unavailable until Supabase is configured.</p>}
  </main>;
}
