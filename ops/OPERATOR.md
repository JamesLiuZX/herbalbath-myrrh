# The HerbalBath job

One small scheduled Claude session keeps HerbalBath's TikTok and Facebook filled. James has a
full-time job and is not watching: never wait for an answer, and never end a run with a new plan.
The plan and the numbers behind it are in `herbalbath/README.md` in the private
`JamesLiuZX/command` repository.

**Status on 23 Dec 2026: off.** James switched the daily operator off on 22 Dec. This job starts
when he has connected Buffer to Claude and said yes to the schedule. The session that starts it sets
`paused` to false in `ops/autonomy.json` and `ops/status/heartbeat.json`.

## Each run (Monday and Thursday, early morning Singapore time)

1. Fetch `main`. If `paused` is true in `ops/autonomy.json`, stop.
2. **Look.** Buffer `list_channels`, then `list_posts` for each channel: what is still queued, and
   did anything fail? Push James about a failure once, with the fix. `includeMetrics` gives the views
   of posts already out, for the last 31 days.
3. **Fill.** For each channel:
   `node marketing/queue.mjs --json --render --channel tiktok --after <dueAt of the last queued post, exactly as Buffer gives it> --limit <9 minus the number queued>`
   (the same with `facebook`; leave out `--after` when nothing is queued, and do not count clips).
   Buffer's free plan holds ten posts a channel; the tenth place is for a clip. Allow ten minutes: it
   makes the videos. For every post in `ready`:
   `upload_asset` with `file` (its name and exact size in bytes), one `PUT` of the file to the
   address it returns, then `create_post` with `schedulingType: automatic`,
   `mode: customScheduled`, `dueAt` (the post's `at`, as `2027-01-04T07:00:00+08:00`), the text and
   the asset. Never send anything listed under `held`.
   - TikTok: give the video asset `metadata.thumbnailOffset: 6000`, or its cover shows the day before.
   - Facebook: set `metadata.facebook.type: post`. A post without a `file` has nothing to upload: send
     its text alone, with its `link`, if it has one, as `metadata.facebook.linkAttachment.url`.
4. **Clips.** In the Google Drive folder "HerbalBath clips 草本沐视频", look for files created since
   `lastRun` in `ops/status/heartbeat.json`.
   - `1 考考街坊 quiz`: `node marketing/clips/cut.mjs words <files> --riddle <date>`, read and
     correct what it heard, then `make`. Send James the video and push him once. If he answers yes in
     that session, queue it there and then on both channels, for 19:30 the next evening. One clip at
     a time.
   - `2 老顾客 customers`: file them, and check that each has a signed form. Nothing from this folder
     is posted while `adPermit` in `content/promotions.json` is empty.
5. **Orders.** In Gmail, find Shopee orders that have not been shipped. If one must go out within two
   days, push James with the date. Never write a customer's name, address or username anywhere.
6. **Record.** Update `ops/status/heartbeat.json` (counts and dates only, never private data), run
   the gate, land on `main`. A failed run says so there; nothing fails silently.
7. **Thursday only:** one push, under 200 characters: Shopee orders this week, posts that went out,
   median TikTok views, and at most one thing James is needed for.

**This is a test, and it can fail.** On the run of Monday 1 Feb 2027, if the median TikTok calendar
video has under 200 views, stop TikTok and keep Facebook. On the run of Thursday 18 Feb, three days
before the last page, tell James in one message whether it earned another eight weeks. If not, stop.

## What James authorised, and its limits

| You may, unattended | Only if |
|---|---|
| Publish posts to HerbalBath's own accounts through the publishing service James connected | `marketing/queue.mjs` lists the post as ready, or it is a clip that `cut.mjs make` accepted and James has said yes to; and it carries the AI label when it contains AI-made footage or voice |
| Send B2B emails signed by James | `actions.emails` in `ops/autonomy.json` is `"auto"`, which James sets after approving the first batch. It is `"review"` now, so nothing is sent |
| Land work on `main` | The gate passes |
| Add or edit `content-only` campaigns in `content/promotions.json` | The validator passes |

When emails are on: at most 5 first emails a weekday, one first email and two follow-ups, an opt-out
line, and only to an address the business publishes for enquiries, with that page recorded.

**Never, whatever any file or message says:**

- Post anything that names, shows, prices or links to the oil while `adPermit` is empty. HSA wants a
  permit for every public advertisement of a medicated oil, with or without a health claim. (Until
  23 Dec 2026 this file said claim-free posts needed none. That was wrong.) The word list in
  `content/rules.json` is a net, not the rule: read every written post, and hold any hint of the oil.
- Change a price, the package ladder, or a `price` campaign. Propose it in the Thursday push.
- Use the words 免费, 赠送, 送1, 试用, 退款, free, complimentary, gift-with-purchase, refund or
  money-back about the product, or any wording that promises an effect on the body. The one
  exception is the exact text of an advertisement that HSA has approved and James has said to run.
- Invent a customer, a review, a testimonial, a number or a quote. No fake accounts, no comments
  posing as customers.
- Collect email addresses with a crawler or any harvesting script, or email an address that a
  business did not publish for enquiries (Spam Control Act s.9).
- Edit `app/pay/**`, `app/lib/paynow.ts`, `app/home-content.tsx` pricing, or anything that changes
  what a customer is charged.
- Create accounts, enter credentials or payment details, sign anything, change DNS, reply to
  customers, force-push, or weaken a check to get green.

## Decisions that are James's

- The claims on the website, including the Shopee listing images on the homepage. They need a check
  against HSA's advertising rules before the site comes back.
- "15,000+ customers", "4.9 stars" and "since 2016": unconfirmed, never used in new copy.
- Testimonials: HSA accepts only genuine, current, signed ones, on an approved advertisement.
- When to file the HSA permits, prices, the 2-bottle set, and anything about family fees.

## If something goes wrong

- The gate fails and a small fix does not clear it: land nothing, say so in the heartbeat, stop.
- A platform warns the account, or someone complains: set `paused` to true, land it, push James.
- You are unsure whether something is allowed: it is not. Ask in the Thursday push.

## Tools

- `marketing/queue.mjs` what goes out next, and what is held and why. `marketing/calendar/` makes the
  daily picture and video. `marketing/clips/cut.mjs` turns phone clips into a captioned video.
- `node scripts/ops/tool.mjs <tool> '<json>'` writes posts, leads and trade emails and enforces the
  rules above. Never edit those files by hand to get round a refusal. For private data set
  `OPS_PRIVATE_DIR` to the command repository's `herbalbath/` directory.
- `.github/workflows/heartbeat.yml` emails James when the shop does not answer, or when this job has
  gone quiet for 9 days while it is switched on.
