// Prints markup and shipped-asset measurements for the three built pages.
// Run `npm run build` first.
import { readFileSync, readdirSync } from "node:fs";
import { gzipSync, brotliCompressSync } from "node:zlib";

const size = (buf) => ({ raw: buf.length, gzip: gzipSync(buf).length, brotli: brotliCompressSync(buf).length });
const strip = (s) => s.replace(/<script[\s\S]*?<\/script>/g, "").replace(/<style[\s\S]*?<\/style>/g, "");
const classTokens = (s) =>
  [...s.matchAll(/\bclass="([^"]*)"/g)].reduce((n, m) => n + m[1].split(/\s+/).filter(Boolean).length, 0);
const readDist = (dir, ext) =>
  Buffer.concat(readdirSync(dir).filter((f) => f.endsWith(ext)).map((f) => readFileSync(`${dir}/${f}`)));

const rows = {};
for (const fw of ["bootstrap", "tailwind"]) {
  const html = readFileSync(`${fw}/index.html`, "utf8");
  const markup = strip(html.slice(html.indexOf("<body")));
  rows[fw] = {
    classTokens: classTokens(markup),
    // Svelte-style class: directives do not exist here
    markupBytes: Buffer.byteLength(markup),
    markupGzip: gzipSync(markup).length,
    css: size(readDist(`${fw}/dist`, ".css")),
    scriptBytes: (html.match(/<script>[\s\S]*?<\/script>/g) ?? []).join("").length,
  };
}
{
  const svelte = readFileSync("contain/src/App.svelte", "utf8");
  const markup = strip(svelte);
  const directives = (markup.match(/\bclass:[\w-]+/g) ?? []).length;
  rows.contain = {
    classTokens: classTokens(markup) + directives,
    markupBytes: Buffer.byteLength(markup),
    markupGzip: gzipSync(markup).length,
    css: size(readDist("contain/dist/assets", ".css")),
    js: size(readDist("contain/dist/assets", ".js")),
    scriptBytes: (svelte.match(/<script>[\s\S]*?<\/script>/g) ?? []).join("").length,
    styleBytes: (svelte.match(/<style>[\s\S]*?<\/style>/g) ?? []).join("").length,
  };
}
console.log(JSON.stringify(rows, null, 2));
