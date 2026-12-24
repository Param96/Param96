// Builds the static retro artwork. Run: node scripts/retro/build.js
const path = require("path");
const { Svg, C } = require("./lib");
const OUT = path.join(__dirname, "../../assets/retro");
const save = (s, n) => s.save(path.join(OUT, n));

const BLOCK = {
  P: ["####.", "#...#", "#...#", "####.", "#....", "#....", "#...."], A: [".###.", "#...#", "#...#", "#####", "#...#", "#...#", "#...#"],
  R: ["####.", "#...#", "#...#", "####.", "#.#..", "#..#.", "#...#"], M: ["#...#", "##.##", "#.#.#", "#.#.#", "#...#", "#...#", "#...#"],
  T: ["#####", "..#..", "..#..", "..#..", "..#..", "..#..", "..#.."], E: ["#####", "#....", "#....", "####.", "#....", "#....", "#####"],
  L: ["#....", "#....", "#....", "#....", "#....", "#....", "#####"], " ": Array(7).fill("..."),
};

function boot() {
  const s = new Svg(840, 500, "Welcome to Param's Digital Space. Loading 100 percent. Status: online. Current task: building something cool.");
  s.defs = `<linearGradient id="case" x2="0" y2="1"><stop stop-color="#ddd5bd"/><stop offset="1" stop-color="#a89f86"/></linearGradient>
<radialGradient id="glow"><stop stop-color="#10261f"/><stop offset="1" stop-color="#050908"/></radialGradient>
<linearGradient id="neon" x2="0" y2="1"><stop stop-color="${C.cyan}"/><stop offset=".5" stop-color="${C.magenta}"/><stop offset="1" stop-color="${C.amber}"/></linearGradient>
<clipPath id="crt"><rect x="36" y="32" width="768" height="410" rx="22"/></clipPath>`;
  s.css = "@keyframes sweep{from{transform:translateY(-90px)}to{transform:translateY(460px)}}.sweep{animation:sweep 7s linear infinite}";
  s.rect(0, 0, 840, 500, "url(#case)", 'rx="20"').rect(20, 16, 800, 442, "#5b5546", 'rx="28"').rect(30, 26, 780, 422, "#15140f", 'rx="26"');
  s.add('<g clip-path="url(#crt)">').rect(36, 32, 768, 410, "url(#glow)");
  const L = [["PARAM-BIOS v98.0   (C) The Information Superhighway", C.dim], ["Memory test ........... 640K OK (ought to be enough)", C.green],
    ["Detecting human ....... FOUND in Mumbai, India", C.green], ["Loading curiosity.sys . OK", C.green]];
  L.forEach(([t, c], i) => s.text(t, 66, 70 + i * 23, 23, c, { cls: "on", delay: 0.2 + i * 0.35 }));
  // Block banner: magenta drop shadow, then neon face
  const px = 10, name = "PARAM PATEL", cols = [...name].reduce((n, c) => n + BLOCK[c][0].length + 1, -1);
  let x = (840 - cols * px) / 2, shadow = "", face = "";
  for (const ch of name) {
    BLOCK[ch].forEach((r, j) => [...r].forEach((c, i) => {
      if (c !== "#") return;
      const X = x + i * px, Y = 172 + j * px;
      shadow += `M${X + 5} ${Y + 5}h${px}v${px}h-${px}z`; face += `M${X} ${Y}h${px - 1}v${px - 1}h-${px - 1}z`;
    }));
    x += (BLOCK[ch][0].length + 1) * px;
  }
  s.add(`<g class="on" style="animation-delay:1.7s"><path d="${shadow}" fill="#3a1450"/><path d="${face}" fill="url(#neon)"/></g>`);
  s.text("WELCOME TO PARAM'S DIGITAL SPACE", 420, 290, 20, C.amber, { font: "p", anchor: "middle", cls: "on", delay: 2.1 });
  s.text("LOADING", 100, 343, 26, C.cyan, { cls: "on", delay: 2.3 });
  s.add(`<rect x="188" y="321" width="488" height="28" fill="none" stroke="${C.cyan}" stroke-width="2" class="on" style="animation-delay:2.3s"/>`);
  for (let i = 0; i < 24; i++) s.add(`<rect x="${193 + i * 20}" y="326" width="17" height="18" fill="${C.cyan}" class="on" style="animation-delay:${(2.5 + i * 0.07).toFixed(2)}s"/>`);
  s.text("100%", 692, 343, 26, C.cyan, { cls: "on", delay: 4.2 });
  s.add(`<g class="on" style="animation-delay:4.4s"><rect x="100" y="381" width="12" height="12" fill="${C.green}" class="blink"/></g>`);
  s.text("STATUS: ONLINE", 122, 395, 26, C.green, { cls: "on", delay: 4.4 });
  s.text("TASK: BUILDING SOMETHING COOL", 356, 395, 26, C.magenta, { cls: "on", delay: 4.7 });
  s.add(`<g class="on" style="animation-delay:4.7s"><rect x="664" y="378" width="12" height="19" fill="${C.magenta}" class="blink"/></g>`);
  s.scanlines(36, 32, 768, 410).add('<rect x="36" y="0" width="768" height="80" fill="#9fffd0" opacity=".035" class="sweep"/>', "</g>");
  s.text("PARAMTRON 98", 420, 484, 12, "#5b5546", { font: "p", anchor: "middle" });
  s.add(`<circle cx="786" cy="479" r="6" fill="${C.green}"/><circle cx="786" cy="479" r="10" fill="${C.green}" opacity=".25"/>`);
  for (let i = 0; i < 6; i++) s.rect(44 + i * 12, 472, 5, 14, "#877f69");
  save(s, "boot.svg");
}

function ticker() {
  const msg = "*** WELCOME, TRAVELER *** YOU HAVE REACHED A QUIET CORNER OF THE INFORMATION SUPERHIGHWAY *** BEST VIEWED AT 800x600 *** NO COOKIES, ONLY COFFEE *** PLEASE REWIND BEFORE LEAVING ";
  const s = new Svg(840, 34, "Scrolling ticker: Welcome, traveler. You have reached a quiet corner of the information superhighway. Best viewed at 800 by 600.");
  const w = s.width(msg, 23);
  s.css = `@keyframes tick{to{transform:translateX(-${w}px)}}.tick{animation:tick 38s linear infinite}`;
  s.rect(0, 0, 840, 34, C.ink).add('<g class="tick">').text(msg + msg, 10, 24, 23, C.amber).add("</g>");
  s.rect(0, 0, 840, 2, C.line).rect(0, 32, 840, 2, C.line);
  save(s, "ticker.svg");
}

function heading(file, label, color) {
  const s = new Svg(840, 52, label);
  s.rect(0, 0, 840, 52, C.ink).rect(16, 14, 16, 16, color).rect(22, 8, 16, 16, "none", `stroke="${color}" stroke-width="2"`);
  s.text(label.toUpperCase(), 52, 30, 18, color, { font: "p" });
  const cs = [C.green, C.cyan, C.magenta, C.amber];
  for (let i = 0; i < 84; i++) s.rect(i * 10, 44, 8, 4, cs[Math.floor(i / 21)]);
  save(s, file);
}

function about() {
  const s = new Svg(500, 480, "About me: I'm Param, a computer science engineering student in Mumbai and an AI/ML research intern. Philosophy: building technology that makes a difference.");
  const b = s.window(0, 0, 500, 480, "ABOUT_ME.TXT - Notepad", { menu: "File  Edit  Search  Help" }), x = b.x + 16, w = b.w - 30;
  let y = b.y + 30;
  const cmd = (t) => { s.text("C:\\>", x, y, 23, C.green).text(t, x + 46, y, 23, C.amber); y += 26; };
  cmd("whoami");
  y = s.wrap("I'm Param. I study computer science engineering in Mumbai, work as an AI/ML research intern, and spend the rest of my time turning ideas into software.", x, y, 23, C.text, w, 24) + 12;
  cmd("type interests.txt");
  y = s.wrap("AI, machine learning, AI agents, software engineering and entrepreneurship.", x, y, 23, C.text, w, 24) + 12;
  cmd("type exploring.txt");
  y = s.wrap("Agents that work together, and models that check facts before people rely on them.", x, y, 23, C.text, w, 24) + 12;
  cmd("type philosophy.txt");
  s.wrap("Building technology that makes a difference.", x, y, 23, C.cyan, w, 24);
  s.rect(x + s.width("Building technology that makes a difference.", 23) + 6, y - 15, 10, 18, C.cyan, 'class="blink"');
  s.scanlines(b.x + 2, b.y + 2, b.w - 4, b.h - 4);
  save(s, "about.svg");
}

function now() {
  const s = new Svg(840, 290, "Currently working on: AI/ML research, AI-powered applications, intelligent automation and AI agents, and open-source projects. All running.");
  s.css = "@keyframes run{from{transform:translateX(-40px)}to{transform:translateX(104px)}}.run{animation:run 2.4s steps(12) infinite}";
  s.defs = '<clipPath id="bar"><rect width="104" height="14"/></clipPath>';
  const b = s.window(0, 0, 840, 290, "Task Manager - 4 processes running");
  s.rect(b.x + 2, b.y + 2, b.w - 4, 30, C.line);
  [["Process", 22], ["What it is doing", 214], ["Status", 680]].forEach(([t, x]) => s.text(t, x, b.y + 23, 21, C.dim));
  [["research.exe", "AI/ML research", "Using models to verify and audit messy data", C.green], ["apps.exe", "AI-powered applications", "Sanvaya AI, Himdrishti, Deepfake Detection", C.cyan],
    ["agents.exe", "Automation and AI agents", "Jarvis, a multi-agent assistant", C.magenta], ["opensource.exe", "Open-source projects", "daily-bot, Jarvis, learning-agent", C.amber]]
    .forEach(([p, t, d, c], i) => {
      const y = b.y + 60 + i * 51;
      s.text(p, 22, y, 23, c).text(t, 214, y, 23, C.text).text(d, 214, y + 20, 20, C.dim).text("RUNNING", 680, y, 21, c);
      s.add(`<g transform="translate(680 ${y + 6})"><rect width="104" height="14" fill="${C.line}"/><g clip-path="url(#bar)"><rect width="40" height="14" fill="${c}" class="run" style="animation-delay:-${i * 0.6}s"/></g></g>`);
      if (i) s.rect(b.x + 10, y - 23, b.w - 20, 1, C.line);
    });
  s.scanlines(b.x + 2, b.y + 2, b.w - 4, b.h - 4);
  save(s, "now.svg");
}

// 16-column pixel icons for the project cards
const ART = {
  graph: ["......cccc......", "......cwwc......", "......cwwc......", "......cccc......", ".......ll.......", "...llllllllll...", "...l...ll...l...", ".gggg.mmmm.aaaa.", ".gwwg.mwwm.awwa.", ".gwwg.mwwm.awwa.", ".gggg.mmmm.aaaa.", "...l...ll.......", "...llllll.......", "......cccc......", "......cccc......"],
  iceberg: [".......w........", "......www...r...", "......wwwi.rrr..", ".....wwwwi..r...", "....wwwwwii.....", "...wwwwwwiii....", "..wwwwwwwwiii...", "bbbbbbbbbbbbbbbb", ".niiiiiiiiiiiin.", "..niiiiiiiiiin..", "...niiiiiiiin...", "....niiiiiin....", ".....niiiin.....", "......niin......", ".......nn......."],
  face: ["gg............gg", "g..ssss.mmmm...g", "..sssssm.mmmm...", ".ssssssmmm.mmm..", ".sskkssmmkkmmm..", ".sskkssm.kkmmm..", ".ssssssmmmm.mm..", "gggggggggggggggg", ".sssssk.mmmmmm..", ".ssssssmmmmm.m..", ".ssskkkkkkkmmm..", "..sssssmm.mmm...", "...ssssmmmmm....", "g...sss.mmm....g", "gg............gg"],
  reactor: [".....aaaaaa.....", "...aa......aa...", "..a..cccccc..a..", ".a.cc..ww..cc.a.", ".a.c..wwww..c.a.", "a.c..w....w..c.a", "a.c.ww.ww.ww.c.a", "a.c.ww.ww.ww.c.a", "a.c..w....w..c.a", ".a.c..wwww..c.a.", ".a.cc..ww..cc.a.", "..a..cccccc..a..", "...aa......aa...", ".....aaaaaa....."],
  audit: ["wwwwwwwwww......", "wllllllllww.....", "wwwwwwwwwwww....", "wgwlllllllww....", "wwwwwwwwwwww....", "wgwllllaaaa.....", "wwwwwwa....a....", "wrwllacccccca...", "wwwwwaccwwcca...", "wgwllacccccca...", "wwwwwwacccca....", "wllllllaaaaaa...", "wwwwwwwwwwwaaa..", "............aaa.", ".............aa."],
};
const ART_PAL = { c: C.cyan, w: "#ffffff", l: "#6f8798", g: C.green, m: C.magenta, a: C.amber, i: "#8fdcf5", b: "#1c6fd6", n: "#2f86b8", r: "#ff5a4d", s: "#f0c49a", k: "#1b1b1b" };
const STATUS = { ACTIVE: C.green, "IN DEVELOPMENT": C.amber, COMPLETED: C.cyan };

function project({ file, win, bar, name, icon, color, status, note, desc, tech, open, wide }) {
  const W = wide ? 824 : 410, H = wide ? 330 : 376, size = wide ? 24 : 22;
  const s = new Svg(W, H, `${name.join(" ")}. Status: ${status}. ${desc} Built with ${tech.join(", ")}.`);
  s.defs = `<linearGradient id="bar"><stop stop-color="${bar[0]}"/><stop offset="1" stop-color="${bar[1]}"/></linearGradient>`;
  const b = s.window(0, 0, W, H, win, { bar: "url(#bar)" }), x = b.x + 14, right = b.x + b.w - 14;
  s.rect(x, b.y + 14, 72, 72, C.ink).add(`<rect x="${x + 0.5}" y="${b.y + 14.5}" width="71" height="71" fill="none" stroke="${color}"/>`);
  s.pixels(ART[icon], x + 4, b.y + 14 + (72 - ART[icon].length * 4) / 2, 4, ART_PAL);
  const tx = x + 86, big = wide ? 18 : name.length > 1 ? 14 : 18;
  name.forEach((l, i) => s.text(l, tx, b.y + 36 + i * 21, big, color, { font: "p" }));
  const sy = b.y + (name.length > 1 ? 80 : 68), sc = STATUS[status];
  s.rect(tx, sy - 11, 10, 10, sc, status === "ACTIVE" ? 'class="blink"' : "").text(status, tx + 18, sy, 21, sc);
  s.wrap(desc, x, b.y + 114, size, C.text, right - x, size);
  let cx = x, cy = b.y + (wide ? 182 : 230);
  for (const t of tech) {
    const w = s.width(t, 19) + 14;
    if (cx + w > right) { cx = x; cy += 27; }
    s.add(`<rect x="${cx + 0.5}" y="${cy + 0.5}" width="${w}" height="21" fill="${C.ink}" stroke="${color}"/>`).text(t, cx + 7, cy + 16, 19, color);
    cx += w + 7;
  }
  const by = b.y + b.h - 40;
  if (open) s.bevel(x, by, 150, 28).text("Open repo", x + 75, by + 20, 21, "#000", { anchor: "middle" });
  s.text(note, open ? x + 164 : x, by + 20, 20, C.dim);
  s.scanlines(b.x + 2, b.y + 2, b.w - 4, by - b.y - 8);
  save(s, file);
}

const ICONS = {
  web: ["....bbbbbb....", "..bbggbbbbbb..", ".bbgggggbbbgb.", ".bggggggbbggb.", "bbggggggbbgggb", "bbbggggbbbbggb", "bbbbggbbbbbbbb", "bbbbgggbbbbbbb", "bbbbggggbbbgbb", ".bbbggggbbggb.", ".bbbbggbbbbbb.", "..bbbgbbbbbb..", "....bbbbbb...."],
  linkedin: ["bbbbbbbbbbbbbb", "bbbbbbbbbbbbbb", "bbwwbbbbbbbbbb", "bbwwbbbbbbbbbb", "bbbbbbbbbbbbbb", "bbwwbwwbwwwbbb", "bbwwbwwwwwwwbb", "bbwwbwwwbbwwbb", "bbwwbwwbbbwwbb", "bbwwbwwbbbwwbb", "bbwwbwwbbbwwbb", "bbbbbbbbbbbbbb", "bbbbbbbbbbbbbb"],
  tv: ["...k......k...", "....k....k....", ".....k..k.....", "kkkkkkkkkkkkkk", "krrrrrrrrrrrrk", "krrrrwrrrrrrrk", "krrrrwwwrrrrrk", "krrrrwwwwwrrrk", "krrrrwwwrrrrrk", "krrrrwrrrrrrrk", "krrrrrrrrrrrrk", "kkkkkkkkkkkkkk", "..kk......kk.."],
  floppy: ["mmmmmmmmmmmmm.", "mmwwwwwwwkkmmm", "mmwwwwwwwkkmmm", "mmwwwwwwwkkmmm", "mmwwwwwwwwwmmm", "mmmmmmmmmmmmmm", "mmmmmmmmmmmmmm", "mmwwwwwwwwwwmm", "mmwkkkkkkkkwmm", "mmwwwwwwwwwwmm", "mmwkkkkkkkkwmm", "mmwwwwwwwwwwmm", "mmmmmmmmmmmmmm"],
};
function connect(file, icon, title, sub) {
  const s = new Svg(200, 150, `${title}: ${sub}`);
  s.rect(0, 0, 200, 150, C.teal);
  s.pixels(ICONS[icon], 65, 16, 5, { b: "#1c6fd6", g: "#4fd47a", w: "#ffffff", r: "#d3242c", k: "#d9d9d9", m: "#7a4fd8" });
  s.rect(100 - s.width(title, 24) / 2 - 6, 90, s.width(title, 24) + 12, 25, "#000080").text(title, 100, 109, 24, C.light, { anchor: "middle" });
  s.text(sub, 100, 136, 19, "#d5f3f0", { anchor: "middle" });
  save(s, file);
}

function footer() {
  const s = new Svg(840, 270, "System message: PARAM.EXE has performed a perfectly legal operation and will keep running. Made with coffee and curiosity.");
  s.rect(0, 0, 840, 270, C.teal);
  const b = s.window(150, 18, 540, 190, "System Message", { fill: C.gray });
  s.add('<circle cx="200" cy="100" r="22" fill="#fff" stroke="#000080" stroke-width="3"/>').text("i", 200, 111, 36, "#000080", { anchor: "middle" });
  s.text("PARAM.EXE has performed a perfectly legal", 240, 86, 23, "#111").text("operation and will keep running.", 240, 110, 23, "#111");
  s.text("Unsaved ideas will be turned into projects.", 240, 138, 21, "#444");
  s.bevel(375, 160, 90, 30).text("OK", 420, 181, 23, "#000", { anchor: "middle" });
  s.bevel(0, 230, 840, 40).bevel(6, 236, 92, 28);
  [["#e0402f", 14, 242], ["#3aa845", 23, 242], ["#2a62d8", 14, 251], ["#f0b21d", 23, 251]].forEach(([c, x, y]) => s.rect(x, y, 8, 8, c));
  s.text("Start", 40, 257, 23, "#000");
  s.text("Made with", 306, 257, 23, "#000");
  s.pixels([".s.s....", "s.s.....", "........", "kkkkkkk.", "kccccckk", "kccccck.k", "kccccckk", "kkkkkkk.", ".kkkkk.."], 398, 239, 2.5, { k: "#111", c: "#7a4a24", s: "#777" });
  s.text("and curiosity", 428, 257, 23, "#000");
  s.bevel(738, 236, 96, 28, C.gray, true).text("11:59 PM", 786, 256, 21, "#000", { anchor: "middle" });
  save(s, "footer.svg");
}

boot(); ticker(); about(); now(); footer();
[["h-about.svg", "About me", C.green], ["h-now.svg", "Currently working on", C.cyan], ["h-projects.svg", "Featured projects", C.magenta],
  ["h-stack.svg", "Tech stack", C.amber], ["h-stats.svg", "GitHub statistics", C.green], ["h-connect.svg", "Let's connect", C.cyan]].forEach((a) => heading(...a));
[
  { file: "p-sanvaya.svg", win: "SANVAYA.EXE", bar: ["#04506b", "#1aa3c4"], name: ["SANVAYA AI"], icon: "graph", color: C.cyan, status: "IN DEVELOPMENT", note: "Private repo for now.",
    desc: "A developer intelligence platform being built to import GitHub repositories, explain the code and draw its architecture.", tech: ["Next.js", "TypeScript", "Java", "Spring Boot", "Supabase"] },
  { file: "p-himdrishti.svg", win: "HIMDRISHTI.EXE", bar: ["#0b3f8a", "#3f9be0"], name: ["HIMDRISHTI"], icon: "iceberg", color: "#8fdcf5", status: "IN DEVELOPMENT", note: "Private repo for now.",
    desc: "Finds icebergs in Sentinel-1 radar images with a U-Net or CFAR detector, tracks them with Kalman filters, then plots a lower-risk ship route with A*.", tech: ["Python", "PyTorch", "OpenCV", "XGBoost", "FastAPI", "Leaflet"] },
  { file: "p-deepfake.svg", win: "DEEPFAKE.EXE", bar: ["#5c0f55", "#d04ab0"], name: ["DEEPFAKE DETECTION", "SYSTEM"], icon: "face", color: C.magenta, status: "ACTIVE", note: "Team project", open: true,
    desc: "Checks speech, images and video for signs of manipulation, shows the evidence it sampled and exports a PDF report.", tech: ["PyTorch", "EfficientNet-B4", "OpenCV", "ONNX Runtime", "FastAPI", "React"] },
  { file: "p-jarvis.svg", win: "JARVIS.EXE", bar: ["#7a3a00", "#e08a1a"], name: ["JARVIS"], icon: "reactor", color: C.amber, status: "IN DEVELOPMENT", note: "", open: true,
    desc: "A personal assistant inspired by Iron Man's. Its agents chat by text or voice, search the web, run commands with permission and index code.", tech: ["Python", "FastAPI", "Whisper", "Ollama", "pgvector", "Next.js"] },
  { file: "p-audit.svg", win: "AUDITOR.EXE", bar: ["#0b5a2c", "#2fae62"], name: ["EDUCATIONAL DATA INTEGRITY", "AUDITING SYSTEM"], icon: "audit", color: C.green, status: "IN DEVELOPMENT", note: "", open: true, wide: true,
    desc: "Automates the auditing of educational datasets. It scrapes course pages, compares them with each record using semantic embeddings and an XGBoost classifier, and asks a local LLM about uncertain matches.",
    tech: ["Python", "Sentence Transformers", "XGBoost", "Ollama / LLMs", "Playwright", "PostgreSQL", "Redis", "Streamlit", "Qdrant (optional)"] },
].forEach(project);
connect("c-portfolio.svg", "web", "Portfolio", "parampatel.in"); connect("c-linkedin.svg", "linkedin", "LinkedIn", "in/paramp06");
connect("c-youtube.svg", "tv", "YouTube", "The Unfolding Mind"); connect("c-github.svg", "floppy", "GitHub", "@Param96");
