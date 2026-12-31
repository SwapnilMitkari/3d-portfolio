// The six habit cards in real metal. Shapes, finishes, lettering and light are all made in code.
// The page moves the cards (see Habits.jsx); this only draws them where it is told.
import * as THREE from "three";
import { round, solid } from "../machine/model.js";
import { canvas as sheet, brushed, SANS, MONO } from "../machine/textures.js";

const W = 560; // a full-size card, in pixels
const H = (W * 22.05) / 35;
const EM = W / 35;
const THICK = 7;
const FAR = 2400; // how far the camera stands back
const PAD = 60; // room around the stage, so a turning card is never cut off

const DARK = "#1b1917";
// One finish per habit: face, edge, and the colour the lettering is filled with.
const FINISH = [
  { face: "#4a4a52", back: "#232328", rough: 0.4, metal: 1, coat: 0.55, edge: "#e6e6ea", ink: "#f6f5f2", dot: "#ff5a60" }, // black steel
  { face: "#d3161f", back: "#a3131a", rough: 0.38, metal: 1, coat: 0.45, edge: "#ffb3ab", ink: "#ffffff", dot: "#1a0405" }, // red anodised
  { face: "#f3ede0", back: "#ebe4d5", rough: 0.42, metal: 0, coat: 1, edge: "#e2bd6e", ink: DARK, dot: "#c81e26", glow: 0.2 }, // ivory ceramic, gold edge
  { face: "#626671", back: "#40444e", rough: 0.36, metal: 1, coat: 0.3, edge: "#f1f2f5", ink: "#ffffff", dot: "#ffc9ca" }, // titanium
  { face: "#15704a", back: "#0f4a31", rough: 0.4, metal: 0.85, coat: 1, edge: "#e2bd6e", ink: "#ffffff", dot: "#f3d37a" }, // green lacquer, gold edge
  { face: "#8a2027", back: "#54121a", rough: 0.38, metal: 1, coat: 0.5, edge: "#e8a58c", ink: "#ffffff", dot: "#ffa9a4" }, // dark red, copper edge
];

const pause = () => new Promise((r) => (window.requestIdleCallback ? requestIdleCallback(r, { timeout: 200 }) : setTimeout(r, 16)));

// A see-through sheet the size of a card, drawn in the same em units as the page's own cards.
const letters = (draw, px) => {
  const [c, x] = sheet(px, Math.round((px * H) / W));
  x.scale(px / 35, px / 35);
  x.textBaseline = "alphabetic";
  draw(x);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
};
const write = (x, text, at, y, size, { font = SANS, weight = 500, gap = 0, alpha = 1, color } = {}) => {
  x.save();
  if (color) x.fillStyle = color;
  x.globalAlpha = alpha;
  x.font = `${weight} ${size}px ${font}`;
  x.letterSpacing = `${gap * size}px`;
  x.fillText(text, at, y);
  const w = x.measureText(text).width;
  x.restore();
  return w;
};
const lines = (x, text, width) => {
  const out = [""];
  for (const word of text.split(" ")) {
    const next = out.at(-1) ? `${out.at(-1)} ${word}` : word;
    if (x.measureText(next).width > width) out.push(word);
    else out[out.length - 1] = next;
  }
  return out;
};
const pad = (n) => String(n).padStart(2, "0");

// A soft edge around the lettering: it reads as cut into the metal, and stays clear when a highlight passes behind it.
const pressed = (x, f) => {
  if (f.ink === DARK) return;
  x.shadowColor = "rgba(0,0,0,.6)";
  x.shadowBlur = 6;
  x.shadowOffsetY = -1;
};
const front = (h, i, total, f) => (x) => {
  if (f.ink !== DARK) {
    // The metal is a little darker along the top, so the name never washes out when a lamp sits right behind it.
    const g = x.createLinearGradient(0, 0, 0, 7);
    [[0, 0.44], [0.4, 0.38], [0.7, 0.13], [1, 0]].forEach(([at, a]) => g.addColorStop(at, `rgba(0,0,0,${a})`));
    x.fillStyle = g;
    x.beginPath();
    x.roundRect(0.1, 0.1, 34.8, 12, 1.25);
    x.fill();
  }
  x.fillStyle = x.strokeStyle = f.ink;
  pressed(x, f);
  write(x, h.title, 1.6, 2.45, 1.27, { weight: 600, gap: -0.015 });
  // Contactless mark
  x.lineWidth = 0.17;
  x.lineCap = "round";
  [[0.45, 0.6], [0.95, 0.62], [1.45, 0.64]].forEach(([r, a]) => {
    x.beginPath();
    x.arc(5.9, 6.45, r, -a, a);
    x.stroke();
  });
  write(x, h.metric, 1.6, 10.45, 2.2, { font: MONO, gap: 0.02 });
  write(x, "CARD HOLDER", 1.6, 18.35, 0.72, { font: MONO, gap: 0.12, alpha: 0.86 });
  write(x, "Swapnil Mitkari", 1.6, 19.95, 1);
  write(x, "HABIT", 11.4, 18.35, 0.72, { font: MONO, gap: 0.12, alpha: 0.86 });
  write(x, `${pad(i + 1)} / ${pad(total)}`, 11.4, 19.95, 1);
  const w = write(x, "S", 31.3, 19.95, 2, { weight: 600 });
  write(x, ".", 31.3 + w, 19.95, 2, { weight: 600, color: f.dot });
};

const back = (h, f) => (x) => {
  x.fillStyle = f.ink;
  pressed(x, f);
  let y = 6.55;
  if (h.tag) {
    write(x, `${h.tag} · QuickFarm`.toUpperCase(), 1.7, y, 0.8, { font: MONO, gap: 0.14, alpha: 0.9 });
    y += 1.75;
  }
  x.font = `500 1.14px ${SANS}`;
  for (const line of lines(x, h.body, 31.4)) {
    write(x, line, 1.7, y, 1.14);
    y += 1.72;
  }
  // Signature strip, with the number it moved
  x.shadowColor = "transparent";
  x.beginPath();
  x.roundRect(1.6, 17.1, 31.8, 3.5, 0.4);
  x.fillStyle = "#fbfaf7";
  x.fill();
  x.save();
  x.clip();
  x.strokeStyle = "#ece7dd";
  x.lineWidth = 0.5;
  for (let k = -4; k < 36; k += 1.4) {
    x.beginPath();
    x.moveTo(k, 20.8);
    x.lineTo(k + 4, 16.9);
    x.stroke();
  }
  x.restore();
  const w = write(x, h.metric, 2.6, 19.5, 1.75, { weight: 600, gap: -0.03, color: "#111" });
  x.font = `500 0.92px ${SANS}`;
  const label = lines(x, h.metricLabel, 29.2 - w);
  label.forEach((line, k) => write(x, line, 3.6 + w, 19.2 + (k - (label.length - 1) / 2) * 1.2, 0.92, { color: "#4c4c53" }));
};

// What is cut into the metal: fine rings.
const cuts = () => {
  const px = 1120;
  const [c, x] = sheet(px, Math.round((px * H) / W));
  x.fillStyle = "#fff";
  x.fillRect(0, 0, c.width, c.height);
  x.scale(px / 35, px / 35);
  x.strokeStyle = "#cfcfcf";
  x.lineWidth = 0.08;
  for (let r = 1.6; r < 40; r += 1.6) {
    x.beginPath();
    x.arc(30.8, 26, r, 0, Math.PI * 2);
    x.stroke();
  }
  // The rings fade out behind the name and the number, so nothing competes with the lettering.
  x.filter = "blur(14px)";
  x.fillStyle = "#fff";
  x.fillRect(-2, -2, 25, 5.4);
  x.fillRect(-2, 7.6, 15, 4.2);
  const src = x.getImageData(0, 0, c.width, c.height).data;
  const one = new Uint8Array(c.width * c.height);
  for (let i = 0; i < one.length; i++) one[(c.height - 1 - Math.floor(i / c.width)) * c.width + (i % c.width)] = src[i * 4];
  const t = new THREE.DataTexture(one, c.width, c.height, THREE.RedFormat);
  t.minFilter = THREE.LinearMipmapLinearFilter;
  t.magFilter = THREE.LinearFilter;
  t.generateMipmaps = true;
  t.unpackAlignment = 1;
  t.anisotropy = 4;
  t.needsUpdate = true;
  return t;
};

const chipLines = () => {
  const [c, x] = sheet(256, 190);
  x.fillStyle = "#fff";
  x.fillRect(0, 0, 256, 190);
  x.strokeStyle = "#6b4a12";
  x.lineWidth = 6;
  x.stroke(new Path2D("M0 64h84v62H0M256 64h-84v62h84M84 0v190M172 0v190M84 95h88"));
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
};

const softShade = () => {
  const [c, x] = sheet(256, 176);
  x.filter = "blur(8px)";
  x.fillStyle = "#000";
  x.beginPath();
  x.roundRect(27, 27, 202, 122, 9);
  x.fill();
  return new THREE.CanvasTexture(c);
};

// Flat faces mirror one single spot of the room. Bending the normals very slightly, like a real pressed
// card, lets the lights sweep across the whole face.
const cardBody = () => {
  const g = solid(round(W, H, 21), -THICK / 2, THICK / 2, 1.9, 14);
  const p = g.attributes.position, n = g.attributes.normal, uv = g.attributes.uv;
  const lid = g.groups[0], v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / W + 0.5, p.getY(i) / H + 0.5);
  for (let i = lid.start; i < lid.start + lid.count; i++) {
    const s = p.getZ(i) > 0 ? 1 : -1;
    v.set((p.getX(i) / W) * 0.34, (p.getY(i) / H) * 0.12, s).normalize();
    n.setXYZ(i, v.x, v.y, v.z);
    if (s < 0) uv.setX(i, 1 - uv.getX(i));
  }
  g.clearGroups();
  const half = lid.count / 2;
  const topFirst = p.getZ(lid.start) > 0;
  g.addGroup(lid.start, half, topFirst ? 0 : 1);
  g.addGroup(lid.start + half, half, topFirst ? 1 : 0);
  g.addGroup(lid.start + lid.count, p.count - lid.start - lid.count, 2);
  return g;
};

// The photo studio: a grey room, lighter overhead, with soft-edged lamps. The soft edges matter: a hard one
// shows up in the metal as a straight line.
const studio = (renderer) => {
  const s = new THREE.Scene();
  const room = new THREE.SphereGeometry(70, 32, 24);
  const at = room.attributes.position, tint = new Float32Array(at.count * 3), c = new THREE.Color();
  for (let i = 0; i < at.count; i++) {
    const up = at.getY(i) / 140 + 0.5;
    c.set("#1b1a1c").lerp(new THREE.Color("#8d8c92"), up * up);
    tint.set([c.r, c.g, c.b], i * 3);
  }
  room.setAttribute("color", new THREE.BufferAttribute(tint, 3));
  s.add(new THREE.Mesh(room, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide })));
  const [cv, x] = sheet(128, 128);
  x.fillRect(0, 0, 128, 128);
  x.filter = "blur(13px)";
  x.fillStyle = "#fff";
  x.fillRect(30, 30, 68, 68);
  const soft = new THREE.CanvasTexture(cv);
  const lamp = (w, h, power, at, roll = 0, color = "#ffffff") => {
    const m = new THREE.Mesh(
      new THREE.PlaneGeometry(w * 1.8, h * 1.8),
      new THREE.MeshBasicMaterial({ map: soft, color: new THREE.Color(color).multiplyScalar(power), side: THREE.DoubleSide, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })
    );
    m.position.set(...at);
    m.lookAt(0, 0, 0);
    m.rotateZ(roll);
    s.add(m);
  };
  lamp(40, 30, 2.6, [-32, 24, 22]); // the main softbox, off to the side
  lamp(30, 40, 0.75, [6, 2, 50]); // a wide, gentle fill, so a card held flat still glows
  lamp(7, 90, 2.1, [11, 4, 46], 0.5); // the diagonal streak across the face
  lamp(4, 60, 10, [42, 4, 8]); // strips for the edges
  lamp(4, 60, 8, [-44, -4, -2]);
  lamp(70, 7, 2.4, [0, 46, 4]);
  lamp(60, 12, 1.4, [4, -42, 18], 0, "#ffdcc8");
  const pm = new THREE.PMREMGenerator(renderer);
  const t = pm.fromScene(s, 0.02).texture;
  pm.dispose();
  return t;
};

export const createCards = async ({ canvas, habits, onLost }) => {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.autoClear = false;
  const trim = new THREE.Plane(new THREE.Vector3(0, 1, 0), 1e5);
  renderer.clippingPlanes = [trim];
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(20, 1, 900, 4200);
  scene.environment = studio(renderer);
  const key = new THREE.DirectionalLight("#fff4e8", 0.9);
  key.position.set(-500, 700, 900);
  scene.add(key);

  await Promise.race([
    Promise.all([
      document.fonts.load('600 40px "Inter"'),
      document.fonts.load('500 40px "Inter"'),
      document.fonts.load('500 40px "JetBrains Mono"', habits.map((h) => h.metric).join("") + "CARD HOLDER · 0"),
    ]),
    new Promise((r) => setTimeout(r, 2500)),
  ]).catch(() => {});

  const trash = [];
  const keep = (o) => (trash.push(o), o);
  const body = keep(cardBody());
  const page = keep(new THREE.PlaneGeometry(W, H));
  const stripe = keep(new THREE.PlaneGeometry(W - 3, 3.1 * EM));
  const chip = keep(solid(round(3.5 * EM, 2.6 * EM, 0.42 * EM), 0, 2.2, 0.6, 8));
  {
    const p = chip.attributes.position, uv = chip.attributes.uv;
    for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / (3.5 * EM) + 0.5, p.getY(i) / (2.6 * EM) + 0.5);
  }
  const grain = keep(brushed());
  grain.repeat.set(1, 1);
  const gold = keep(new THREE.MeshPhysicalMaterial({ color: "#dcb260", metalness: 1, roughness: 0.3, map: keep(chipLines()) }));
  const tape = keep(new THREE.MeshPhysicalMaterial({ color: "#0b0b0d", metalness: 0.2, roughness: 0.38, clearcoat: 0.5, clearcoatRoughness: 0.3 }));
  // The shadow is drawn first, under everything, or a turning card would swing behind its own shadow.
  const shadeMat = keep(
    new THREE.MeshBasicMaterial({ map: keep(softShade()), opacity: 0.3, depthWrite: false, depthTest: false, toneMapped: false, blending: THREE.CustomBlending, blendSrcAlpha: THREE.OneFactor, blendDstAlpha: THREE.OneMinusSrcAlphaFactor })
  );
  const shadeGeo = keep(new THREE.PlaneGeometry(W * 1.27, H * 1.45));
  const sharp = Math.min(window.devicePixelRatio || 1, 2) > 1.25 ? 1680 : 1400;

  const cut = keep(cuts());
  const cards = [];
  for (let i = 0; i < habits.length; i++) {
    const h = habits[i], f = FINISH[i % FINISH.length];
    const metal = { metalness: f.metal, roughness: f.rough, roughnessMap: grain, clearcoat: f.coat, clearcoatRoughness: 0.14, emissive: f.face, emissiveIntensity: f.glow || 0 };
    const face = keep(new THREE.MeshPhysicalMaterial({ ...metal, color: f.face, bumpMap: cut, bumpScale: 2.2 }));
    const rear = keep(new THREE.MeshPhysicalMaterial({ ...metal, color: f.back, roughness: f.rough + 0.16, clearcoat: f.coat * 0.4 }));
    const edge = keep(new THREE.MeshPhysicalMaterial({ color: f.edge, metalness: 1, roughness: 0.12 }));
    const ink = (t) => keep(new THREE.MeshBasicMaterial({ map: keep(t), transparent: true, toneMapped: false, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
    const turn = new THREE.Group();
    turn.rotation.order = "ZXY";
    turn.add(new THREE.Mesh(body, [face, rear, edge]));
    const a = new THREE.Mesh(page, ink(letters(front(h, i, habits.length, f), sharp)));
    a.position.z = THICK / 2 + 0.25;
    await pause();
    const b = new THREE.Mesh(page, ink(letters(back(h, f), sharp)));
    b.position.z = -THICK / 2 - 0.25;
    b.rotation.y = Math.PI;
    const c = new THREE.Mesh(chip, gold);
    c.position.set(-W / 2 + 3.35 * EM, H / 2 - 6.45 * EM, THICK / 2 - 0.8);
    const s = new THREE.Mesh(stripe, tape);
    s.position.set(0, H / 2 - 3 * EM, -THICK / 2 - 0.35);
    s.rotation.y = Math.PI;
    turn.add(a, b, c, s);
    const root = new THREE.Group();
    const shade = new THREE.Mesh(shadeGeo, shadeMat);
    shade.position.set(0, -4, -30);
    shade.renderOrder = -1;
    root.add(shade, turn);
    root.visible = false;
    scene.add(root);
    cards.push({ root, turn, shade });
    await pause();
  }

  let dpr = Math.min(window.devicePixelRatio || 1, 2);
  let w = 0, hgt = 0, slow = 1 / 60, seen = 0;
  const fit = (stageW, stageH) => {
    w = stageW + PAD * 2;
    hgt = stageH + PAD * 2;
    canvas.style.cssText = `left:${-PAD}px;top:${-PAD}px;width:${w}px;height:${hgt}px`;
    renderer.setPixelRatio(dpr);
    renderer.setSize(w, hgt, false);
    camera.aspect = w / hgt;
    camera.fov = (Math.atan(hgt / 2 / FAR) * 360) / Math.PI;
    camera.position.set(stageW / 2, -stageH / 2, FAR);
    camera.updateProjectionMatrix();
  };
  const D = Math.PI / 180;

  // poses: one per card: { x, y, scale, spin, tip, yaw, order, floor }. x and y are the card's centre on the page.
  const render = (poses, light, full, dt) => {
    scene.environmentRotation.set(light[1] * 0.12, -light[0] * 0.55, 0);
    renderer.clear();
    const list = poses.map((q, i) => [q, cards[i]]).sort((m, n) => m[0].order - n[0].order);
    for (const [q, c] of list) {
      c.root.position.set(q.x, -q.y, 0);
      c.root.scale.setScalar(q.scale * full);
      c.turn.rotation.set(-q.tip * D, q.yaw * D, -q.spin * D);
      c.shade.rotation.z = -q.spin * D;
      c.shade.scale.x = Math.max(0.12, Math.abs(Math.cos(q.yaw * D))) * (q.order < 30 ? 0.91 : 1);
      trim.constant = q.floor;
      c.root.visible = true;
      renderer.clearDepth();
      renderer.render(scene, camera);
      c.root.visible = false;
    }
    // Slow device: give up some sharpness first.
    if (dt > 0 && dt < 0.2) {
      slow = slow * 0.94 + dt * 0.06;
      if (++seen > 80 && slow > 1 / 40 && dpr > 1) {
        dpr = Math.max(1, dpr - 0.25);
        seen = 0;
        fit(w - PAD * 2, hgt - PAD * 2);
      }
    }
  };

  canvas.addEventListener("webglcontextlost", onLost);
  cards.forEach((c) => (c.root.visible = true));
  await renderer.compileAsync(scene, camera).catch(() => {});
  cards.forEach((c) => (c.root.visible = false));

  return {
    fit,
    render,
    info: () => ({ dpr, ms: Math.round(slow * 1000), calls: renderer.info.render.calls, textures: renderer.info.memory.textures }),
    destroy: () => {
      canvas.removeEventListener("webglcontextlost", onLost);
      trash.forEach((o) => o.dispose());
      scene.environment.dispose();
      renderer.dispose();
    },
  };
};
