// Every 3 minutes: look for new comments on Senang Homes' last 7 days of Instagram/Threads posts and,
// when there are any, start the GitHub replies workflow (one ~30 s pass that answers them).
// This polls Meta from Cloudflare, never from GitHub Actions: a polling Actions job got the old repo
// blocked (2026-11-23). Real push webhooks need Meta App Review (Advanced Access); swap in when granted.
const IG = "https://graph.instagram.com/v23.0";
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
  "30 4 * * 4": () => ["hulk-senang-homes-carousel.yml"], // Thu 12:30 MYT tip carousel
};

async function dispatch(env, workflow) {
  const r = await fetch(`${WORKFLOWS}/${workflow}/dispatches`, {
    method: "POST",
    headers: {
      authorization: `Bearer ${env.GH_TOKEN}`,
      accept: "application/vnd.github+json",
      "user-agent": "senang-reply-trigger",
    },
    body: JSON.stringify({ ref: "main" }),
  });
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

// One token per comment state: "ig:<post>:<count>" and "th:<reply id>". A token we haven't seen = new comment.
// ponytail: an Instagram count also rises when the bot posts its own public reply, so each answered
// IG comment costs one extra no-op GitHub run; per-comment IG reads would avoid it at ~15 calls a tick.
async function tokens(env) {
  const out = recent(await get(`${IG}/me/media?fields=id,timestamp,comments_count&limit=30&access_token=${env.IG_TOKEN}`))
    .filter((p) => p.comments_count > 0)
    .map((p) => `ig:${p.id}:${p.comments_count}`);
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
      for (const wf of POSTING[event.cron]()) await dispatch(env, wf);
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
