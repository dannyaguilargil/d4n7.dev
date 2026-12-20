import { useState, useEffect } from "react";
import { projects } from "./projects";
import { Projects } from "./ProjectsView";
import { Terminal } from "./Terminal";
function Header() {
  return (
    <>
      <a className="skip" href="#proyectos">
        Saltar al contenido
      </a>
      <header>
        <div className="brand-perch">
          <a className="brand" href="#inicio">
            d4n7<span>.dev</span>
            <b>_</b>
          </a>
          <span
            className="eagle-perch"
            data-perch="header"
            aria-hidden="true"
          ></span>
        </div>
        <nav aria-label="Principal">
          <a href="#proyectos">01 / Proyectos</a>
          <a href="#about">02 / Sobre mí</a>
          <a href="#lab">03 / Laboratorio</a>
        </nav>
        <a className="nav-contact" href="#contacto">
          Hablemos <span>↗</span>
        </a>
      </header>
    </>
  );
}
function Hero({ paused, setPaused }) {
  function openTerminal() {
    document
      .querySelector("#lab")
      .scrollIntoView({ behavior: paused ? "instant" : "smooth" });
    document.querySelector("#command").focus({ preventScroll: true });
  }
  return (
    <>
      <section className="hero" id="inicio">
        <div className="hero-copy">
          <div className="eyebrow">
            <span className="dot"></span> CREATIVE DEVELOPER / HACKER MINDSET
          </div>
          <h1>
            Entender.
            <br />
            Romper.
            <br />
            <em>Reinventar.</em>
          </h1>
          <p>
            Exploro los límites del código para construir
            <br className="desktop" /> experiencias que no pasan desapercibidas.
          </p>
          <div className="hero-stage">
            <span
              className="eagle-perch hero-perch"
              data-perch="inicio"
              aria-hidden="true"
            ></span>
            <div className="hero-actions">
              <a className="button" href="#proyectos">
                Explorar proyectos <span>＋</span>
              </a>
              <button
                className="text-button"
                id="open-terminal"
                onClick={openTerminal}
              >
                &gt;_ Abrir terminal
              </button>
            </div>
          </div>
          <div className="path">
            ~/d4n7/portfolio{" "}
            <span>
              git:(<b>main</b>)
            </span>
          </div>
        </div>
        <div className="hero-bottom">
          <span>DISEÑADO PARA EXPLORAR</span>
          <span>SCROLL PARA CONTINUAR ↓</span>
          <button
            id="motion"
            aria-pressed={paused}
            onClick={() => setPaused(!paused)}
          >
            ◎ {paused ? "Activar" : "Pausar"} movimiento
          </button>
        </div>
      </section>
      <div className="ticker">
        <span>DESARROLLO CREATIVO</span>
        <b>✳</b>
        <span>SEGURIDAD POR DISEÑO</span>
        <b>✳</b>
        <span>CÓDIGO & CURIOSIDAD</span>
        <b>✳</b>
        <span>BUILD. BREAK. REPEAT.</span>
      </div>
    </>
  );
}
function ContactActions() {
  const [status, setStatus] = useState(
    "Conectemos ideas. Construyamos algo diferente.",
  );
  async function copy() {
    try {
      await navigator.clipboard.writeText("d4n7.dev");
      setStatus("d4n7.dev copiado al portapapeles.");
    } catch {
      setStatus("Selecciona y copia el dominio d4n7.dev");
    }
  }
  return (
    <>
      <button className="button" id="copy-domain" onClick={copy}>
        Copiar d4n7.dev <span>＋</span>
      </button>
      <p id="copy-status" role="status">
        {status}
      </p>
    </>
  );
}
export function App({ eliotEnabled }) {
  const [paused, setPaused] = useState(false);
  useEffect(() => {
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setPaused(media.matches);
    sync();
    media.addEventListener("change", sync);
    return () => media.removeEventListener("change", sync);
  }, []);
  useEffect(() => {
    window.dispatchEvent(
      new CustomEvent("aquila-motion", { detail: { paused } }),
    );
  }, [paused]);
  return (
    <>
      <Header />
      <main>
        <Hero paused={paused} setPaused={setPaused} />
        <section className="section" id="proyectos">
          <div className="section-heading">
            <div>
              <div className="eyebrow">01 / PORTAFOLIO</div>
              <h2 className="perch-heading">
                <span className="perch-copy">
                  Proyectos<span>.</span>
                </span>
                <span
                  className="eagle-perch"
                  data-perch="proyectos"
                  aria-hidden="true"
                ></span>
              </h2>
            </div>
            <p>
              {projects.filter((p) => !p.agent && !p.openSource).length}{" "}
              proyectos · 1 agente · Open source
            </p>
          </div>
          <Projects eliotEnabled={eliotEnabled} />
        </section>
        <section className="about section" id="about">
          <div>
            <div className="eyebrow">02 / WHOAMI</div>
            <h2 className="perch-heading">
              <span className="perch-copy">
                La curiosidad
                <br />
                es mi sistema
                <br />
                <em>operativo.</em>
              </span>
              <span
                className="eagle-perch"
                data-perch="about"
                aria-hidden="true"
              ></span>
            </h2>
          </div>
          <div className="about-copy">
            <p>
              Me interesa lo que hay detrás de la pantalla: cómo funciona, dónde
              están sus límites y qué se puede hacer diferente.
            </p>
            <p>
              Este es mi espacio para conectar programación, mentalidad hacker y
              diseño. Entender sistemas. Cuestionar supuestos. Convertir ideas
              en algo que puedes usar.
            </p>
            <div className="stack">
              <span>JavaScript</span>
              <span>Python</span>
              <span>Linux</span>
              <span>Git</span>
              <span>Web</span>
              <span>Security</span>
            </div>
            <div className="note">
              // Siempre aprendiendo. Siempre construyendo.
            </div>
          </div>
        </section>
        <section className="lab section" id="lab">
          <div>
            <div className="eyebrow">03 / SANDBOX</div>
            <h2 className="perch-heading">
              <span className="perch-copy">
                Acceso al sistema<span>_</span>
              </span>
              <span
                className="eagle-perch"
                data-perch="lab"
                aria-hidden="true"
              ></span>
            </h2>
            <p>
              Una pequeña terminal. Muchas formas de explorar.
              <br />
              Escribe <code>help</code> para empezar.
            </p>
          </div>
          <Terminal paused={paused} />
        </section>
        <section className="contact section" id="contacto">
          <div className="eyebrow">04 / NEXT CONNECTION</div>
          <h2 className="perch-heading">
            <span className="perch-copy">
              La próxima idea
              <br />
              empieza con un <em>hola.</em>
            </span>
            <span
              className="eagle-perch"
              data-perch="contacto"
              aria-hidden="true"
            ></span>
          </h2>
          <ContactActions />
        </section>
      </main>
      <footer>
        <a className="brand" href="#inicio">
          d4n7<span>.dev</span>
          <b>_</b>
        </a>
        <span>© 2026 · Hecho con código y curiosidad.</span>
        <a href="#inicio">Volver al inicio ↑</a>
      </footer>
    </>
  );
}
