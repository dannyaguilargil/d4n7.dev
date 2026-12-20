const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const { join } = require("node:path");
const read = (file) =>
  fs.readFileSync(join(__dirname, "../dist", file), "utf8");
test("HTML, proyectos y SEO local sin ejecutar JavaScript", () => {
  const html = read("index.html");
  assert.match(html, /Desarrollo de software y automatización en Cúcuta/);
  assert.match(html, /Norte de Santander/);
  assert.match(html, /<link rel="canonical" href="https:\/\/d4n7.dev\/"/);
  assert.equal(html.match(/<h1>/g).length, 1);
  for (const title of [
    "Áreas 3D",
    "Centinela",
    "SIGA",
    "SARA",
    "ARAT",
    "Agente Eliot",
    "Implementaciones open source",
  ])
    assert.ok(html.includes("<h3>" + title + "</h3>"));
  const data = JSON.parse(
    html.match(/<script type="application\/ld\+json">(.*?)<\/script>/)[1],
  );
  assert.equal(
    data["@graph"].filter(
      (x) => x["@type"] === "Service" && x.areaServed.name === "Cúcuta",
    ).length,
    3,
  );
  assert.ok(read("robots.txt").includes("https://d4n7.dev/sitemap.xml"));
  assert.ok(read("sitemap.xml").includes("<loc>https://d4n7.dev/</loc>"));
});
test("WhatsApp es opcional y el número queda fuera de los recursos estáticos", () => {
  assert.ok(!read("index.html").includes('href="/contacto/eliot"'));
  assert.ok(read("with-eliot.html").includes('href="/contacto/eliot"'));
  for (const file of ["index.html", "with-eliot.html", "app.js"])
    assert.doesNotMatch(read(file), /wa\.me\/\d+/);
});
test("Servidor, compresión y rutas privadas", async (t) => {
  process.env.ELIOT_WHATSAPP = "15550100123";
  const server = require("../server");
  await new Promise((resolve, reject) =>
    server.once("error", reject).listen(0, "127.0.0.1", resolve),
  );
  t.after(() => server.close());
  const get = (path, options) =>
    fetch("http://127.0.0.1:" + server.address().port + path, {
      redirect: "manual",
      ...options,
    });
  const response = await get("/");
  assert.equal(response.headers.get("content-encoding"), "gzip");
  assert.equal(await response.text(), read("with-eliot.html"));
  assert.equal(
    (await get("/contacto/eliot")).headers.get("location"),
    "https://wa.me/15550100123",
  );
  for (const path of [
    "/.git/config",
    "/.env",
    "/server.js",
    "/package.json",
    "/with-eliot.html",
    "/src/App.jsx",
    "/app.js.map",
  ])
    assert.equal((await get(path)).status, 404);
  for (const path of [
    "/app.js",
    "/style.css",
    "/eagle3d.js",
    "/robots.txt",
    "/sitemap.xml",
    "/assets/eagle-idle.png",
    "/favicon.svg",
  ])
    assert.equal((await get(path, { method: "HEAD" })).status, 200);
  assert.equal((await get("/", { method: "POST" })).status, 405);
});
