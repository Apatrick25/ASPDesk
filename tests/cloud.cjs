const { test } = require("node:test");
const assert = require("node:assert/strict");
const { queueStore, validQueue } = require("../public/cloud.js");
const ticket = {
  id: 1049,
  title: "VPN outage",
  desc: "No connectivity",
  name: "Jordan Lee",
  s: 0,
  p: 0,
  a: 1,
  cat: 0,
  created: 1,
  updated: 1,
  notes: [],
};
test("Reject malformed queues before rendering or uploading", () => {
  assert.ok(validQueue([ticket]));
  for (const row of [
    { id: "1;alert()" },
    { id: -1 },
    { cat: 8 },
    { p: null },
    { notes: [{}] },
  ])
    assert.equal(validQueue([{ ...ticket, ...row }]), false);
  assert.equal(validQueue([ticket, ticket]), false);
});
test("Visitor signs in once, restores tickets and cannot overwrite a newer snapshot", async () => {
  let row = null,
    logins = 0;
  const client = {
    auth: {
      getSession: async () => ({ data: { session: logins } }),
      signInAnonymously: async () => ({ data: { session: ++logins } }),
    },
    from(name) {
      assert.equal(name, "aspdesk_demo_workspaces");
      let pending,
        version,
        deleting = false;
      return {
        delete() {
          deleting = true;
          return this;
        },
        insert(v) {
          pending = v;
          return this;
        },
        update(v) {
          pending = v;
          return this;
        },
        eq(k, v) {
          assert.equal(k, "updated_at");
          version = v;
          return this;
        },
        select() {
          return this;
        },
        maybeSingle: async () => ({ data: row }),
        single() {
          if (row?.updated_at !== version) return { error: Error("Stale") };
          if (deleting) {
            const data = row;
            row = null;
            return { data };
          }
          row = { ...pending, updated_at: (version || 0) + 1 };
          return { data: row };
        },
      };
    },
  };
  const store = queueStore(client);
  await store.open();
  await store.open();
  assert.equal(logins, 1);
  assert.equal(await store.read(), null);
  const version = await store.write([ticket]);
  assert.deepEqual((await store.read()).tickets, [ticket]);
  await store.write([{ ...ticket, s: 2 }], version);
  await assert.rejects(store.write([ticket], version), /Stale/);
  assert.equal((await store.read()).tickets[0].s, 2);
  await assert.rejects(store.remove(version), /Stale/);
  await store.remove((await store.read()).updated_at);
  assert.equal(await store.read(), null);
});
