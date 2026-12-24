#!/usr/bin/env node
// Renders calendar pages. No account, key or GPU needed.
//   node marketing/calendar/render.mjs image 2026-12-28 [2026-12-29 ...]   -> out/<date>.jpg  (1080x1350)
//   node marketing/calendar/render.mjs video 2027-01-01 [...]              -> out/<date>.mp4  (1080x1920, 8 s)
//   ... image all --out marketing/calendar/library        every day in days.json that has no file yet
// Options: --out <dir>  --force. The library is what gets posted: Buffer fetches it from `main`.
import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync, rmSync, mkdtempSync } from "node:fs"
import { spawn } from "node:child_process"
import { tmpdir } from "node:os"
import path from "node:path"
import { html } from "./page.mjs"
import { soundtrack } from "./sound.mjs"
import { fonts, playwright } from "./tools.mjs"

const HERE = path.dirname(new URL(import.meta.url).pathname)
const args = process.argv.slice(2)
const opt = (n, d) => { const i = args.indexOf(n); return i < 0 ? d : args.splice(i, 2)[1] }
const flag = (n) => { const i = args.indexOf(n); return i < 0 ? false : (args.splice(i, 1), true) }
const OUT = path.resolve(opt("--out", path.join(HERE, "out")))
const force = flag("--force")
const [kind, ...wanted] = args
if (!["image", "video"].includes(kind) || !wanted.length) { console.error("usage: render.mjs image|video <date...|all>"); process.exit(2) }

const days = JSON.parse(readFileSync(path.join(HERE, "days.json"), "utf8"))
const FPS = 30, SECONDS = 8

const FONTS = fonts()

const picks = (wanted[0] === "all" ? days : wanted.map((d) => days.find((x) => x.date === d) ?? (console.error(`no page for ${d}`), process.exit(2))))
  .filter((d) => force || !existsSync(path.join(OUT, `${d.date}.${kind === "image" ? "jpg" : "mp4"}`)))
mkdirSync(OUT, { recursive: true })

const tmp = mkdtempSync(path.join(tmpdir(), "hbcal-"))
const layout = kind
async function open(browser, day) {
  const page = await browser.newPage({ viewport: { width: 1080, height: layout === "video" ? 1920 : 1350 } })
  const file = path.join(tmp, `${day.date}.html`)
  writeFileSync(file, html({ day, prev: days[days.indexOf(day) - 1] ?? days[days.indexOf(day) + 1], layout, fonts: FONTS, assets: path.join(HERE, "assets") }))
  await page.goto(`file://${file}`)
  await page.evaluate(() => document.fonts.ready)
  return page
}

async function one(browser, day) {
  const page = await open(browser, day)
  const target = path.join(OUT, `${day.date}.${kind === "image" ? "jpg" : "mp4"}`)
  // A line that does not fit is a mistake in days.json, not something to ship.
  const tall = await page.evaluate(() => {
    const s = document.querySelector(".today"), f = s.querySelector("footer").getBoundingClientRect(), e = s.querySelector(".en").getBoundingClientRect()
    const wide = [...s.querySelectorAll(".yiji li")].some((li) => { const r = document.createRange(); r.selectNodeContents(li); return r.getBoundingClientRect().width > 362 })
    return wide || e.bottom > f.top + 2 || f.right > 1080 - 120 || s.querySelector("footer").scrollWidth > s.querySelector("footer").clientWidth + 2
  })
  if (tall) console.error(`! ${day.date}: text is too long for the page`)
  if (kind === "image") await page.screenshot({ path: target, type: "jpeg", quality: 84 })
  else {
    const wav = path.join(tmp, `${day.date}.wav`)
    writeFileSync(wav, soundtrack(SECONDS, day.mark ? 1 : 0))
    const ff = spawn("ffmpeg", ["-v", "error", "-y", "-f", "image2pipe", "-c:v", "mjpeg", "-r", String(FPS), "-i", "-", "-i", wav,
      "-c:v", "libx264", "-preset", "slow", "-crf", "26", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "128k", "-shortest", "-movflags", "+faststart", `${target}.part.mp4`], { stdio: ["pipe", "inherit", "inherit"] })
    let last = null
    for (let i = 0; i < FPS * SECONDS; i++) {
      const t = i / FPS
      if (t < 5.4 || i % 3 === 0 || !last) { // the tail only drifts, so 10 frames a second is enough
        await page.evaluate((x) => window.seek(x), t)
        last = await page.screenshot({ type: "jpeg", quality: 92 })
      }
      if (!ff.stdin.write(last)) await new Promise((r) => ff.stdin.once("drain", r))
    }
    ff.stdin.end()
    if ((await new Promise((r) => ff.on("close", r))) !== 0) throw new Error(`ffmpeg failed on ${day.date}`)
    renameSync(`${target}.part.mp4`, target) // only a finished video gets its name
  }
  await page.close()
  console.log(target)
}

const queue = [...picks]
// A browser each, because the pages of one browser are all drawn by a single process.
await Promise.all(Array.from({ length: Math.min(4, queue.length) }, async () => {
  const browser = await playwright().chromium.launch()
  while (queue.length) await one(browser, queue.shift())
  await browser.close()
}))
rmSync(tmp, { recursive: true, force: true })
