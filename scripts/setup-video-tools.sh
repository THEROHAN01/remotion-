#!/usr/bin/env bash
# Video editing toolchain: Remotion (npm deps), FFmpeg, faster-whisper (word timestamps) and yt-dlp.
# Idempotent; safe to re-run. Python tools go in a venv at $VIDEO_TOOLS (default ~/.video-tools).
#   bash scripts/setup-video-tools.sh
set -euo pipefail
cd "$(dirname "$0")/.."
VT=${VIDEO_TOOLS:-$HOME/.video-tools}

command -v ffmpeg >/dev/null || {
  echo "✗ ffmpeg missing: macOS: brew install ffmpeg · Ubuntu: sudo apt install ffmpeg · Windows: winget install ffmpeg"; exit 1; }
command -v python3 >/dev/null || { echo "✗ python3 missing"; exit 1; }

echo "→ Remotion (npm install)"
npm install --no-audit --no-fund

echo "→ faster-whisper + yt-dlp in $VT"
[ -x "$VT/bin/python" ] || python3 -m venv "$VT"
"$VT/bin/pip" install -q --upgrade pip
"$VT/bin/pip" install -q --upgrade faster-whisper "yt-dlp[default]"

# Put yt-dlp on PATH and let it solve YouTube's JS challenges with Node.
BIN=/usr/local/bin; [ -w "$BIN" ] || BIN=$HOME/.local/bin; mkdir -p "$BIN"
ln -sf "$VT/bin/yt-dlp" "$BIN/yt-dlp"
mkdir -p "$HOME/.config/yt-dlp"
grep -qs -- "--js-runtimes" "$HOME/.config/yt-dlp/config" || echo "--js-runtimes node" >> "$HOME/.config/yt-dlp/config"

echo
echo "ffmpeg:          $(ffmpeg -version | head -1 | cut -d' ' -f1-3)"
echo "remotion:        $(node -p "require('remotion/package.json').version")"
echo "faster-whisper:  $("$VT/bin/python" -c 'import faster_whisper; print(faster_whisper.__version__)')"
echo "yt-dlp:          $("$BIN/yt-dlp" --version)"
case ":$PATH:" in *":$BIN:"*) ;; *) echo "note: add $BIN to your PATH";; esac
echo
echo "Transcribe:  $VT/bin/python scripts/transcribe.py <video> --model small   (first run downloads the model)"
