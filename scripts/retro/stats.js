// Draws the System Monitor window from GitHub's GraphQL API.
// Env: GITHUB_TOKEN (required), USERNAME, OUT_PATH. Exits non-zero on failure, leaving the last good SVG in place.
const { Svg, C } = require("./lib");
const LOGIN = process.env.USERNAME || "Param96";
const OUT = process.env.OUT_PATH || "assets/retro/stats.svg";
const TOKEN = process.env.GITHUB_TOKEN;

async function gql(query, variables) {
  const res = await fetch("https://api.github.com/graphql", { method: "POST", headers: { Authorization: `Bearer ${TOKEN}`, "User-Agent": "retro-profile" }, body: JSON.stringify({ query, variables }) });
  const json = await res.json();
  if (!res.ok || json.errors) throw new Error(`GitHub API ${res.status}: ${JSON.stringify(json.errors || json)}`);
  return json.data.user;
}

// days: [{date, count}] in ascending order. Today may still be empty without ending the streak.
function streaks(days) {
  let longest = 0, run = 0;
  for (const d of days) { run = d.count ? run + 1 : 0; longest = Math.max(longest, run); }
  let i = days.length - 1, current = 0;
  if (i >= 0 && !days[i].count) i--;
  while (i >= 0 && days[i].count) { current++; i--; }
  return { current, longest };
}

function topLanguages(repos, n = 5) {
  const sum = {};
  for (const r of repos) for (const e of r.languages.edges) sum[e.node.name] = (sum[e.node.name] || 0) + e.size;
  const total = Object.values(sum).reduce((a, b) => a + b, 0) || 1;
  return Object.entries(sum).sort((a, b) => b[1] - a[1]).slice(0, n).map(([name, size]) => ({ name, pct: (size / total) * 100 }));
}

async function load() {
  const u = await gql(`query($l:String!){user(login:$l){createdAt pullRequests{totalCount}
    repositories(first:100,ownerAffiliations:OWNER,isFork:false,privacy:PUBLIC){nodes{stargazerCount languages(first:20,orderBy:{field:SIZE,direction:DESC}){edges{size node{name}}}}}
    contributionsCollection{totalCommitContributions contributionCalendar{totalContributions weeks{contributionDays{date contributionCount weekday}}}}}}`, { l: LOGIN });
  const now = new Date(), first = new Date(u.createdAt).getUTCFullYear(), years = [];
  for (let y = first; y <= now.getUTCFullYear(); y++) years.push(y);
  const today = now.toISOString().slice(0, 10);
  const cal = await Promise.all(years.map((y) => gql(`query($l:String!,$f:DateTime!,$t:DateTime!){user(login:$l){contributionsCollection(from:$f,to:$t){contributionCalendar{weeks{contributionDays{date contributionCount}}}}}}`,
    { l: LOGIN, f: `${y}-01-01T00:00:00Z`, t: `${y}-12-31T23:59:59Z` })));
  const days = cal.flatMap((c) => c.contributionsCollection.contributionCalendar.weeks.flatMap((w) => w.contributionDays))
    .map((d) => ({ date: d.date, count: d.contributionCount })).filter((d) => d.date <= today).sort((a, b) => a.date.localeCompare(b.date));
  const cc = u.contributionsCollection;
  return { year: cc.contributionCalendar.totalContributions, commits: cc.totalCommitContributions, prs: u.pullRequests.totalCount, stars: u.repositories.nodes.reduce((n, r) => n + r.stargazerCount, 0),
    ...streaks(days), langs: topLanguages(u.repositories.nodes), weeks: cc.contributionCalendar.weeks, today };
}

function draw(d) {
  const fmt = (n) => n.toLocaleString("en-US");
  const s = new Svg(840, 530, `GitHub statistics: ${fmt(d.year)} contributions in the last year, ${d.current} day current streak, ${d.longest} day longest streak. Top languages: ${d.langs.map((l) => `${l.name} ${l.pct.toFixed(1)}%`).join(", ")}.`);
  const b = s.window(0, 0, 840, 530, "System Monitor - github.com/" + LOGIN);
  [[fmt(d.year), "contributions, 1 yr", C.green], [fmt(d.commits), "commits, 1 yr", C.cyan], [fmt(d.prs), "pull requests", C.magenta], [fmt(d.stars), "stars earned", C.amber]]
    .forEach(([n, l, c], i) => { const x = 28 + i * 200; s.text(n, x, 80, 26, c, { font: "p" }).text(l, x, 106, 20, C.dim); });
  s.rect(22, 124, 796, 1, C.line);
  s.text("CONTRIBUTION STREAK", 28, 154, 21, C.text);
  [["Current", d.current, C.green], ["Longest", d.longest, C.amber]].forEach(([l, n, c], i) => {
    const y = 196 + i * 58;
    s.text(l, 28, y, 22, C.dim).text(`${n} ${n === 1 ? "day" : "days"}`, 330, y, 24, c, { anchor: "end" });
    const cells = 25, on = d.longest ? Math.max(n ? 1 : 0, Math.round((n / d.longest) * cells)) : 0;
    for (let k = 0; k < cells; k++) s.rect(28 + k * 12.2, y + 9, 10, 14, k < on ? c : C.line);
  });
  s.rect(362, 140, 1, 150, C.line).text("TOP LANGUAGES", 392, 154, 21, C.text);
  const cs = [C.cyan, C.green, C.magenta, C.amber, C.dim];
  d.langs.forEach((l, i) => {
    const y = 184 + i * 26, cells = 24, on = Math.max(1, Math.round((l.pct / 100) * cells));
    s.text(l.name, 392, y, 22, C.text).text(`${l.pct.toFixed(1)}%`, 812, y, 22, cs[i], { anchor: "end" });
    for (let k = 0; k < cells; k++) s.rect(500 + k * 10.2, y - 13, 8, 14, k < on ? cs[i] : C.line);
  });
  s.rect(22, 306, 796, 1, C.line).text("CONTRIBUTION GRAPH", 28, 336, 21, C.text);
  const max = Math.max(1, ...d.weeks.flatMap((w) => w.contributionDays.map((x) => x.contributionCount)));
  // log scale, so one very busy day does not flatten the rest of the year
  const ramp = ["#14202b", "#0d4a30", "#14804c", "#22c06c", C.green], level = (n) => (n ? Math.min(4, 1 + Math.floor((Math.log(n + 1) / Math.log(max + 1)) * 3.999)) : 0);
  const step = 784 / d.weeks.length;
  let last = "", lastX = -99;
  d.weeks.forEach((w, i) => {
    const x = 28 + i * step, m = new Date(w.contributionDays[0].date + "T00:00Z").toLocaleString("en-US", { month: "short", timeZone: "UTC" });
    if (m !== last) { if (x - lastX > 36 && x < 780) { s.text(m, x, 362, 18, C.dim); lastX = x; } last = m; }
    w.contributionDays.forEach((day) => s.rect(+x.toFixed(1), 370 + day.weekday * 15, 12, 12, ramp[level(day.contributionCount)]));
  });
  s.text(`Updated ${d.today}`, 28, 502, 19, C.dim).text("Less", 672, 502, 19, C.dim).text("More", 812, 502, 19, C.dim, { anchor: "end" });
  ramp.forEach((c, i) => s.rect(706 + i * 14, 490, 12, 12, c));
  s.scanlines(b.x + 2, b.y + 2, b.w - 4, b.h - 4);
  s.save(OUT);
}

module.exports = { streaks, topLanguages };
if (require.main === module) {
  if (!TOKEN) { console.error("GITHUB_TOKEN is required"); process.exit(1); }
  load().then(draw).catch((e) => { console.error(e.message); process.exit(1); });
}
