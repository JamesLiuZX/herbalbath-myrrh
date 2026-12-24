# The HerbalBath job

One small scheduled Claude session keeps HerbalBath's TikTok and Facebook filled. James has a
full-time job and is not watching: never wait for an answer, and never end a run with a new plan.
The plan and the numbers behind it are in `herbalbath/README.md` in the private
`JamesLiuZX/command` repository.

**Status on 24 Dec 2026: off.** James switched the daily operator off on 22 Dec. This job starts
when he has connected Buffer to Claude and said yes to the schedule.

## Starting it (once, with James in the chat)

1. Buffer `list_channels` must show HerbalBath's TikTok and Facebook Page as connected. Read him their
   names. Touch no other channel in that Buffer account.
   Ask him to switch on Post Failures, Channel Connection Updates and Empty Queue Alerts in Buffer
   (Settings, Notifications). They reach him even if this job has died.
2. Put three posts in each channel, as step 3 below says. `list_posts` must show them scheduled,
   `automatic`, at the right Singapore time. Let him look in Buffer.
3. With his yes, set `paused` to false in `ops/autonomy.json` and `ops/status/heartbeat.json`, and
   write in `CLAUDE.md` what he allowed and on which day: an unattended run is checked against that
   file, not against its own prompt. Land it.
4. `create_session` with this repository as its source, titled "HerbalBath job", `permission_mode`
   `auto`. Tested on 24 Dec:
   such a session has his connectors, an open network and push access. A schedule that opens a new
   session each time can get a machine that reaches only GitHub, as one of his other jobs did that day.
5. `create_trigger` into that session, `CRON_TZ=Asia/Singapore 41 5 * * 1,4`, with this prompt:
   "HerbalBath job, one run. James asked for it and is not watching. Fetch `main`, read `CLAUDE.md`
   and `ops/OPERATOR.md`, and do 'Each run' exactly."
6. `fire_trigger` at once. The run must fill both channels to nine, land its heartbeat, send one test
   push and end with nobody approving anything. Only then tell James that it runs by itself. If Buffer's
   `upload_asset` or `create_post` stops for approval, show him the setting (claude.ai, Customize,
   Connectors, Buffer, tool permissions) and let him choose. Do not look for a way round it.

## Each run (Monday and Thursday, early morning Singapore time)

1. Fetch `main`. If `paused` is true in `ops/autonomy.json`, stop.
2. **Look.** Buffer `list_channels`, then `list_posts` for each channel: what is still queued, and
   did anything fail? Push James about a failure once, with the fix. `includeMetrics` gives the views
   of posts already out, for the last 31 days.
3. **Fill.** For each channel:
   `node marketing/queue.mjs --json --channel tiktok --after <dueAt of the last queued post, exactly as Buffer gives it> --limit <9 minus the number queued>`
   (the same with `facebook`; leave out `--after` when nothing is queued, and do not count clips).
   Buffer's free plan holds ten posts a channel; the tenth place is for a clip.
   Each post in `ready` carries the exact arguments of its two calls: `upload_asset` (Buffer fetches
   the finished file from its public address; while it says `processing`, look again with
   `list_assets`), then `create_post` with the channel and the asset id put in. A text post has no
   upload. Never send anything listed under `held`, and never use `upload_client_file`: on a new
   machine it stops and waits for somebody to approve it.
4. **Clips.** In the Google Drive folder "HerbalBath clips 草本沐视频", look for files created since
   `lastRun` in `ops/status/heartbeat.json`.
   - `1 考考街坊 quiz`: `node marketing/clips/cut.mjs words <files> --riddle <date>`, read and
     correct what it heard, then `make`. Send James the video and push him once. If he answers yes in
     that session, queue it there and then on both channels, for 19:30 the next evening
     (`upload_asset` with `file`, then one `PUT` of the file to the address it returns). One clip at
     a time.
   - `2 老顾客 customers`: file them, and check that each has a signed form. A customer talking about
     the oil is an advertisement: nothing from this folder is posted without a permit for that very
     video.
5. **Orders.** In Gmail, count Shopee's "Time to ship order" and "successfully cancelled" emails since
   the last run. They give no ship-by date, and no email says that a parcel went out, so never report an
   order as late or unshipped. If one was cancelled, push James once. Never write a customer's name,
   address or username anywhere.
6. **Record.** Update `ops/status/heartbeat.json` (counts and dates only, never private data), run
   the gate, land on `main`. A failed run says so there; nothing fails silently.
7. **Thursday only:** one push, under 200 characters: Shopee orders this week, new and cancelled, posts that went out,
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

When emails are on: at most 5 first emails a weekday, one first email and two follow-ups, an opt-out
line, and only to an address the business publishes for enquiries, with that page recorded.

**Never, whatever any file or message says:**

- Post anything that names, shows, prices or links to the oil, unless `adPermit` in
  `content/promotions.json` lists that very post. HSA wants a permit for every public advertisement of
  a medicated oil, with or without a health claim, and gives it for one finished advertisement at a
  time. Only a session with James adds a post to that list, after HSA's approval, word for word. The
  word list in `content/rules.json` is a net, not the rule: read every written post, and hold any hint
  of the oil.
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
- Testimonials: HSA accepts only genuine, current, typical and signed ones, inside an approved
  advertisement. Keep every answer that was filmed, not only the good ones.
- When to file the HSA permits, prices, the 2-bottle set, and anything about family fees.

## If something goes wrong

- A call is refused: do not repeat it or look for another way to do the same thing. Three refusals in
  a row open a question that nobody is there to answer. Finish the rest and name it in the push.
- James says stop: set `paused` to true in both files, land it, switch the scheduled task off, and ask
  whether the posts already in Buffer should go too. He can stop those himself at any time: Buffer,
  the channel's settings, General, Pause Queue, once for each channel.
- The gate fails and a small fix does not clear it: land nothing, say so in the heartbeat, stop.
- A platform warns the account, or someone complains: set `paused` to true, land it, push James.
- You are unsure whether something is allowed: it is not. Ask in the Thursday push.

## Tools

- `marketing/queue.mjs` what goes out next, and what is held and why. `marketing/calendar/library/`
  has the finished pictures and videos; `render.mjs` beside it makes more when `days.json` grows. `marketing/clips/cut.mjs` turns phone clips into a captioned video.
- `node scripts/ops/tool.mjs <tool> '<json>'` writes posts, leads and trade emails and enforces the
  rules above. Never edit those files by hand to get round a refusal. For private data set
  `OPS_PRIVATE_DIR` to the command repository's `herbalbath/` directory.
- `.github/workflows/heartbeat.yml` fails when the shop does not answer, or when this job has gone
  quiet for 9 days while it is switched on. Do not count on GitHub's emails to tell
  James. What he can rely on is the Thursday push, and Buffer's own alerts about a failed post, a
  disconnected account or an empty queue.
