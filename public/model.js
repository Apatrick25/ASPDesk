// Nearest centroid text classifier. Each row contains training vocabulary,
// a response playbook and the category's display color.
const kb = [
  [
    "Network",
    "vpn disconnected drops connection wifi wi-fi wireless internet network ethernet router dns outage timeout connecting offline remote access reconnect disconnects connectivity",
    "Check whether other sites or devices are affected.|Confirm the correct network is selected and check the service status page.|Reconnect using the approved network or VPN client. Record any error code and escalate persistent failures.",
    "#7054eb",
  ],
  [
    "Access",
    "login log in signin sign in password reset locked account access denied permission permissions folder drive credentials mfa authentication authenticator verification code unlock sso",
    "Identify the affected service and verify identity through the approved help desk process.|Use the official recovery portal for lockouts. For permission requests, confirm the resource owner’s approval.|Test access again. Never ask for a password or verification code.",
    "#419bfa",
  ],
  [
    "Hardware",
    "laptop screen flickering monitor display keyboard mouse printer print dock battery charging charger cable power device webcam camera headset audio blank external usb docking station",
    "Confirm which device is affected and note its asset tag.|Check power, cable connections and input selection. Try a known working cable if available.|Run the approved device diagnostic and document the result before arranging a replacement.",
    "#faac45",
  ],
  [
    "Software",
    "software install update license application app crashes crash freezing frozen stuck excel word teams zoom adobe acrobat pdf windows browser error opening launch loading slow",
    "Save open work and record the app version and exact error.|Restart the application and check for approved updates in the company software center.|Test with a blank document or new session. Escalate recurring errors with steps to reproduce.",
    "#24b89b",
  ],
  [
    "Email",
    "email mail mailbox outlook send sending receive receiving inbox attachment calendar spam message messages sync syncing bounce delivery missing emails",
    "Check the web mailbox and the mail service status.|Review storage limits, filters and junk mail. Check whether the issue affects one sender or all mail.|Send a test message and record its time and any delivery error.",
    "#ee80b4",
  ],
  [
    "Other",
    "",
    "Ask when the issue started and what changed.|Confirm the number of people affected and whether a workaround exists.|Document the symptoms and route to a specialist for review.",
    "#98a3b8",
  ],
];
function words(s) {
  return (
    s
      .toLowerCase()
      .replaceAll("wi-fi", "wifi")
      .match(/[a-z0-9]+/g)
      ?.filter(
        (w) =>
          w.length > 2 &&
          ![
            "the",
            "and",
            "for",
            "with",
            "from",
            "not",
            "can",
            "our",
            "are",
            "was",
            "has",
          ].includes(w),
      ) || []
  );
}
const examples = [
  [
    "VPN connection lost",
    "wifi keeps dropping",
    "internet down for entire office",
    "cannot connect to wireless",
  ],
  [
    "password expired",
    "cannot sign in",
    "login blocked",
    "locked out of account",
    "access denied to shared drive",
  ],
  [
    "printer offline",
    "laptop will not turn on",
    "monitor has no signal",
    "screen is black",
  ],
  [
    "application crashes",
    "install software",
    "excel is frozen",
    "teams will not open",
  ],
  [
    "outlook not syncing",
    "cannot receive email",
    "inbox is empty",
    "missing calendar invite",
  ],
];
const docs = kb
  .slice(0, -1)
  .map((k, i) => [k[1], ...examples[i]].map((s) => new Set(words(s))));
const centers = docs.map((group) => {
  let vector = new Map();
  for (let doc of group)
    for (let w of doc) vector.set(w, (vector.get(w) || 0) + 1);
  return vector;
});
function classify(s) {
  let tokens = new Set(words(s)),
    best = 0,
    cat = 5;
  centers.forEach((d, i) => {
    let score = 0;
    for (let w of tokens)
      if (d.has(w))
        score +=
          d.get(w) *
          (1 +
            Math.log(centers.length / centers.filter((x) => x.has(w)).length));
    score /= Math.hypot(...d.values());
    if (score > best) {
      best = score;
      cat = i;
    }
  });
  let priority =
    /outage|everyone|all (users|staff)|company.wide|entire|urgent|blocked|cannot work|locked out|can't work/i.test(
      s,
    )
      ? "High"
      : /request|when possible|no rush|cosmetic/i.test(s)
        ? "Low"
        : "Medium";
  return { cat, priority };
}

if (typeof module !== "undefined") module.exports = { classify, kb };
