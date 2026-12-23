# HerbalBath marketing playbook

Who we're for and how we sound. Product facts are in `product.md`. What runs now is in `ops/OPERATOR.md`; the plan is in the private store.

## Who we're for

| Audience | Who | What they want | Where |
|---|---|---|---|
| **The senior** | Singaporeans 55+, mostly Mandarin-speaking, HDB, natural and traditional products | Comfort, a trusted name, nothing complicated | Facebook, WhatsApp family chats, AACs, clan associations, 8world / Shin Min |
| **The adult child** (the main buyer) | 30–55, buys for parents, gifts at festivals | A thoughtful, useful gift; easy ordering | Facebook, Google search in Chinese, Xiaohongshu |
| **The helper** | Domestic helpers caring for 75+ | Clear, simple instructions; often the one applying it | Facebook groups, Sunday gatherings (no special incentives) |
| **The caregiver after discharge** | Family bringing a parent home from SGH, TTSH, CGH, KTPH or NUH | Everything at once, now | Medical equipment rental shops, home care agencies |
| **The trade** | TCM clinics, medical halls, tuina and reflexology, rental shops, home care agencies, insurance agencies (CNY gifting) | Margin, demo-able product, no stock risk | Direct outreach, `/trade` |

## Voice

- Warm, plain, respectful, like a well-informed family friend. Short sentences.
- Chinese first (simplified, Singapore usage: 组屋, 乐龄, 巴刹, 小贩中心, 德士); English for adult children and helpers. British spelling.
- No fear, no pressure, no urgency tricks. Emoji sparingly on social, none in headlines.
- Talk about warmth, ritual, tradition, family and gifting, never about curing anything.
- Show people; don't address the viewer's body or age.

## What has worked

Short phone videos of real people talking, made by the family, on TikTok. Nothing written in an office has come close. So make it easy for them to film, and let the computer do the cutting, captions and posting.

## Calendar

| Date | Moment | Notes |
|---|---|---|
| 18 Oct 2026 | 重阳节 Chong Yang / Seniors' Day | The year's best day for this product |
| 8 Nov 2026 | Deepavali | Greeting only |
| Dec | Northeast monsoon, wetter weeks | Indoor comfort, fall prevention at home |
| 22 Dec 2026 | 冬至 Dongzhi | 汤圆, family |
| 25 Dec / 1 Jan | Christmas, New Year | Greetings |
| 6 Feb 2027 | 农历新年 Chinese New Year | Gifting peak |
| 20 Feb 2027 | 元宵节 | Family |
| 5 Apr 2027 | 清明节 | Respectful tone; no selling |
| 9 May 2027 | Mother's Day | Gifting |
| 20 Jun 2027 | Father's Day | Gifting |

## The trade offer (B2B)

From `app/lib/growth-config.ts` (the ladder is marked *review before launch*: James must confirm prices against landed cost).

| Tier | Minimum | Unit price | Extras |
|---|---|---|---|
| Starter 试单价 | 12 units | S$21.45 | 6 testers, 1 counter stand, Chinese product cards |
| Growth 常规批发价 | 36 units | S$19.50 | 12 testers, 2 stands, product cards, free delivery |
| Chain 连锁/多店价 | 72 units | S$17.55 | 24 testers, a stand per outlet, online staff training, free delivery, a named contact |

- Outright purchase, not consignment. A carton is 12 units. Retail price S$39.
- **Captain referral programme:** 20% commission on attributed retail sales, paid by PayNow on the 5th. Single tier only: paying for recruiting would fall under the Multi-Level Marketing and Pyramid Selling (Prohibition) Act.
- Trade materials: `/trade` (noindex, keep it off the public nav), the pre-researched target list in `app/lib/outreach-targets.ts`, and the papers every shop asks for first (formula, test report, shelf life, barcode).

## Rules every agent follows

1. **Facts:** only what `product.md` says. Unconfirmed means unsaid.
2. **Claims:** run every public text through `check_claims`. Approved claims word for word, nothing else about effects.
3. **People:** no fake accounts, fake reviews, fake engagement, astroturfing or impersonation, ever. Real voices only, with consent for customer content.
4. **Outreach:**
   - business addresses only, from the business's own public pages;
   - one first email and at most two follow-ups;
   - an opt-out in every email, honoured at once;
   - never more than the daily cap;
   - no promises we can't keep (prices are proposals until James confirms).
5. **Money:** never spend beyond the budgets in `ops/autonomy.json`; never move money; never sign anything.
6. **Privacy:** customer and business details, finances and the pipeline live only in the encrypted vault, never in public files, logs, commit messages or pull requests.
7. **When unsure:** ask James in the report instead of guessing.
