import { WorkflowEntrypoint } from "cloudflare:workers";

// One instance per custom MYT slot. No credentials or video content in the trigger.
export class VideoSlot extends WorkflowEntrypoint {
  async run({ instanceId }, step) {
    const match = /^(\d{4}-\d{2}-\d{2})-([01]\d|2[0-3])([0-5]\d)$/.exec(instanceId);
    if (!match) throw new Error("Expected YYYY-MM-DD-HHMM in Malaysia time");
    const slot = match[1] + "T" + match[2] + ":" + match[3];
    const at = Date.parse(slot + ":00+08:00");
    if (!Number.isFinite(at) || new Date(at + 8 * 3600000).toISOString().slice(0, 16) !== slot)
      throw new Error("Invalid date");
    // Allow time for runner setup. post_video waits until the requested time.
    const start = await step.do("Check schedule", async () => Date.now());
    if (start < at - 120000) await step.sleepUntil("Prepare " + slot + " MYT", new Date(at - 120000));
    return step.do("Dispatch video slot", { retries: { limit: 0, delay: "1 second" } }, async () => {
      if (Date.now() < at - 120000 || Date.now() >= at + 900000) throw new Error("Outside slot");
      await dispatch(this.env, "hulk-senang-homes-videos.yml", 1, { video_slot: slot });
      return slot;
    });
  }
}

// Every 3 minutes: look for new replies on Senang Homes' last 7 days of Threads posts and,
// when there are any, start the GitHub replies workflow (one ~30 s pass that answers them).
// This polls Meta from Cloudflare, never from GitHub Actions: a polling Actions job got the old repo
// blocked (2026-11-23). Real push webhooks need Meta App Review (Advanced Access); swap in when granted.
const TH = "https://graph.threads.net/v1.0";
const WORKFLOWS = "https://api.github.com/repos/srithesigan98/Senang-Homes-Social-Media/actions/workflows";

// Timed posts (cron in UTC -> workflows). GitHub's own schedule ran these ~11 h late, so they have
// no GitHub cron any more; each workflow posts only what is due, so a manual extra run is harmless.
const POSTING = {
  "30 11 * * *": () => ["hulk-senang-homes-daily.yml"], // 19:30 MYT daily post
  "30 12 * * *": () => [
    "hulk-senang-homes-videos.yml", // 20:30 MYT, posts only when video_plan has a ready video due
    ...([0, 1, 3, 4, 6].includes(new Date().getUTCDay()) ? ["hulk-senang-homes-tiktok.yml"] : []),
  ],
  "30 4 * * THU,FRI": () => ["hulk-senang-homes-carousel.yml"], // Thu 12:30 MYT tip carousel, Fri 12:30 MYT deal promo (Cloudflare counts 1 = Sunday, so use names)
};

async function dispatch(env, workflow, tries = 3, inputs) {
  const r = await fetch(`${WORKFLOWS}/${workflow}/dispatches`, {
    method: "POST",
    headers: {
      authorization: `Bearer ${env.GH_TOKEN}`,
      accept: "application/vnd.github+json",
      "user-agent": "senang-reply-trigger",
    },
    body: JSON.stringify({ ref: "main", inputs }),
  });
  // Only a clear "busy" answer is retried: after a dropped connection the run may have started, and a
  // second daily run would post twice.
  if ((r.status === 429 || r.status >= 500) && tries > 1) {
    await new Promise((ok) => setTimeout(ok, 5000));
    return dispatch(env, workflow, tries - 1, inputs);
  }
  if (!r.ok) throw new Error(`GitHub dispatch ${workflow} -> ${r.status} ${await r.text()}`);
  console.log(`started ${workflow}`);
}

async function get(url) {
  const r = await fetch(url);
  if (!r.ok) throw new Error(`${url.split("?")[0]} -> ${r.status} ${(await r.text()).slice(0, 300)}`);
  return (await r.json()).data || [];
}

const recent = (posts) => {
  const since = Date.now() - 7 * 864e5;
  // Meta sends "+0000"; make it ISO so Date.parse is reliable.
  return posts.filter((p) => Date.parse(p.timestamp.replace(/([+-]\d\d)(\d\d)$/, "$1:$2")) > since);
};

// One token per Threads reply ("th:<reply id>"); a token we haven't seen = new comment. Instagram
// comments are answered by LinkDM (2026-12-10), so Instagram isn't checked here.
async function tokens(env) {
  const out = [];
  const threads = await get(`${TH}/me/threads?fields=id,timestamp&limit=30&access_token=${env.THREADS_TOKEN}`);
  for (const p of recent(threads)) {
    const replies = await get(`${TH}/${p.id}/replies?fields=id,username&access_token=${env.THREADS_TOKEN}`);
    for (const c of replies) if (c.username !== env.THREADS_USERNAME) out.push(`th:${c.id}`);
  }
  return out;
}

export default {
  async scheduled(event, env) {
    if (POSTING[event.cron]) {
      const errors = [];
      for (const wf of POSTING[event.cron]()) await dispatch(env, wf).catch((e) => errors.push(e));
      if (errors.length) throw new Error(errors.join("; ")); // only after every workflow had its try
      return;
    }
    const now = await tokens(env);
    const before = (await env.STATE.get("tokens")) ?? "";
    const seen = new Set(before.split(","));
    // New comment: one GitHub pass answers it. On failure the state isn't saved, so the next tick retries.
    if (now.some((t) => !seen.has(t))) await dispatch(env, "hulk-senang-homes-replies.yml");
    if (now.join(",") !== before) await env.STATE.put("tokens", now.join(","));
  },
};
