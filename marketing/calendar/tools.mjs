// Shared by the calendar and the clip cutter: fonts and a browser, on any machine, with no account or key.
import { existsSync, mkdirSync } from "node:fs"
import { spawnSync } from "node:child_process"
import { createRequire } from "node:module"
import { homedir } from "node:os"
import path from "node:path"

const FACES = ["noto-serif-sc", "abril-fatface", "zcool-xiaowei", "ma-shan-zheng", "libre-franklin"]

/** Folder holding the open-licence fonts. Fetched once from npm and cached outside the repo. */
export function fonts() {
  const dir = process.env.HB_FONTS ?? path.join(homedir(), ".cache/hb-fonts")
  if (FACES.some((f) => !existsSync(`${dir}/node_modules/@fontsource/${f}`))) {
    mkdirSync(dir, { recursive: true })
    const r = spawnSync("npm", ["i", "--silent", "--no-audit", "--no-fund", "--prefix", dir, ...FACES.map((f) => `@fontsource/${f}`)], { stdio: ["ignore", "ignore", "inherit"] })
    if (r.status !== 0) { console.error("could not fetch the fonts from npm"); process.exit(1) }
  }
  return dir
}

export function playwright() {
  for (const base of [import.meta.url, ...["/opt/node22/lib", "/usr/lib", "/usr/local/lib"].map((d) => `file://${d}/node_modules/x.js`)]) {
    try { return createRequire(base)("playwright") } catch {}
  }
  throw new Error("playwright is not installed here")
}
