"""Build the Motion page's local previews, showreel and measured media index.

python scripts/build-screening.py inspect|build|verify
Requires Pillow and imageio-ffmpeg. Never modifies a source film.
"""
import argparse
import io
import json
import subprocess
import tempfile
from pathlib import Path
from urllib.parse import unquote

import imageio_ffmpeg
from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "media/motion/screening"
DATA = ROOT / "assets/pages/motion-media.js"
FF = imageio_ffmpeg.get_ffmpeg_exe()
# Edit order and the in-point in the original film (seconds).
CUTS = {30:42, 21:8, 35:14.4, 34:15.7, 24:5, 31:54.4, 33:22, 28:30, 29:76, 32:17, 36:12, 37:68.9}
REEL_SECONDS = 2 * len(CUTS)


def ff(args, capture=False):
    return subprocess.run([FF, "-hide_banner", "-loglevel", "error", "-nostdin", "-y",
                           *map(str, args)], check=True, stdout=subprocess.PIPE if capture else None).stdout


def probe(path):
    reader = imageio_ffmpeg.read_frames(str(path), output_params=["-frames:v", "1"])
    try:
        return next(reader)
    finally:
        reader.close()


def get_films():
    src = (ROOT / "assets/portfolio-data.js").read_text(encoding="utf-8").split("const works=", 1)[1]
    works = json.JSONDecoder().raw_decode(src)[0]
    films = {}
    for w in works:
        if w["category"] != "Motion":
            continue
        path = ROOT / unquote(next(f for f in [w["cover"], *w["images"]] if f.lower().endswith(".mp4")))
        films[w["id"]] = (path, probe(path))
    if set(films) != set(CUTS):
        raise ValueError("Update the Motion edit list to match the catalogue.")
    return films


def still(path, second, width):
    png = ff(["-ss", second, "-i", path, "-frames:v", 1, "-vf", f"scale={width}:-2",
              "-threads", 1, "-c:v", "png", "-f", "image2pipe", "-"], True)
    with Image.open(io.BytesIO(png)) as im:
        return im.convert("RGB")


def inspect(films):
    sheet = Image.new("RGB", (5 * 218, len(films) * 145), "#161619")
    draw = ImageDraw.Draw(sheet)
    for row, (key, (path, meta)) in enumerate(films.items()):
        print(key, meta["size"], meta["duration"], meta.get("audio_codec"), flush=True)
        for col, at in enumerate([CUTS[key], *[meta["duration"] * f for f in (.12, .33, .55, .78)]]):
            frame = still(path, round(at, 2), 216)
            frame.thumbnail((216, 120))
            sheet.paste(frame, (218 * col, 145 * row))
            draw.text((218 * col + 3, 145 * row + 122), f"{key} / {at:.1f}s", fill="white")
    dest = ROOT / ".test-artifacts" / "motion-shot-selects.jpg"
    dest.parent.mkdir(exist_ok=True)
    sheet.save(dest, quality=87)


def fit(w, h):
    # The NEW 75 master has non-square pixels: use display aspect, not its stored 720x576 size.
    return (f"fps=24,scale=w='2*round(min({w},{h}*dar)/2)':h='2*round(min({h},{w}/dar)/2)',"
            f"setsar=1,pad={w}:{h}:(ow-iw)/2:(oh-ih)/2,format=yuv420p")


def build(films):
    OUT.mkdir(parents=True, exist_ok=True)
    durations = {}
    with tempfile.TemporaryDirectory(prefix="kk-screening-") as tmp:
        temp = Path(tmp)
        shots = []
        for key, at in CUTS.items():
            source, meta = films[key]
            durations[key] = round(meta["duration"], 2)
            start = min(at, max(0, meta["duration"] - 5.05))
            print(f"Preview and reel cut: {key}, {start:.2f}s", flush=True)
            clip = ["-ss", start, "-i", source, "-map", "0:v:0", "-an", "-sn", "-map_metadata", -1]
            ff([*clip, "-t", 5, "-vf", fit(960, 540), "-c:v", "libx264", "-preset", "fast",
                "-crf", 23, "-maxrate", "1280k", "-bufsize", "1280k", "-threads", 4,
                "-movflags", "+faststart", OUT / f"film-{key}.mp4"])
            shot = f"{key}.mp4"
            ff([*clip, "-t", 2, "-vf", fit(1920, 1080), "-c:v", "libx264", "-preset", "fast",
                "-crf", 23, "-maxrate", "1530k", "-bufsize", "950k", "-threads", 4, temp / shot])
            shots.append(f"file '{shot}'")
        listing = temp / "shots.txt"
        listing.write_text("\n".join(shots), encoding="ascii")
        # Keep a continuous soundtrack from an existing studio film, rather than twelve audio cuts.
        ff(["-f", "concat", "-safe", 1, "-i", listing, "-ss", 2, "-i", films[37][0],
            "-map", "0:v", "-map", "1:a:0", "-c:v", "copy", "-t", REEL_SECONDS,
            "-af", f"afade=t=in:d=0.2,afade=t=out:st={REEL_SECONDS-0.6}:d=0.6",
            "-c:a", "aac", "-b:a", "96k", "-map_metadata", -1, "-movflags", "+faststart", OUT / "showreel.mp4"])
        ff(["-i", OUT / "showreel.mp4", "-an", "-c:v", "libvpx-vp9", "-pix_fmt", "yuv420p",
            "-b:v", "1550k", "-crf", 35, "-row-mt", 1, "-threads", 6, "-deadline", "good",
            "-cpu-used", 5, OUT / "showreel.webm"])
        still(OUT / "showreel.mp4", .4, 1600).save(OUT / "opening.webp", quality=84, method=6)
        laptop = still(films[24][0], 5.3, 1280)
        # A tighter 16:9 product portrait for the AI Films programme; keep the film itself intact.
        cx, cy = laptop.width // 2, laptop.height // 2
        laptop.crop((cx-512, cy-288, cx+512, cy+288)).save(OUT / "laptop-ai.webp", quality=82, method=6)
    DATA.write_text("// Generated by scripts/build-screening.py.\nwindow.MotionMedia = " +
                    json.dumps({"durations":durations, "reelDuration":REEL_SECONDS}, sort_keys=True) +
                    ";\n", encoding="utf-8")


def build_ambient(films):
    # The opening changes every five seconds. Match its original in-points exactly.
    clips = [(films[37][0], 5.5, 5.25, "home-mower"), (films[30][0], 0, 5.25, "home-tourbox"),
             (OUT / "showreel.mp4", 0, REEL_SECONDS, "ambient-reel")]
    for source, start, duration, name in clips:
        ff(["-ss", start, "-i", source, "-t", duration, "-map", "0:v:0", "-an", "-sn",
            "-vf", "scale='min(iw,1280)':-2,fps=24", "-c:v", "libx264", "-pix_fmt", "yuv420p",
            "-preset", "slow", "-crf", 25, "-maxrate", "900k", "-bufsize", "1000k", "-threads", 4,
            "-map_metadata", -1, "-movflags", "+faststart", OUT / (name + ".mp4")])


def verify(films):
    manifest = json.loads(DATA.read_text(encoding="utf-8").split("window.MotionMedia = ")[1].strip().removesuffix(";"))
    for key, (_, meta) in films.items():
        clip = OUT / f"film-{key}.mp4"
        info = probe(clip)
        assert info["size"] == (960, 540) and abs(info["duration"] - 5) < .1 and not info.get("audio_codec"), clip
        assert clip.stat().st_size < 1_000_000 and manifest["durations"][str(key)] == round(meta["duration"], 2), clip
    for ext in ("mp4", "webm"):
        reel = OUT / f"showreel.{ext}"
        info = probe(reel)
        assert info["size"] == (1920, 1080) and abs(info["duration"] - REEL_SECONDS) < .15, info
        assert bool(info.get("audio_codec")) == (ext == "mp4") and reel.stat().st_size < 6_000_000, reel
        ff(["-xerror", "-i", reel, "-f", "null", "-"])
    print(f"{len(films)} silent previews; both {REEL_SECONDS}s reels decoded. Sizes (bytes):",
          {p.name:p.stat().st_size for p in sorted(OUT.iterdir())}, flush=True)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("command", choices=("inspect", "build", "ambient", "verify"))
    command = parser.parse_args().command
    films = get_films()
    {"inspect":inspect, "build":build, "ambient":build_ambient, "verify":verify}[command](films)
    if command == "build":
        build_ambient(films)
