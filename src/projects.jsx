export const projects = [
  {
    name: "Áreas 3D",
    url: "https://areas3d.com/",
    icon: (
      <>
        <path d="M50 9 88 29 50 49 12 29Z M12 29V70L50 91 88 70V29 M50 49V91 M12 43 50 63 88 43 M12 57 50 77 88 57 M31 19 69 39 M69 19 31 39" />
      </>
    ),
    description:
      "Diseño e impresión 3D de piezas personalizadas, desde llaveros hasta figuras y colecciones navideñas.",
    tags: ["Blender", "Creality Print"],
  },
  {
    name: "Centinela",
    icon: (
      <>
        <path d="M5 50Q50 -8 95 50Q50 108 5 50Z M50 6V20M50 80V94" />
        <circle cx="50" cy="50" r="21" />
        <circle cx="50" cy="50" r="8" fill="currentColor" />
      </>
    ),
  },
  {
    name: "SIGA",
    icon: (
      <>
        <path d="M50 31V50H18V68M50 50H82V68M50 50V68" />
        <rect x="36" y="9" width="28" height="22" rx="4" />
        <rect x="6" y="68" width="24" height="21" rx="4" />
        <rect x="38" y="68" width="24" height="21" rx="4" />
        <rect x="70" y="68" width="24" height="21" rx="4" />
      </>
    ),
  },
  {
    name: "SARA",
    url: "https://sara.imsalud.gov.co/",
    icon: (
      <>
        <path d="M50 10 93 32 50 54 7 32Z M7 50 50 72 93 50 M7 68 50 90 93 68" />
      </>
    ),
    description:
      "SARA (Sistema de Administración de Recursos y Aplicaciones) reúne módulos desarrollados a medida para el sector salud. Cada módulo responde a las necesidades específicas de un área de la E.S.E. IMSALUD.",
    tags: ["Django", "React", "Celery", "RabbitMQ"],
  },
  {
    name: "ARAT",
    description: "Análisis de Riesgos y Alertas Tempranas.",
    icon: (
      <>
        <path d="M50 7 91 80H9Z M50 37 66 65H34Z M9 80 34 65M91 80 66 65M50 7V37" />
      </>
    ),
  },
  {
    name: "Agente Eliot",
    agent: true,
    url: "/contacto/eliot",
    linkLabel: "Abrir en WhatsApp",
    icon: (
      <>
        <rect x="11" y="24" width="78" height="55" rx="16" />
        <path d="M50 24V13M4 43V60M96 43V60M39 65H61M26 79V91L44 79" />
        <circle cx="50" cy="9" r="4" />
        <path strokeWidth="6" d="M33 44V51M67 44V51" />
      </>
    ),
    description:
      "Eliot es el agente de Enlaces de Gestión de Identidades y Orquestación de Tickets. Desde WhatsApp, puedes gestionar identidades en SARA y crear, consultar y dar seguimiento a tickets en GLPI. También puedes registrar soluciones en GLPI desde el mismo chat.",
    tags: ["WhatsApp", "GLPI", "SARA", "n8n"],
  },
  {
    name: "Implementaciones open source",
    openSource: true,
    icon: (
      <>
        <path d="M32 26 8 50 32 74M68 26 92 50 68 74M60 13 40 87" />
      </>
    ),
    description:
      "Evalúo las necesidades actuales de cada empresa e identifico qué problemas debe resolver. Con ese diagnóstico, comparo alternativas de código abierto e implemento la que mejor se adapta a sus procesos. Priorizo soluciones maduras, con mantenimiento activo y años de uso, para evitar desarrollar desde cero funciones que ya existen.",
    links: [
      ["GLPI", "https://glpi-project.org/", "Atender solicitudes de soporte"],
      [
        "Dolibarr",
        "https://www.dolibarr.org/",
        "Gestionar ventas, compras e inventarios",
      ],
      [
        "LimeSurvey",
        "https://www.limesurvey.org/",
        "Crear encuestas y analizar respuestas",
      ],
      [
        "Moodle",
        "https://moodle.org/",
        "Impartir cursos y evaluar el aprendizaje",
      ],
      [
        "Greenbone / OpenVAS",
        "https://greenbone.github.io/docs/latest/",
        "Analizar vulnerabilidades",
      ],
      ["Zabbix", "https://www.zabbix.com/", "Monitorear servidores y redes"],
      [
        "Grafana",
        "https://grafana.com/oss/grafana/",
        "Visualizar métricas en paneles",
      ],
    ],
  },
];
