/* After the client build, render each page to static HTML and drop it into dist/*.html.
   React then hydrates it in the browser. Keeps the site readable for crawlers, link
   previews and anyone without JavaScript, the same as the old hand written HTML. */
import { readFile, writeFile, rm } from "node:fs/promises";
import { fileURLToPath, pathToFileURL } from "node:url";
import { dirname, join } from "node:path";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const { render } = await import(pathToFileURL(join(root, "dist-ssr", "entry-server.js")).href);
const names = ["index", "about", "projects", "music", "resume", "404"];

for (const name of names) {
  const file = join(root, "dist", `${name}.html`);
  const html = await readFile(file, "utf8");
  if (!html.includes("<!--app-->")) throw new Error(`${name}.html has no <!--app--> placeholder`);
  await writeFile(file, html.replace("<!--app-->", render(name)));
  console.log(`prerendered ${name}.html`);
}
await rm(join(root, "dist-ssr"), { recursive: true, force: true });
