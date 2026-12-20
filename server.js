const { createServer } = require("node:http");
const { readFileSync, existsSync } = require("node:fs");
const { join } = require("node:path");
const { gzipSync } = require("node:zlib");
const file = join(__dirname, ".env");
if (existsSync(file)) process.loadEnvFile(file);
const phone = process.env.ELIOT_WHATSAPP || "";
if (phone && !/^[1-9]\d{7,14}$/.test(phone))
  throw Error(
    "ELIOT_WHATSAPP debe contener solo dígitos con indicativo de país.",
  );
const assets = new Map();
for (const [name, type] of Object.entries({
  "index.html": "text/html",
  "style.css": "text/css",
  "app.js": "text/javascript",
  "eagle3d.js": "text/javascript",
  "assets/eagle-idle.png": "image/png",
  "favicon.svg": "image/svg+xml",
  "three-license.txt": "text/plain",
  "robots.txt": "text/plain",
  "sitemap.xml": "application/xml",
})) {
  const filename = phone && name === "index.html" ? "with-eliot.html" : name;
  const body = readFileSync(join(__dirname, "dist", filename));
  assets.set(name === "index.html" ? "/" : "/" + name, {
    body,
    type,
    compressed:
      body.length > 1024 && type !== "image/png" ? gzipSync(body) : null,
  });
}
const server = createServer((req, res) => {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
  if (!["GET", "HEAD"].includes(req.method))
    return res.writeHead(405, { Allow: "GET, HEAD" }).end();
  const path = req.url.split("?")[0];
  if (path === "/index.html")
    return res.writeHead(308, { Location: "/" }).end();
  if (path === "/contacto/eliot" && phone)
    return res
      .writeHead(302, {
        Location: "https://wa.me/" + phone,
        "Cache-Control": "no-store",
        "X-Robots-Tag": "noindex",
      })
      .end();
  const asset = assets.get(path);
  if (!asset)
    return res
      .writeHead(404, { "Content-Type": "text/plain; charset=utf-8" })
      .end("Página no encontrada");
  const zip =
    asset.compressed &&
    /(?:^|,)\s*gzip\s*(?:,|$)/i.test(req.headers["accept-encoding"] || "");
  const body = zip ? asset.compressed : asset.body;
  if (zip) res.setHeader("Content-Encoding", "gzip");
  res.writeHead(200, {
    "Content-Type":
      asset.type + (asset.type === "image/png" ? "" : "; charset=utf-8"),
    "Content-Length": body.length,
    Vary: "Accept-Encoding",
    "Cache-Control": "no-cache",
  });
  res.end(req.method === "HEAD" ? undefined : body);
});
if (require.main === module)
  server.listen(
    Number(process.env.PORT || 3000),
    process.env.HOST || "0.0.0.0",
    () =>
      console.log("d4n7.dev escuchando en el puerto", server.address().port),
  );
module.exports = server;
