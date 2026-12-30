// Sends today's content pack to a Zapier webhook, which saves it to
// Google Drive and emails it. Does nothing if the webhook secret is not set.
const fs = require("fs");
const path = require("path");

const hookUrl = process.env.ZAPIER_HOOK_URL;
if (!hookUrl) {
  console.log("ZAPIER_HOOK_URL not set, skipping send.");
  process.exit(0);
}

const outDir = path.join(process.cwd(), "daily_output");
const latest = JSON.parse(fs.readFileSync(path.join(outDir, "latest.json"), "utf8"));
const fileName = `day-${String(latest.day).padStart(2, "0")}.md`;
const markdown = fs.readFileSync(path.join(outDir, fileName), "utf8");

fetch(hookUrl, {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({
    day: latest.day,
    title: latest.title,
    tool: latest.tool,
    url: latest.url,
    generatedAt: latest.generatedAt,
    fileName,
    markdown
  })
}).then((res) => {
  if (!res.ok) throw new Error(`Webhook answered ${res.status}`);
  console.log(`Sent Day ${latest.day} pack to Zapier.`);
}).catch((err) => {
  console.error(err.message);
  process.exit(1);
});
