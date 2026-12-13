// Builds all three pages. Each ends up with its own dist/ folder.
import { execSync } from "node:child_process";
import { mkdirSync, copyFileSync } from "node:fs";

const run = (cmd) => execSync(cmd, { stdio: "inherit", cwd: import.meta.dirname });

mkdirSync("bootstrap/dist", { recursive: true });
copyFileSync("node_modules/bootstrap/dist/css/bootstrap.min.css", "bootstrap/dist/bootstrap.min.css");
copyFileSync("bootstrap/index.html", "bootstrap/dist/index.html");

run("npx @tailwindcss/cli -i tailwind/app.src.css -o tailwind/dist/app.css --minify");
copyFileSync("tailwind/index.html", "tailwind/dist/index.html");

run("npx vite build --config contain/vite.config.js");
