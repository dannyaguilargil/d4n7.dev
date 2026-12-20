import { useRef } from "react";
import { projects } from "./projects";

function Link({ href, primary, children }) {
  return (
    <a
      className={primary ? "button" : "platform-link"}
      href={href}
      target="_blank"
      rel="noopener noreferrer"
    >
      {children} ↗
    </a>
  );
}
function Details({ item, dialog, id, eliotEnabled }) {
  const { name, description, tags = [], url, agent, linkLabel, links } = item;
  return (
    <dialog
      ref={dialog}
      aria-labelledby={id}
      className="project-dialog"
      onClick={(e) => {
        if (e.target !== dialog.current) return;
        const r = e.target.getBoundingClientRect();
        if (
          e.clientX < r.left ||
          e.clientX > r.right ||
          e.clientY < r.top ||
          e.clientY > r.bottom
        )
          e.target.close();
      }}
    >
      <button
        className="close-dialog"
        aria-label="Cerrar detalle"
        onClick={() => dialog.current.close()}
      >
        ×
      </button>
      <div className="eyebrow">PORTAFOLIO</div>
      <h2 className="detail-title" id={id}>
        {name}
      </h2>
      <p className="detail-text">{description}</p>
      {tags.length > 0 && (
        <div className="tags">
          {tags.map((tag) => (
            <span key={tag}>{tag}</span>
          ))}
        </div>
      )}
      <div className="detail-links">
        {url && (!agent || eliotEnabled) && (
          <Link primary href={url}>
            {linkLabel || "Explorar " + name}
          </Link>
        )}
        {links && (
          <>
            <span>Ejemplos por necesidad · Sitios oficiales</span>
            <ul className="platforms">
              {links.map(([platform, href, need]) => (
                <li key={platform}>
                  <span>{need}</span>
                  <Link href={href}>{platform}</Link>
                </li>
              ))}
            </ul>
          </>
        )}
      </div>
    </dialog>
  );
}
function Card({ item, index, eliotEnabled }) {
  const dialog = useRef(null);
  const { description, icon, name, openSource, agent } = item;
  const label = openSource
    ? "SOFTWARE LIBRE"
    : agent
      ? "AGENTE / 001"
      : "PROYECTO / " + String(index + 1).padStart(3, "0");
  const Container = description ? "button" : "article";
  return (
    <>
      <Container
        className={openSource ? "project open-source" : "project"}
        onClick={description ? () => dialog.current.showModal() : undefined}
        aria-haspopup={description ? "dialog" : undefined}
      >
        <div className="project-art schematic">
          <span className="mini-label">{label}</span>
          <svg aria-hidden="true" viewBox="0 0 100 100">
            {icon}
          </svg>
        </div>
        <div className="project-title">
          <h3>{name}</h3>
          {description && <span aria-hidden="true">↗</span>}
        </div>
        {openSource && (
          <p>
            Evalúo las necesidades de cada empresa e implemento soluciones de
            código abierto con una trayectoria probada.
          </p>
        )}
      </Container>
      {description && (
        <Details
          item={item}
          id={"project-" + index}
          dialog={dialog}
          eliotEnabled={eliotEnabled}
        />
      )}
    </>
  );
}
export function Projects({ eliotEnabled }) {
  return (
    <div className="projects">
      {projects.map((item, index) => (
        <Card
          key={item.name}
          item={item}
          index={index}
          eliotEnabled={eliotEnabled}
        />
      ))}
    </div>
  );
}
