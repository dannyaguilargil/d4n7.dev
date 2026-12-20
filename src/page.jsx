import { renderToString } from "react-dom/server";
import { App } from "./App";
const title = "Desarrollo de software y automatización en Cúcuta | d4n7.dev";
const description =
  "Danny Aguilar desarrolla software a medida en Cúcuta, Norte de Santander. Automatización de procesos, integración de WhatsApp y soluciones de código abierto.";
export const url = "https://d4n7.dev/";
const provider = {
  "@type": "Person",
  "@id": url + "#danny",
  name: "Danny Aguilar",
  url,
  jobTitle: "Desarrollador de software",
  sameAs: ["https://github.com/dannyaguilargil"],
};
const areaServed = {
  "@type": "City",
  name: "Cúcuta",
  containedInPlace: {
    "@type": "AdministrativeArea",
    name: "Norte de Santander",
    containedInPlace: { "@type": "Country", name: "Colombia" },
  },
};
const schema = {
  "@context": "https://schema.org",
  "@graph": [
    provider,
    {
      "@type": "WebPage",
      name: title,
      url,
      description,
      inLanguage: "es-CO",
      author: { "@id": provider["@id"] },
    },
    ...[
      "Desarrollo de software a medida",
      "Automatización de procesos",
      "Implementaciones de código abierto",
    ].map((serviceType) => ({
      "@type": "Service",
      serviceType,
      provider: { "@id": provider["@id"] },
      areaServed,
      url: url + "#proyectos",
    })),
  ],
};
export function page(eliotEnabled) {
  const html = renderToString(<App eliotEnabled={eliotEnabled} />);
  return `<!doctype html>
<html lang="es-CO"><head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title>
<meta name="description" content="${description}">
<meta name="theme-color" content="#090b09">
<link rel="canonical" href="${url}">
<meta property="og:locale" content="es_CO">
<meta property="og:type" content="website">
<meta property="og:site_name" content="d4n7.dev">
<meta property="og:title" content="${title}">
<meta property="og:description" content="${description}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${url}assets/eagle-idle.png">
<meta property="og:image:alt" content="Águila mecánica de d4n7.dev">
<meta name="twitter:card" content="summary">
<script type="application/ld+json">${JSON.stringify(schema)}</script>
<link rel="icon" href="/favicon.svg">
<link rel="stylesheet" href="/style.css">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;500;600;700&amp;family=IBM+Plex+Mono:wght@400;500&amp;display=swap">
</head><body>
<div id="root" data-eliot="${eliotEnabled}">${html}</div>
<div id="eagle" class="eagle-companion" aria-hidden="true" hidden></div>
<script type="module" src="/app.js"></script>
<script type="module" src="/eagle3d.js" fetchpriority="low"></script>
</body></html>`;
}
