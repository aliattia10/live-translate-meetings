import { readFile, rename, rm, writeFile } from "node:fs/promises";
import { spawn } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const hidden = [
  ["proxy.ts", ".pages-skip/proxy.ts"],
  ["app/api", ".pages-skip/api"],
  ["app/auth", ".pages-skip/auth"],
];

async function hide() {
  await rm(path.join(root, ".pages-skip"), { recursive: true, force: true });
  const { mkdir } = await import("node:fs/promises");
  await mkdir(path.join(root, ".pages-skip"), { recursive: true });
  for (const [from, to] of hidden) {
    await rename(path.join(root, from), path.join(root, to));
  }
}

async function restore() {
  for (const [from, to] of hidden) {
    try {
      await rename(path.join(root, to), path.join(root, from));
    } catch {
      // The build may have failed before this path was moved.
    }
  }
  await rm(path.join(root, ".pages-skip"), { recursive: true, force: true });
}

function runBuild() {
  return new Promise((resolve, reject) => {
    const child = spawn("pnpm", ["exec", "next", "build"], {
      cwd: root,
      stdio: "inherit",
      env: {
        ...process.env,
        GITHUB_PAGES: "1",
        NEXT_PUBLIC_BASE_PATH: "/live-translate-meetings",
        NEXT_PUBLIC_APP_URL: "https://aliattia10.github.io/live-translate-meetings",
      },
    });
    child.on("exit", (code) => {
      if (code === 0) resolve();
      else reject(new Error(`next build exited with ${code}`));
    });
  });
}

const redirectScript = `<script>(function(){var base="/live-translate-meetings";var path=location.pathname.replace(/\\/$/,"");var room=path.match(new RegExp("^"+base+"/room/([^/]+)$"));if(room){location.replace(base+"/room/?slug="+encodeURIComponent(room[1]));return;}var bot=path.match(new RegExp("^"+base+"/bot/([^/]+)$"));if(bot&&bot[1]!=="session"){location.replace(base+"/bot/session/?id="+encodeURIComponent(bot[1]));}})();</script>`;

await hide();
try {
  await runBuild();
  const notFound = path.join(root, "out/404.html");
  const html = await readFile(notFound, "utf8");
  if (!html.includes("room/?slug=")) {
    await writeFile(notFound, html.replace(/<head[^>]*>/, (open) => `${open}${redirectScript}`));
  }
} finally {
  await restore();
}
