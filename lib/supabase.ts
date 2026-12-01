import "server-only";
import { createClient } from "@supabase/supabase-js";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import type { Project } from "./business";

export function supabaseConfig() {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_PUBLISHABLE_KEY;
  return url && key ? {url,key} : null;
}

export function serviceClient() {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  return url && key ? createClient(url,key,{auth:{autoRefreshToken:false,persistSession:false}}) : null;
}

export async function authClient() {
  const config = supabaseConfig();
  if (!config) return null;
  const jar = await cookies();
  return createServerClient(config.url,config.key,{cookies:{
    getAll: () => jar.getAll(),
    setAll: entries => {
      try {for (const {name,value,options} of entries) jar.set(name,value,options);}
      catch { /* Proxy refreshes sessions for server components. */ }
    },
  }});
}

const projectFields = "id,title,category,description,images,slug,location,capacity_kw,completed_on,image_alts,comparison_images";
export function publicClient() {
  const config = supabaseConfig();
  return config ? createClient(config.url,config.key,{auth:{persistSession:false}}) : null;
}

export async function getProject(slug: string): Promise<Project | null> {
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug) || slug.length > 90) return null;
  const client = publicClient();
  const result = await client?.from("projects").select(projectFields).eq("published",true).eq("slug",slug).maybeSingle();
  return result?.data as Project | null ?? null;
}

export async function getEditorial() {
  const client = publicClient();
  if (!client) return [];
  const {data,error} = await client.from("editorial").select("id,kind,title,body").eq("published",true).order("updated_at",{ascending:false}).limit(50);
  if (error) console.error("Editorial content unavailable",error.code);
  return data ?? [];
}

export async function getProjects(): Promise<Project[]> {
  const config = supabaseConfig();
  if (!config) return [];
  const {data,error} = await createClient(config.url,config.key,{auth:{persistSession:false}}).from("projects")
    .select(projectFields).eq("published",true).order("updated_at",{ascending:false}).limit(60);
  if (error) {
    console.error("Portfolio unavailable", error.code);
    return [];
  }
  return (data ?? []) as Project[];
}

