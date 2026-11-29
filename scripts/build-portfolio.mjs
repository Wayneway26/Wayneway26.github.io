import { readFile, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { build, createServer } from "vite";
import { createElement } from "react";
import { renderToString } from "react-dom/server";

const root = fileURLToPath(new URL("../", import.meta.url));
const configFile = resolve(root, "vite.config.mjs");

await build({ configFile });
const server = await createServer({
  configFile,
  server: { middlewareMode: true, hmr: false, ws: false },
  appType: "custom",
});
try {
  const { default: App } = await server.ssrLoadModule("/src/App.jsx");
  const htmlPath = resolve(root, "portfolio/index.html");
  const html = await readFile(htmlPath, "utf8");
  const markup = renderToString(createElement(App));
  if (!html.includes('<div id="root"></div>')) {
    throw new Error("Portfolio entry is missing the React root.");
  }
  await writeFile(htmlPath, html.replace('<div id="root"></div>', () => `<div id="root">${markup}</div>`));
} finally {
  await server.close();
}
