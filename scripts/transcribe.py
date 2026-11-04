#!/usr/bin/env python3
"""Transcribe a video or audio file with word-level timestamps (faster-whisper).

    python scripts/transcribe.py <input> [--model small] [--language en] [--out <path.json>]

Writes <input>.captions.json in Remotion's Caption shape (load it with @remotion/captions):
    [{"text": " hello", "startMs": 120, "endMs": 480, "timestampMs": 300, "confidence": 0.98}, ...]
and <input>.srt (one cue per segment) for editors and players.

Models: tiny, base, small (default), medium, large-v3, distil-large-v3. The first run downloads
the model from Hugging Face into ~/.cache/huggingface. CPU uses int8; a CUDA GPU is used if present.
"""
import argparse
import json
import sys
from pathlib import Path


def srt_time(s: float) -> str:
    ms = int(round(s * 1000))
    h, ms = divmod(ms, 3_600_000)
    m, ms = divmod(ms, 60_000)
    sec, ms = divmod(ms, 1000)
    return f"{h:02}:{m:02}:{sec:02},{ms:03}"


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("input", type=Path)
    ap.add_argument("--model", default="small")
    ap.add_argument("--language", default=None, help="e.g. en, hi; omit to auto-detect")
    ap.add_argument("--out", type=Path, default=None, help="captions JSON path")
    ap.add_argument("--device", default="auto", choices=["auto", "cpu", "cuda"])
    args = ap.parse_args()

    if not args.input.exists():
        print(f"no such file: {args.input}", file=sys.stderr)
        return 1

    from faster_whisper import WhisperModel  # imported late so --help works without it

    compute = "int8" if args.device in ("auto", "cpu") else "float16"
    model = WhisperModel(args.model, device=args.device, compute_type=compute)
    segments, info = model.transcribe(
        str(args.input), language=args.language, word_timestamps=True, vad_filter=True
    )

    captions, cues = [], []
    for seg in segments:
        cues.append((seg.start, seg.end, seg.text.strip()))
        for w in seg.words or []:
            start, end = int(round(w.start * 1000)), int(round(w.end * 1000))
            captions.append({
                "text": w.word,                       # keeps Whisper's leading space, as Remotion expects
                "startMs": start,
                "endMs": end,
                "timestampMs": (start + end) // 2,
                "confidence": round(w.probability, 3),
            })

    out = args.out or args.input.with_suffix(".captions.json")
    out.write_text(json.dumps(captions, ensure_ascii=False, indent=1))
    srt = out.with_name(out.name.replace(".captions.json", "") + ".srt") if out.name.endswith(".captions.json") else out.with_suffix(".srt")
    srt.write_text("".join(f"{i}\n{srt_time(a)} --> {srt_time(b)}\n{t}\n\n" for i, (a, b, t) in enumerate(cues, 1)))

    print(f"{info.language} ({info.language_probability:.2f}) · {info.duration:.1f}s · "
          f"{len(captions)} words, {len(cues)} segments → {out}, {srt}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
