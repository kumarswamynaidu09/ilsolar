import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const {PGlite} = require(process.env.IL_SOLAR_PGLITE_MODULE || "@electric-sql/pglite");

test("migrations preserve records and enforce scheduling, roles and publication", async () => {
  const db = new PGlite();
  try {
    await db.exec(`
      create role anon;
      create role authenticated;
      create role service_role bypassrls;
      create schema auth;
      grant usage on schema auth to anon, authenticated;
      create function auth.jwt() returns jsonb language sql stable as $$
        select coalesce(nullif(current_setting('request.jwt.claims',true),''),'{}')::jsonb
      $$;
      create function auth.uid() returns uuid language sql stable as $$ select (auth.jwt()->>'sub')::uuid $$;
    `);
    const migration = name => readFile(new URL("../supabase/migrations/"+name,import.meta.url),"utf8");
    await db.exec(await migration("001_initial.sql"));
    const ids = Array.from({length:8},(_,index)=>"00000000-0000-4000-8000-"+String(index+1).padStart(12,"0"));
    const request = {kind:"appointment",name:"Synthetic request",location:"Synthetic site",phone:"0000000000",consent:true};
    const submit = (id,data=request) => db.query("select public.submit_request($1,$2,$3) as receipt",[id,"synthetic-sender",data]);
    await db.exec("set role service_role");
    const original = await submit(ids[0]);
    await db.exec("reset role");
    await db.exec(await migration("002_phase_two.sql"));
    await db.exec(await readFile(new URL("../supabase/seed.sql",import.meta.url),"utf8"));
    await db.exec("set role service_role");
    assert.deepEqual((await submit(ids[0])).rows,original.rows);
    for(const id of ids.slice(1,5)) await submit(id);
    await assert.rejects(submit(ids[0],{...request,name:"Changed request"}),{code:"P0001"});
    await assert.rejects(submit(ids[5]),{code:"P0001"});
    await db.exec(`
      reset role;
      insert into public.editorial(kind,title,body,evidence,published) values
      ('service','Synthetic approved service','Internal test only','Synthetic approval',true),
      ('testimonial','Synthetic draft','Internal test only',null,false);
      set role anon;
    `);
    await assert.rejects(db.query("select id from public.requests"),{code:"42501"});
    await assert.rejects(db.query("select evidence from public.editorial"),{code:"42501"});
    assert.deepEqual((await db.query("select title from public.editorial")).rows,[{title:"Synthetic approved service"}]);
    await db.exec("set role authenticated");
    assert.equal((await db.query("select id from public.requests")).rows.length,0);
    assert.equal((await db.query("update public.requests set status='cancelled' returning id")).rows.length,0);
    await db.query("select set_config('request.jwt.claims',$1,false)",[JSON.stringify({sub:ids[7],app_metadata:{role:"admin"}})]);
    assert.equal((await db.query("select id from public.requests where status='pending'")).rows.length,5);
    const update = (id,date,status="confirmed") => db.query("update public.requests set status=$2,scheduled_date=$3,scheduled_time='13:00' where id=$1 returning status",[id,status,date]);
    await assert.rejects(update(ids[0],"2000-01-01"),{code:"23514"});
    assert.equal((await update(ids[0],"2099-01-02")).rows[0].status,"confirmed");
    await assert.rejects(update(ids[1],"2099-01-02"),{code:"23505"});
    await update(ids[0],"2099-01-02","cancelled");
    await update(ids[1],"2099-01-02");
    assert.equal((await db.query("select id from public.request_audit")).rows.length,3);
  } finally {await db.close();}
});

