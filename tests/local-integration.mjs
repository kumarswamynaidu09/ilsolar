import { createServer } from "node:http";
import { spawn } from "node:child_process";
import { readFile, mkdir } from "node:fs/promises";
import { createRequire } from "node:module";
import assert from "node:assert/strict";
import { chromium } from "playwright";

const require = createRequire(import.meta.url);
const {PGlite} = require(process.env.IL_SOLAR_PGLITE_MODULE || "@electric-sql/pglite");
const db = new PGlite();
const origin = "http://127.0.0.1:3101";
const fixtureOrigin = "http://127.0.0.1:3205";
const project = {
  id:"00000000-0000-4000-8000-000000000015",slug:"synthetic-test-only",
  title:"Synthetic QA project",category:"Residential",description:"Private browser fixture for project media.",
  location:"Synthetic location",capacity_kw:2,completed_on:"2025-02-01",
  images:["/solar-field.jpg","/solar-field.jpg"],image_alts:["First QA image","Second QA image"],
  comparison_images:["/solar-field.jpg","/solar-field.jpg"],published:true,
};
const api = createServer(async (request,response)=>{
  function send(status,data) {response.writeHead(status,{"Content-Type":"application/json"}).end(JSON.stringify(data));}
  try {
    const url = new URL(request.url,fixtureOrigin);
    if (url.pathname==="/rest/v1/projects") {
      const items = !url.searchParams.has("slug") || url.searchParams.get("slug")==="eq."+project.slug ? [project] : [];
      return send(200,request.headers.accept==="application/vnd.pgrst.object+json" ? items[0] ?? null : items);
    }
    if (url.pathname==="/rest/v1/editorial") return send(200,[]);
    if (url.pathname==="/rest/v1/rpc/submit_request") {
      let body="";
      for await(const chunk of request) body+=chunk;
      const input=JSON.parse(body);
      const {rows}=await db.query("select public.submit_request($1,$2,$3) as result",[input.request_id,input.sender_hash,input.payload]);
      return send(200,rows[0].result);
    }
    if (url.pathname==="/rest/v1/requests") {
      const id=url.searchParams.get("id")?.slice(3);
      if (request.method==="PATCH") {
        let body="";
        for await(const chunk of request) body+=chunk;
        const values=JSON.parse(body);
        if (values.notification_status) await db.query("update public.requests set notification_status=$2 where id=$1",[id,values.notification_status]);
        if (values.customer_email_status) await db.query("update public.requests set customer_email_status=$2 where id=$1",[id,values.customer_email_status]);
        response.writeHead(204).end();
        return;
      }
      const {rows}=await db.query("select customer_email_status from public.requests where id=$1",[id]);
      return send(200,rows[0] ?? null);
    }
    send(404,{message:"Unexpected QA fixture route"});
  } catch(error) {
    send(400,{code:error.code,message:error.message,details:null,hint:null});
  }
});
let next, browser;
try {
  await db.exec(`create role anon; create role authenticated; create role service_role bypassrls; create schema auth;
    create function auth.jwt() returns jsonb language sql stable as $$ select '{}'::jsonb $$;
    create function auth.uid() returns uuid language sql stable as $$ select null::uuid $$;`);
  for (const file of ["001_initial.sql","002_phase_two.sql"]) await db.exec(await readFile(new URL("../supabase/migrations/"+file,import.meta.url),"utf8"));
  await new Promise((resolve,reject)=>api.once("error",reject).listen(3205,"127.0.0.1",resolve));
  next=spawn(process.execPath,["node_modules/next/dist/bin/next","start","--hostname","127.0.0.1","--port","3101"],{
    stdio:"inherit",env:{...process.env,VERCEL:"",VERCEL_URL:"",SUPABASE_URL:fixtureOrigin,SUPABASE_PUBLISHABLE_KEY:"synthetic-qa-key",
      SUPABASE_SERVICE_ROLE_KEY:"synthetic-qa-service-key",RATE_LIMIT_SECRET:"local-fixture-rate-limit-key-over-32",RESEND_API_KEY:"",
      REQUEST_EMAIL_FROM:"",REQUEST_EMAIL_TO:"",NEXT_PUBLIC_SITE_URL:origin}
  });
  const endpoint=origin+"/projects/"+project.slug;
  let ready=false;
  for(let attempt=0;attempt<40;attempt++){
    try {ready=(await fetch(endpoint)).ok;} catch {}
    if(ready) break;
    await new Promise(resolve=>setTimeout(resolve,300));
  }
  assert.ok(ready,"Fixture-backed project route must return 200.");
  browser=await chromium.launch({channel:process.env.PLAYWRIGHT_CHANNEL||undefined});
  const page=await browser.newPage({viewport:{width:1280,height:900}});
  await page.goto(endpoint);
  assert.match(await page.title(),/Synthetic QA project/);
  // The production build may have an inlined canonical host that differs from this fixture port.
  const canonicalHref=await page.locator("link[rel=canonical]").getAttribute("href");
  const canonicalOrigin=canonicalHref?new URL(canonicalHref).origin:origin;
  await page.route("**/api/requests",async route=>{
    const response=await route.fetch({headers:{...route.request().headers(),origin:canonicalOrigin}});
    await route.fulfill({response});
  });
  const gallery=page.getByRole("button",{name:/Open installation gallery/});
  await gallery.click();
  await page.getByRole("button",{name:"Photo 2"}).click();
  assert.ok(await page.getByRole("img",{name:"Second QA image"}).isVisible());
  await page.keyboard.press("Escape");
  assert.equal(await gallery.evaluate(node=>document.activeElement===node),true);
  await page.getByRole("slider",{name:/Reveal the completed installation/}).fill("70");
  await page.locator("#request").scrollIntoViewIfNeeded();
  const name=page.getByLabel("Name",{exact:true});
  await name.fill("Synthetic local user");
  await page.getByLabel("Phone",{exact:true}).fill("0000000000");
  await page.getByLabel("Site location").fill("Synthetic site");
  await page.getByRole("checkbox",{name:/I agree/}).check();
  const send=page.getByRole("button",{name:"Send request"});
  const submission=page.waitForResponse(response=>response.url().endsWith("/api/requests"));
  await send.click();
  const response=await submission;
  assert.equal(response.status(),201,await response.text());
  const receipt=await response.json();
  await page.getByRole("status").filter({hasText:receipt.reference}).waitFor();
  const payload=response.request().postDataJSON();
  const retry=await page.request.post(origin+"/api/requests",{headers:{origin:canonicalOrigin},data:payload});
  assert.equal(retry.status(),201);
  assert.equal((await retry.json()).reference,receipt.reference);
  const {rows}=await db.query("select id,details from public.requests where id=$1",[receipt.reference]);
  assert.equal(rows.length,1);
  assert.equal(rows[0].details.project,project.slug);
  await page.getByRole("button",{name:"Consultation or visit"}).click();
  await name.fill("Synthetic appointment");
  await page.getByLabel("Phone",{exact:true}).fill("0000000000");
  await page.getByLabel("Site location").fill("Synthetic site");
  await page.getByRole("checkbox",{name:/I agree/}).check();
  const booking=page.waitForResponse(item=>item.url().endsWith("/api/requests"));
  await send.click();
  const appointment=await booking;
  assert.equal(appointment.status(),201,await appointment.text());
  const {reference}=await appointment.json();
  assert.equal((await db.query("select status from public.requests where id=$1",[reference])).rows[0].status,"pending");
  if (process.env.IL_SOLAR_QA_CAPTURE) {
    await mkdir(process.env.IL_SOLAR_QA_CAPTURE,{recursive:true});
    await page.goto(endpoint);
    await page.screenshot({path:process.env.IL_SOLAR_QA_CAPTURE+"/fixture-project.jpg",type:"jpeg"});
  }
  console.log("Local HTTP integration: project metadata, gallery, comparison, persisted quotation, idempotent retry and pending appointment passed.");
} finally {
  if(browser) await browser.close();
  next?.kill();
  api.close();
  await db.close();
}

