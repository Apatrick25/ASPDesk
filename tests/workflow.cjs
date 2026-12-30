const { JSDOM } = require("jsdom");
const { readFileSync } = require("node:fs");
const assert = require("node:assert/strict");
const { test } = require("node:test");
const read = (p) => readFileSync("public/" + p, "utf8");
test("Submit, assign, reply, resolve and reopen with separate demo views", (t) => {
  const html = read("index.html").replace(
    /<script src="([^"]+)"><\/script>/g,
    (_, p) => "<script>" + read(p) + "</script>",
  );
  const w = new JSDOM(html, {
    url: "https://example.org",
    runScripts: "dangerously",
    beforeParse(w) {
      w.structuredClone = structuredClone;
      w.scrollTo = () => {};
      w.HTMLDialogElement.prototype.showModal = function () {
        this.open = true;
      };
      w.HTMLDialogElement.prototype.close = function () {
        this.open = false;
      };
    },
  }).window;
  t.after(() => w.close());
  const q = (s) => w.document.querySelector(s);
  q("#employee").click();
  assert.equal(w.document.querySelectorAll(".ticket").length, 1);
  w.create();
  const f = q("form").elements;
  assert.equal(f.requester.value, "Jordan Lee");
  f.subject.value = "Lab network outage";
  f.description.value = "Everyone lost Wi-Fi";
  f.description.oninput();
  q("form").requestSubmit();
  assert.equal(q("form").elements.state, undefined);
  q("dialog").close();
  q("#technician").click();
  q(".ticket").click();
  const tech = q("form").elements;
  tech.note.value = "Staff-only comment";
  tech.state.selectedIndex = 1;
  tech.agent.selectedIndex = 1;
  q("form").requestSubmit();
  q(".ticket").click();
  const reply = q("form").elements;
  reply.visibility.value = "reply";
  reply.note.value = "Network restored";
  reply.state.selectedIndex = 2;
  q("form").requestSubmit();
  q("#employee").click();
  q(".ticket").click();
  assert.match(q("dialog").textContent, /Network restored/);
  assert.doesNotMatch(q("dialog").textContent, /Staff-only/);
  assert.match(q("dialog").textContent, /Resolved/);
  q("form").elements.note.value = "Still offline";
  q("form").requestSubmit();
  q("#technician").click();
  q(".ticket").click();
  assert.equal(q("form").elements.state.value, "Open");
  assert.match(q("dialog").textContent, /Still offline/);
  assert.match(q("dialog").textContent, /Staff-only/);
});
