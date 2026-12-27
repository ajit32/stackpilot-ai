const fs = require("fs");
const path = require("path");

const QUEUE = [
  { day: 1, format: "Short + Long", title: "3 Free AI Workflows That Save 5 Hours Every Week", tool: "Reclaim.ai / Vidsembly / LoopCV", anchor: "#reclaim", hook: "Most people waste over five hours every week doing three repetitive tasks manually." },
  { day: 2, format: "Short", title: "Stop Manually Scheduling Your Day (Free AI Calendar Trick)", tool: "Reclaim.ai", anchor: "#reclaim", hook: "If meetings keep wrecking your focus time, stop using a static calendar." },
  { day: 3, format: "Short", title: "Turn 1 Long Video into 3 Viral Shorts in 2 Minutes", tool: "Vidsembly", anchor: "#vidsembly", hook: "Stop spending three hours cutting vertical clips one by one." },
  { day: 4, format: "Long", title: "Reclaim AI Review: Worth It for Busy People & Freelancers?", tool: "Reclaim.ai", anchor: "#reclaim", hook: "Can an AI calendar actually give you back an extra hour every single day?" },
  { day: 5, format: "Short", title: "Why Most People Waste 10 Hours Applying for Jobs Manually", tool: "LoopCV", anchor: "#loopcv", hook: "Sending resumes one by one is the slowest job search strategy in 2026." },
  { day: 6, format: "Short", title: "AI Voiceover Test: Free vs Studio Quality", tool: "Murf.ai", anchor: "#murf", hook: "Can you tell which voiceover is free and which one is studio AI?" },
  { day: 7, format: "Long", title: "I Automated My Entire Job Search with AI (Honest Setup)", tool: "LoopCV", anchor: "#loopcv", hook: "Here is the exact workflow to filter matching jobs and automate outreach safely." },
  { day: 8, format: "Short", title: "Claude vs ChatGPT for Writing Emails & Proposals", tool: "Jasper", anchor: "#jasper", hook: "Stop using the same generic prompt for client emails." },
  { day: 9, format: "Short", title: "Turn Any Phone Photo into an Amazon Product Shot with AI", tool: "ShootEngineAI", anchor: "#shootengine", hook: "Small online sellers are saving thousands on studio shoots with this workflow." },
  { day: 10, format: "Long", title: "Best AI Voice Generator for Faceless YouTube (Honest Test)", tool: "Murf.ai", anchor: "#murf", hook: "Not every AI voice passes viewer retention—here is what actually sounds clean." }
];

const hubBase = "https://ajit32.github.io/stackpilot-ai/";
const dayInput = Number(process.env.DAY_NUMBER || 0);
const now = new Date();
const startIdx = dayInput >= 1 ? (dayInput - 1) % QUEUE.length : (now.getUTCDate() - 1) % QUEUE.length;
const item = QUEUE[startIdx];

const outDir = path.join(process.cwd(), "daily_output");
fs.mkdirSync(outDir, { recursive: true });

const script = `# Day ${item.day} — ${item.title}

- **Format:** ${item.format}
- **Featured Tool:** ${item.tool}
- **Resource Link:** ${hubBase}${item.anchor}

## Opening Hook (0–5s)
${item.hook}

## Short Body (5–35s)
Show the manual problem clearly in one line, walk through the 3 simple setup steps inside ${item.tool}, and compare before vs after time saved.

## Closing CTA (35–42s)
"Grab the exact free tool list and copy-paste prompts at the pinned link below."

## YouTube Description
${item.hook}

Full tested stack & free prompts:
${hubBase}${item.anchor}

Disclosure: Some links above are affiliate links. If you sign up through them, I may earn a small commission at zero extra cost to you. #ad

#AIWorkflows #AITools #Automation #Productivity

## Pinned Comment
Want to test ${item.tool} yourself? Grab the full free stack here 👉 ${hubBase}${item.anchor}
`;

fs.writeFileSync(path.join(outDir, `day-${String(item.day).padStart(2, "0")}.md`), script, "utf8");
fs.writeFileSync(path.join(outDir, "latest.json"), JSON.stringify({ generatedAt: now.toISOString(), ...item, url: `${hubBase}${item.anchor}` }, null, 2), "utf8");
console.log(`Generated Day ${item.day}: ${item.title}`);
