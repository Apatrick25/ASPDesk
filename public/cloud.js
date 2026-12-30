// The publishable key is a client identifier. Visitor isolation is enforced by Postgres.
const aspCloudConfig = {
  url: "https://omyoyvxetyvmrgylwaqu.supabase.co",
  key: "sb_publishable_AEnEF8Y7YNfWLNOxki_04w_KXrkSXI3",
};
function validQueue(list) {
  const index = (n, max) => Number.isInteger(n) && n >= 0 && n < max;
  const str = (v, n) => typeof v === "string" && v.length <= n;
  return (
    Array.isArray(list) &&
    list.length > 0 &&
    list.length <= 150 &&
    list.every(
      (t) =>
        t &&
        Number.isSafeInteger(t.id) &&
        t.id > 0 &&
        t.id < 1e9 &&
        str(t.title, 110) &&
        str(t.name, 65) &&
        str(t.desc, 1400) &&
        index(t.s, 3) &&
        index(t.p, 3) &&
        index(t.a, 3) &&
        index(t.cat, 6) &&
        Number.isSafeInteger(t.created) &&
        Number.isSafeInteger(t.updated) &&
        Array.isArray(t.notes) &&
        t.notes.every(
          (n) =>
            n &&
            str(n.by, 65) &&
            str(n.body, 1800) &&
            Number.isSafeInteger(n.at),
        ),
    ) &&
    new Set(list.map((t) => t.id)).size === list.length
  );
}
function queueStore(client) {
  const table = () => client.from("aspdesk_demo_workspaces");
  async function open() {
    const { data, error } = await client.auth.getSession();
    if (error) throw error;
    if (!data.session) {
      const result = await client.auth.signInAnonymously();
      if (result.error || !result.data.session)
        throw result.error || Error("Sign-in unavailable");
    }
  }
  async function read() {
    const { data, error } = await table()
      .select("tickets,updated_at")
      .maybeSingle();
    if (error) throw error;
    if (data && !validQueue(data.tickets)) throw Error("Invalid queue");
    return data;
  }
  async function write(tickets, version) {
    if (!validQueue(tickets)) throw Error("Invalid queue");
    const request = version
      ? table().update({ tickets }).eq("updated_at", version)
      : table().insert({ tickets });
    const { data, error } = await request.select("updated_at").single();
    if (error || !data) throw error || Error("Cloud queue changed");
    return data.updated_at;
  }
  async function remove(version) {
    if (!version) throw Error("Missing snapshot version");
    const { data, error } = await table()
      .delete()
      .eq("updated_at", version)
      .select("updated_at")
      .single();
    if (error || !data) throw error || Error("Cloud queue changed");
  }
  return { open, read, write, remove };
}
let cloudClient;
async function loadQueueStore() {
  if (cloudClient) return cloudClient;
  if (!window.supabase)
    await new Promise((resolve, reject) => {
      const tag = document.createElement("script");
      tag.src =
        "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.121.0/dist/umd/supabase.js";
      tag.integrity =
        "sha384-8iyj9fdzaHyaEbnrpV+/XO7DfQDpyCLUCXjvf8ZUSCdo2V6Tl2aFEkgp+PKsaN+p";
      tag.crossOrigin = "anonymous";
      tag.onload = resolve;
      tag.onerror = reject;
      document.head.append(tag);
    });
  cloudClient = queueStore(
    window.supabase.createClient(aspCloudConfig.url, aspCloudConfig.key, {
      auth: { detectSessionInUrl: false, storageKey: "aspdesk-visitor-v1" },
    }),
  );
  return cloudClient;
}
if (typeof module !== "undefined") module.exports = { validQueue, queueStore };
