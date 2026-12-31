// The payment machine in the UPI simulator, built from code. All sizes are in millimetres.
// x is across, y is up the machine, z comes out of the screen.
import * as THREE from "three";
import { toCreasedNormals } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import * as T from "./textures.js";

export const round = (w, h, r, cx = 0, cy = 0, P = THREE.Shape) => {
  const s = new P();
  const x = cx - w / 2, y = cy - h / 2;
  s.moveTo(x + r, y);
  s.lineTo(x + w - r, y);
  s.absarc(x + w - r, y + r, r, -Math.PI / 2, 0);
  s.lineTo(x + w, y + h - r);
  s.absarc(x + w - r, y + h - r, r, 0, Math.PI / 2);
  s.lineTo(x + r, y + h);
  s.absarc(x + r, y + h - r, r, Math.PI / 2, Math.PI);
  s.lineTo(x, y + r);
  s.absarc(x + r, y + r, r, Math.PI, Math.PI * 1.5);
  return s;
};
const hole = (w, h, r, cx = 0, cy = 0) => round(w, h, r, cx, cy, THREE.Path);

// A flat outline becomes a solid with a small polished edge: that edge is where the light sits.
export const solid = (shape, z0, z1, bevel = 0.4, seg = 10, pillow = false) => {
  const g = new THREE.ExtrudeGeometry(shape, {
    depth: z1 - z0 - bevel * 2,
    bevelEnabled: bevel > 0,
    bevelSize: bevel,
    bevelThickness: bevel,
    bevelOffset: -bevel,
    bevelSegments: 3,
    curveSegments: seg,
  });
  g.translate(0, 0, z0 + bevel);
  const out = toCreasedNormals(g, 0.55);
  if (!pillow) {
    // Keep the flat faces truly flat, so reflections run straight across them.
    const { start, count } = out.groups[0];
    const p = out.attributes.position, n = out.attributes.normal, mid = (z0 + z1) / 2;
    for (let i = start; i < start + count; i++) n.setXYZ(i, 0, 0, p.getZ(i) > mid ? 1 : -1);
  }
  return out;
};

export const BODY = { w: 84, h: 176, r: 15 };
const KEYS = [
  ["1", -22, -8], ["2", 0, -8], ["3", 22, -8],
  ["4", -22, -23], ["5", 0, -23], ["6", 22, -23],
  ["7", -22, -38], ["8", 0, -38], ["9", 22, -38],
  ["*", -22, -53], ["0", 0, -53], ["#", 22, -53],
  ["✕", -22, -69, "#d9262c"], ["<", 0, -69, "#e0a11b"], ["✓", 22, -69, "#1f9d5c"],
];

export const buildMachine = () => {
  const root = new THREE.Group();
  const parts = [];
  const materials = [];
  const grain = T.grain();
  const brushed = T.brushed();
  brushed.repeat.set(1 / 90, 1 / 90);

  const part = (id, { order, lift, box }) => {
    const obj = new THREE.Group();
    const p = { id, obj, order, lift: new THREE.Vector3(0, 0, lift), box, mats: [], focus: 1 };
    parts.push(p);
    root.add(obj);
    // Each part owns its materials, so it can brighten or dim by itself.
    p.mat = (opts, Type = THREE.MeshPhysicalMaterial) => {
      const m = new Type(opts);
      m.userData = { color: m.color?.clone(), env: opts.envMapIntensity ?? 1 };
      p.mats.push(m);
      materials.push(m);
      return m;
    };
    p.add = (geo, mat, { cast = true, receive = true, to = obj } = {}) => {
      const mesh = new THREE.Mesh(geo, mat);
      mesh.castShadow = cast;
      mesh.receiveShadow = receive;
      to.add(mesh);
      return mesh;
    };
    p.polished = (color = "#d8d6d2") => p.mat({ color, metalness: 1, roughness: 0.12 });
    p.satin = (color) => p.mat({ color, metalness: 1, roughness: 0.42, roughnessMap: brushed, anisotropy: 0.75, anisotropyRotation: 0 });
    p.plastic = (color, extra) => {
      const n = grain.normal.clone(), r = grain.rough.clone();
      n.repeat.set(1 / 24, 1 / 24);
      r.repeat.set(1 / 24, 1 / 24);
      return p.mat({ color, metalness: 0, roughness: 0.62, normalMap: n, normalScale: new THREE.Vector2(0.35, 0.35), roughnessMap: r, ...extra });
    };
    return p;
  };

  /* 1 · Screen */
  const screen = part("screen", { order: 1, lift: 104, box: [0, 38, 6, 35, 30] });
  screen.add(solid(round(70, 60, 5, 0, 38), 4.6, 7.4, 0.35), [screen.mat({ color: "#08080a", roughness: 0.3 }), screen.polished("#8f8d8a")]);
  const [dc, dx] = T.canvas(640, 540);
  const dtex = new THREE.CanvasTexture(dc);
  dtex.colorSpace = THREE.SRGBColorSpace;
  dtex.anisotropy = 8;
  const display = screen.add(new THREE.PlaneGeometry(64, 54), screen.mat({ map: dtex, toneMapped: false }, THREE.MeshBasicMaterial), { cast: false, receive: false });
  display.position.set(0, 38, 7.5);
  // Glass only adds its reflections on top of the display.
  const glass = screen.add(new THREE.ShapeGeometry(round(69, 59, 4.6, 0, 38)), screen.mat({ color: "#000", roughness: 0.04, metalness: 0, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, clearcoat: 1, clearcoatRoughness: 0.02, envMapIntensity: 0.22 }), { cast: false, receive: false });
  glass.position.z = 7.9;

  /* 2 · Keypad */
  const keypad = part("keypad", { order: 0.86, lift: 74, box: [0, -38, 8, 32, 37] });
  const keyGeo = solid(round(18.4, 10.8, 3.4), 0, 6.4, 0.8, 6, true);
  const keySide = keypad.mat({ color: "#1b1b1e", roughness: 0.35, clearcoat: 0.6, clearcoatRoughness: 0.3 });
  const keyFace = keypad.plastic("#2f2f34", { clearcoat: 0.25, clearcoatRoughness: 0.45 });
  const labelGeo = new THREE.PlaneGeometry(14, 8.2);
  const keys = KEYS.map(([text, x, y, color], i) => {
    const g = new THREE.Group();
    g.position.set(x, y, 3.8);
    const face = color ? keypad.plastic(color, { clearcoat: 0.5, clearcoatRoughness: 0.3 }) : keyFace;
    keypad.add(keyGeo, [face, color ? face : keySide], { to: g });
    const l = keypad.add(labelGeo, keypad.mat({ map: T.label(text), transparent: true, depthWrite: false }, THREE.MeshBasicMaterial), { cast: false, receive: false, to: g });
    l.position.z = 6.46;
    keypad.obj.add(g);
    return { g, z: 3.8, i };
  });

  /* 3 · Front frame */
  const frame = part("frame", { order: 0.7, lift: 46, box: [0, 0, 6, 42, 88] });
  const face = round(BODY.w, BODY.h, BODY.r);
  face.holes.push(hole(70.8, 60.8, 5.3, 0, 38));
  KEYS.forEach(([, x, y]) => face.holes.push(hole(19.4, 11.8, 3.8, x, y)));
  frame.add(solid(face, 3.6, 7.2, 0.7, 14), [frame.satin("#626166"), frame.polished("#cfccc8")]);
  const mark = frame.add(new THREE.PlaneGeometry(24, 6), frame.mat({ map: T.label("S.Mitkari", { w: 480, h: 120, size: 82, color: "#f1efe9" }), transparent: true, depthWrite: false }, THREE.MeshBasicMaterial), { cast: false, receive: false });
  mark.position.set(-22, 76.5, 7.28);
  const ledGeo = solid(round(6, 1.9, 0.95), 0, 0.5, 0.1, 5);
  const ledGlow = T.glow("rgba(64,255,150,.9)");
  const leds = [6, 14.5, 23, 31.5].map((x) => {
    const m = frame.mat({ color: "#123a26", toneMapped: false }, THREE.MeshBasicMaterial);
    const led = frame.add(ledGeo, m, { cast: false, receive: false });
    led.position.set(x, 76.5, 7.1);
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: ledGlow, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0 }));
    s.scale.setScalar(15);
    s.position.set(x, 76.5, 8);
    frame.obj.add(s);
    return { m, s };
  });

  /* 4 · Antenna: the coil a card talks to */
  const antenna = part("antenna", { order: 0.56, lift: 18, box: [0, 38, 3, 37, 32] });
  antenna.add(solid(round(75, 65, 7, 0, 38), 2.2, 2.6, 0.05), antenna.mat({ color: "#b5651d", roughness: 0.35, transparent: true, opacity: 0.42, side: THREE.DoubleSide }), { cast: false });
  const copper = antenna.mat({ color: "#e08a4c", metalness: 1, roughness: 0.2 });
  for (let i = 0; i < 6; i++) {
    const pts = round(72 - i * 3.4, 62 - i * 3.4, Math.max(2, 6 - i * 0.6), 0, 38).getSpacedPoints(120).slice(0, -1).map((p) => new THREE.Vector3(p.x, p.y, 3));
    antenna.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, true), 160, 0.55, 6, true), copper);
  }

  /* 5 · Circuit board */
  const board = part("board", { order: 0.42, lift: -14, box: [0, -21, 0, 37, 61] });
  const bt = T.board();
  bt.map.repeat.set(1 / 74, 1 / 122);
  bt.map.offset.set(0.5, 0.5 + 21 / 122);
  bt.metal.repeat.copy(bt.map.repeat);
  bt.metal.offset.copy(bt.map.offset);
  board.add(solid(round(74, 122, 4, 0, -21), -1.4, 0, 0.1), [board.mat({ map: bt.map, metalnessMap: bt.metal, metalness: 0.85, roughness: 0.38 }), board.mat({ color: "#6d5a2e", roughness: 0.5 })]);
  const chip = board.mat({ color: "#0c0c0e", roughness: 0.42, clearcoat: 0.4, clearcoatRoughness: 0.35 });
  const shield = board.satin("#85837f");
  const shieldEdge = board.polished();
  [[-14, 16, 24, 24], [18, 22, 18, 14], [20, 2, 14, 14], [-20, -14, 14, 10], [4, -18, 12, 18]].forEach(([x, y, w, h], i) => {
    board.add(solid(round(w, h, 1, x, y), 0, i ? 1.6 : 2.4, 0.18, 3), i ? chip : [shield, shieldEdge]);
  });
  const cap = board.mat({ color: "#c7a26a", roughness: 0.5 });
  const capGeo = new THREE.BoxGeometry(2, 1.1, 0.9);
  const caps = new THREE.InstancedMesh(capGeo, cap, 36);
  const m4 = new THREE.Matrix4();
  for (let i = 0; i < 36; i++) caps.setMatrixAt(i, m4.makeTranslation(-32 + (i % 12) * 5.8, -34 - Math.floor(i / 12) * 5, 0.5));
  board.obj.add(caps);

  /* 6 · Printer */
  const printer = part("printer", { order: 0.3, lift: -50, box: [0, 61, -12, 37, 17] });
  const roll = printer.add(new THREE.CylinderGeometry(13.5, 13.5, 57, 48), [printer.mat({ color: "#f7f5ef", roughness: 0.85 }), printer.mat({ map: rollEnd(), roughness: 0.9 }), printer.mat({ map: rollEnd(), roughness: 0.9 })]);
  roll.rotation.z = Math.PI / 2;
  roll.position.set(0, 61, -14);
  const roller = printer.add(new THREE.CylinderGeometry(2.6, 2.6, 60, 24), printer.mat({ color: "#17171a", roughness: 0.55 }));
  roller.rotation.z = Math.PI / 2;
  roller.position.set(0, 80, -4);
  printer.add(new THREE.BoxGeometry(66, 6, 2.4), printer.satin("#8d8a85")).position.set(0, 73.5, 1);
  const gearGeo = solid(gear(5.2, 16), 0, 2.4, 0.2, 4);
  const gearMat = printer.mat({ color: "#e1262d", roughness: 0.45 });
  const gears = [[34, 80, -4, 1], [34, 69.4, -4, -1]].map(([x, y, z, d]) => {
    const g = printer.add(gearGeo, gearMat);
    g.rotation.y = Math.PI / 2;
    g.position.set(x, y, z);
    return { g, d };
  });
  const bracket = printer.polished("#7d7b78");
  [-31.5, 31.5].forEach((x) => (printer.add(new THREE.BoxGeometry(1.2, 32, 18), bracket).position.set(x, 64, -11)));

  /* 7 · Card reader */
  const reader = part("reader", { order: 0.3, lift: -50, box: [0, -63, -8, 30, 22] });
  const steel = [reader.satin("#86847f"), reader.polished()];
  const plate = round(60, 44, 3, 0, -63);
  plate.holes.push(hole(20, 18, 2, 0, -58));
  reader.add(solid(plate, -5, -3.6, 0.2), steel);
  reader.add(solid(round(60, 44, 3, 0, -63), -11, -9.4, 0.2), steel);
  [-29, 29].forEach((x) => (reader.add(new THREE.BoxGeometry(1.6, 42, 5), steel[0]).position.set(x, -63, -7.2)));
  const gold = reader.mat({ color: "#e8b54a", metalness: 1, roughness: 0.18 });
  for (let i = 0; i < 8; i++) reader.add(solid(round(4, 2.6, 0.6), 0, 0.8, 0.12, 3), gold).position.set(i % 2 ? 4.5 : -4.5, -51.5 - Math.floor(i / 2) * 4.2, -8);

  /* 8 · Battery */
  const battery = part("battery", { order: 0.16, lift: -78, box: [0, -4, -11, 32, 22] });
  battery.add(solid(round(64, 44, 5, 0, -4), -15.4, -5.6, 1.6), battery.mat({ color: "#e9e6df", roughness: 0.5, clearcoat: 0.4, clearcoatRoughness: 0.4 }));
  const bl = battery.add(new THREE.PlaneGeometry(50, 14), battery.mat({ map: T.label("7.2 V  Li-ion", { w: 700, h: 196, size: 96, color: "#151515", font: T.MONO }), transparent: true, depthWrite: false }, THREE.MeshBasicMaterial), { cast: false, receive: false });
  bl.position.set(0, -4, -5.5);

  /* 9 · Back shell, in the site's red */
  const shell = part("shell", { order: 0, lift: -112, box: [0, 0, -8, 42, 88] });
  const red = shell.mat({ color: "#c3121b", roughness: 0.5, envMapIntensity: 0.55, clearcoat: 1, clearcoatRoughness: 0.08, side: THREE.DoubleSide });
  const ring = round(BODY.w, BODY.h, BODY.r);
  ring.holes.push(hole(BODY.w - 4.4, BODY.h - 4.4, BODY.r - 2.2));
  shell.add(solid(ring, -16, 3.4, 0.7, 14), red);
  const back = round(BODY.w - 1, BODY.h - 1, BODY.r - 0.5);
  back.holes.push(hole(72, 34, 4, 0, 61));
  shell.add(solid(back, -17.6, -15.8, 0.6, 14), red);
  // The hump over the paper roll: half a tube with closed ends.
  const hump = shell.add(new THREE.CylinderGeometry(18, 18, 73, 40, 1, true, Math.PI / 2, Math.PI), red);
  hump.rotation.z = Math.PI / 2;
  hump.position.set(0, 61, -16.2);
  const end = new THREE.CircleGeometry(18, 40, 0, Math.PI);
  end.applyMatrix4(new THREE.Matrix4().makeBasis(new THREE.Vector3(0, 1, 0), new THREE.Vector3(0, 0, -1), new THREE.Vector3(-1, 0, 0)));
  [-36.5, 36.5].forEach((x) => shell.add(end, red).position.set(x, 61, -16.2));
  // The back carries what these machines did, on a metal plate held by four screws.
  const plateBack = shell.add(solid(round(64, 39, 3, 0, 0), 0, 1, 0.25, 6), [shell.mat({ color: "#161618", metalness: 0.4, roughness: 0.6, envMapIntensity: 0.4 }), shell.polished()]);
  plateBack.rotation.y = Math.PI;
  plateBack.position.set(0, -8, -17.4);
  const engraved = shell.add(new THREE.PlaneGeometry(59, 33), shell.mat({ map: T.plate(), transparent: true, depthWrite: false }, THREE.MeshBasicMaterial), { cast: false, receive: false });
  engraved.rotation.y = Math.PI;
  engraved.position.set(0, -8, -18.5);
  const screwMat = shell.polished("#8c8a88"), rubber = shell.mat({ color: "#141416", roughness: 0.8 });
  const screwGeo = new THREE.CylinderGeometry(2.1, 2.3, 1, 24), footGeo = new THREE.CylinderGeometry(4.6, 4.8, 1.8, 32);
  [[-33, 36], [33, 36], [-33, -34], [33, -34]].forEach(([x, y]) => { const s = shell.add(screwGeo, screwMat, { cast: false }); s.rotation.x = Math.PI / 2; s.position.set(x, y, -17.8); });
  [[-30, -74], [30, -74]].forEach(([x, y]) => { const f = shell.add(footGeo, rubber, { cast: false }); f.rotation.x = Math.PI / 2; f.position.set(x, y, -18.2); });
  const slot = shell.add(new THREE.BoxGeometry(61, 1, 3.4), shell.mat({ color: "#050505", roughness: 1 }), { cast: false });
  slot.position.set(0, 87.8, 0.6);

  /* The receipt: a strip of paper that grows out of the slot */
  const N = 40;
  const paperGeo = new THREE.PlaneGeometry(T.RECEIPT.w, 1, 1, N);
  const paperMat = new THREE.MeshStandardMaterial({ roughness: 0.9, side: THREE.DoubleSide, transparent: true });
  materials.push(paperMat);
  paperMat.userData = { env: 0.55 };
  const paper = new THREE.Mesh(paperGeo, paperMat);
  paper.castShadow = false;
  paper.frustumCulled = false;
  const paperHolder = new THREE.Group();
  paperHolder.add(paper);
  root.add(paperHolder);
  const layPaper = (L, sway) => {
    paper.visible = L > 0.5;
    if (!paper.visible) return;
    const pos = paperGeo.attributes.position, uv = paperGeo.attributes.uv;
    let y = 86.5, z = 0.8;
    const step = L / N;
    for (let i = N; i >= 0; i--) {
      const s = i * step; // distance from the free end
      const d = L - s; // distance from the slot
      const curl = Math.max(0, 1 - s / 26);
      const angle = 0.1 + d * 0.0022 + sway * (d / 100) - curl * curl * 0.95;
      for (let k = 0; k < 2; k++) {
        pos.setY(i * 2 + k, y);
        pos.setZ(i * 2 + k, z);
        uv.setY(i * 2 + k, 1 - s / T.RECEIPT.h);
      }
      y += Math.cos(angle) * step;
      z -= Math.sin(angle) * step;
    }
    pos.needsUpdate = uv.needsUpdate = true;
    paperGeo.computeVertexNormals();
  };

  /* The phone that taps */
  const phone = new THREE.Group();
  const pm = (o) => {
    const m = new THREE.MeshPhysicalMaterial(o);
    m.userData = { env: 1 };
    materials.push(m);
    return m;
  };
  const slab = new THREE.Mesh(solid(round(70, 144, 11), 0, 7.6, 0.9, 12), [pm({ color: "#0b0b0d", roughness: 0.2 }), pm({ color: "#a9a6a2", metalness: 1, roughness: 0.22 })]);
  slab.castShadow = true;
  phone.add(slab);
  const phoneScreen = new THREE.Mesh(new THREE.ShapeGeometry(round(65.5, 139.5, 9)), new THREE.MeshBasicMaterial({ map: T.phoneScreen(), toneMapped: false }));
  phoneScreen.position.z = 7.7;
  phone.add(phoneScreen);
  phone.visible = false;
  root.add(phone);

  /* Blueprint: the same geometry, drawn as edges */
  let wires = null;
  const wireMat = new THREE.LineBasicMaterial({ color: "#f6f5f2", transparent: true, opacity: 0.75 });
  const setBlueprint = (on) => {
    if (on && !wires) {
      wires = [];
      const cache = new Map();
      parts.forEach((p) => p.obj.traverse((m) => {
        if (!m.isMesh || m.isInstancedMesh || m.geometry.type === "PlaneGeometry" || m === glass) return;
        if (!cache.has(m.geometry)) cache.set(m.geometry, new THREE.EdgesGeometry(m.geometry, 28));
        wires.push([m, new THREE.LineSegments(cache.get(m.geometry), wireMat)]);
      }));
      wires.forEach(([m, w]) => m.add(w));
    }
    wires?.forEach(([, w]) => (w.visible = on));
    parts.forEach((p) => p.mats.forEach((m) => { m.visible = !on; }));
    return on;
  };

  return { root, parts, materials, keys, leds, gears, roll, phone, paper, paperHolder, paperMat, layPaper, setBlueprint, display: { ctx: dx, tex: dtex, w: 640, h: 540 } };
};

const gear = (r, teeth) => {
  const s = new THREE.Shape();
  for (let i = 0; i < teeth * 4; i++) {
    const a = (i / (teeth * 4)) * Math.PI * 2;
    const k = i % 4 < 2 ? r : r - 1.1;
    s[i ? "lineTo" : "moveTo"](Math.cos(a) * k, Math.sin(a) * k);
  }
  const h = new THREE.Path();
  h.absarc(0, 0, 1.3, 0, Math.PI * 2);
  s.holes.push(h);
  return s;
};

const rollEnd = () => {
  const [c, x] = T.canvas(256, 256);
  x.fillStyle = "#efece4";
  x.fillRect(0, 0, 256, 256);
  x.strokeStyle = "rgba(0,0,0,.13)";
  for (let r = 34; r < 128; r += 4) {
    x.beginPath();
    x.arc(128, 128, r, 0, 7);
    x.stroke();
  }
  x.fillStyle = "#6d5a48";
  x.beginPath();
  x.arc(128, 128, 32, 0, 7);
  x.fill();
  x.fillStyle = "#111";
  x.beginPath();
  x.arc(128, 128, 24, 0, 7);
  x.fill();
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
};
