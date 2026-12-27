import json
import re
from datetime import datetime
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent

POWER_WORDS = {
    "free", "stop", "mistake", "save", "secret", "automated", "automate",
    "fast", "minutes", "hours", "never", "best", "actually", "honest",
    "zero", "viral", "ai", "replace", "workflow", "trick", "tested", "proof"
}


def score_hook(hook: str) -> dict:
    text = hook.strip()
    words = re.findall(r"[A-Za-z0-9']+", text.lower())
    wc = len(words)

    # Objective deterministic scoring (max 10)
    score = 0.0
    notes = []

    if 7 <= wc <= 18:
        score += 2.5
        notes.append("Strong length (readable in 3–5 seconds).")
    elif wc < 7:
        score += 1.0
        notes.append("Too short — add the specific result or pain point.")
    else:
        score += 1.2
        notes.append("Slightly long — tighten under 16 words for faster scroll-stop.")

    if re.search(r"\d", text):
        score += 2.0
        notes.append("Contains a concrete number (boosts click curiosity).")
    else:
        notes.append("Tip: Add a number (e.g., '3 steps', '5 hours', '2 minutes').")

    pw_hits = [w for w in words if w in POWER_WORDS]
    pw_pts = min(2.5, len(set(pw_hits)) * 0.85)
    score += pw_pts
    if pw_hits:
        notes.append(f"Strong trigger words: {', '.join(sorted(set(pw_hits))[:4])}.")
    else:
        notes.append("Tip: Add a contrast/benefit word like 'Stop', 'Free', 'Tested', or 'Minutes'.")

    if "?" in text or text.lower().startswith(("stop", "don't", "if ", "why ", "how ", "most ")):
        score += 1.5
        notes.append("Strong pattern-interrupt opening.")
    else:
        notes.append("Tip: Open with a tension phrase ('Stop...', 'Why...', 'If you...').")

    if any(k in text.lower() for k in ["you", "your", "week", "day", "today", "money", "time", "client", "job"]):
        score += 1.5
        notes.append("Speaks directly to viewer outcome.")
    else:
        notes.append("Tip: Address 'you/your' and state time or money saved.")

    total = round(min(10.0, score), 1)
    verdict = "High-CTR Hook" if total >= 8 else "Solid — tweak 1 tip" if total >= 6 else "Weak — rewrite with benefit + number"

    topic_clean = re.sub(r"[^A-Za-z0-9 ]+", "", text).strip()[:48] or "this workflow"
    rewrites = [
        f"Stop wasting 5 hours a week on {topic_clean} (do this instead).",
        f"3 free AI steps to finish {topic_clean} in under 5 minutes.",
        f"I tested {topic_clean} with AI — here is what actually works."
    ]

    return {
        "hook": text,
        "wordCount": wc,
        "score": total,
        "verdict": verdict,
        "notes": notes,
        "rewrites": rewrites
    }


def next_episode_number() -> int:
    nums = []
    for p in ROOT.glob("episode-*"):
        m = re.match(r"episode-(\d+)", p.name)
        if m:
            nums.append(int(m.group(1)))
    return max(nums, default=0) + 1


def create_episode_draft(topic: str, tool_name: str, anchor: str, benefit: str = "save hours every week") -> dict:
    num = next_episode_number()
    ep_name = f"episode-{num:02d}"
    ep_dir = ROOT / ep_name
    scenes_dir = ep_dir / "scenes"
    scenes_dir.mkdir(parents=True, exist_ok=True)

    # Copy clean fallback scene visuals from episode-01 if available
    ep1_scenes = ROOT / "episode-01" / "scenes"
    for dst_name, src_name in [("scene1.jpg", "scene1.jpg"), ("scene2.jpg", "scene3.jpg"), ("scene3.jpg", "scene4.jpg")]:
        src = ep1_scenes / src_name
        dst = scenes_dir / dst_name
        if src.exists() and not dst.exists():
            dst.write_bytes(src.read_bytes())

    anchor_clean = anchor if anchor.startswith("#") else f"#{anchor.lstrip('#')}"
    hub_url = f"https://ajit32.github.io/stackpilot-ai/{anchor_clean}"
    title = f"{topic.strip()} ({tool_name.strip()} Workflow)"

    episode_cfg = {
        "brand": "STACKPILOT AI",
        "voice": "en-US-AndrewNeural",
        "rate": "+4%",
        "output": f"{ep_name}-short.mp4",
        "scenes": [
            {
                "id": "scene1",
                "image": "scene1.jpg",
                "title": "STOP DOING THIS MANUALLY",
                "subtitle": topic.strip().upper()[:26],
                "text": f"Most people still waste hours every week on {topic.strip()}. Here is a faster AI workflow using {tool_name.strip()}."
            },
            {
                "id": "scene2",
                "image": "scene2.jpg",
                "title": "STEP 1 - RUN THE WORKFLOW",
                "subtitle": tool_name.strip().upper()[:24],
                "text": f"Open {tool_name.strip()}, drop in your source task or input, and let AI handle the heavy setup so you {benefit.strip()}."
            },
            {
                "id": "scene3",
                "image": "scene3.jpg",
                "title": "STEP 2 - GET THE FREE STACK",
                "subtitle": "TESTED & READY TODAY",
                "text": f"Review the output once, add your personal touch, and ship in minutes. Grab {tool_name.strip()} and our free prompt pack at the pinned link.",
                "cta_card": {
                    "heading": f"TRY {tool_name.strip().upper()[:18]}",
                    "lines": ["Step-by-step free stack", "Bonus copy-paste prompts", "Zero sponsor fluff"],
                    "button": "LINK IN PINNED COMMENT"
                }
            }
        ]
    }

    (ep_dir / "episode.json").write_text(json.dumps(episode_cfg, indent=2), encoding="utf-8")

    script_md = f"""# Episode #{num} Ready-to-Upload Pack

- **Format:** Vertical `9:16` YouTube Short / Instagram Reel (`{ep_name}-short.mp4`)
- **Title:** `{title}`
- **Featured Tool:** **{tool_name.strip()}**
- **Live Resource Link:** {hub_url}
- **Generated:** {datetime.now().strftime("%Y-%m-%d %H:%M")}

## YouTube Description
```text
Stop doing {topic.strip()} manually—here is the fast AI workflow using {tool_name.strip()} to {benefit.strip()}.

🔗 Grab {tool_name.strip()} & our free prompt pack:
{hub_url}

Disclosure: Some links above are affiliate links. If you sign up through them, I may earn a small commission at zero extra cost to you. #ad

#AIWorkflows #AITools #Automation #Productivity #{re.sub(r'[^A-Za-z0-9]', '', tool_name)}
```

## Pinned Comment
```text
Want to test {tool_name.strip()} and copy our free prompt pack? Grab it here 👉 {hub_url}
```

## Spoken Script
- **Scene 1:** {episode_cfg['scenes'][0]['text']}
- **Scene 2:** {episode_cfg['scenes'][1]['text']}
- **Scene 3:** {episode_cfg['scenes'][2]['text']}
"""
    (ep_dir / "script.md").write_text(script_md, encoding="utf-8")

    return {
        "episode": ep_name,
        "title": title,
        "path": str(ep_dir),
        "hubUrl": hub_url
    }


def generate_client_proposal(business_name: str, niche: str, pain_point: str, package_price: str = "₹15,000") -> dict:
    biz = business_name.strip() or "Your Business"
    n = niche.strip() or "Local Business"
    pain = pain_point.strip() or "manual follow-ups and slow content creation"

    whatsapp_msg = (
        f"Hi {biz} team! I noticed {n} businesses spend hours every week on {pain}. "
        f"I build simple done-for-you AI automation systems (automated Reels/Shorts pipeline + "
        f"AI lead/competitor research + live landing page). "
        f"Live example: https://ajit32.github.io/stackpilot-ai/ — "
        f"Happy to send a 2-minute custom demo for {biz} for free. Interested?"
    )

    email_subject = f"Quick AI automation idea to save {biz} 10+ hrs/week"
    email_body = f"""Hi {biz} Team,

I help {n} businesses eliminate {pain} using lightweight AI workflows—without hiring extra staff or paying expensive software agencies.

Here is a live system I built:
https://ajit32.github.io/stackpilot-ai/

Proposed Starter Setup ({package_price} one-time, delivered in 7 days):
1. Custom AI workflow tailored to {pain}
2. Automated content / reporting template + dashboard
3. 30-day handover guide & training video

If you'd like, reply "DEMO" and I'll send a short custom walkthrough showing how this would work for {biz}.

Best regards,
StackPilot AI Automation
"""

    return {
        "business": biz,
        "price": package_price,
        "whatsapp": whatsapp_msg,
        "emailSubject": email_subject,
        "emailBody": email_body
    }
