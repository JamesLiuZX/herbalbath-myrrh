# HerbalBath — reminders feed

This file exists to be read by an automated check-in agent (currently: James's
OpenClaw instance, via Telegram) — not just by humans. If you're an agent
reading this: re-fetch this file each time before generating a reminder,
don't rely on a cached copy from a previous run. It gets edited as things
change or get done; treat it as the current snapshot, not this specific
version of it.

Fuller narrative context lives in [`STRATEGY.md`](./STRATEGY.md) and
[`GROWTH.md`](./GROWTH.md) in this repo, and in the password-gated
`/internal/roadmap` and `/internal/hsa-certifications` pages on the live site
for the canonical human-facing version. This file is the compact digest meant
for periodic nudges, not the full picture.

## Time-critical

- **NOW — herbalbathsg.com is down, and has been since 16 Dec 2026.** The
  homepage and `/pay` return Vercel HTTP 451 `DEPLOYMENT_DISABLED` ("This
  content has been blocked for legal reasons"): Vercel has disabled the project
  `v0-herbalbathsg-redesign`. Customers cannot open the shop or pay. Shopee and
  WhatsApp orders are not affected. Only James can fix it: open the Vercel
  dashboard and Vercel's emails from 15 to 16 Dec for the reason, then answer
  Vercel. Say this first, at every check-in, until the site answers again.
  Remove this item when it does.
- **~17 Aug 2026 — confirm the 随身装 (20–30ml travel-size) order is placed.**
  8–12 week lead time. It gates the 重阳 goodie-bag plan below. If this
  hasn't happened yet, it's the single most time-critical item here — ask
  directly.
- **Early Sept 2026 — pitch 重阳 goodie-bag sponsorships** (clan associations,
  temples, church senior fellowships). Commitments get made 4–8 weeks ahead
  of 18 Oct.
- **25 Sep 2026 — 中秋节 Mid-Autumn.**
- **18 Oct 2026 (Sunday) — 重阳节 / Seniors' Day.** The single best day of the
  year for this product.
- **Mid-Oct 2026 — gate check** before scaling practitioner doors past the
  first ~20: at least 10 doors clearing 8 units/month, and a measurable
  reorder rate from the WhatsApp nudges. If neither is true, ask whether the
  offer needs fixing before outreach scales further.
- **Early Dec 2026 — 孝心礼盒 gift box needs to be live.** CNY gifting
  decisions start in December, not February.
- **6 Feb 2027 — 农历新年 CNY.**

## Recurring — worth a periodic check-in, not a one-time task

- **Monday article pull request.** From 26 Oct 2026 the content engine opens
  one blog pull request every Monday (see [`SEO.md`](./SEO.md)). Nudge if one
  has been open for more than a week: review against the checklist in it and
  merge, or close it and delete its branch.
- **The operator (the scheduled Claude session that runs the marketing).** Since
  22 Nov 2026. Runbook: [`ops/OPERATOR.md`](./ops/OPERATOR.md). The GitHub Actions
  "Autopilot" it replaces never ran: its secrets were never set. Ask whether the
  setup steps in the Control Room are done (publishing key, Resend and DNS, Upstash,
  fal key, the HSA sales-promotion permit, Shopee affiliate commission and ads),
  and whether the first email batch has been approved. If the "Operator heartbeat"
  workflow has failed, the operator has stopped: say so first.
- **Facebook Page.** Not created as of 17 Oct 2026. Setup takes about 15
  minutes ([`marketing/facebook/README.md`](./marketing/facebook/README.md)).
  35 posts are written through 1 Jan 2027, and the scheduler needs re-running
  every 3–4 weeks (Meta only accepts 30 days ahead). Ask whether the Page is
  up and whether the next batch is scheduled.
- **Search Console.** Not verified as of Oct 2026. Until it is, there's no
  data on what the blog ranks for. Setup is SEO.md §3 step 1 (five minutes).
  Once live, a monthly look at Performance (SEO.md §4) is the check-in.
- **Content engine setup.** Needs the `ANTHROPIC_API_KEY` repository secret
  and "Allow GitHub Actions to create and approve pull requests" ticked
  (SEO.md §3). Ask whether the first pull request arrived.
- **SEO work outside the code** (SEO.md, "Second audit"). As of 17 Oct 2026:
  no SPF or DMARC records for herbalbathsg.com (DNS at Porkbun), and visitors
  pass through two redirects (fix in Vercel → Domains: apex primary, www
  redirects to it). Ask whether both are done; they take about 15 minutes.

- **Contact capture.** Every inbound WhatsApp reorder should get logged into
  the customer base (there was no CRM as of Aug 2026 — ~200–300 numbers
  known from history, growing only if this becomes a habit). Ask
  occasionally whether this is actually happening.
- **Reorder engine status.** Built but needs Upstash Redis connected + a
  WhatsApp utility-category template approved before it can send anything.
  Worth asking if this has gone live yet.
- **Practitioner door count.** Ask periodically how many TCM/medical hall
  doors are signed vs. the ~20 target for the first phase.

## Open decisions awaiting James

- **Claims + bundle copy.** The live site still carries claims flagged for
  removal ("无副作用"/no side effects, "深层治愈"/deep healing) and ships the
  买3送1 bundle as one lump delivery rather than the prepaid-quarterly
  reframe. James said he wants to decide this himself rather than have it
  auto-fixed — a good periodic nudge is "have you decided on the claims/
  bundle fix yet?", not doing it for him.
- **SEO decisions.** SEO.md lists seven, mostly claims. The most urgent is
  the 4.9-star / "15,000 reviews" rating in the product markup, which can
  draw a Google manual action. Same rule as above: ask, don't fix.
- **The Shopee images on the homepage.** Since 17 Oct 2026 the homepage's
  product-detail column shows the Shopee listing's own ad creative and
  infographic panels, at James's request. They carry wording the claims
  rules ban (效果显著, 消除, 舒缓, "Body pain?"); the infographic's panel with
  the sprain, rheumatism and detox claims was left out. Worth a nudge
  alongside the claims decision above: keep, re-edit the images, or drop them.
- **Product name and numbers.** The site now names the product as the box
  does (没药草本能量油) in the title, the H1 and the detail column, but other
  pages and the product markup still say 没药喷雾 (spray). Also still open:
  15,000+ or 30,000+ customers, and how the new bottle is applied.
- **HSA classification.** Hasn't been run through HSA's official
  classification tool yet as of Aug 2026 (see `/internal/hsa-certifications`
  for why this matters — it determines whether a lightweight notification or
  a full licence process applies). Worth asking if this has been done.

## Changelog

- 8 Aug 2026 — created.
- 17 Oct 2026 (later) — Shopee-style homepage and the SEOptimer fixes; added
  the SEO-outside-the-code, Shopee-images and product-name items.
- 17 Oct 2026 — SEO audit and weekly content engine (SEO.md); added the
  Monday pull request, Search Console and SEO-decision items. Facebook Page
  kit (marketing/facebook); added the Facebook Page item. Autopilot, the AI
  marketing team (ops/); added its setup item.
- 22 Nov 2026 — the operator replaces Autopilot's GitHub Actions schedules (which had
  never run); promotions calendar, compliant offer wording and order capture.
- 20 Dec 2026 — the site has been down since 16 Dec (Vercel 451); added as the first
  time-critical item. The heartbeat workflow now also checks the live shop.
