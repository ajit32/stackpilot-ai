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
  { day: 10, format: "Long", title: "Best AI Voice Generator for Faceless YouTube (Honest Test)", tool: "Murf.ai", anchor: "#murf", hook: "Not every AI voice passes viewer retention—here is what actually sounds clean." },
  { day: 11, format: "Short", title: "1 Free Prompt That Fixes Messy Meeting Notes Instantly", tool: "Reclaim.ai", anchor: "#reclaim", hook: "Your meeting notes are a mess because you write them the slow way." },
  { day: 12, format: "Short", title: "Why Generic AI Slideshows Get Demonetized on YouTube", tool: "Vidsembly", anchor: "#vidsembly", hook: "Most faceless channels lose monetization for one simple reason." },
  { day: 13, format: "Long", title: "How Small Online Sellers Save ₹20,000 on Product Photos (AI Test)", tool: "ShootEngineAI", anchor: "#shootengine", hook: "I tested whether a phone photo and AI can replace a studio shoot." },
  { day: 14, format: "Short", title: "3 Free AI Extensions Nobody Talks About", tool: "Resource Hub", anchor: "", hook: "Stop installing the same popular AI extensions everyone already has." },
  { day: 15, format: "Long", title: "Build a Full Content Calendar for 30 Days Using AI in 15 Min", tool: "Jasper + Reclaim.ai", anchor: "#jasper", hook: "Here is how to plan a full month of content in fifteen minutes." },
  { day: 16, format: "Short", title: "How Freelancers Reply to Clients 5x Faster with AI", tool: "Jasper", anchor: "#jasper", hook: "If client emails eat your morning, this workflow gives it back." },
  { day: 17, format: "Short", title: "Stop Editing Dead Air Manually (Auto-Cut Trick)", tool: "Vidsembly", anchor: "#vidsembly", hook: "Stop dragging the timeline to cut every pause by hand." },
  { day: 18, format: "Long", title: "Murf AI vs Free Voice Tools: Which Sounds Actually Human?", tool: "Murf.ai", anchor: "#murf", hook: "I put a paid AI voice against free tools to see which one sounds human." },
  { day: 19, format: "Short", title: "The 10-Second AI Thumbnail Hook Formula", tool: "Resource Hub", anchor: "", hook: "Your thumbnail has two seconds to win the click. Here is the formula." },
  { day: 20, format: "Short", title: "Free AI Workflow for Managing Side Hustles After Work", tool: "Reclaim.ai", anchor: "#reclaim", hook: "If your side hustle only gets your leftover hours, try this free setup." },
  { day: 21, format: "Long", title: "5 Boring Tasks AI Can Actually Do For You Right Now", tool: "Full Stack", anchor: "", hook: "Here are five boring tasks you can hand to AI today, tested." },
  { day: 22, format: "Short", title: "Real Math: How SaaS Affiliate Commissions Beat AdSense Early", tool: "Resource Hub", anchor: "", hook: "Why new channels earn more from one recurring link than from AdSense." },
  { day: 23, format: "Long", title: "Complete Beginner Stack: Start a Faceless Tech Channel Free", tool: "Full Stack", anchor: "", hook: "Here is the exact free stack to start a faceless tech channel today." },
  { day: 24, format: "Short", title: "Don't Pick These 3 YouTube Niches in 2026 (Low RPM Trap)", tool: "Resource Hub", anchor: "", hook: "Don't start a channel in these three niches unless you like low pay." },
  { day: 25, format: "Short", title: "AI Resume & Job Application Mistakes That Cost Interviews", tool: "LoopCV", anchor: "#loopcv", hook: "These AI resume mistakes quietly cost you interviews every week." },
  { day: 26, format: "Long", title: "Jasper vs ChatGPT vs Claude: Honest Workflow Test", tool: "Jasper", anchor: "#jasper", hook: "I gave the same writing task to three AI tools. Here is what happened." },
  { day: 27, format: "Short", title: "Phone Camera vs AI Studio Lighting (Side-by-Side)", tool: "ShootEngineAI", anchor: "#shootengine", hook: "Can AI make a phone photo look like studio lighting? Side by side test." },
  { day: 28, format: "Short", title: "My Favorite Free-to-Paid AI Upgrade Path", tool: "Full Stack", anchor: "", hook: "Stop paying for AI tools before the free plan actually limits you." },
  { day: 29, format: "Long", title: "How to Build a One-Page Resource Hub for Affiliate Links", tool: "Resource Hub", anchor: "", hook: "Here is how to build a one-page link hub that earns while you sleep." },
  { day: 30, format: "Short", title: "Month 1 Review: What Worked, What Flopped & Next 30 Days", tool: "Resource Hub", anchor: "", hook: "Thirty days of AI videos: here is what worked and what flopped." }
];

const hubBase = "https://ajit32.github.io/stackpilot-ai/";
const dayInput = Number(process.env.DAY_NUMBER || 0);
const now = new Date();
// Day 1 of the queue is 1 Jan 2027 (UTC). Each later day moves one step and
// wraps after the last day, so the count never resets at a month's end.
const QUEUE_START_UTC = Date.UTC(2027, 0, 1);
const DAY_MS = 24 * 60 * 60 * 1000;
const todayUTC = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
const daysSinceStart = Math.floor((todayUTC - QUEUE_START_UTC) / DAY_MS);
const autoIdx = ((daysSinceStart % QUEUE.length) + QUEUE.length) % QUEUE.length;
const startIdx = dayInput >= 1 ? (dayInput - 1) % QUEUE.length : autoIdx;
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
