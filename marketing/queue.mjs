#!/usr/bin/env node
// What goes out in the next days, ready to hand to the publisher (Buffer).
//   node marketing/queue.mjs                     a readable list, next 10 days
//   node marketing/queue.mjs --json --render     for the job: makes missing files, prints one object per post
//   options: --days 10   --from 2026-12-28   --channel tiktok|facebook   --limit 10 (per channel, Buffer's free plan)
//
// Two sources: the daily calendar (marketing/calendar/days.json) and the
// written posts (marketing/facebook/posts.json). Anything that would count as
// advertising the oil is left out until content/promotions.json records an HSA
// advertising permit; the list says what was held and why.
import { existsSync, readFileSync } from "node:fs"
import { spawnSync } from "node:child_process"
import path from "node:path"
import { adPermitValid, claimProblems, loadRules, permitReasons, ROOT } from "../scripts/content/lib.mjs"

const CAL = path.join(ROOT, "marketing/calendar")
const read = (f) => JSON.parse(readFileSync(path.join(ROOT, f), "utf8"))
export const TIMES = { tiktok: "07:00", facebook: "07:30" } // Singapore time: good-morning messages go round early

const line = (xs) => xs.join("")

export function caption(day, channel) {
  const [, m, d] = day.date.split("-").map(Number)
  const when = `${m}月${d}日，农历${day.lunar}${day.mark && !day.lunar.includes(day.mark) ? `，${day.mark}` : ""}`
  const tags = ["#草本沐日历", "#新加坡", "#早安", ...(day.date >= "2027-01-08" ? ["#农历新年"] : []), ...(day.footLabel === "猜药名" ? ["#猜谜语"] : [])]
  if (channel === "tiktok") return `${when}。宜：${line(day.yi)}。忌：${line(day.ji)}。${day.ask} ${tags.join(" ")}`
  return `早安！${when}。\n\n宜：${line(day.yi)}\n忌：${line(day.ji)}\n\n${day.ask}\n\n${day.en}\n\n${tags.join(" ")}`
}

/** Every post due from `from` for `days` days, and the ones held back with the reason. */
export function queue({ from, after = "", days = 10, limit = 10, channel, calendar = read("marketing/calendar/days.json"), posts = read("marketing/facebook/posts.json").posts, rules = loadRules(), promotions } = {}) {
  const to = new Date(Date.parse(`${from}T00:00:00Z`) + (days - 1) * 864e5).toISOString().slice(0, 10)
  const due = (date) => date >= from && date <= to
  const all = []
  for (const day of calendar.filter((x) => due(x.date))) {
    for (const ch of ["tiktok", "facebook"]) {
      const kind = ch === "tiktok" ? "video" : "image"
      all.push({ id: `calendar-${day.date}-${ch}`, channel: ch, at: `${day.date} ${TIMES[ch]}`, lang: "zh", text: caption(day, ch), media: kind, file: kind === "video" ? `marketing/calendar/out/${day.date}.mp4` : `marketing/calendar/library/${day.date}.jpg` })
    }
  }
  for (const p of posts.filter((x) => due(x.publishAt.slice(0, 10)))) {
    all.push({ id: p.id, channel: "facebook", at: p.publishAt, lang: p.lang, text: p.text, ...(p.link ? { link: p.link } : {}), ...(p.image ? { image: p.image, file: `public${p.image}` } : {}) })
  }
  const ready = [], held = [], count = {}
  for (const post of all.filter((p) => p.at > after && (!channel || p.channel === channel)).sort((a, b) => a.at.localeCompare(b.at))) {
    const why = claimProblems([post.text], post.lang, rules)
    if (!adPermitValid(post.at.slice(0, 10), promotions)) why.push(...permitReasons(post, rules).map((r) => `needs an HSA permit: ${r}`))
    if (why.length) held.push({ id: post.id, at: post.at, why })
    else if ((count[post.channel] = (count[post.channel] ?? 0) + 1) <= limit) ready.push(post)
  }
  return { ready, held }
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const arg = (n, d) => { const i = process.argv.indexOf(n); return i < 0 ? d : process.argv[i + 1] }
  // Never earlier than tomorrow, so a late run cannot schedule posts in the past.
  const tomorrow = new Date(Date.now() + 8 * 36e5 + 864e5).toISOString().slice(0, 10)
  // --after is the dueAt of the last queued post, in any time zone: carry on from the next post.
  const after = arg("--after") ? new Date(Date.parse(arg("--after")) + 8 * 36e5).toISOString().slice(0, 16).replace("T", " ") : ""
  const { ready, held } = queue({ after, from: [after.slice(0, 10) || arg("--from", tomorrow), tomorrow].sort().at(-1), days: Number(arg("--days", 10)), limit: Number(arg("--limit", 10)), channel: arg("--channel") })
  if (process.argv.includes("--render")) {
    for (const [kind, ext, dir] of [["image", "jpg", "library"], ["video", "mp4", "out"]]) {
      const dates = ready.filter((p) => p.media === kind && !existsSync(path.join(ROOT, p.file))).map((p) => p.file.match(/(\d{4}-\d{2}-\d{2})\./)[1])
      if (!dates.length) continue
      const r = spawnSync("node", [path.join(CAL, "render.mjs"), kind, ...dates, "--out", path.join(CAL, dir)], { stdio: ["ignore", "ignore", "inherit"] })
      if (r.status !== 0) { console.error(`could not render the ${ext} files`); process.exit(1) }
    }
  }
  if (process.argv.includes("--json")) console.log(JSON.stringify({ ready, held }, null, 1))
  else {
    for (const p of ready) console.log(`${p.at}  ${p.channel.padEnd(8)} ${p.media ?? "post "}  ${p.text.replace(/\s+/g, " ").slice(0, 70)}`)
    for (const h of held) console.log(`held  ${h.at}  ${h.id}: ${h.why.join("; ")}`)
    console.log(`${ready.length} ready, ${held.length} held`)
  }
}
