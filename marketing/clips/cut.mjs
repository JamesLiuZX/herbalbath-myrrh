#!/usr/bin/env node
// Turns raw phone clips into one captioned vertical video. Nobody has to edit.
//
//   1. node marketing/clips/cut.mjs words a.mp4 b.mp4 --riddle 2027-01-07 > cut.json
//      listens to the clips and writes a cut list: question, answer, what each person said and when.
//      READ IT. Fix misheard words, drop dull clips, tighten from/to.
//   2. node marketing/clips/cut.mjs make cut.json --out marketing/clips/out/quiz-0107.mp4
//      question card, the clips with large Chinese captions, answer card.
//
// Step 2 refuses a clip in which anyone names the oil or makes a claim, unless the HSA
// advertising permit in content/promotions.json covers the `id` in cut.json.
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs"
import { spawnSync } from "node:child_process"
import { homedir, tmpdir } from "node:os"
import path from "node:path"
import { adPermitCovers, claimProblems, permitReasons } from "../../scripts/content/lib.mjs"
import { soundtrack } from "../calendar/sound.mjs"
import { fonts, playwright } from "../calendar/tools.mjs"

const HERE = path.dirname(new URL(import.meta.url).pathname), CAL = path.join(HERE, "../calendar")
const args = process.argv.slice(2)
const opt = (n) => { const i = args.indexOf(n); return i < 0 ? undefined : args.splice(i, 2)[1] }
const out = opt("--out"), riddle = opt("--riddle")
const [mode, ...files] = args
const run = (cmd, a, tries = 1) => {
  for (;;) {
    const r = spawnSync(cmd, a, { encoding: "utf8", maxBuffer: 1 << 28 })
    if (r.status === 0) return r.stdout
    if (--tries < 1) { console.error(`${cmd} failed: ${(r.stderr ?? "").slice(-800)}`); process.exit(1) }
  }
}

/** Question and answer for a riddle day, taken from the calendar so both always agree. */
export function riddleOf(date, days = JSON.parse(readFileSync(path.join(CAL, "days.json"), "utf8"))) {
  const i = days.findIndex((d) => d.date === date && d.footLabel === "猜药名")
  if (i < 0) throw new Error(`${date} has no riddle; riddle days: ${days.filter((d) => d.footLabel === "猜药名").map((d) => d.date).join(" ")}`)
  const [answer, why] = days[i + 1].foot.split("：")
  return { question: days[i].foot.replace(/（.*$/, ""), answer, why }
}

// The transcriber mishears the product's name (it heard "Herbal Energy Oil" as
// 布兰尼基油), so without a permit any talk of oil, rubbing or aches is stopped too.
const OIL_TALK = ["油", "oil", "痛", "疼", "酸", "擦", "涂", "抹", "喷", "麻", "瓶", "膝盖", "肩膀", "热热", "松了", "好多了", "好用", "有效", "见效", "副作用", "舒服", "买"]
const HARMLESS = /天麻|麻黄|升麻|火麻仁|芝麻|麻将|麻烦|酸枣|酸梅|买菜/g // guesses at the riddle, and small talk

/** Everything a viewer would hear or read, checked the way a written post is, and more strictly for speech. */
export function clipProblems(cut, { today, promotions } = {}) {
  const said = cut.clips.flatMap((c) => c.words.filter((w) => w[1] > c.from && w[0] < c.to).map((w) => w[2]))
  const text = [cut.question, cut.answer, cut.why, ...said].filter(Boolean).join("，")
  const why = claimProblems([text], "zh")
  if (!adPermitCovers(today, cut.id, promotions)) {
    why.push(...permitReasons({ text }).map((r) => `needs an HSA permit: ${r}`))
    for (const line of said) { const w = OIL_TALK.find((x) => line.toLowerCase().replace(HARMLESS, "").includes(x)); if (w) why.push(`“${line}” sounds like talk about the oil (“${w}”): move from/to past it (deleting the caption keeps the voice), or wait for the permit`) }
  }
  return why
}

async function words() {
  const env = path.join(homedir(), ".cache/hb-whisper"), py = path.join(env, "bin/python")
  // A new machine downloads about 850 MB here, and a download can break off (24 Dec 2026): repair and try again.
  if (spawnSync(py, ["-c", "import faster_whisper"]).status !== 0) { run("python3", ["-m", "venv", "--clear", env]); run(py, ["-m", "pip", "install", "-q", "faster-whisper==1.2.1", "av==14.2.0"], 3) }
  const clips = JSON.parse(run(py, [path.join(HERE, "words.py"), ...files.map((f) => path.resolve(f))], 3))
  for (const c of clips) { c.from = Math.max(0, (c.words[0]?.[0] ?? 0) - 0.25); c.to = (c.words.at(-1)?.[1] ?? 0) + 0.35 }
  const r = riddle ? riddleOf(riddle) : { question: "", answer: "", why: "" }
  console.log(JSON.stringify({ ...r, clips: clips.filter((c) => c.words.length) }, null, 1))
}

const faces = (dir) => ["noto-serif-sc/600", "noto-serif-sc/900", "zcool-xiaowei/400", "ma-shan-zheng/400"].map((f) => `<link rel="stylesheet" href="file://${dir}/node_modules/@fontsource/${f}.css">`).join("")
const esc = (s) => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;")
const css = `*{box-sizing:border-box;margin:0}body{width:1080px;height:1920px;position:relative;font-family:"Noto Serif SC";text-align:center;overflow:hidden}
.red{position:absolute;inset:0;background:radial-gradient(circle at 50% 40%,#d52a2a,#a40f17 60%,#7d0a12)}
.brand{position:absolute;left:0;right:0;top:150px;color:#ffe2a0;font:400 62px/1 "ZCOOL XiaoWei";letter-spacing:.12em}.brand img{height:104px;display:block;margin:0 auto 14px}
.ask{position:absolute;left:0;right:0;top:470px;color:#ffe2a0;font:400 104px/1.1 "Ma Shan Zheng"}
.paper{position:absolute;left:80px;right:80px;top:640px;background:#fbf7ec;color:#2b1a12;border-radius:10px;box-shadow:0 30px 60px #0007,inset 0 0 0 6px #c21822;padding:80px 40px}
.paper small{display:block;font:600 50px/1.3 "Noto Serif SC";color:#a40f17}.paper b{display:block;font:900 170px/1.25 "Noto Serif SC";white-space:nowrap}.paper b.long{font-size:104px}
.paper p{font:600 50px/1.4 "Noto Serif SC";margin-top:16px;color:#5e493b}
.bar{position:absolute;left:50px;right:50px;top:150px;display:flex;align-items:center;gap:22px;background:#a40f17ee;border-radius:18px;padding:16px 26px;color:#fff3d6;text-align:left;box-shadow:0 10px 26px #0006}.bar img{height:84px}.bar span{font:600 34px/1.2 "Noto Serif SC"}.bar b{display:block;font:900 54px/1.2 "Noto Serif SC";color:#ffe2a0}
.cap{position:absolute;left:60px;right:60px;top:1330px;font:900 74px/1.3 "Noto Serif SC";color:#fff;-webkit-text-stroke:14px #2a0d08;paint-order:stroke fill;text-wrap:balance}`
const logo = `<img src="file://${CAL}/assets/logo-drop.png">`
const card = (ask, small, big, p) => `<div class="red"></div><div class="brand">${logo}草本沐</div><div class="ask">${ask}</div><div class="paper"><small>${small}</small><b class="${[...big].length > 5 ? "long" : ""}">${esc(big)}</b><p>${p}</p></div>`

async function make() {
  const cut = JSON.parse(readFileSync(files[0], "utf8"))
  const today = new Date(Date.now() + 8 * 36e5).toISOString().slice(0, 10)
  const why = clipProblems(cut, { today })
  if (why.length) { console.error(`Not made. ${why.join("; ")}`); process.exit(1) }
  if (!out) { console.error("--out <file.mp4> is missing"); process.exit(2) }
  mkdirSync(path.dirname(path.resolve(out)), { recursive: true })
  const face = faces(fonts())
  const tmp = mkdtempSync(path.join(tmpdir(), "hbclip-")), browser = await playwright().chromium.launch()
  const page = await browser.newPage({ viewport: { width: 1080, height: 1920 } })
  let n = 0
  const png = async (body) => { const f = path.join(tmp, `p${n++}`); writeFileSync(`${f}.html`, `<!doctype html><meta charset="utf-8">${face}<style>${css}</style>${body}`); await page.goto(`file://${f}.html`); await page.evaluate(() => document.fonts.ready); await page.screenshot({ path: `${f}.png`, omitBackground: true }); return `${f}.png` }
  const enc = ["-c:v", "libx264", "-preset", "medium", "-crf", "20", "-pix_fmt", "yuv420p", "-r", "30", "-c:a", "aac", "-b:a", "160k", "-ar", "44100", "-ac", "2"]
  const parts = []
  writeFileSync(`${tmp}/s.wav`, soundtrack(8, 1))
  const still = (img, len, from) => { const f = `${tmp}/part${parts.length}.mp4`; run("ffmpeg", ["-v", "error", "-y", "-framerate", "30", "-loop", "1", "-t", String(len), "-i", img, "-ss", String(from), "-t", String(len), "-i", `${tmp}/s.wav`, "-vf", `scale=1188:2112,zoompan=z='1.1-0.0011*on':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=1:s=1080x1920:fps=30`, "-af", `afade=t=out:st=${len - 0.35}:d=0.35`, ...enc, "-shortest", f]); parts.push(f) }
  if (cut.question) still(await png(card("考考街坊", "打一中药名", cut.question, "您猜是什么？")), 2.6, 1.8)
  const bar = await png(cut.question ? `<div class="bar">${logo}<span>打一中药名<b>${esc(cut.question)}</b></span></div>` : `<div class="bar" style="right:auto">${logo}<b>草本沐</b></div>`)
  for (const c of cut.clips) {
    const f = `${tmp}/part${parts.length}.mp4`, caps = []
    for (const [a, b, t] of c.words) if (b > c.from && a < c.to) caps.push([Math.max(0, a - c.from), b - c.from, await png(`<div class="cap">${esc(t)}</div>`)])
    // Each caption stays up until the next one starts, or for up to a second of silence.
    caps.forEach((x, i) => { x[1] = Math.min(caps[i + 1]?.[0] ?? Infinity, x[1] + 1) })
    const chain = [`[0:v]scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,setsar=1,fps=30[v0]`, `[v0][1:v]overlay=0:0[v1]`, ...caps.map((x, i) => `[v${i + 1}][${i + 2}:v]overlay=0:0:enable='between(t,${x[0].toFixed(2)},${x[1].toFixed(2)})'[v${i + 2}]`)]
    run("ffmpeg", ["-v", "error", "-y", "-ss", String(c.from), "-to", String(c.to), "-i", c.file, "-i", bar, ...caps.flatMap((x) => ["-i", x[2]]), "-filter_complex", chain.join(";"), "-map", `[v${caps.length + 1}]`, "-map", "0:a", "-af", "highpass=f=90,loudnorm=I=-16:TP=-1.5:LRA=9,aresample=44100", ...enc, f])
    parts.push(f)
  }
  if (cut.answer) still(await png(card("答案是……", `“${esc(cut.question)}”`, cut.answer, esc(cut.why))), 4, 1.8)
  await browser.close()
  const inputs = parts.flatMap((p) => ["-i", p])
  run("ffmpeg", ["-v", "error", "-y", ...inputs, "-filter_complex", `${parts.map((_, i) => `[${i}:v][${i}:a]`).join("")}concat=n=${parts.length}:v=1:a=1[v][a]`, "-map", "[v]", "-map", "[a]", ...enc, "-movflags", "+faststart", path.resolve(out)])
  rmSync(tmp, { recursive: true, force: true })
  console.log(`${out} ${Number(run("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", path.resolve(out)])).toFixed(1)}s`)
}

if (import.meta.url === `file://${process.argv[1]}`) {
  if (mode === "words" && files.length) await words()
  else if (mode === "make" && files.length === 1) await make()
  else { console.error("usage: cut.mjs words <clip...> [--riddle YYYY-MM-DD]  |  cut.mjs make <cut.json> --out <file.mp4>"); process.exit(2) }
}
