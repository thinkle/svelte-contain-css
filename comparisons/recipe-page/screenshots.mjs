// Screenshots each built page at desktop and phone width, light and dark.
// Usage: node screenshots.mjs [outDir] [suffix]
import { createRequire } from "node:module";
import { execSync } from "node:child_process";
import http from "node:http";
import { readFileSync, mkdirSync, existsSync } from "node:fs";
import { join, extname } from "node:path";

// Playwright is expected to be installed globally (or add it as a devDependency).
const require = createRequire(execSync("npm root -g").toString().trim() + "/");
const { chromium } = require("playwright");
const out = process.argv[2] ?? "screenshots";
const suffix = process.argv[3] ?? "";
const types = { ".html": "text/html", ".css": "text/css", ".js": "text/javascript" };
mkdirSync(out, { recursive: true });
const root = import.meta.dirname;
const server = http.createServer((req, res) => {
  let p = join(root, decodeURIComponent(req.url.split("?")[0]));
  if (p.endsWith("/")) p += "index.html";
  if (!existsSync(p)) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { "content-type": types[extname(p)] ?? "application/octet-stream" });
  res.end(readFileSync(p));
}).listen(0);
const port = server.address().port;
const browser = await chromium.launch();
for (const fw of ["bootstrap", "tailwind", "contain"]) {
  for (const [name, width] of [["desktop", 1100], ["phone", 390]]) {
    for (const scheme of ["light", "dark"]) {
      const ctx = await browser.newContext({ viewport: { width, height: 900 }, colorScheme: scheme, deviceScaleFactor: 1 });
      const page = await ctx.newPage();
      await page.goto(`http://localhost:${port}/${fw}/dist/index.html`);
      await page.waitForTimeout(400);
      await page.screenshot({ path: `${out}/${fw}-${name}-${scheme}${suffix}.png`, fullPage: true });
      await ctx.close();
    }
  }
}
await browser.close();
server.close();
