# Recipe page, three ways

One recipe page built in Bootstrap 5.3, Tailwind 4 and Contain (Svelte 5, `contain-css-svelte@1.11.2` from npm), plus a tweak test and a draft blog post (`blog-post.md`).

```bash
npm install
npm run build     # builds bootstrap/dist, tailwind/dist, contain/dist
npm run measure   # class counts, markup size, shipped CSS/JS
npm run shots     # screenshots (needs Playwright, installed globally)
```

Serve each `*/dist/` folder with any static server (the Contain build uses a module script, so `file://` will not work).

The three tweaks (featured variant, step-based ingredient highlighting, dark mode) are separate git commits per framework; the saved diffs are in `diffs/`.

This folder is self-contained and depends on the published package, not on the code in the rest of this repo.
