const $ = (q) => document.querySelector(q),
  main = $("main"),
  modal = $("dialog");
const paths = {
  Overview: "M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z",
  Tickets: "M3 5h18v5a2 2 0 0 0 0 4v5H3v-5a2 2 0 0 0 0-4zM15 6v2m0 3v2m0 3v2",
  "My tickets":
    "M12 12a4 4 0 1 0 0-8 4 4 0 1 0 0 8M4 21v-2a6 5 0 0 1 6-5h4a6 5 0 0 1 6 5v2",
  "Knowledge base": "M12 6Q7 3 2 5v15q5-2 10 1 5-3 10-1V5q-5-2-10 1v15",
  Analytics: "M4 3v18h17M9 16v-5m5 5V5m5 11V8",
  search: "M10 18a8 8 0 1 0 0-16 8 8 0 1 0 0 16m6-2 6 6",
  bell: "M3 17h18q-3-3-3-8a6 6 0 0 0-12 0q0 5-3 8M10 20q2 3 4 0M12 2V1",
  menu: "M3 5h18M3 12h18M3 19h18",
  plus: "M5 12h14M12 5v14",
  close: "M5 5l14 14M19 5 5 19",
  Open: "M3 5h18v14H3zM3 13h5l2 3h4l2-3h5",
  "In progress": "M12 22a10 10 0 1 0 0-20 10 10 0 1 0 0 20M12 6v6l4 2",
  Resolved: "M12 22a10 10 0 1 0 0-20 10 10 0 1 0 0 20M7 12l3 3 7-7",
  High: "M12 3 1 21h22zM12 9v5m0 3v.2",
  ai: "M10 3Q10 12 1 13q9 1 9 10 1-9 10-10-9-1-10-10ZM19 1v7m-3.5-3.5h7",
  info: "M12 22a10 10 0 1 0 0-20 10 10 0 1 0 0 20M12 11v6m0-10v.3",
};
const icon = (n) =>
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' +
  paths[n] +
  '"/></svg>';
const esc = (s) =>
  String(s)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
const statuses = ["Open", "In progress", "Resolved"],
  priorities = ["High", "Medium", "Low"],
  agents = ["Unassigned", "Andre Patrick", "Maya Chen"],
  cats = kb.map((k) => k[0]);
let now = Date.now(),
  page = "Overview",
  statusFilter = "",
  priority = "",
  category = "",
  query = "";
const seed = [
  [
    "Unable to connect to VPN",
    "Jordan Lee",
    0,
    0,
    0,
    4,
    "The VPN disconnects whenever I sign in from home. I cannot reach the shared drive.",
  ],
  [
    "Outlook not syncing emails",
    "Sarah Wilson",
    1,
    1,
    1,
    16,
    "My inbox has stopped updating on my laptop. Web mail is working.",
  ],
  [
    "Password reset request",
    "Marcus Davis",
    0,
    2,
    0,
    32,
    "My account is locked out after several sign-in attempts.",
  ],
  [
    "External monitor flickering",
    "Emily Carter",
    1,
    1,
    2,
    58,
    "The second screen flickers when connected through the dock.",
  ],
  [
    "Software installation request",
    "Alex Rivera",
    2,
    2,
    1,
    95,
    "I need the approved PDF editor installed.",
  ],
  [
    "Wi-Fi drops in conference room",
    "Nina Patel",
    0,
    0,
    1,
    127,
    "Everyone in the meeting room lost wireless connectivity.",
  ],
  ["Shared folder access denied", "Evan Brooks", 1, 1, 1, 163],
  ["Printer offline at reception", "Rosa Cruz", 0, 1, 0, 202],
  ["Teams crashes on launch", "Liam Woods", 2, 1, 2, 419],
  ["Network outage on floor two", "Noah Smith", 0, 0, 0, 610],
  ["Authenticator login failed", "Lily Kim", 2, 1, 1, 870],
  ["Keyboard replacement", "Owen Hill", 2, 2, 2, 1290],
  ["VPN timeout", "Zoe Reed", 1, 1, 1, 1640],
  ["Mailbox storage warning", "Eli Shaw", 2, 2, 1, 2460],
  ["Guest wifi connection", "Sam Gray", 0, 2, 0, 2900],
  ["Excel freezing", "Kate Ford", 2, 1, 2, 3200],
  ["Account unlock", "Ben Cole", 2, 1, 1, 3700],
  ["VPN disconnected", "Jade Park", 2, 1, 2, 5300],
].map(([title, name, s, p, a, min, desc], i) => ({
  title,
  name,
  s,
  p,
  a,
  desc: desc || title,
  id: 1048 - i,
  cat: classify(title).cat,
  created: now - min * 60000,
  updated: now - min * 60000,
  notes: [],
}));
const employeeName = "Jordan Lee";
let asEmployee = sessionStorage.getItem("role") === "employee";
if (asEmployee) page = "Tickets";
let tickets =
  JSON.parse(sessionStorage.getItem("asp-demo-v2") || "null") ||
  structuredClone(seed);
function save() {
  try {
    sessionStorage.setItem("asp-demo-v2", JSON.stringify(tickets));
  } catch {
    notice("Storage unavailable. Changes are temporary.");
  }
}
save();
function notice(s) {
  $("#toast").textContent = s;
  setTimeout(() => ($("#toast").textContent = ""), 3000);
}
const urgent = (t) => !t.p && t.s !== 2;
const age = (t) => {
  let m = Math.max(0, Math.floor((Date.now() - t.updated) / 60000));
  return m < 1
    ? "Now"
    : m < 60
      ? m + "m ago"
      : m < 1440
        ? Math.floor(m / 60) + "h ago"
        : Math.floor(m / 1440) + "d ago";
};
$("#menu").innerHTML = icon("menu");
$("#bell").innerHTML = icon("bell");
$("#search").innerHTML =
  icon("search") +
  '<input aria-label="Search tickets" placeholder="Search tickets..." type=search><kbd>/</kbd>';
$("#search input").oninput = (e) => {
  query = e.target.value;
  page = "Tickets";
  statusFilter = priority = category = "";
  render();
};
document.addEventListener("keydown", (e) => {
  if (
    e.key === "/" &&
    !modal.open &&
    document.activeElement !== $("#search input")
  ) {
    e.preventDefault();
    $("#search input").focus();
  }
  if (e.key === "Escape") rail.classList.remove("show");
});
document.addEventListener("click", (e) => {
  if (!e.target.closest("aside,#menu")) rail.classList.remove("show");
});
function switchRole(employee) {
  asEmployee = employee;
  sessionStorage.setItem("role", employee ? "employee" : "technician");
  go(employee ? "Tickets" : "Overview");
}
function go(p, s = "", pr = "", c = "") {
  page = asEmployee && p !== "Knowledge base" ? "Tickets" : p;
  query = $("#search input").value = "";
  statusFilter = s;
  priority = pr;
  category = c;
  rail.classList.remove("show");
  render();
  scrollTo(0, 0);
}
function nav(p) {
  return (
    '<button class="' +
    (p === page ? "active" : "") +
    '" onclick="go(\'' +
    p +
    "')\">" +
    icon(p) +
    p +
    (p === "Tickets" && !asEmployee
      ? "<small class=end>" + tickets.length + "</small>"
      : "") +
    "</button>"
  );
}
function options(arr, val) {
  return arr
    .map(
      (x) => "<option " + (val === x ? "selected" : "") + ">" + x + "</option>",
    )
    .join("");
}
function filtered() {
  return tickets
    .filter(
      (t) =>
        (!asEmployee || t.name === employeeName) &&
        (page !== "Urgent tickets" || urgent(t)) &&
        (page !== "My tickets" || t.a === 1) &&
        (!priority || priorities[t.p] === priority) &&
        (!statusFilter || statuses[t.s] === statusFilter) &&
        (!category || cats[t.cat] === category) &&
        [t.title, t.desc, t.name, "#" + t.id, cats[t.cat]]
          .join(" ")
          .toLowerCase()
          .includes(query.trim().toLowerCase()),
    )
    .sort((a, b) => b.updated - a.updated);
}
function table(recent = false) {
  let rows = filtered();
  return `<section class=panel style="margin-top:${recent ? 0 : 22}px">${
    recent
      ? `<div class="row pad"><h2>Recent tickets</h2><button class=link onclick="go('Tickets')">View all</button></div>`
      : `<div class=filters>${[
          ["statuses", "All statuses", statuses, statusFilter, "statusFilter"],
          ["priorities", "All priorities", priorities, priority, "priority"],
          ["categories", "All categories", cats, category, "category"],
        ]
          .map(
            ([n, label, items, val, key]) =>
              `<select aria-label="${label}" onchange="${key}=this.value;render()"><option value="">${label}</option>${options(items, val)}</select>`,
          )
          .join("")}<button class=link onclick="go(page)">Clear</button></div>`
  }
<div class=thead><span>Ticket</span><span>Status</span><span>Priority</span><time>Updated</time></div>
${
  rows
    .slice(0, recent ? 7 : Infinity)
    .map(
      (t) =>
        `<button class=ticket onclick="detail(${t.id})"><span style="min-width:0"><b>${esc(t.title)}</b><small>#${t.id} · <span class=initial style="background:${["#e1eaff", "#fce5ef", "#e0f5ee", "#ffedd9", "#ede7ff"][t.id % 5]};color:#475372">${esc(
          t.name
            .split(/\s+/)
            .slice(0, 2)
            .map((x) => x[0])
            .join("")
            .toUpperCase(),
        )}</span>${esc(t.name)}</small></span><span class=tag style="--c:${["#2869d6", "#ae6900", "#07855d"][t.s]}"><i class=dot></i>${statuses[t.s]}</span><span class=priority><svg viewBox="0 0 16 16">${[0, 1, 2].map((i) => `<rect x="${i * 5}" y="${10 - i * 4}" width="3.5" height="${5 + i * 4}" rx="1" fill="${i <= 2 - t.p ? ["#ef5263", "#f2a124", "#2ab08c"][t.p] : "#e2e5ee"}"/>`).join("")}</svg>${priorities[t.p]}</span><time>${age(t)}</time></button>`,
    )
    .join("") || "<p class=pad>No matching tickets.</p>"
}</section>`;
}
function stats() {
  return (
    "<div class=cards>" +
    [...statuses, "High"]
      .map((s, i) => {
        let subset = tickets.filter((t) => (i === 3 ? urgent(t) : t.s === i)),
          color = ["#7155ee", "#f4a22e", "#15b598", "#f05c74"][i];
        let bins = Array(12).fill(0);
        for (let t of subset)
          bins[
            Math.max(0, 11 - Math.floor((Date.now() - t.created) / 14400000))
          ]++;
        let y = bins.map((v) => 32 - (26 * v) / Math.max(1, ...bins));
        let d =
          "M0 " +
          y[0] +
          y
            .slice(1)
            .map(
              (v, j) =>
                " C" +
                (j * 10 + 5) +
                " " +
                y[j] +
                " " +
                (j * 10 + 5) +
                " " +
                v +
                " " +
                (j * 10 + 10) +
                " " +
                v,
            )
            .join("");
        return `<button class="panel stat" style="--c:${color}" onclick="${i === 3 ? "go('Urgent tickets')" : "go('Tickets','" + s + "')"}"><span class=line><span class=tile>${icon(i === 0 ? "Tickets" : s)}</span>${["Open tickets", "In progress", "Resolved", "High priority"][i]}</span><span class=row><b>${subset.length}</b><svg class=spark viewBox="0 0 110 40" preserveAspectRatio=none><title>Creation times in four-hour groups, oldest grouped on the left</title><defs><linearGradient id="g${i}" x2="0" y2="1"><stop stop-color="${color}" stop-opacity=".25"/><stop offset="1" stop-color="${color}" stop-opacity="0"/></linearGradient></defs><path d="${d}V40H0Z" fill="url(#g${i})"/><path d="${d}" fill="none" stroke="${color}" stroke-width="2.3"/></svg></span></button>`;
      })
      .join("") +
    "</div>"
  );
}
function breakdown() {
  let sum = 0,
    groups = kb
      .map(([name, , , color], i) => ({
        name,
        color,
        count: tickets.filter((t) => t.cat === i).length,
      }))
      .filter((g) => g.count)
      .sort((a, b) => b.count - a.count);
  return `<section class="panel pad"><h2>Tickets by category</h2><div class=ring style="background:conic-gradient(${groups
    .map((g) => {
      let start = sum;
      sum += (360 * g.count) / tickets.length;
      return (
        g.color +
        " " +
        start +
        "deg " +
        (sum - 1) +
        "deg,white " +
        (sum - 1) +
        "deg " +
        sum +
        "deg"
      );
    })
    .join(
      ",",
    )})"><div class=hole><b>${tickets.length}</b><small>Total tickets</small></div></div>${groups.map((g) => `<button class="legend row" onclick="go('Tickets','','','${g.name}')"><span class=line><i class=dot style="--c:${g.color}"></i>${g.name}</span><b>${g.count}</b></button>`).join("")}</section>`;
}
function insights() {
  let open = tickets.filter((t) => t.s !== 2),
    top = cats
      .map((c, i) => [c, open.filter((t) => t.cat === i).length])
      .sort((a, b) => b[1] - a[1])[0];
  return `<section class="panel pad ai"><h2 class=line>${icon("ai")} Queue insights</h2><p>${open.length ? `<b>${top[0]}</b> accounts for ${top[1]} of ${open.length} unresolved tickets. ${open.filter(urgent).length} high-priority tickets need attention.` : "All tickets are resolved."}</p><button class=link onclick="go('Urgent tickets')">Review priority queue</button><svg class=wave viewBox="0 0 160 55" preserveAspectRatio=none>${Array.from({ length: 15 }, (_, i) => `<path d="M0 60 Q45 ${58 - i * 3} 83 ${42 + i} T160 ${i * 3}" stroke="#8a6bf5" opacity=".4" fill="none"/>`).join("")}</svg></section>`;
}
let cloudReady = false;
function render() {
  rail.innerHTML = `<div class=logo><svg viewBox="0 0 36 36"><rect width="36" height="36" rx="11" fill="#694aed"/><path fill="white" d="M5 27 16 8h5L11 27zm10 0 8-14 8 14h-6l-2-4h-5z"/></svg>ASPDesk</div><nav><div class=label>WORKSPACE</div>${(asEmployee ? ["Tickets"] : ["Overview", "Tickets", "My tickets", "Analytics"]).map(nav).join("")}<div class=label>SUPPORT</div>${nav("Knowledge base")}<button onclick="profile()">${icon("info")}About ASPDesk</button>${cloudReady ? '<button onclick="cloudDialog()">' + icon("Open") + "Cloud saves</button>" : ""}<button onclick="resetDemo()">${icon("In progress")}Reset demo</button></nav><button class=user onclick="profile()"><span class=avatar>${asEmployee ? "JL" : "AP"}</span><span>${asEmployee ? employeeName : agents[1]}<small>${asEmployee ? "Employee" : "IT Technician"} demo</small></span></button>`;
  $("#employee").setAttribute("aria-pressed", String(asEmployee));
  $("#technician").setAttribute("aria-pressed", String(!asEmployee));
  $("#bell").hidden = asEmployee;
  $("header .avatar").textContent = asEmployee ? "JL" : "AP";
  $("#crumb").textContent = asEmployee ? "Employee portal" : page;
  $("#bell").classList.toggle("alert", tickets.some(urgent));
  let overview = page === "Overview",
    analytics = page === "Analytics",
    books = page === "Knowledge base";
  main.innerHTML =
    `<div class=row><div><h1>${asEmployee && !books ? "My requests" : overview ? "Welcome back, Andre" : page}</h1><p>${asEmployee && !books ? "Jordan Lee · Submit a request or check for a reply." : overview ? "Switch to Employee to submit a request, then return here to resolve it." : analytics ? "Current workload across all tickets." : books ? "Troubleshooting guides used by ASPDesk." : filtered().length + " matching tickets"}</p></div><button class=primary onclick="create()">${icon("plus")} New ticket</button></div>` +
    (overview
      ? stats() +
        "<div class=grid>" +
        table(true) +
        "<div class=stack>" +
        breakdown() +
        insights() +
        "</div></div>"
      : analytics
        ? stats() +
          "<div class=books>" +
          breakdown() +
          "<div class=stack>" +
          insights() +
          '<section class="panel pad"><h2>Unresolved by assignee</h2>' +
          agents
            .map(
              (a, i) =>
                "<p class=row>" +
                a +
                "<b>" +
                tickets.filter((t) => t.s !== 2 && t.a === i).length +
                "</b></p>",
            )
            .join("") +
          "</section></div></div>"
        : books
          ? "<div class=books>" +
            kb
              .map(
                ([c, , guide, color]) =>
                  `<section class="panel pad"><h2 class=line><i class=dot style="--c:${color}"></i>${c}</h2>${steps(guide)}<button class=link onclick="go('Tickets','','','${c}')">Related tickets</button></section>`,
              )
              .join("") +
            "</div>"
          : table());
}
function steps(s) {
  return (
    "<ol>" +
    s
      .split("|")
      .map((x) => "<li>" + x + "</li>")
      .join("") +
    "</ol>"
  );
}
function show(title, html) {
  modal.innerHTML =
    "<div class=row><h2>" +
    title +
    '</h2><button aria-label="Close" onclick="modal.close()">' +
    icon("close") +
    "</button></div>" +
    html;
  modal.showModal();
  modal.scrollTop = 0;
}
function profile() {
  show(
    "About ASPDesk",
    "<p>Built for Andre Patrick’s IT portfolio. Switch between two simulated roles. Jordan Lee can submit requests and reply. Andre Patrick can manage the queue, share replies and keep internal notes.</p><p>A local text classifier compares ticket language with five support categories, with an Other fallback. Priority uses impact keywords. Guidance comes from the knowledge base. Review suggestions before acting.</p><p>Edits stay in this tab unless you choose to save a copy to the cloud. Both views share the same demo data. Use fictional information only. No emails are sent.</p>",
  );
}
function create() {
  show(
    "New ticket",
    `<form><label>Requester<input name=requester required maxlength=65 placeholder="Full name" ${asEmployee ? 'readonly value="Jordan Lee"' : ""}></label><label>Subject<input name=subject required maxlength=110 placeholder="What’s going wrong?"></label><label>Description<textarea name=description required maxlength=1400 placeholder="Include symptoms and who’s affected. Use fictional details only."></textarea></label><div class="panel ai" id=suggest>Describe the issue to see AI suggestions.</div><div class=row ${asEmployee ? "hidden" : ""}><label>Category<select name=category>${options(cats, "Other")}</select></label><label>Priority<select name=priority>${options(priorities, "Medium")}</select></label></div><button class=primary>Create ticket</button></form>`,
  );
  let f = $("form"),
    el = f.elements,
    manual = {};
  for (let k of ["category", "priority"])
    el[k].onchange = () => (manual[k] = true);
  el.subject.oninput = el.description.oninput = () => {
    let r = classify(el.subject.value + " " + el.description.value);
    if (!manual.category) el.category.value = cats[r.cat];
    if (!manual.priority) el.priority.value = r.priority;
    $("#suggest").innerHTML =
      icon("ai") +
      " Suggested · " +
      cats[r.cat] +
      " · " +
      r.priority +
      " priority";
  };
  f.onsubmit = (e) => {
    e.preventDefault();
    let [name, title, desc] = [el.requester, el.subject, el.description].map(
      (x) => x.value.trim(),
    );
    if (!name || !title || !desc) {
      $("#suggest").textContent = "Complete all fields.";
      return;
    }
    let id = Math.max(...tickets.map((t) => t.id)) + 1;
    tickets.unshift({
      name: asEmployee ? employeeName : name,
      title,
      desc,
      id,
      created: Date.now(),
      updated: Date.now(),
      notes: [],
      a: 0,
      s: 0,
      p: el.priority.selectedIndex,
      cat: el.category.selectedIndex,
    });
    save();
    modal.close();
    go("Tickets");
    detail(id);
  };
}
function thread(t) {
  return t.notes
    .filter((n) => !asEmployee || n.shared === true)
    .map(
      (n) =>
        `<div class="note ${n.shared ? "shared" : ""}"><small>${esc(n.by)} · ${n.shared ? "Reply" : "Internal note"} · ${new Date(n.at).toLocaleString()}</small>${esc(n.body)}</div>`,
    )
    .join("");
}
function requestDetail(t) {
  if (!t || t.name !== employeeName) return;
  show(
    "Request #" + t.id,
    `<h3 style="margin-top:16px">${esc(t.title)}</h3><p>${esc(t.desc)}</p><div class="row note"><strong>${statuses[t.s]}</strong><span>${agents[t.a]}</span></div><small>${cats[t.cat]} · ${priorities[t.p]} priority</small>${thread(t)}
 <form><label>Reply to support<textarea name=note required maxlength=1800 placeholder="Add details or confirm the fix…"></textarea></label>
 <small>${t.s === 2 ? "Replying will reopen this request." : "Switch to Technician to manage this ticket."}</small><br><button class=primary>Post reply</button></form>`,
  );
  const form = $("form");
  form.onsubmit = (e) => {
    e.preventDefault();
    const body = form.elements.note.value.trim();
    if (!body) return;
    if (t.s === 2) t.s = 0;
    t.updated = Date.now();
    t.notes.push({ by: employeeName, shared: true, body, at: t.updated });
    save();
    modal.close();
    render();
    notice("Reply posted to #" + t.id);
  };
}
function detail(id) {
  let t = tickets.find((t) => t.id === id);
  if (asEmployee) return requestDetail(t);
  show(
    "Ticket #" + id,
    `<h3 style="margin:16px 0 4px">${esc(t.title)}</h3><small>${esc(t.name)} · ${new Date(t.created).toLocaleString()}</small><p>${esc(t.desc)}</p>
<form><div class=row><label>Status<select name=state>${options(statuses, statuses[t.s])}</select></label><label>Assignee<select name=agent>${options(agents, agents[t.a])}</select></label></div><div class=row ${asEmployee ? "hidden" : ""}><label>Category<select name=category>${options(cats, cats[t.cat])}</select></label><label>Priority<select name=priority>${options(priorities, priorities[t.p])}</select></label></div>
<div class="panel ai"><h3 class=line>${icon("ai")} Suggested steps</h3><div id=guide>${steps(kb[t.cat][2])}</div><button type=button class=link id=draft>Draft reply</button></div>
${thread(t)}
<label>Message type<select name=visibility><option value="internal">Internal note</option><option value="reply">Reply to employee</option></select></label>
<label>Message<textarea name=note maxlength=1800 placeholder="Document a fix or write a reply…"></textarea></label><small>Only employee replies appear in the requester’s view. No email is sent.</small><br><button class=primary>Save changes</button></form>`,
  );
  let f = $("form"),
    el = f.elements;
  el.category.onchange = () =>
    ($("#guide").innerHTML = steps(kb[el.category.selectedIndex][2]));
  $("#draft").onclick = () => {
    if (el.note.value.trim() && el.visibility.value === "internal") {
      el.note.setCustomValidity(
        "Save your internal note before drafting a reply.",
      );
      el.note.reportValidity();
      el.note.setCustomValidity("");
      return;
    }
    el.visibility.value = "reply";
    el.note.value +=
      (el.note.value ? "\n" : "") +
      "Hi " +
      t.name.split(" ")[0] +
      ", thanks for reaching out about “" +
      t.title +
      "”. Here’s where I’d start.\n" +
      kb[el.category.selectedIndex][2].split("|").join("\n") +
      "\nPlease let me know which step helped or what you’re still seeing.";
    el.note.focus();
  };
  f.onsubmit = (e) => {
    e.preventDefault();
    let change = {
        s: el.state.selectedIndex,
        p: el.priority.selectedIndex,
        a: el.agent.selectedIndex,
        cat: el.category.selectedIndex,
      },
      body = el.note.value.trim();
    if (body || Object.keys(change).some((k) => t[k] !== change[k])) {
      Object.assign(t, change, { updated: Date.now() });
      if (body)
        t.notes.push({
          body,
          shared: el.visibility.value === "reply",
          at: t.updated,
          by: "Andre Patrick",
        });
      save();
    }
    modal.close();
    render();
    notice("Ticket #" + id + " saved");
  };
}
render();

async function cloudDialog() {
  show(
    "Cloud saves",
    `<p>Keep one snapshot for this browser using an anonymous Supabase account. Anyone using this browser profile may restore it. Save fictional data only.</p><p>Saving replaces the previous snapshot, including notes. Reset demo only clears this tab.</p><p id=syncStatus role=status>Checking for a saved queue…</p><br><div class=row><button id=restoreQueue class=outline disabled>Restore</button><button id=saveQueue class=primary disabled>Save snapshot</button></div><br><button id=removeQueue class=link hidden>Delete cloud snapshot</button>`,
  );
  const status = $("#syncStatus"),
    restore = $("#restoreQueue"),
    store = $("#saveQueue"),
    remove = $("#removeQueue");
  const active = () => modal.open && status.isConnected;
  function fail() {
    if (active())
      status.textContent =
        "Could not sync. Your tab is unchanged. Close and reopen Cloud saves to retry.";
  }
  try {
    const service = await loadQueueStore();
    if (!active()) return;
    await service.open();
    let snapshot = await service.read();
    if (!active()) return;
    status.textContent = snapshot
      ? "Last saved " + new Date(snapshot.updated_at).toLocaleString()
      : "No saved queue yet.";
    remove.hidden = !snapshot;
    remove.onclick = async () => {
      if (
        !confirm(
          "Permanently delete the cloud snapshot? Tickets in this tab will stay here.",
        )
      )
        return;
      remove.disabled = restore.disabled = store.disabled = true;
      status.textContent = "Deleting…";
      try {
        await service.remove(snapshot.updated_at);
        if (active()) {
          modal.close();
          notice("Snapshot deleted");
        }
      } catch {
        fail();
      }
    };
    restore.disabled = !snapshot;
    store.disabled = false;
    restore.onclick = () => {
      if (!confirm("Replace this tab’s tickets with the saved snapshot?"))
        return;
      tickets = snapshot.tickets;
      save();
      modal.close();
      go(asEmployee ? "Tickets" : "Overview");
      notice("Queue restored");
    };
    store.onclick = async () => {
      if (
        snapshot &&
        !confirm("Replace your saved snapshot with this tab’s tickets?")
      )
        return;
      remove.disabled = restore.disabled = store.disabled = true;
      status.textContent = "Saving…";
      try {
        await service.write(tickets, snapshot?.updated_at);
        if (active()) {
          modal.close();
          notice("Cloud snapshot saved");
        }
      } catch {
        fail();
      }
    };
  } catch {
    fail();
  }
}
function resetDemo() {
  if (
    !confirm(
      "Remove your demo changes in this tab and restore 18 sample tickets?",
    )
  )
    return;
  sessionStorage.removeItem("asp-demo-v2");
  location.reload();
}

// Keep the local demo usable if authentication is disabled or unreachable.
async function checkCloud() {
  if (!aspCloudConfig || typeof fetch !== "function") return;
  try {
    const response = await fetch(aspCloudConfig.url + "/auth/v1/settings", {
      headers: { apikey: aspCloudConfig.key },
      cache: "no-store",
    });
    if (
      response.ok &&
      (await response.json()).external?.anonymous_users === true
    ) {
      cloudReady = true;
      render();
    }
  } catch {
    /* Local queue remains available. */
  }
}
checkCloud();
