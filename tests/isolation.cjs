const { PGlite } = require("@electric-sql/pglite");
const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const { test } = require("node:test");
test("Two visitor sessions cannot read, change or remove each other’s tickets", async (t) => {
  const db = new PGlite();
  t.after(() => db.close());
  const a = "11111111-1111-4111-8111-111111111111",
    b = "22222222-2222-4222-8222-222222222222";
  await db.exec(`create role anon; create role authenticated; create schema auth;
create table auth.users(id uuid primary key);
insert into auth.users values ('${a}'),('${b}');
create function auth.uid() returns uuid language sql stable as $$ select current_setting('demo.subject')::uuid $$;
grant usage on schema auth to authenticated;`);
  await db.exec(
    readFileSync(
      "supabase/migrations/20261230051435_demo_workspaces.sql",
      "utf8",
    ),
  );
  const table = "public.aspdesk_demo_workspaces";
  const read = async () =>
    (await db.query("select tickets from " + table)).rows;
  await db.exec("set role anon");
  await assert.rejects(read, /permission denied/);
  await db.exec(
    `set role authenticated; set demo.subject='${a}'; insert into ${table}(tickets) values ('[1]')`,
  );
  assert.deepEqual(await read(), [{ tickets: [1] }]);
  await db.exec(`set demo.subject='${b}'`);
  assert.deepEqual(await read(), []);
  await db.exec(
    `update ${table} set tickets='[3]';delete from ${table};insert into ${table}(tickets) values ('[2]')`,
  );
  await assert.rejects(
    db.exec(`update ${table} set owner_id='${a}'`),
    /permission denied/,
  );
  await db.exec(`update ${table} set tickets='[4]'`);
  assert.deepEqual(await read(), [{ tickets: [4] }]);
  await db.exec(`delete from ${table}; set demo.subject='${a}'`);
  assert.deepEqual(await read(), [{ tickets: [1] }]);
});
