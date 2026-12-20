import * as THREE from "three";
import { RoomEnvironment } from "../vendor/three/RoomEnvironment.js";

// AQUILA: articulated solid geometry and continuous scroll flight. No image is used by the 3D render.
const host = document.querySelector("#eagle");
const perches = new Map(
  [...document.querySelectorAll("[data-perch]")].map((el) => [
    el.dataset.perch,
    el,
  ]),
);
const sections = [...document.querySelectorAll("main > section[id]")];
const reduce = matchMedia("(prefers-reduced-motion: reduce)");
let paused =
    reduce.matches ||
    document.getElementById("motion").getAttribute("aria-pressed") === "true",
  renderer,
  running = 0,
  failed = false;
const clamp = THREE.MathUtils.clamp;
const smooth = (a, b, x) => THREE.MathUtils.smoothstep(x, a, b);
function perch(id) {
  const r = perches.get(id).getBoundingClientRect();
  return {
    id,
    x: r.left,
    y:
      id === "inicio"
        ? r.bottom - r.width * (0.5 + 1.14 / 5.5)
        : r.top + (r.height - r.width) / 2,
    size: r.width,
  };
}
function scrollScene() {
  let prev = sections[0];
  for (let i = 1; i < sections.length; i++) {
    const next = sections[i],
      p = clamp(
        (innerHeight * 0.9 - next.getBoundingClientRect().top) /
          (innerHeight * 0.62),
        0,
        1,
      );
    if (p === 0) return { from: perch(prev.id), to: perch(prev.id), p: 1 };
    if (p < 1) return { from: perch(prev.id), to: perch(next.id), p };
    prev = next;
  }
  return { from: perch(prev.id), to: perch(prev.id), p: 1 };
}
function fallback() {
  failed = true;
  host.hidden = true;
  host.replaceChildren();
  const img = new Image();
  img.onload = () => {
    host.hidden = false;
  };
  img.src = "assets/eagle-idle.png";
  img.alt = "";
  host.append(img);
  host.dataset.renderer = "fallback";
  const update = () => {
    const s = scrollScene(),
      p = s.p < 0.5 ? s.from : s.to;
    img.style.cssText = `position:absolute;width:${p.size}px;transform:translate(${p.x}px,${p.y}px)`;
  };
  update();
  addEventListener("scroll", update, { passive: true });
  addEventListener("resize", update);
}
try {
  initialize();
} catch (error) {
  console.warn("Aquila 3D unavailable:", error.message);
  fallback();
}

function initialize() {
  renderer = new THREE.WebGLRenderer({
    alpha: true,
    antialias: true,
    powerPreference: "high-performance",
  });
  renderer.setPixelRatio(
    Math.min(devicePixelRatio, innerWidth < 700 ? 1.5 : 2),
  );
  renderer.setSize(innerWidth, innerHeight);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.95;
  host.replaceChildren(renderer.domElement);
  host.dataset.renderer = "threejs";
  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(
    -innerWidth / 2,
    innerWidth / 2,
    innerHeight / 2,
    -innerHeight / 2,
    0.1,
    3000,
  );
  camera.position.z = 1200;
  const pmrem = new THREE.PMREMGenerator(renderer);
  const room = new RoomEnvironment();
  const environment = pmrem.fromScene(room, 0.035);
  scene.environment = environment.texture;
  scene.environmentIntensity = 0.7;
  room.dispose();
  pmrem.dispose();
  scene.add(new THREE.HemisphereLight(0xe8eddf, 0x131710, 0.6));
  const key = new THREE.DirectionalLight(0xf3f5ea, 3.2);
  key.position.set(-300, 400, 700);
  scene.add(key);
  const rim = new THREE.DirectionalLight(0xe4f5ff, 3.1);
  rim.position.set(400, 150, -400);
  scene.add(rim);
  const fill = new THREE.DirectionalLight(0xc1ff58, 1.2);
  fill.position.set(-450, -50, -200);
  scene.add(fill);
  const root = new THREE.Group();
  scene.add(root);
  const model = new THREE.Group();
  root.add(model);
  function metal(color, roughness = 0.3, metalness = 0.9) {
    return new THREE.MeshPhysicalMaterial({
      color,
      roughness,
      metalness,
      clearcoat: 0.38,
      clearcoatRoughness: 0.28,
    });
  }
  const graphite = metal(0x252c25, 0.3),
    titanium = metal(0x818b79, 0.25),
    edge = metal(0x4e5945, 0.26),
    black = metal(0x090d09, 0.42),
    beakMetal = metal(0xb6bdae, 0.2);
  const accentMetal = metal(0x708447, 0.26, 0.7),
    deepMetal = metal(0x303b29, 0.29, 0.75);
  accentMetal.side = deepMetal.side = THREE.DoubleSide;
  const lime = metal(0xc1ff58, 0.22, 0.55);
  lime.emissive = new THREE.Color(0x9be532);
  lime.emissiveIntensity = 1.35;
  const sphere = new THREE.SphereGeometry(1, 24, 16);
  function mesh(g, m, parent = model, x = 0, y = 0, z = 0) {
    const o = new THREE.Mesh(g, m);
    o.position.set(x, y, z);
    parent.add(o);
    return o;
  }
  function ellipsoid(parent, x, y, z, sx, sy, sz, m) {
    const o = mesh(sphere, m, parent, x, y, z);
    o.scale.set(sx, sy, sz);
    return o;
  }
  function rod(parent, a, b, r, m) {
    const av = new THREE.Vector3(...a),
      bv = new THREE.Vector3(...b),
      d = bv.clone().sub(av);
    const o = mesh(new THREE.CylinderGeometry(r, r, d.length(), 12), m, parent);
    o.position.copy(av.add(bv).multiplyScalar(0.5));
    o.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
    return o;
  }
  function curveTube(parent, pts, r, m) {
    return mesh(
      new THREE.TubeGeometry(
        new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p))),
        18,
        r,
        7,
        false,
      ),
      m,
      parent,
    );
  }
  // Feather shell with a raised central ridge and tapered, curved edges.
  function featherGeometry() {
    const vertices = [],
      indices = [];
    const rows = 14;
    for (let i = 0; i <= rows; i++) {
      const t = i / rows;
      const w =
        t === 1
          ? 0.003
          : 0.5 *
            Math.pow(Math.sin(Math.PI * (t * 0.96 + 0.02)), 0.66) *
            (1 - 0.32 * t);
      const y = -t;
      const bend = 0.13 * t * t;
      vertices.push(
        -w,
        y,
        bend,
        0,
        y,
        bend + 0.075 * Math.sin(Math.PI * t),
        w,
        y,
        bend,
      );
    }
    for (let i = 0; i < rows; i++)
      for (let j = 0; j < 2; j++) {
        const a = i * 3 + j,
          b = a + 3;
        indices.push(a, b, a + 1, a + 1, b, b + 1);
      }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(vertices, 3));
    g.setIndex(indices);
    g.computeVertexNormals();
    return g;
  }
  const featherGeo = featherGeometry();
  [graphite, titanium, edge, black].forEach((m) => (m.side = THREE.DoubleSide));
  function feather(parent, x, y, z, w, l, angle, m = graphite) {
    const o = mesh(featherGeo, m, parent, x, y, z);
    o.scale.set(w, l, w);
    o.rotation.z = angle;
    return o;
  }
  // Chest and layered breastplate.
  ellipsoid(model, 0, 0.02, 0, 0.47, 0.78, 0.34, black);
  ellipsoid(model, 0, 0.18, 0.16, 0.43, 0.59, 0.28, graphite);
  for (let row = 0; row < 6; row++) {
    const y = 0.66 - row * 0.2,
      spread = 0.31 * (1 - Math.abs(row - 2) * 0.07);
    for (let side of [-1, 1]) {
      const f = feather(
        model,
        side * spread,
        y,
        0.38 + (2 - Math.abs(row - 2)) * 0.035,
        0.35,
        0.49,
        side * -0.36,
        row % 2 ? edge : graphite,
      );
      f.rotation.y = side * 0.25;
    }
  }
  feather(model, 0, 0.42, 0.46, 0.36, 0.72, 0, titanium);
  // Sculpted shield plates replace the soft central breast silhouette.
  const shield = new THREE.Shape();
  shield.moveTo(0, 0.35);
  shield.lineTo(0.18, 0.22);
  shield.lineTo(0.14, -0.07);
  shield.quadraticCurveTo(0.07, -0.29, 0, -0.38);
  shield.quadraticCurveTo(-0.07, -0.29, -0.14, -0.07);
  shield.lineTo(-0.18, 0.22);
  shield.closePath();
  const shieldGeo = new THREE.ExtrudeGeometry(shield, {
    depth: 0.04,
    bevelEnabled: true,
    bevelSize: 0.018,
    bevelThickness: 0.025,
    bevelSegments: 3,
    steps: 1,
  });
  mesh(shieldGeo, graphite, model, 0, 0.1, 0.49);
  for (let side of [-1, 1]) {
    rod(
      model,
      [side * 0.14, 0.31, 0.57],
      [side * 0.105, 0.1, 0.565],
      0.009,
      accentMetal,
    );
    rod(model, [side * 0.105, 0.1, 0.565], [0, -0.22, 0.55], 0.007, edge);
  }
  // Crest-shaped power cell on sternum.
  const chest = new THREE.Shape();
  chest.moveTo(-0.07, 0.06);
  chest.lineTo(0.07, 0.06);
  chest.lineTo(0, -0.11);
  chest.closePath();
  mesh(
    new THREE.ExtrudeGeometry(chest, {
      depth: 0.016,
      bevelEnabled: true,
      bevelSize: 0.008,
      bevelThickness: 0.008,
      bevelSegments: 2,
      steps: 1,
    }),
    lime,
    model,
    0,
    0.28,
    0.58,
  );
  // Neck vertebrae and swept-back feather collar.
  for (let j = 0; j < 4; j++) {
    ellipsoid(
      model,
      0,
      0.65 + j * 0.11,
      -j * 0.025,
      0.27 - j * 0.024,
      0.15,
      0.25 - j * 0.02,
      j % 2 ? edge : graphite,
    );
    for (let side of [-1, 1])
      feather(
        model,
        side * (0.19 - j * 0.018),
        0.92 + j * 0.08,
        -0.035,
        0.19,
        0.34,
        side * -0.48,
        edge,
      );
  }
  const head = new THREE.Group();
  head.position.set(0, 1.08, 0.055);
  model.add(head);
  ellipsoid(head, 0, 0.14, 0.02, 0.27, 0.27, 0.3, titanium);
  ellipsoid(head, 0, 0.26, -0.08, 0.27, 0.15, 0.25, graphite);
  for (let j = 0; j < 3; j++) {
    const crest = feather(
      head,
      (j - 1) * 0.085,
      0.43,
      -0.08,
      0.12,
      0.34,
      0,
      j === 1 ? accentMetal : edge,
    );
    crest.rotation.x = -0.9;
  }
  for (let i = 0; i < 5; i++)
    for (let side of [-1, 1]) {
      const f = feather(
        head,
        side * (0.07 + i * 0.025),
        0.39 - i * 0.047,
        -0.1 - i * 0.022,
        0.18,
        0.35,
        -side * 0.35,
        graphite,
      );
      f.rotation.x = -0.65;
      f.rotation.y = side * 0.65;
    }
  // Hooked beak, extruded in the lateral direction, points toward +Z.
  const profile = new THREE.Shape();
  profile.moveTo(0.17, 0.21);
  profile.bezierCurveTo(0.39, 0.23, 0.59, 0.08, 0.6, -0.08);
  profile.lineTo(0.52, -0.22);
  profile.bezierCurveTo(0.51, -0.07, 0.4, -0.025, 0.24, -0.04);
  profile.lineTo(0.15, 0.06);
  profile.closePath();
  const bg = new THREE.ExtrudeGeometry(profile, {
    depth: 0.19,
    steps: 1,
    bevelEnabled: true,
    bevelThickness: 0.022,
    bevelSize: 0.022,
    bevelSegments: 3,
    curveSegments: 20,
  });
  bg.translate(0, 0, -0.095);
  bg.rotateY(-Math.PI / 2);
  mesh(bg, beakMetal, head, 0, 0.01, 0);
  for (let side of [-1, 1]) {
    ellipsoid(head, side * 0.232, 0.18, 0.17, 0.052, 0.07, 0.09, black);
    ellipsoid(head, side * 0.263, 0.181, 0.185, 0.023, 0.034, 0.052, lime);
    const brow = ellipsoid(
      head,
      side * 0.238,
      0.253,
      0.18,
      0.065,
      0.035,
      0.14,
      graphite,
    );
    brow.rotation.z = side * -0.22;
    ellipsoid(head, side * 0.105, 0.094, 0.354, 0.018, 0.022, 0.042, black);
  }
  // Slim illuminated cheek seams emphasize the predatory eye line.
  for (let side of [-1, 1]) {
    rod(
      head,
      [side * 0.245, 0.22, 0.12],
      [side * 0.265, 0.2, 0.24],
      0.006,
      lime,
    );
    rod(
      head,
      [side * 0.25, 0.23, 0.19],
      [side * 0.29, 0.275, 0.01],
      0.015,
      graphite,
    );
  }
  // Two articulated wing chains, shoulder bearings and primary metal feathers.
  const wings = [];
  for (let side of [-1, 1]) {
    const wing = new THREE.Group();
    wing.position.set(side * 0.36, 0.52, -0.04);
    wing.scale.x = side;
    model.add(wing);
    wings.push(wing);
    ellipsoid(wing, 0.08, 0.04, 0, 0.22, 0.22, 0.2, titanium);
    const hub = mesh(
      new THREE.TorusGeometry(0.125, 0.026, 8, 32),
      edge,
      wing,
      0.09,
      0.06,
      0.175,
    );
    hub.rotation.y = 0.18;
    mesh(
      new THREE.TorusGeometry(0.072, 0.008, 6, 24),
      lime,
      wing,
      0.09,
      0.06,
      0.203,
    );
    rod(wing, [0.1, 0.06, 0], [0.82, 0.42, -0.08], 0.075, titanium);
    rod(wing, [0.15, -0.025, 0.06], [0.84, 0.3, -0.03], 0.034, black);
    const tip = new THREE.Group();
    tip.position.set(0.78, 0.34, -0.08);
    wing.add(tip);
    wing.userData.tip = tip;
    ellipsoid(tip, 0, 0, 0, 0.12, 0.12, 0.12, edge);
    rod(tip, [0, 0, 0], [0.92, 0.06, -0.05], 0.055, titanium);
    wing.userData.primaries = [];
    // Long primary feathers form the unmistakable broad eagle fan.
    for (let i = 0; i < 10; i++) {
      const x = 0.17 + i * 0.15,
        y = 0.32 + i * 0.025;
      const f = feather(
        wing,
        x,
        y,
        0.07 - i * 0.009,
        0.22,
        1.1 + i * 0.048,
        0.2 + i * 0.052,
        i > 6 ? deepMetal : i % 3 === 0 ? accentMetal : graphite,
      );
      f.rotation.y = -0.12;
      wing.userData.primaries.push(f);
    }
    for (let i = 0; i < 9; i++) {
      const f = feather(
        tip,
        0.1 + i * 0.11,
        0.09 + i * 0.008,
        0.015,
        0.23,
        1.15 - i * 0.044,
        0.42 + i * 0.07,
        i > 5 ? deepMetal : i % 3 === 0 ? accentMetal : edge,
      );
      f.rotation.y = -0.08;
    }
    // Overlapping covert rows catch studio highlights without painted texture.
    for (let row = 0; row < 3; row++)
      for (let i = 0; i < 10 - row; i++)
        feather(
          wing,
          0.1 + i * 0.13,
          0.29 - row * 0.13 + i * 0.025,
          0.12 + row * 0.045,
          0.21,
          0.42 + row * 0.07,
          0.2 + i * 0.03,
          row === 0 ? accentMetal : (i + row) % 3 ? graphite : edge,
        );
    for (let i = 0; i < 3; i++)
      rod(
        wing,
        [0.3 + i * 0.22, 0.28 + i * 0.04, 0.2],
        [0.4 + i * 0.22, 0.1 + i * 0.04, 0.21],
        0.006,
        lime,
      );
  }
  // Tail fan, articulated shins and curved talons.
  for (let i = -3; i <= 3; i++) {
    const f = feather(
      model,
      i * 0.085,
      -0.56,
      -0.18,
      0.19,
      0.9 - Math.abs(i) * 0.05,
      -i * 0.09,
      i % 2 ? deepMetal : accentMetal,
    );
    f.rotation.x = -0.18;
  }
  for (let side of [-1, 1]) {
    ellipsoid(model, side * 0.25, -0.65, 0.07, 0.17, 0.25, 0.18, graphite);
    rod(
      model,
      [side * 0.24, -0.69, 0.08],
      [side * 0.26, -1.02, 0.2],
      0.052,
      titanium,
    );
    for (let j = 0; j < 3; j++)
      mesh(
        new THREE.TorusGeometry(0.058, 0.012, 6, 16),
        edge,
        model,
        side * 0.26,
        -0.87 - j * 0.06,
        0.19,
      ).rotation.x = Math.PI / 2;
    for (let toe = -1; toe <= 1; toe++) {
      const x = side * 0.26 + toe * 0.068;
      curveTube(
        model,
        [
          [side * 0.26, -1.05, 0.2],
          [x, -1.1, 0.35],
          [x + toe * 0.028, -1.16, 0.44],
          [x + toe * 0.032, -1.23, 0.4],
        ],
        0.023,
        beakMetal,
      );
    }
  }
  // Real lettering attached to the breastplate, drawn as a texture label only.
  const labelCanvas = document.createElement("canvas");
  labelCanvas.width = 256;
  labelCanvas.height = 80;
  const c = labelCanvas.getContext("2d");
  c.font = "500 42px monospace";
  c.textAlign = "center";
  c.fillStyle = "#b4c1c1";
  c.fillText("d4n7", 128, 52);
  const labelTexture = new THREE.CanvasTexture(labelCanvas);
  labelTexture.colorSpace = THREE.SRGBColorSpace;
  const label = mesh(
    new THREE.PlaneGeometry(0.26, 0.082),
    new THREE.MeshBasicMaterial({
      map: labelTexture,
      transparent: true,
      depthWrite: false,
    }),
    model,
    0,
    0.08,
    0.572,
  );
  // Exposed servo links, feather conductors and compact optical sensors.
  wings.forEach((wing) => {
    rod(wing, [0.2, 0.12, 0.2], [0.74, 0.36, 0.16], 0.021, titanium);
    rod(wing, [0.26, 0.1, 0.22], [0.55, 0.24, 0.2], 0.032, black);
    for (let i = 0; i < 4; i++) {
      const rail = feather(
        wing,
        0.3 + i * 0.23,
        0.21 + i * 0.025,
        0.21,
        0.018,
        0.44 + i * 0.08,
        0.3 + i * 0.07,
        lime,
      );
      rail.rotation.y = -0.1;
    }
  });
  for (let side of [-1, 1]) {
    const sensor = mesh(
      new THREE.TorusGeometry(0.053, 0.008, 8, 28),
      titanium,
      head,
      side * 0.271,
      0.18,
      0.18,
    );
    sensor.rotation.y = Math.PI / 2;
    rod(
      model,
      [side * 0.28, 0.39, 0.41],
      [side * 0.19, -0.12, 0.4],
      0.008,
      lime,
    );
  }
  let meshCount = 0;
  model.traverse((o) => {
    if (o.isMesh) meshCount++;
  });
  host.dataset.meshes = meshCount;
  const talons = new THREE.Vector3();
  let beat = 0,
    px = 0,
    py = 0,
    dx = 0,
    dy = 0,
    last = 0,
    elapsed = 0,
    previousScroll = scrollY,
    bank = 0,
    direction = 0,
    lastDirection = 0;
  addEventListener(
    "pointermove",
    (e) => {
      px = e.clientX / innerWidth - 0.5;
      py = e.clientY / innerHeight - 0.5;
      request();
    },
    { passive: true },
  );
  function request() {
    if (!running && !document.hidden && !failed)
      running = requestAnimationFrame(frame);
  }
  function frame(now) {
    running = 0;
    const dt = last ? Math.min((now - last) / 1000, 0.06) : 0;
    last = now;
    if (!paused) elapsed += dt;
    const s = scrollScene();
    if (paused) {
      s.from = s.to = s.p < 0.5 ? s.from : s.to;
      s.p = 1;
    }
    const p = s.p,
      travel = smooth(0, 1, p),
      flight = Math.sin(p * Math.PI);
    const size =
      THREE.MathUtils.lerp(s.from.size, s.to.size, travel) + flight * 28;
    const x = clamp(
        THREE.MathUtils.lerp(s.from.x, s.to.x, travel) + flight * 45,
        0,
        Math.max(0, innerWidth - size),
      ),
      y = THREE.MathUtils.lerp(s.from.y, s.to.y, travel) - flight * 55;
    root.position.set(
      x + size / 2 - innerWidth / 2,
      innerHeight / 2 - y - size / 2,
      0,
    );
    root.scale.setScalar(size / 5.5);
    dx = THREE.MathUtils.damp(dx, paused ? 0 : px, 4, dt);
    dy = THREE.MathUtils.damp(dy, paused ? 0 : py, 4, dt);
    const delta = scrollY - previousScroll;
    const velocity = clamp(delta / Math.max(dt, 1 / 60) / 1800, -1, 1);
    previousScroll = scrollY;
    if (Math.abs(delta) > 0.15) lastDirection = Math.sign(delta);
    direction = THREE.MathUtils.damp(
      direction,
      paused ? 0 : lastDirection * flight,
      5,
      dt,
    );
    bank = THREE.MathUtils.damp(bank, paused ? 0 : velocity, 5, dt);
    const angle = -0.6 + dx * 0.25 + direction * 0.22;
    // Positive pitch exposes the back in descent; negative pitch raises the beak in ascent.
    model.rotation.set(
      dy * 0.07 + direction * 0.72,
      angle,
      -direction * 0.14 -
        bank * flight * 0.17 +
        Math.sin(elapsed * 0.38) * 0.009,
    );
    model.position.y =
      Math.sin(elapsed * 0.8) * 0.018 + Math.sin(beat - 0.45) * flight * 0.055;
    head.rotation.y = dx * 0.25 + Math.sin(elapsed * 0.26) * 0.035;
    head.rotation.x = dy * 0.08 + direction * 0.24;
    // Anchor the midpoint of the talons to the controls while resting. Fade the
    // correction on takeoff so the same model can fly freely between sections.
    const heroWeight =
      (s.from.id === "inicio" ? 1 - travel : 0) +
      (s.to.id === "inicio" ? travel : 0);
    if (heroWeight > 0) {
      talons.set(0, -1.14, 0.38).applyEuler(model.rotation).add(model.position);
      const scale = size / 5.5;
      root.position.x -= talons.x * scale * heroWeight;
      root.position.y -= (talons.y + 1.14) * scale * heroWeight;
    }

    // Idle wing display on the hero; stronger wingbeats while travelling.
    const heroRest = s.from.id === "inicio" && s.to.id === "inicio";
    const idle = THREE.MathUtils.lerp(0.025, 0.23, heroWeight);
    const amplitude = paused ? 0 : THREE.MathUtils.lerp(idle, 0.68, flight);
    // Integrate phase so takeoff and landing never reset the wingbeat.
    if (!paused) beat += dt * THREE.MathUtils.lerp(1.55, 5.2, flight);
    head.rotation.z = bank * flight * 0.12;
    wings.forEach((wing, i) => {
      const sign = i === 0 ? -1 : 1;
      // Outer primaries flex slightly later than the shoulder.
      wing.userData.primaries.forEach((feather, index) => {
        const span = (index + 1) / wing.userData.primaries.length;
        feather.rotation.y =
          -0.12 + Math.sin(beat - span * 0.8) * amplitude * span * 0.28;
      });
      wing.rotation.z =
        -sign * (0.3 * (1 - flight) + Math.sin(beat) * amplitude * 0.58);
      wing.rotation.y = sign * (0.12 + Math.cos(beat) * amplitude);
      wing.userData.tip.rotation.y =
        sign * Math.cos(beat - 0.65) * amplitude * 0.72;
      wing.userData.tip.rotation.z =
        -sign * Math.sin(beat - 0.45) * amplitude * 0.12;
    });
    host.dataset.section = travel < 0.5 ? s.from.id : s.to.id;
    host.dataset.phase =
      flight > 0.05 ? "flying" : heroRest ? "idle-wingbeat" : "perched";
    host.dataset.progress = p.toFixed(4);
    host.dataset.direction =
      flight < 0.05 ? "rest" : lastDirection < 0 ? "up" : "down";
    renderer.render(scene, camera);
    host.hidden = false;
    if (!paused) request();
  }
  function resize() {
    renderer.setPixelRatio(
      Math.min(devicePixelRatio, innerWidth < 700 ? 1.5 : 2),
    );
    renderer.setSize(innerWidth, innerHeight);
    camera.left = -innerWidth / 2;
    camera.right = innerWidth / 2;
    camera.top = innerHeight / 2;
    camera.bottom = -innerHeight / 2;
    camera.updateProjectionMatrix();
    request();
  }
  addEventListener("scroll", request, { passive: true });
  addEventListener("resize", resize);
  document.fonts.ready.then(request);
  addEventListener("aquila-motion", (e) => {
    paused = e.detail.paused;
    request();
  });
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      cancelAnimationFrame(running);
      running = 0;
      last = 0;
    } else request();
  });
  renderer.domElement.addEventListener(
    "webglcontextlost",
    (e) => {
      e.preventDefault();
      cancelAnimationFrame(running);
      fallback();
    },
    { once: true },
  );
  request();
}
