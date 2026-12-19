// Two alarms that need no secrets and do not depend on the operator:
//  - the operator has not checked in for too long (ops/OPERATOR.md);
//  - with --probe, the live shop does not answer 200.
// Run by .github/workflows/heartbeat.yml; a failure there emails the owner.
//
// The second was added on 20 Dec 2026. Vercel had disabled the project four
// days earlier (HTTP 451 DEPLOYMENT_DISABLED) and the operator said so in the
// heartbeat every day, but this check only read the heartbeat's date, so it
// stayed green while customers could not open the shop.
import { readFileSync } from "node:fs"
import path from "node:path"
import { OPS } from "./lib/paths.mjs"

export const MAX_SILENT_DAYS = 9

/** Days since the last recorded run, or Infinity when there is no usable record. */
export function silentDays(heartbeat, now = Date.now()) {
  const last = Date.parse(heartbeat?.lastRun ?? "")
  return Number.isFinite(last) ? (now - last) / 86_400_000 : Infinity
}

export function heartbeatProblem(heartbeat, now = Date.now()) {
  if (heartbeat?.paused) return null
  const days = silentDays(heartbeat, now)
  if (days === Infinity) return "ops/status/heartbeat.json has no lastRun: the operator has never checked in."
  if (days > MAX_SILENT_DAYS) return `The operator last checked in ${Math.floor(days)} days ago (${heartbeat.lastRun}). The limit is ${MAX_SILENT_DAYS}.`
  return null
}

export const SITE_URLS = ["https://herbalbathsg.com/", "https://herbalbathsg.com/pay"]

/** One line saying what is wrong with a page's response, or null when it is up. */
export function siteProblem(url, { status, vercelError, error } = {}) {
  if (status === 200) return null
  const code = vercelError ? ` (${vercelError})` : ""
  if (status === 451 || vercelError === "DEPLOYMENT_DISABLED") {
    return `${url} returns HTTP ${status}${code}: Vercel has disabled the project, so customers cannot open the shop or pay. Open the Vercel dashboard and Vercel's emails for the reason.`
  }
  if (status === undefined) return `${url} could not be reached${error ? ` (${error})` : ""}.`
  return `${url} returns HTTP ${status}${code}.`
}

/** Fetches each page, once more after a pause if the first try fails, and returns the problems found. */
export async function probeSite(urls = SITE_URLS, { fetchImpl = fetch, retryMs = 15_000 } = {}) {
  const problems = []
  for (const url of urls) {
    let seen = {}
    for (let attempt = 0; attempt < 2; attempt++) {
      try {
        const res = await fetchImpl(url, { redirect: "follow", signal: AbortSignal.timeout(20_000) })
        seen = { status: res.status, vercelError: res.headers.get("x-vercel-error") ?? undefined }
      } catch (error) {
        seen = { error: error?.name ?? "error" }
      }
      if (seen.status === 200) break
      if (attempt === 0 && retryMs) await new Promise((r) => setTimeout(r, retryMs))
    }
    const problem = siteProblem(url, seen)
    if (problem) problems.push(problem)
  }
  return problems
}

if (import.meta.url === `file://${process.argv[1]}`) {
  let heartbeat = null
  try {
    heartbeat = JSON.parse(readFileSync(path.join(OPS, "status", "heartbeat.json"), "utf8"))
  } catch {
    // Reported below as "never checked in".
  }
  const problems = []
  const stale = heartbeatProblem(heartbeat)
  if (stale) problems.push(`${stale} Open the "HerbalBath operator" session in Claude, or the scheduled task list, and see why it stopped.`)
  if (process.argv.includes("--probe")) problems.push(...(await probeSite()))
  if (problems.length) {
    console.error(problems.join("\n"))
    process.exit(1)
  }
  console.log(`Operator last checked in ${heartbeat.lastRun} (${heartbeat.shift ?? "run"}).${process.argv.includes("--probe") ? " The shop answers 200." : ""}`)
}
