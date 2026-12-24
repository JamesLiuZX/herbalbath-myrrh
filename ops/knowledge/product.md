# HerbalBath: what is true about the product

The single source of truth for every Autopilot agent (and for anyone writing about HerbalBath). Agents read this file at the start of every run. **If a fact isn't here, an agent doesn't state it.** Each fact says where it comes from; anything marked **unconfirmed** is never stated as fact in public copy.

Last reviewed: 24 Dec 2026. To change a fact, edit this file. The operator (ops/OPERATOR.md) follows it from its next run.

## The company

- **Brand:** HerbalBath; Chinese name **草本沐** (on the logo). Website herbalbathsg.com.
- **Company:** HERBALBATH PTE. LTD., UEN 202115082R (the PayNow payee, `app/lib/paynow.ts`). The box artwork prints "HerbalBath SG Pte Ltd, 60 Paya Lebar Road #06-33, Paya Lebar Square, Singapore 409051"; the postal code matches the PayNow record. Payments go to an Aspire business account via PayNow.
- **Contact:** WhatsApp / phone **8426 1225** (+65 8426 1225). The address hello@herbalbathsg.com is printed on the site, but the domain has no mail server record, so mail to it will probably bounce: do not give it out.
- **Where it's sold:** herbalbathsg.com/pay (PayNow, amount and reference filled in), WhatsApp orders, cash on delivery by arrangement, and Shopee ([listing](https://shopee.sg/Myrrh-Soreness-Muscle-Relief-Spray-Herbalbath-Singapore-i.177895131.41413960917)). The site also shows Carousell, TikTok Shop and Facebook logos: unconfirmed which of those are live stores.

## The product as sold now

From the current packaging (Shopee listing images, Oct 2026):

- **Name on the box:** **Myrrh Herbal Energy Oil**, Chinese **没药草本能量油**. 55 ml.
- **Look:** a red-and-gold box with a gold teardrop logo (草本沐 HERBAL BATH) and a photo of myrrh resin. Inside is an amber glass bottle with a tall gold cap and a gold-on-maroon label (MYRRH HERBAL ENERGY OIL, 没药草本能量油, 55ml).
- **Box text:** "SOOTHES: Muscle Strain · Joint Discomfort · Sore Knee & Heels · Lower Back Tension · Stiff Neck & Shoulder". That's packaging wording; our own copy doesn't repeat it as a claim (see Claims).
- **Ingredients we can name:** the ingredient artwork for the 55 ml bottle (Drive, Jan 2026) lists fifteen: olive fruit oil 橄榄果油, myrrh 没药, frankincense 乳香, safflower 红花, angelica root 当归根, chuanxiong rhizome 川芎, ginger root 姜根, thyme 麝香草, peppermint 薄荷, dragon's blood 麒麟竭, rhodiola 红景天, atractylodes root 白术根, baikal skullcap 黄芩, notoginseng root 三七根, lithospermum root 紫草根. **Do not state a number of herbs or a base oil in new copy.** Name an ingredient only as an ingredient; never say what it does.
- **Sensation:** a warm feeling within about 10 seconds (approved claim: 10秒感受温热). The Shopee listing calls it a strong heat sensation (热感强烈).
- **Made:** the ad creative carries a "Formulated in Singapore / Singapore brand" seal. Safe to say 新加坡品牌 / a Singapore brand.

Earlier versions you'll still see on the site and in old photos: "Myrrh Soreness Relief Spray" (60 ml spray bottle, old box with "Rapid Pain Relief" on the label), and a 58 ml bottle in the Shopee infographic.

### How it's applied

The 55 ml box artwork (Drive, Dec 2025) gives the directions: 按压几滴，涂抹，按摩至完全吸收，每日2~3次 / "Press out a few drops, apply and massage until fully absorbed. Use 2–3 times daily or as needed." So the current product is an oil applied in drops, not a spray. James approved recording this on 22 Nov 2026.

- In new copy: 按压几滴，涂抹在肩颈、腰背、膝盖，轻轻按摩至吸收 / press out a few drops, apply to the shoulders, back or knees, and massage in gently.
- The label says 2–3 times a day; the approved claim 一瓶可用3-4个月 was worked out at twice a day, so keep saying 每天2次 next to it.
- Older pages still say 喷雾 / spray and teach spraying from 5–10 cm. The `/pay` page now names the product as the box does. Renaming the rest of the site is still James's call (question 2 below). Never write 喷 / spray in new copy.

## Prices and offers

These come from `content/promotions.json`, which is authoritative (`app/lib/growth-config.ts` reads it). If the two ever disagree, that file wins. Only James changes a price.

**How we word prices and offers (HSA, 22 Nov 2026).** HSA's rules for advertising medicated oils ban "free", "complimentary", "get a gift", trial wording and any offer of a refund, and treat discounts and multi-pack offers as sales promotions that need a permit. So: a post that states the price (S$39) needs its own advertising permit, like any other post about the oil; leave the set of 4 out of new copy until a sales-promotion permit is recorded; say delivery is included (包邮); and never write 买3送1, 免费, 赠送, 试用, 退款, "was S$49", "save 25%", free, gift with purchase or money-back. `content/rules.json` (`promoTerms`) enforces this next to the product. Describing the product as a gift for someone (送给爸妈的礼物) is fine: that is not a gift with purchase.

| | |
|---|---|
| One bottle | **S$39** |
| Set of 4 (4瓶装) | **S$117** (S$29.25 a bottle) |
| Set of 2 (2瓶装) | S$72, only once a sales-promotion permit is recorded in `content/promotions.json` |
| Delivery | included, island-wide (新加坡全岛包邮) |
| How long a bottle lasts | 3–4 months at twice a day (approved claim: 一瓶可用3-4个月) |
| Paying | herbalbathsg.com/pay (PayNow QR) · WhatsApp 8426 1225 |

Reorder reminders go out on day 75, with a follow-up on day 105 (the reorder engine; needs Upstash connected).

## Claims: what we may and may not say

The hard rules are in `content/rules.json`; `scripts/content/lib.mjs` (`claimProblems`) enforces them on articles, posts and agent output.

- **Approved claims, word for word:** 10秒感受温热 · 一瓶可用3-4个月 · 100%天然成分 (English: warmth in 10 seconds · one bottle lasts 3-4 months · 100% natural ingredients). 买3送1 and the 30-day money-back guarantee were removed on 22 Nov 2026: HSA does not allow that wording.
- **Never next to the product:** 缓解, 舒缓, 止痛, 消炎, 改善, 减轻, 治疗, 修复, 活血, 疗效, 见效, or relief, relieve, soothe(s), heal, treat, reduce pain, anti-inflammatory, works in. The product makes no therapeutic promise; it's warmth, tradition, ritual and a gift.
- **Never anywhere:** 无副作用, 根治, 治愈, 神奇, 奇效, 特效, 保证有效, 100%有效, 告别疼痛, 医生推荐, 临床证明, 使用前后, 第一品牌, 最有效, or no side effects, cure, miracle, guaranteed results, permanent relief, doctor recommended, clinically proven, before and after, number one, #1, most effective.
- **Also never:**
  - disease names next to the product (风湿, 关节炎, 痛风, arthritis, rheumatism, gout);
  - comparisons with named products (Tiger Balm etc.);
  - before-and-after;
  - people in lab coats;
  - addressing the reader's body or age in an ad ("你膝盖痛吗？", "Are you over 60?"). That's Meta's personal-attributes policy.
- **The Shopee listing's own images carry claims these rules ban** (效果显著, 消除, 修复, 活血化瘀, 风湿关节显著效果, 排酸排毒, "Body pain?"). Don't reuse that wording. James decides whether to change the listing.
  - Since 17 Oct 2026 the homepage shows the listing's ad creative and three panels of its infographic, because James asked for the listing images on the site. The panel with the sprain, rheumatism and detox claims (and the 58 ml bottle) is left out. That's James's call on his own images; it doesn't make the wording usable in new copy.
- **Numbers that are unconfirmed, so never used in new content:**
  - "15,000+ customers": the portfolio says 30,000+;
  - "4.9 stars";
  - "since 2016 / 8 years".

  The site still shows them. SEO.md, decisions 1–4.
- **Regulatory status (corrected 23 Dec 2026):** every public advertisement of a medicated oil needs an HSA permit first, **whether or not it makes a health claim**. A page or listing on the internet counts as an advertisement. This file used to say claim-free advertisements were exempt; HSA's page says that only about raw medicinal herbs, not oils and balms. So nothing that names, shows, prices or links to the oil is posted unless `adPermit` in `content/promotions.json` lists that very post, and `marketing/queue.mjs`, `add_post` and the Facebook scheduler all refuse it. A permit covers one finished advertisement, not the product: the next one needs its own.
  - Fees: S$222 for a still advertisement in its first year, S$331 for a video, S$222 more for a sales-promotion permit (needed for the set of 4 or any discount). About 14 working days. One year.
  - On our reading, not HSA's words, brand content needs no permit and is not held: the daily calendar, riddles, festivals and public information, with the name 草本沐 and the logo but no product, price or link to buy.
  - Material sent only to businesses that sell such products is exempt. `/trade` is hidden from search engines but anyone can open it, so send trade papers by email instead.
  - The permit file and the draft advertisement are in the private store, `herbalbath/permit/`.

## Proof we can use

- Real customer WhatsApp screenshots and two video compilations on /testimonials. Use them only on the site; ads with customer content need their consent first.
- One published quote (陈女士 Mdm Tan) about warmth and a loosened shoulder after three weeks. On the site only, without the Tiger Balm comparison.
- Delivery is included island-wide: real and safe to repeat (包邮, never 免费). The refund guarantee is no longer advertised.

## Assets

| File | What |
|---|---|
| `public/images/product-pack.webp` | New box and bottle, transparent background (738×1186). Use whenever the product is on screen. |
| `public/images/product-pack-square.jpg` | Same, on cream, 1200×1200. |
| `public/images/product-lifestyle.webp` | Box and bottle with candles and raw myrrh. Illustrative: the small label text is not legible. |
| `public/images/details/` | The Shopee listing images on the homepage: `comfort.webp` (the ad creative), `formula.webp`, `climate.webp`, `family.webp` (infographic panels) and `pack-white.webp` (box and bottle on white). They carry the listing's own claims, so they're for the website, not for ads or posts. |
| `public/images/og-image.jpg` | The site's social card, 1200×630, new box and bottle with approved wording only. |
| `public/images/logo.png` | Logo, 512×512 (the old teal mark; the box carries the newer red-and-gold one) |
| Brand colours | maroon #7F351E, copper #B87333, cream #FBF4E8, dark brown text #2B1A12 |

**Image rule:** when the product appears, it is the real packaging (edit the photo; never let a model invent a bottle or label).

## Open questions for James

Agents must not guess these. Ask in the weekly report until they're answered, then update this file.

1. Is the 60 ml spray discontinued?
2. Should the site switch its product name from 没药喷雾 to 没药草本能量油?
3. Which customer number is true (15,000+ or 30,000+)? Is the 4.9-star rating backed by reviews? Was the brand founded in 2016?
4. Are Carousell, TikTok Shop and a Facebook store live?
5. The 随身装 travel size and the 孝心礼盒 CNY gift box: ordered? Prices?
6. Wholesale prices in growth-config: confirmed against landed cost?
