/**
 * Note: When using the Node.JS APIs, the config file
 * doesn't apply. Instead, pass options directly to the APIs.
 *
 * All configuration options: https://remotion.dev/docs/config
 */

import { existsSync, readdirSync } from "node:fs";
import { Config } from "@remotion/cli/config";

// Browser: REMOTION_BROWSER_EXECUTABLE if set; else a pre-installed Playwright headless shell
// (cloud containers, where Remotion's own Chromium download is blocked); else Remotion's default.
const findHeadlessShell = (): string | null => {
  const root = "/opt/pw-browsers";
  if (!existsSync(root)) return null;
  for (const dir of readdirSync(root).filter((d) => d.startsWith("chromium_headless_shell-")).sort().reverse()) {
    const bin = `${root}/${dir}/chrome-headless-shell-linux64/chrome-headless-shell`;
    if (existsSync(bin)) return bin;
  }
  return null;
};
Config.setBrowserExecutable(process.env.REMOTION_BROWSER_EXECUTABLE ?? findHeadlessShell());

Config.setRspack(true);
Config.setVideoImageFormat("jpeg");
Config.setOverwriteOutput(true);
