# Raw footages

Source clips for edits. Every clip is named **`YYYY-MM-DD_name.ext`**, where the date is the day it was recorded:

```
2026-11-02_studio-intro.mov
2026-11-02_studio-intro_2.mov      ← same name, same day
2026-11-03_product-demo-screen.mp4
```

## Adding footage

1. Drop the clips in this folder, with any file names.
2. From the repo root, run `node scripts/tag-footage.mjs`. Add `--dry-run` first to preview the changes.
   - **Date:** taken from the camera's recording date, else from the file's modified time.
   - **Name:** the original file name, cleaned up (lowercase, hyphens).
3. Give clips real names: `node scripts/tag-footage.mjs --file 2026-11-02_img-0412.mov --name "studio intro"`.
   Add `--date 2026-11-02` if the date is wrong, for example on screen recordings or exported files.

`footage.json` lists every clip: original name, date (and where it came from), duration, resolution, fps, codec, audio and size. Edits pick footage by these names.

## Git

The clips themselves are **not committed**. This repo is public, and GitHub rejects files over 100 MB. Only this README and `footage.json` are tracked. Keep the originals somewhere safe (your computer, Drive). In a cloud session, upload or re-copy the clips into this folder before editing.
