import "server-only";
import { redirect } from "next/navigation";
import { authClient } from "./supabase";

export async function requireAdmin() {
  const client = await authClient();
  if (!client) redirect("/admin/login");
  const {data} = await client.auth.getUser();
  if (data.user?.app_metadata.role !== "admin") redirect("/admin/login");
  return client;
}
