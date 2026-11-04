// Tag raw footage: rename every clip in raw-footages/ to YYYY-MM-DD_name.ext and keep a manifest.
//
//   node scripts/tag-footage.mjs                       tag every untagged clip (date from metadata)
//   node scripts/tag-footage.mjs --dry-run             show what would change, touch nothing
//   node scripts/tag-footage.mjs --file IMG_0412.MOV --name "studio intro" [--date 2026-11-02]
//                                                      tag (or re-tag) one clip with your own name/date
//
// Date: the camera's recording date (QuickTime creationdate, else creation_time), else the file's
// modified time; --date overrides. Name: --name, else the original file name. Clips that already
// follow the pattern are left as they are. raw-footages/footage.json lists every clip with its
// original name, so a rename can always be traced back. RAW_FOOTAGE_DIR=<dir> points it at another folder.
import { readdirSync, renameSync, statSync, existsSync, readFileSync, writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { join, extname, basename } from "node:path";

const DIR = process.env.RAW_FOOTAGE_DIR || new URL("../raw-footages/", import.meta.url).pathname;
const MANIFEST = join(DIR, "footage.json");
const MEDIA = /\.(mp4|mov|m4v|mkv|webm|avi|mts|m2ts|mxf|wav|mp3|m4a|aac|flac|png|jpe?g|heic)$/i;
const TAGGED = /^(\d{4}-\d{2}-\d{2})_([a-z0-9]+(?:-[a-z0-9]+)*)(?:_(\d+))?\.[a-z0-9]+$/;

const args = process.argv.slice(2);
const opt = k => { const i = args.indexOf("--" + k); return i >= 0 ? args[i + 1] : undefined; };
const dryRun = args.includes("--dry-run");
const one = opt("file"), nameArg = opt("name"), dateArg = opt("date");
if (dateArg && !/^\d{4}-\d{2}-\d{2}$/.test(dateArg)) throw new Error("--date must be YYYY-MM-DD");
if ((nameArg || dateArg) && !one) throw new Error("--name/--date need --file <clip>");

const slug = s => s.normalize("NFKD").replace(/[̀-ͯ]/g, "").toLowerCase()
  .replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "") || "clip";

function probe(path) {
  try {
    return JSON.parse(execFileSync("ffprobe", ["-v", "error", "-print_format", "json", "-show_format", "-show_streams", path]).toString());
  } catch { return null; }
}

function recordedDate(info, path) {
  const tags = { ...(info?.format?.tags || {}) };
  for (const s of info?.streams || []) for (const [k, v] of Object.entries(s.tags || {})) tags[k] ??= v;
  const get = k => Object.entries(tags).find(([t]) => t.toLowerCase() === k)?.[1];
  // Apple's creationdate carries the local offset ("2026-11-02T18:04:11+0530"): its date part is local.
  const apple = get("com.apple.quicktime.creationdate");
  if (apple && /^\d{4}-\d{2}-\d{2}/.test(apple)) return { date: apple.slice(0, 10), from: "camera (local)" };
  const ct = get("creation_time");
  if (ct && !ct.startsWith("1970") && !ct.startsWith("1904")) {
    const d = new Date(ct);
    if (!isNaN(d)) return { date: localDate(d), from: "camera" };
  }
  return { date: localDate(statSync(path).mtime), from: "file modified time" };
}
const localDate = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

function details(info, path) {
  const v = info?.streams?.find(s => s.codec_type === "video" && s.disposition?.attached_pic !== 1);
  const a = info?.streams?.find(s => s.codec_type === "audio");
  const [n, d] = (v?.avg_frame_rate || "0/1").split("/").map(Number);
  return {
    durationSec: info?.format?.duration ? Math.round(Number(info.format.duration) * 100) / 100 : null,
    width: v?.width ?? null, height: v?.height ?? null,
    fps: d ? Math.round((n / d) * 100) / 100 : null,
    videoCodec: v?.codec_name ?? null, audio: a ? `${a.codec_name} ${a.channels}ch ${a.sample_rate} Hz` : null,
    sizeMB: Math.round(statSync(path).size / 1e5) / 10
  };
}

const manifest = existsSync(MANIFEST) ? JSON.parse(readFileSync(MANIFEST, "utf8")) : { clips: [] };
const byFile = new Map(manifest.clips.map(c => [c.file, c]));
const files = readdirSync(DIR).filter(f => MEDIA.test(f) && statSync(join(DIR, f)).isFile());
if (one && !files.includes(one)) throw new Error(`not found in raw-footages/: ${one}`);

const taken = new Set(files);
function freeName(date, name, ext, current) {
  for (let n = 1; ; n++) {
    const f = `${date}_${name}${n > 1 ? "_" + n : ""}${ext}`;
    if (f === current || !taken.has(f)) return f;
  }
}

let changed = 0;
for (const f of (one ? [one] : files).sort()) {
  const path = join(DIR, f), ext = extname(f).toLowerCase();
  const already = TAGGED.exec(f);
  if (already && !one) {                      // keep tagged clips; just make sure they're in the manifest
    if (!byFile.has(f)) {
      const info = probe(path);
      byFile.set(f, { file: f, name: already[2], date: already[1], dateFrom: "file name", originalName: f, ...details(info, path) });
    }
    continue;
  }
  const info = probe(path);
  const rec = dateArg ? { date: dateArg, from: "set by hand" } : recordedDate(info, path);
  const name = slug(nameArg ?? (already ? already[2] : basename(f, extname(f))));
  const target = freeName(rec.date, name, ext, f);
  const prev = byFile.get(f);
  const entry = { file: target, name, date: rec.date, dateFrom: rec.from, originalName: prev?.originalName ?? f, ...details(info, path) };
  console.log(`${f === target ? "  keep  " : dryRun ? "  would " : "  rename"} ${f}${f === target ? "" : "  →  " + target}   (${rec.date} from ${rec.from})`);
  if (!dryRun) {
    if (f !== target) { renameSync(path, join(DIR, target)); taken.delete(f); taken.add(target); changed++; }
    byFile.delete(f); byFile.set(target, entry);
  }
}

// Drop manifest entries whose files are gone; sort by date, then name.
const present = new Set(readdirSync(DIR));
manifest.clips = [...byFile.values()].filter(c => present.has(c.file)).sort((a, b) => a.file.localeCompare(b.file));
manifest.updated = new Date().toISOString();
if (!dryRun) writeFileSync(MANIFEST, JSON.stringify(manifest, null, 2) + "\n");
console.log(`${dryRun ? "dry run: " : ""}${changed} renamed · ${manifest.clips.length} clips in raw-footages/footage.json`);
