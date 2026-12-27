import argparse
import asyncio
import json
import subprocess
from pathlib import Path
import edge_tts

DEFAULT_VOICE = "en-US-AndrewNeural"
DEFAULT_RATE = "+4%"


def run(cmd):
    res = subprocess.run(cmd, capture_output=True, text=True)
    if res.returncode != 0:
        raise RuntimeError(f"Command failed ({cmd[0]}):\n{res.stderr}")
    return res


def get_duration(media_path: Path) -> float:
    res = subprocess.run(
        [
            "ffprobe", "-v", "error", "-show_entries", "format=duration",
            "-of", "default=noprint_wrappers=1:nokey=1", str(media_path)
        ],
        capture_output=True, text=True, check=True
    )
    return float(res.stdout.strip())


def fmt_srt(seconds: float) -> str:
    h = int(seconds // 3600)
    m = int((seconds % 3600) // 60)
    s = int(seconds % 60)
    ms = int(round((seconds - int(seconds)) * 1000))
    if ms >= 1000:
        ms -= 1000
        s += 1
    return f"{h:02d}:{m:02d}:{s:02d},{ms:03d}"


def escape_dt(text: str) -> str:
    return (
        text.replace("\\", "\\\\")
            .replace(":", "\\:")
            .replace("'", "\\'")
            .replace("%", "\\%")
            .replace("•", "-")
    )


def wrap_caption(text: str, max_chars: int = 26) -> list[str]:
    words = text.split()
    lines, cur = [], []
    for w in words:
        if sum(len(x) for x in cur) + len(cur) + len(w) <= max_chars:
            cur.append(w)
        else:
            lines.append(" ".join(cur))
            cur = [w]
    if cur:
        lines.append(" ".join(cur))
    return lines


def chunk_words(text: str, max_words: int = 6) -> list[str]:
    words = text.split()
    return [" ".join(words[i:i + max_words]) for i in range(0, len(words), max_words)]


async def synth_all(ep_dir: Path, scenes: list[dict], voice: str, rate: str):
    for scene in scenes:
        out_mp3 = ep_dir / f"{scene['id']}_voice.mp3"
        comm = edge_tts.Communicate(scene["text"], voice, rate=rate)
        with open(out_mp3, "wb") as f:
            async for chunk in comm.stream():
                if chunk["type"] == "audio":
                    f.write(chunk["data"])
        scene["audio"] = str(out_mp3)
        print(f"Voice ready: {out_mp3.name}")


def render_episode(ep_dir: Path, skip_tts: bool = False):
    cfg = json.loads((ep_dir / "episode.json").read_text(encoding="utf-8"))
    scenes = cfg["scenes"]
    voice = cfg.get("voice", DEFAULT_VOICE)
    rate = cfg.get("rate", DEFAULT_RATE)
    brand = cfg.get("brand", "STACKPILOT AI")
    output_name = cfg.get("output", f"{ep_dir.name}-short.mp4")

    if not skip_tts:
        asyncio.run(synth_all(ep_dir, scenes, voice, rate))
    else:
        for s in scenes:
            s["audio"] = str(ep_dir / f"{s['id']}_voice.mp3")

    tmp = ep_dir / "_tmp"
    tmp.mkdir(parents=True, exist_ok=True)
    font_bold = "C\\:/Windows/Fonts/arialbd.ttf"
    font_reg = "C\\:/Windows/Fonts/segoeuib.ttf"

    # Estimate total duration for smooth progress bar
    pad = 0.35
    total_dur = sum(get_duration(Path(s["audio"])) + pad for s in scenes)

    clip_paths = []
    srt_lines = []
    srt_idx = 1
    global_t = 0.0

    for idx, scene in enumerate(scenes):
        img_path = ep_dir / "scenes" / scene.get("image", f"{scene['id']}.jpg")
        aud_path = Path(scene["audio"])
        aud_dur = get_duration(aud_path)
        clip_dur = aud_dur + pad
        frames = int(round(clip_dur * 30))

        z_expr = "min(zoom+0.0010,1.12)" if idx % 2 == 0 else "if(eq(on,1),1.12,max(1.0,zoom-0.0010))"
        filters = [
            "scale=1080:1920:force_original_aspect_ratio=increase",
            "crop=1080:1920",
            f"zoompan=z='{z_expr}':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d={frames}:s=1080x1920:fps=30",
            "drawbox=x=0:y=0:w=1080:h=340:color=#050812@0.58:t=fill",
            "drawbox=x=0:y=1380:w=1080:h=540:color=#050812@0.68:t=fill",
            f"drawbox=x=0:y=0:w='min(1080,1080*({global_t:.3f}+t)/{total_dur:.3f})':h=10:color=#22d3ee:t=fill",
            "drawbox=x=70:y=110:w=940:h=68:color=#22d3ee@0.18:t=fill",
            "drawbox=x=70:y=110:w=940:h=68:color=#22d3ee@0.75:t=2",
            f"drawtext=fontfile='{font_bold}':text='{escape_dt(scene['title'])}':fontcolor=#22d3ee:fontsize=34:x=(w-text_w)/2:y=127",
            f"drawtext=fontfile='{font_reg}':text='{escape_dt(scene['subtitle'])}':fontcolor=white:fontsize=54:x=(w-text_w)/2:y=205:shadowcolor=black@0.8:shadowx=2:shadowy=3",
            f"drawtext=fontfile='{font_bold}':text='{escape_dt(brand)}':fontcolor=white@0.62:fontsize=26:x=(w-text_w)/2:y=1820",
        ]

        # Optional centered glassmorphic CTA card
        if scene.get("cta_card"):
            card = scene["cta_card"]
            filters.extend([
                "drawbox=x=110:y=620:w=860:h=520:color=#0f172a@0.90:t=fill",
                "drawbox=x=110:y=620:w=860:h=520:color=#22d3ee@0.85:t=4",
                f"drawtext=fontfile='{font_bold}':text='{escape_dt(card['heading'])}':fontcolor=#34d399:fontsize=42:x=(w-text_w)/2:y=680",
            ])
            y_pos = 760
            for line in card.get("lines", [])[:3]:
                filters.append(
                    f"drawtext=fontfile='{font_bold}':text='{escape_dt(line)}':fontcolor=white:fontsize=46:x=(w-text_w)/2:y={y_pos}"
                )
                y_pos += 70
            filters.extend([
                "drawbox=x=190:y=995:w=700:h=82:color=#22d3ee:t=fill",
                f"drawtext=fontfile='{font_bold}':text='{escape_dt(card.get('button', 'LINK IN PINNED COMMENT'))}':fontcolor=#04101c:fontsize=34:x=(w-text_w)/2:y=1018",
            ])

        chunks = chunk_words(scene["text"], max_words=6)
        total_chars = sum(len(c) for c in chunks)
        local_t = 0.0
        for ci, chunk in enumerate(chunks):
            cdur = aud_dur * (len(chunk) / total_chars)
            t0, t1 = local_t, local_t + cdur
            local_t = t1
            srt_lines.append(f"{srt_idx}\n{fmt_srt(global_t + t0)} --> {fmt_srt(global_t + t1)}\n{chunk}\n")
            srt_idx += 1

            cap_file = tmp / f"cap_{idx}_{ci}.txt"
            cap_file.write_text("\n".join(wrap_caption(chunk, 26)), encoding="utf-8")
            cap_ff = cap_file.as_posix().replace(":", "\\:")
            filters.append(
                f"drawtext=fontfile='{font_bold}':textfile='{cap_ff}':fontcolor=white:fontsize=54:"
                f"text_align=C:line_spacing=14:x=(w-text_w)/2:y=1480:"
                f"borderw=4:bordercolor=#020611:shadowcolor=black@0.85:shadowx=2:shadowy=4:"
                f"enable='between(t,{t0:.3f},{t1:.3f})'"
            )

        out_clip = tmp / f"clip_{idx}.mp4"
        clip_paths.append(out_clip)
        run([
            "ffmpeg", "-y", "-loop", "1", "-t", f"{clip_dur:.3f}", "-i", str(img_path),
            "-i", str(aud_path),
            "-filter_complex", f"[0:v]{','.join(filters)}[v];[1:a]apad=pad_dur={pad},volume=1.15[a]",
            "-map", "[v]", "-map", "[a]",
            "-c:v", "libx264", "-preset", "veryfast", "-crf", "21", "-pix_fmt", "yuv420p",
            "-c:a", "aac", "-b:a", "160k", "-ar", "44100", "-ac", "2", "-t", f"{clip_dur:.3f}",
            str(out_clip)
        ])
        global_t += clip_dur
        print(f"Rendered clip {idx + 1}/{len(scenes)}")

    (ep_dir / "subtitles.srt").write_text("\n".join(srt_lines), encoding="utf-8")
    concat_txt = tmp / "concat.txt"
    concat_txt.write_text("\n".join(f"file '{p.as_posix()}'" for p in clip_paths), encoding="utf-8")
    final_mp4 = ep_dir / output_name
    run([
        "ffmpeg", "-y", "-f", "concat", "-safe", "0", "-i", str(concat_txt),
        "-c:v", "libx264", "-preset", "veryfast", "-crf", "21", "-pix_fmt", "yuv420p",
        "-c:a", "aac", "-b:a", "160k", "-movflags", "+faststart",
        str(final_mp4)
    ])

    dur = get_duration(final_mp4)
    size_mb = final_mp4.stat().st_size / (1024 * 1024)
    print(f"DONE: {final_mp4} | {dur:.2f}s | {size_mb:.2f} MB")


def main():
    parser = argparse.ArgumentParser(description="Build a StackPilot AI vertical Short MP4")
    parser.add_argument("--episode", required=True, help="Episode folder path (e.g., episode-02)")
    parser.add_argument("--skip-tts", action="store_true", help="Reuse existing scene*_voice.mp3 files")
    args = parser.parse_args()
    ep_dir = Path(args.episode).resolve()
    render_episode(ep_dir, skip_tts=args.skip_tts)


if __name__ == "__main__":
    main()
