import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

export async function proxy(request: NextRequest) {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_PUBLISHABLE_KEY;
  let response = NextResponse.next({request});
  if (url && key) {
    const supabase = createServerClient(url,key,{cookies:{
      getAll: () => request.cookies.getAll(),
      setAll: entries => {
        entries.forEach(({name,value}) => request.cookies.set(name,value));
        response = NextResponse.next({request});
        entries.forEach(({name,value,options}) => response.cookies.set(name,value,options));
      },
    }});
    await supabase.auth.getClaims();
  }
  response.headers.set("Cache-Control","private, no-store");
  return response;
}
export const config = { matcher: ["/admin/:path*"] };

