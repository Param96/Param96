// Shared drawing helpers for the retro profile SVGs. No dependencies.
// Text is drawn as vector outlines (VT323 and Press Start 2P, both SIL OFL),
// so it renders the same everywhere without loading a font.
const fs = require("fs");
const path = require("path");
const FONTS = JSON.parse(fs.readFileSync(path.join(__dirname, "glyphs.json"), "utf8"));

const C = {
  ink: "#070b10", panel: "#0c131b", line: "#1d2b38", dim: "#7f97a8", text: "#d7e6ee",
  green: "#39ff88", amber: "#ffb52e", cyan: "#45e3ff", magenta: "#ff5fd2",
  gray: "#c3c3c3", light: "#ffffff", shade: "#808080", dark: "#202020", teal: "#0a5c5c",
};
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

class Svg {
  constructor(w, h, title) { Object.assign(this, { w, h, title, used: new Set(), body: [], css: "", defs: "" }); }
  add(...s) { this.body.push(...s); return this; }
  rect(x, y, w, h, fill, extra = "") { return this.add(`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" ${extra}/>`); }
  width(str, size, font = "v") { return [...str].length * size * FONTS[font].adv / FONTS[font].upm; }
  // y is the baseline. font: "v" = VT323, "p" = Press Start 2P. anchor: start | middle | end
  text(str, x, y, size, fill, { font = "v", anchor = "start", cls = "", delay } = {}) {
    const f = FONTS[font], k = size / f.upm, w = this.width(str, size, font);
    const x0 = anchor === "middle" ? x - w / 2 : anchor === "end" ? x - w : x;
    const uses = [...str].map((ch, i) => {
      if (f.glyphs[ch] === undefined) throw new Error(`No glyph for "${ch}" in "${str}"`);
      if (ch === " ") return "";
      const id = font + ch.codePointAt(0);
      this.used.add(font + ch);
      return `<use href="#${id}" x="${i * f.adv}"/>`;
    }).join("");
    const g = `<g transform="translate(${+x0.toFixed(2)} ${y}) scale(${+k.toFixed(5)} ${-k.toFixed(5)})" fill="${fill}">${uses}</g>`;
    const style = delay === undefined ? "" : ` style="animation-delay:${delay}s"`;
    return this.add(cls ? `<g class="${cls}"${style}>${g}</g>` : g);
  }
  wrap(str, x, y, size, fill, maxW, lh) {
    let line = "";
    for (const word of str.split(" ")) {
      const next = line ? `${line} ${word}` : word;
      if (line && this.width(next, size) > maxW) { this.text(line, x, y, size, fill); y += lh; line = word; } else line = next;
    }
    this.text(line, x, y, size, fill);
    return y + lh;
  }
  bevel(x, y, w, h, fill = C.gray, inset = false) {
    const [a, b] = inset ? [C.shade, C.light] : [C.light, C.dark];
    this.rect(x, y, w, h, fill);
    return this.add(`<path d="M${x} ${y + h}V${y}H${x + w}v2H${x + 2}V${y + h}z" fill="${a}"/><path d="M${x + w} ${y}V${y + h}H${x}v-2H${x + w - 2}V${y}z" fill="${b}"/>`);
  }
  // Windows-95 style window; returns the inner content box.
  window(x, y, w, h, title, { fill = C.panel, menu, bar = "url(#title)" } = {}) {
    this.bevel(x, y, w, h);
    this.rect(x + 4, y + 4, w - 8, 26, bar);
    this.text(title, x + 12, y + 23, 20, C.light);
    ["min", "max", "x"].forEach((b, i) => {
      const bx = x + w - 74 + i * 22 + (i === 2 ? 2 : 0), by = y + 8;
      this.bevel(bx, by, 20, 18);
      this.add({ min: `<path d="M${bx + 5} ${by + 12}h7v2h-7z"/>`, max: `<path d="M${bx + 4} ${by + 3}h11v11h-11zm1 3v7h9v-7z" fill-rule="evenodd"/>`,
        x: `<path d="M${bx + 5} ${by + 4}l9 9m0-9l-9 9" stroke="#000" stroke-width="2"/>` }[b]);
    });
    let top = y + 34;
    if (menu) { this.text(menu, x + 12, y + 47, 19, "#111"); top += 20; }
    const box = { x: x + 6, y: top, w: w - 12, h: h - (top - y) - 6 };
    this.bevel(box.x, box.y, box.w, box.h, fill, true);
    return box;
  }
  scanlines(x, y, w, h) { return this.rect(x, y, w, h, "url(#scan)", 'pointer-events="none"'); }
  // rows of characters; each non-space maps to a colour in pal
  pixels(rows, x, y, s, pal) {
    rows.forEach((r, j) => [...r].forEach((c, i) => { if (pal[c]) this.rect(x + i * s, y + j * s, s, s, pal[c], 'shape-rendering="crispEdges"'); }));
    return this;
  }
  toString() {
    const glyphs = [...this.used].sort().map((k) => `<path id="${k[0]}${k.slice(1).codePointAt(0)}" d="${FONTS[k[0]].glyphs[k.slice(1)]}"/>`).join("");
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${this.w}" height="${this.h}" viewBox="0 0 ${this.w} ${this.h}" role="img" aria-label="${esc(this.title)}">
<title>${esc(this.title)}</title>
<defs><linearGradient id="title"><stop stop-color="#000080"/><stop offset="1" stop-color="#1084d0"/></linearGradient>
<pattern id="scan" width="4" height="4" patternUnits="userSpaceOnUse"><rect width="4" height="1.5" fill="#000" opacity=".22"/></pattern>${this.defs}${glyphs}</defs>
<style>@keyframes on{to{opacity:1}}@keyframes blink{50%{opacity:0}}.on{opacity:0;animation:on .01s linear forwards}.blink{animation:blink 1.1s steps(1) infinite}${this.css}
@media (prefers-reduced-motion:reduce){*{animation:none!important}.on{opacity:1}}</style>
${this.body.join("\n")}
</svg>\n`;
  }
  save(file) { fs.mkdirSync(path.dirname(file), { recursive: true }); fs.writeFileSync(file, this.toString()); console.log(`${file} ${(fs.statSync(file).size / 1024).toFixed(1)}KB`); }
}
module.exports = { Svg, C };
