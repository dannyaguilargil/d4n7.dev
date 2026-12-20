import { useRef, useState, useEffect } from "react";
import { projects } from "./projects";
const answers = {
  help: "help → comandos · whoami → perfil · projects → proyectos · stack → tecnologías · matrix → secuencia · clear → limpiar",
  whoami:
    "d4n7 · Programación, curiosidad y mentalidad hacker. Explorar. Entender. Construir.",
  projects: projects
    .map((p, i) =>
      p.openSource
        ? p.name
        : p.agent
          ? "Agente: " + p.name
          : "0" + (i + 1) + " " + p.name,
    )
    .join(" · "),
  stack: "JavaScript / Python / Linux / Git / Web APIs / Creative coding",
  matrix:
    "01000100 00110100 01001110 00110111\nWake up, developer. El siguiente paso es crear.",
};
const welcome = [
  "d4n7.dev [version 1.0.0]",
  "Conexión establecida. Bienvenido al laboratorio.",
  "Comandos: help, whoami, projects, stack, matrix, clear",
];
const prompt = "root@d4n7:~$";
export function Terminal({ paused }) {
  const [lines, setLines] = useState(welcome);
  const output = useRef(null);
  useEffect(() => {
    output.current.scrollTop = output.current.scrollHeight;
  }, [lines]);
  function submit(e) {
    e.preventDefault();
    const field = e.currentTarget.elements.command;
    const cmd = field.value.trim().toLowerCase();
    field.value = "";
    if (!cmd) return;
    if (cmd === "clear") return setLines([]);
    const response = Object.hasOwn(answers, cmd)
      ? answers[cmd]
      : "Comando desconocido. Escribe help para ver las opciones.";
    setLines((prev) => [...prev.slice(-98), prompt + " " + cmd, response]);
    if (cmd === "projects")
      document
        .querySelector("#proyectos")
        .scrollIntoView({ behavior: paused ? "instant" : "smooth" });
  }
  return (
    <div className="terminal">
      <div className="terminal-bar">
        <span>● ● ●</span>
        <span>d4n7@portfolio: ~</span>
        <button
          id="clear"
          aria-label="Limpiar terminal"
          onClick={() => setLines([])}
        >
          Limpiar
        </button>
      </div>
      <div id="terminal-output" ref={output} role="log" aria-live="polite">
        {lines.map((line, i) => (
          <p
            key={i}
            className={
              line.startsWith(prompt) || line === welcome[0]
                ? "green"
                : undefined
            }
          >
            {line}
          </p>
        ))}
      </div>
      <form id="terminal-form" onSubmit={submit}>
        <label htmlFor="command">{prompt}</label>
        <input
          id="command"
          name="command"
          maxLength={100}
          autoComplete="off"
          spellCheck={false}
          aria-label="Comando de terminal"
          placeholder="help"
        />
        <button aria-label="Ejecutar comando">↵</button>
      </form>
    </div>
  );
}
