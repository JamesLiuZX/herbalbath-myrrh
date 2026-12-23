// The calendar page as HTML. One design, driven by one entry of days.json.
// layout "image" is 1080x1350 (4:5), "video" is 1080x1920 (9:16) with a
// timeline: window.seek(seconds) puts every moving part where it belongs.
import { ICONS } from "./icons.mjs"

const INK = { weekday: "#0f6b41", saturday: "#1c4f8f", holiday: "#c21822" }
const MONTH_ZH = ["一", "二", "三", "四", "五", "六", "七", "八", "九", "十", "十一", "十二"]
const MONTH_EN = ["JANUARY", "FEBRUARY", "MARCH", "APRIL", "MAY", "JUNE", "JULY", "AUGUST", "SEPTEMBER", "OCTOBER", "NOVEMBER", "DECEMBER"]
const DOW_ZH = ["日", "一", "二", "三", "四", "五", "六"]
const DOW_EN = ["SUNDAY", "MONDAY", "TUESDAY", "WEDNESDAY", "THURSDAY", "FRIDAY", "SATURDAY"]
const esc = (s) => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;")

export function parts(day) {
  const [y, m, d] = day.date.split("-").map(Number)
  const dow = new Date(Date.UTC(y, m - 1, d)).getUTCDay()
  const ink = dow === 0 || day.holiday ? INK.holiday : dow === 6 ? INK.saturday : INK.weekday
  return { y, m, d, dow, ink }
}

/** Days from this page to Chinese New Year's Day, 6 Feb 2027. Negative afterwards. */
export const daysToNewYear = (date) => Math.round((Date.UTC(2027, 1, 6) - Date.parse(`${date}T00:00:00Z`)) / 864e5)

function sheet(day, cls = "") {
  const { y, m, d, dow, ink } = parts(day)
  // A line may end in a comma for the caption; on the page the line break does that job.
  const list = (xs) => xs.map((x) => `<li>${esc(x.replace(/[，、]$/, ""))}</li>`).join("")
  return `<section class="sheet ${cls}" style="--ink:${ink}">
    <div class="fibre"></div>
    <header><span>${y}年</span><b>${MONTH_ZH[m - 1]}月<i>${MONTH_EN[m - 1]}</i></b><span>${esc(day.year)}</span></header>
    <div class="big">
      <div class="side left"><span>农历</span><em>${esc(day.lunar)}</em></div>
      <div class="num n${String(d).length}">${d}<svg class="icon" viewBox="0 0 200 200">${ICONS[day.icon] ?? ""}</svg></div>
      <div class="side right"><em>星期${DOW_ZH[dow]}</em><span>${DOW_EN[dow]}</span></div>
      ${day.mark ? `<div class="mark">${esc(day.mark)}</div>` : ""}
    </div>
    <div class="rule"><span>街坊宜忌</span></div>
    <div class="yiji">
      <div class="yi"><i class="seal">宜</i><ul>${list(day.yi)}</ul></div>
      <div class="ji"><i class="seal">忌</i><ul>${list(day.ji)}</ul></div>
    </div>
    <p class="en">${esc(day.en)}</p>
    <footer><b>${esc(day.footLabel)}</b><span>${esc(day.foot)}</span></footer>
  </section>`
}

const corner = `<svg viewBox="0 0 60 60"><path d="M4 56V18h14V4h38M18 18h14v14H4M18 4v28M32 18V4" fill="none" stroke="#f3c15f" stroke-width="4"/></svg>`

export function html({ day, prev, layout = "image", fonts, assets }) {
  const video = layout === "video"
  const css = (p) => `<link rel="stylesheet" href="file://${fonts}/node_modules/@fontsource/${p}.css">`
  return `<!doctype html><html lang="zh-Hans"><head><meta charset="utf-8">
${["noto-serif-sc/600", "noto-serif-sc/900", "abril-fatface/400", "zcool-xiaowei/400", "ma-shan-zheng/400", "libre-franklin/600", "libre-franklin/800"].map(css).join("\n")}
<style>
*{box-sizing:border-box;margin:0;padding:0}
html,body{width:1080px;height:${video ? 1920 : 1350}px;overflow:hidden}
body{font-family:"Noto Serif SC",serif;color:#2b1a12;position:relative}
.wall{position:absolute;inset:0}
.scene-tile .wall{background:linear-gradient(#0000 0 0),repeating-linear-gradient(0deg,#ffffff00 0 176px,#8fae9d 176px 180px),repeating-linear-gradient(90deg,#ffffff00 0 176px,#8fae9d 176px 180px),linear-gradient(160deg,#d5e6db,#b9d2c4)}
.scene-plaster .wall{background:linear-gradient(165deg,#f4e7cc,#e4cfa8)}
.scene-wood .wall{background:repeating-linear-gradient(90deg,#0000 0 214px,#5a341d55 214px 217px,#0000 217px 218px),linear-gradient(100deg,#b98254,#9c6840 45%,#b27a4c)}
.scene-red .wall{background:radial-gradient(circle at 50% 38%,#d52a2a,#a40f17 60%,#7d0a12)}
.scene-red .wall::after{content:"";position:absolute;inset:0;opacity:.16;background-image:radial-gradient(circle at 60px 120px,#0000 43px,#ffd98a 44px 47px,#0000 48px),radial-gradient(circle at 0 60px,#0000 43px,#ffd98a 44px 47px,#0000 48px),radial-gradient(circle at 120px 60px,#0000 43px,#ffd98a 44px 47px,#0000 48px);background-size:120px 120px}
.light{position:absolute;inset:-20%;background:linear-gradient(118deg,#fff0 34%,#fffbe0c4 38% 47%,#fff0 49% 51%,#fffbe0c4 53% 62%,#fff0 66%);filter:blur(16px);opacity:.75;mix-blend-mode:soft-light}
.scene-red .light{opacity:.4}
.cal{position:absolute;left:110px;top:${video ? 372 : 46}px;width:860px}
.nail{position:absolute;left:421px;top:-20px;width:18px;height:18px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#fff,#8f8f8f 45%,#4b4b4b);z-index:4}
.string{position:absolute;left:330px;top:-14px;width:200px;height:44px;border:4px solid #6d4a2e;border-bottom:0;border-radius:100px 100px 0 0/44px 44px 0 0;transform:scaleY(.7);transform-origin:top}
.board{position:relative;height:214px;border-radius:16px 16px 6px 6px;background:radial-gradient(ellipse at 50% 0,#d3202a,#9e0f18 70%,#850b13);box-shadow:0 26px 50px #0005,inset 0 0 0 5px #7b0a11,inset 0 0 0 9px #f3c15f;display:flex;align-items:center;justify-content:center;gap:34px;margin-top:22px}
.board img{height:168px}
.board .nm{color:#f9d489}
.board .nm b{display:block;font:400 96px/1 "ZCOOL XiaoWei";letter-spacing:.14em}
.board .nm span{font:800 25px/1 "Libre Franklin";letter-spacing:.3em;display:block;margin-top:12px}
.board svg{position:absolute;width:44px;height:44px}
.board svg:nth-of-type(1){left:16px;top:16px}.board svg:nth-of-type(2){right:16px;top:16px;transform:scaleX(-1)}
.stack{position:absolute;left:24px;right:24px;top:236px;height:${1010}px;background:#efe7d2;box-shadow:0 34px 60px #0006;border-radius:2px}
.stack::before,.stack::after{content:"";position:absolute;inset:0;background:#f6efdd;transform:translate(5px,8px);z-index:-1;box-shadow:0 1px 0 #cdbf9d}
.stack::after{transform:translate(9px,14px);z-index:-2;background:#e9dfc6}
.bar{position:absolute;left:14px;right:14px;top:226px;height:24px;border-radius:5px;background:linear-gradient(#f1d08a,#b98b36 55%,#8f661f);z-index:6;box-shadow:0 5px 8px #0005}
.sheet{position:absolute;inset:0;background:#fbf7ec;padding:34px 40px 26px;transform-origin:18% 0;overflow:hidden}
.fibre{position:absolute;inset:0;opacity:.5;background:radial-gradient(ellipse at 20% 10%,#fff,#fff0 60%),linear-gradient(#0000 92%,#00000010)}
.sheet>*:not(.fibre){position:relative}
.sheet header{display:flex;justify-content:space-between;align-items:center;color:var(--ink);font:600 31px/1 "Noto Serif SC";border-bottom:4px double var(--ink);padding-bottom:14px}
.sheet header b{font-weight:900;font-size:44px}.sheet header i{font:800 24px/1 "Libre Franklin";letter-spacing:.16em;margin-left:14px;vertical-align:5px}
.big{position:relative;height:440px;color:var(--ink)}
.num{position:absolute;left:0;right:0;top:-32px;text-align:center;font:400 470px/1 "Abril Fatface";letter-spacing:-.035em}
.num.n1{letter-spacing:0}
.icon{position:absolute;width:190px;height:190px;right:104px;bottom:10px;color:#d8362f;mix-blend-mode:multiply}
[style*="c21822"] .icon{color:#d99a2b}
.side{position:absolute;top:40px;display:flex;flex-direction:column;align-items:center;gap:16px}
.side.left{left:0}.side.right{right:0}
.side em{font:900 46px/1.08 "Noto Serif SC";writing-mode:vertical-rl;letter-spacing:.06em}
.side span{font:600 25px/1 "Noto Serif SC"}.side.right span{font:800 19px/1 "Libre Franklin";letter-spacing:.08em;writing-mode:vertical-rl}
.mark{position:absolute;left:92px;top:34px;background:#c21822;color:#fff3d6;font:400 58px/1 "Ma Shan Zheng";padding:18px 13px;writing-mode:vertical-rl;border-radius:8px;box-shadow:inset 0 0 0 3px #fff3d6aa;letter-spacing:.06em}
.rule{height:3px;background:var(--ink);margin:0 0 26px;text-align:center}
.rule span{position:relative;top:-19px;display:inline-block;background:#fbf7ec;color:var(--ink);font:600 25px/36px "Noto Serif SC";letter-spacing:.3em;padding:0 8px 0 16px}
.yiji{display:grid;grid-template-columns:1fr 1fr;min-height:252px}
.yiji>div{text-align:center}
.ji{border-left:3px solid #2b1a1226}
.seal{width:88px;height:88px;border-radius:50%;display:grid;place-items:center;margin:0 auto 10px;font:900 54px/1 "Noto Serif SC";font-style:normal;color:#fff7e6;background:#c21822;padding-bottom:6px}
.ji .seal{background:#2b2a2a}
.yiji ul{list-style:none;font:900 49px/1.34 "Noto Serif SC";white-space:nowrap}
.en{font:600 25px/1.36 "Libre Franklin";color:#5e493b;min-height:68px;margin:10px 10px 0;text-align:center;text-wrap:balance}
.sheet footer{position:absolute!important;left:40px;right:40px;bottom:24px;display:flex;align-items:center;gap:18px;background:#f3e7c9;border:2px solid #d9bd7c;border-radius:12px;padding:13px 18px;font:600 30px/1.2 "Noto Serif SC"}
.sheet footer b{flex:none;background:var(--ink);color:#fff;font-weight:900;font-size:26px;border-radius:7px;padding:7px 12px}
.shade{position:absolute;inset:0;background:linear-gradient(#0003,#0000 7%);pointer-events:none}
.hello{position:absolute;left:0;right:0;top:112px;text-align:center;font:400 128px/1 "Ma Shan Zheng";color:#8a1119;text-shadow:0 2px 0 #fff8}
.scene-red .hello,.scene-wood .hello{color:#ffe2a0;text-shadow:0 4px 14px #0007}
.hello small{display:block;font:600 38px/1.2 "Noto Serif SC";margin-top:18px;opacity:.92}
.sig{position:absolute;left:0;right:0;bottom:148px;text-align:center;font:600 40px/1.35 "Noto Serif SC";color:#5d3a22}
.scene-red .sig,.scene-wood .sig{color:#ffe9bd}
</style></head><body class="scene-${day.scene ?? "plaster"}">
<div class="wall"></div>
${video ? `<div class="hello" data-t="hello">早安！<small>${esc(day.hello ?? "今天这一张，送给您")}</small></div>` : ""}
<div class="cal" data-t="cal">
  <div class="string"></div><div class="nail"></div>
  <div class="board">${corner}${corner}<img src="file://${assets}/logo-drop.png"><div class="nm"><b>草本沐</b><span>HERBAL BATH</span></div></div>
  <div class="bar"></div>
  <div class="stack">${sheet(day, "today")}${video && prev ? sheet(prev, "torn") : ""}<div class="shade"></div></div>
</div>
${video ? `<div class="sig" data-t="sig">每天一张 · 草本沐日历<br>明天见</div>` : ""}
<div class="light"></div>
<script>
const $=(s)=>document.querySelector(s), $$=(s)=>[...document.querySelectorAll(s)]
const clamp=(x)=>Math.max(0,Math.min(1,x)), seg=(t,a,b)=>clamp((t-a)/(b-a))
const out=(x)=>1-Math.pow(1-x,3), inn=(x)=>x*x*x, back=(x)=>{const c=1.9;return 1+(c+1)*Math.pow(x-1,3)+c*Math.pow(x-1,2)}
window.seek=(t)=>{
  const torn=$(".torn"); if(!torn) return
  // 0.55s to 1.55s: yesterday's sheet rips from the left and falls away
  const r=seg(t,.55,.95), f=seg(t,.95,1.7)
  const cut=100*out(r)
  torn.style.transform="rotate("+(r*2.4+f*26)+"deg) translate("+(f*240)+"px,"+(inn(f)*1750)+"px) skewY("+(r*1.5)+"deg)"
  torn.style.clipPath=r<1?"polygon(0 "+(r*1.6)+"%,"+cut+"% "+(r*.6)+"%,100% 0,100% 100%,0 100%)":"none"
  torn.style.boxShadow="0 "+(r*30)+"px "+(r*60)+"px #0006"
  torn.style.visibility=f>=1?"hidden":"visible"
  const stamp=(el,a)=>{const p=seg(t,a,a+.28); el.style.opacity=p>0?1:0; el.style.transform="scale("+(p<1?2.1-1.1*back(p):1)+") rotate("+((1-p)*-14)+"deg)"}
  stamp($(".today .yi .seal"),1.75); stamp($(".today .ji .seal"),2.95)
  $$(".today .yi li").forEach((li,i)=>{const p=out(seg(t,1.95+i*.3,2.35+i*.3)); li.style.opacity=p; li.style.transform="translateX("+((1-p)*26)+"px)"})
  $$(".today .ji li").forEach((li,i)=>{const p=out(seg(t,3.15+i*.3,3.55+i*.3)); li.style.opacity=p; li.style.transform="translateX("+((1-p)*26)+"px)"})
  const e=out(seg(t,4.0,4.5)); $(".today .en").style.opacity=e
  const fo=out(seg(t,4.3,4.8)); const ft=$(".today footer"); ft.style.opacity=fo; ft.style.transform="translateY("+((1-fo)*20)+"px)"
  const ic=$(".today .icon"); const ip=seg(t,1.55,1.95); ic.style.opacity=ip>0?1:0; ic.style.transform="scale("+back(ip)+")"
  const h=out(seg(t,0,.5)); $("[data-t=hello]").style.opacity=h; $("[data-t=hello]").style.transform="translateY("+((1-h)*-24)+"px)"
  const g=out(seg(t,4.7,5.2)); $("[data-t=sig]").style.opacity=g
  const z=1+.018*seg(t,1.6,8); const sway=t>1&&t<2.4?Math.sin((t-1)*9)*Math.exp(-(t-1)*2.6)*.7:0
  $("[data-t=cal]").style.transform="scale("+z+") rotate("+sway+"deg)"
  $(".light").style.transform="translateX("+(-60+t*14)+"px)"
}
window.seek(${video ? 0 : 99})
</script></body></html>`
}
