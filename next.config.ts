import type { NextConfig } from "next";

const supabase = process.env.SUPABASE_URL;
const config: NextConfig = {
  poweredByHeader:false,
  devIndicators:false,
  agentRules:false,
  turbopack:{root:process.cwd()},
  images:{remotePatterns:supabase?.startsWith("https://") ? [new URL("/storage/v1/object/public/portfolio/**",supabase)] : []},
  async headers() {
    return [{source:"/:path*",headers:[
      {key:"X-Content-Type-Options",value:"nosniff"},
      {key:"Content-Security-Policy",value:"object-src 'none'; base-uri 'self'; frame-ancestors 'none'; form-action 'self'"},
      {key:"Referrer-Policy",value:"strict-origin-when-cross-origin"},
      {key:"X-Frame-Options",value:"DENY"},
      {key:"Permissions-Policy",value:"camera=(), microphone=(), geolocation=()"},
    ]}];
  },
};
export default config;
