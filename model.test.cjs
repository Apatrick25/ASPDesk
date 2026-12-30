const { test } = require("node:test");
const assert = require("node:assert/strict");
const { classify, kb } = require("./public/model.js");
for (const [input, category, priority] of [
  ["VPN outage", "Network", "High"],
  ["Wi-Fi drops in conference room", "Network", "Medium"],
  ["Password reset request", "Access", "Low"],
  ["Locked out of my account", "Access", "High"],
  ["External monitor flickering", "Hardware", "Medium"],
  ["New keyboard request", "Hardware", "Low"],
  ["Install Acrobat", "Software", "Medium"],
  ["Outlook not syncing emails", "Email", "Medium"],
  ["Unknown issue", "Other", "Medium"],
  ["", "Other", "Medium"],
  ["Urgent request for VPN", "Network", "High"],
])
  test(input || "Empty input", () => {
    const result = classify(input);
    assert.equal(kb[result.cat][0], category);
    assert.equal(result.priority, priority);
    assert.ok(kb[result.cat][2].length);
  });
