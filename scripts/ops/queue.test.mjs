import assert from "node:assert/strict"
import { existsSync, readFileSync } from "node:fs"
import path from "node:path"
import { test } from "node:test"
import { adPermitCovers, claimProblems, permitReasons, ROOT } from "../content/lib.mjs"
import { commonTools } from "./tools/common.mjs"
import { clipProblems, riddleOf } from "../../marketing/clips/cut.mjs"
import { bufferCalls, caption, queue } from "../../marketing/queue.mjs"

const days = JSON.parse(readFileSync(path.join(ROOT, "marketing/calendar/days.json"), "utf8"))
const none = { adPermit: { number: "", validUntil: "" } }
const held = { adPermit: { number: "MAHP-TEST", validUntil: "2027-12-31", posts: ["p"] } }

test("anything that names, prices or links to the oil needs an advertising permit, claim or no claim", () => {
  assert.deepEqual(permitReasons({ text: "早安！今天宜约老朋友喝杯 kopi。草本沐日历" }), [])
  assert.deepEqual(permitReasons({ text: "Good morning from HerbalBath", link: "https://www.healthhub.sg/x" }), [])
  assert.match(permitReasons({ text: "没药草本能量油，送给爸妈" }).join(), /没药/)
  assert.match(permitReasons({ text: "One bottle is S$39" }).join(), /S\$39/)
  assert.match(permitReasons({ text: "新文章", link: "https://herbalbathsg.com/blog/x" }).join(), /herbalbathsg/)
  assert.match(permitReasons({ text: "草本沐：10秒感受温热" }).join(), /温热/)
  assert.match(permitReasons({ text: "老字号，$39一瓶" }).join(), /\$39/)
  assert.match(permitReasons({ text: "#HerbalEnergyOil 新年快乐" }).join(), /energy oil/)
  assert.match(permitReasons({ text: "新年快乐", image: "/images/og-image.jpg" }).join(), /may show the product/)
  assert.equal(adPermitCovers("2027-01-01", "p", none), false)
  assert.equal(adPermitCovers("2027-12-31", "p", held), true)
  assert.equal(adPermitCovers("2028-01-01", "p", held), false)
  assert.equal(adPermitCovers("2027-01-01", "another", held), false)
  assert.equal(adPermitCovers("2027-01-01", undefined, held), false)
})

test("the calendar has no gaps, its pictures and videos exist, and every riddle is answered the next day", () => {
  for (const [i, d] of days.entries()) {
    if (i) assert.equal(Date.parse(d.date) - Date.parse(days[i - 1].date), 864e5, `gap before ${d.date}`)
    for (const ext of ["jpg", "mp4"]) assert.ok(existsSync(path.join(ROOT, `marketing/calendar/library/${d.date}.${ext}`)), `no ${ext} for ${d.date}`)
    for (const ch of ["tiktok", "facebook"]) {
      const text = `${caption(d, ch)}\n${d.foot}` // the footer is printed on the picture only
      assert.deepEqual([...claimProblems([text], "zh"), ...permitReasons({ text })], [], `${d.date} ${ch}`)
    }
    if (d.footLabel === "猜药名" && i + 1 < days.length) {
      const r = riddleOf(d.date, days)
      assert.ok(r.question && r.answer && r.why, `${d.date} has no answer on the next day`)
    }
  }
})

test("the queue fills each channel up to Buffer's limit and holds product posts until there is a permit", () => {
  const posts = ["p", "another"].map((id) => ({ id, publishAt: "2026-12-29 20:00", lang: "zh", text: "没药草本能量油，10秒感受温热。" }))
  const q = (promotions, extra = {}) => queue({ from: "2026-12-28", days: 12, calendar: days, posts, promotions, ...extra })
  const now = q(none)
  assert.equal(now.ready.filter((p) => p.channel === "tiktok").length, 10)
  assert.equal(now.ready.filter((p) => p.channel === "facebook").length, 10)
  assert.ok(now.ready.every((p) => (p.channel === "tiktok" ? p.media === "video" : true)))
  assert.deepEqual(now.held.map((h) => h.id), ["p", "another"])
  assert.ok(q(held).ready.some((p) => p.id === "p"))
  assert.deepEqual(q(held).held.map((h) => h.id), ["another"], "a permit opens only the post it was given for")
  assert.equal(q(none, { limit: 3, channel: "tiktok" }).ready.length, 3)
})

test("a clip in which someone talks about the oil is refused until there is a permit", () => {
  const cut = (line) => ({ id: "p", question: "牧童", answer: "牵牛子", why: "", clips: [{ from: 0, to: 9, words: [[1, 3, line]] }] })
  assert.deepEqual(clipProblems(cut("是不是枸杞啊"), { today: "2027-01-10", promotions: none }), [])
  assert.match(clipProblems(cut("这个油擦了很舒服"), { today: "2027-01-10", promotions: none }).join(), /oil/)
  assert.deepEqual(clipProblems(cut("我每天都擦"), { today: "2027-01-10", promotions: held }), [])
  assert.match(clipProblems(cut("用了就根治"), { today: "2027-01-10", promotions: held }).join(), /根治/)
})

test("a run carries on after the last queued post, even in the middle of a day", () => {
  const { ready } = queue({ from: "2027-01-13", after: "2027-01-13 07:30", channel: "facebook" })
  assert.equal(ready[0].at, "2027-01-13 20:00")
})

test("the job gets the exact calls to make: a public address for every file, and Singapore time", () => {
  const { ready } = queue({ from: "2026-12-28", days: 56, limit: 200 })
  for (const p of ready) {
    const { upload_asset: up, create_post: post } = bufferCalls(p)
    assert.match(post.dueAt, /^202[67]-\d\d-\d\dT\d\d:\d\d:00\+08:00$/, p.id)
    assert.ok(post.schedulingType === "automatic" && post.mode === "customScheduled" && post.text, p.id)
    if (p.file) assert.ok(up.url.startsWith("https://raw.githubusercontent.com/") && existsSync(path.join(ROOT, p.file)), p.id)
    else assert.ok(!up && !post.assets, p.id)
    if (p.channel === "facebook") assert.equal(post.metadata.facebook.type, "post")
    else assert.equal(post.assets[0].video.metadata.thumbnailOffset, 6000)
  }
})

test("the copy checker says when a text is an advertisement of the oil, even without a claim", () => {
  const { run } = commonTools({}).find((t) => t.name === "check_claims")
  assert.deepEqual(run({ text: "早安！今天宜约老朋友喝杯 kopi。", lang: "zh" }), { passes: true, problems: [], needsPermit: [] })
  assert.match(run({ text: "没药草本能量油，送给爸妈", lang: "zh" }).needsPermit.join(), /没药/)
})
