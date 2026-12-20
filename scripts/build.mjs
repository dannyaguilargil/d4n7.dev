import { build } from "esbuild";
import { resolve } from "node:path";
import { mkdir, writeFile, copyFile } from "node:fs/promises";
await mkdir("dist/assets", { recursive: true });
const options = {
  bundle: true,
  jsx: "automatic",
  define: { "process.env.NODE_ENV": '"production"' },
};
await Promise.all([
  build({
    ...options,
    entryPoints: {
      app: "src/client.jsx",
      style: "src/style.css",
      eagle3d: "src/eagle3d.js",
    },
    outdir: "dist",
    alias: { three: resolve("vendor/three/three.module.js") },
    minify: true,
    target: "es2020",
    format: "esm",
    legalComments: "inline",
  }),
  build({
    ...options,
    entryPoints: ["src/page.jsx"],
    outfile: ".build/page.mjs",
    platform: "node",
    packages: "external",
    format: "esm",
  }),
  copyFile("assets/eagle-idle.png", "dist/assets/eagle-idle.png"),
  copyFile("assets/favicon.svg", "dist/favicon.svg"),
  copyFile("vendor/three/LICENSE", "dist/three-license.txt"),
]);
process.env.NODE_ENV = "production";
const { page, url } = await import("../.build/page.mjs");
await Promise.all([
  writeFile("dist/index.html", page(false)),
  writeFile("dist/with-eliot.html", page(true)),
  writeFile(
    "dist/robots.txt",
    "User-agent: *\nAllow: /\nSitemap: " + url + "sitemap.xml\n",
  ),
  writeFile(
    "dist/sitemap.xml",
    '<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>' +
      url +
      "</loc></url></urlset>",
  ),
]);
