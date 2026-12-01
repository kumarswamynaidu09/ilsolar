import { requireAdmin } from "@/lib/admin";
import { csvCell, requestKinds, leadSearch, statuses } from "@/lib/lead-tools";

export const dynamic = "force-dynamic";
export async function GET(request: Request) {
  const client = await requireAdmin();
  const url = new URL(request.url);
  const kind = requestKinds.find(value=>value===url.searchParams.get("kind"));
  const status = statuses.find(value=>value===url.searchParams.get("status"));
  const search = leadSearch(url.searchParams.get("q"));
  function queryPage(from: number) {
    let query = client.from("requests").select("id,kind,status,created_at,details,scheduled_date,scheduled_time").order("created_at",{ascending:false}).order("id").range(from,from+499);
    if (kind && kind!=="all") query = query.eq("kind",kind);
    if (status) query = query.eq("status",status);
    if (search) query = query.or(["name","phone","email","location"].map(field=>"details->>"+field+".ilike.*"+search+"*").join(","));
    return query;
  }
  const rows: unknown[][] = [["Reference","Type","Status","Created UTC","Name","Phone","Email","Location","Scheduled date IST","Scheduled time IST"]];
  for(let start=0;start<5000;start+=500) {
    const {data,error} = await queryPage(start);
    if (error) return new Response("Export unavailable.",{status:503,headers:{"Cache-Control":"private, no-store"}});
    for (const item of data ?? []) rows.push([item.id,item.kind,item.status,item.created_at,item.details.name,item.details.phone,item.details.email,item.details.location,item.scheduled_date,item.scheduled_time]);
    if (!data || data.length<500) break;
  }
  return new Response("\uFEFF"+rows.map(row=>row.map(csvCell).join(",")).join("\r\n"),{headers:{
    "Content-Type":"text/csv; charset=utf-8","Content-Disposition":'attachment; filename="il-solar-requests.csv"',"Cache-Control":"private, no-store"
  }});
}

