// The 3D stage behind the UPI simulator: studio light, camera script, and the machine's own screen.
// Loaded only when the visitor gets close to the section (see BreakPayment.jsx).
import * as THREE from "three";
import { buildMachine } from "./model.js";
import * as T from "./textures.js";
import * as sound from "./sound.js";
import { askTurn, dropTurn, takeTurn } from "../components/soundTurn.js";
import { machineParts, receiptRows } from "../data/machine.js";

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const mix = (a, b, t) => a + (b - a) * t;
const smooth = (t) => t * t * (3 - 2 * t);
const FOV = 24;

/* Camera script, one cue per beat of the scroll. 0 to 1: the simulator. 1 to 7: taken apart. 7 to 8: rebuilt.
   frame is how many millimetres must fit on screen, so the same cue works on a phone and a monitor. */
const cues = [
  { at: 0, rot: [-0.16, -0.5, 0.07], look: [0, 8, 0], frame: [120, 250], side: 0.2, phoneUp: 0.225, apart: 0, dark: 0 },
  { at: 0.3, rot: [-0.16, -0.42, 0.06], look: [0, 8, 0], frame: [120, 250], side: 0.2, phoneUp: 0.225, apart: 0, dark: 0 },
  { at: 1, rot: [-0.95, -0.1, 0.5], look: [0, 0, 0], frame: [170, 230], side: 0, phoneUp: 0.12, apart: 0, dark: 1 },
  { at: 1.75, rot: [-1.12, 0, 0.74], look: [0, 0, -3], frame: [205, 334], side: 0, phoneUp: 0.13, apart: 1, dark: 1 },
  { at: 6.35, rot: [-1.05, 0, 0.98], look: [0, 0, -3], frame: [205, 334], side: 0, phoneUp: 0.13, apart: 1, dark: 1 },
  { at: 7.0, rot: [-0.5, 2.5, 0.5], look: [0, 0, 0], frame: [130, 240], side: -0.16, phoneUp: 0.14, apart: 0, dark: 1 },
  { at: 7.45, rot: [-0.2, 3.5, 0.16], look: [0, 0, 0], frame: [130, 240], side: -0.18, phoneUp: 0.14, apart: 0, dark: 1 },
  { at: 8, rot: [-0.14, Math.PI * 2 + 0.42, -0.05], look: [0, 8, 0], frame: [120, 250], side: -0.18, phoneUp: 0.17, apart: 0, dark: 0 },
];
// While a payment is being broken, the camera moves in to read the machine's screen.
const near = { rot: [-0.1, -0.34, 0.05], look: [0, 16, 4], frame: [104, 196] };
const FIRST = 1.8;
const EACH = 0.74;

const values = (c) => [...c.rot, ...c.look, ...c.frame, c.side, c.phoneUp, c.apart, c.dark];
const cueAt = (t) => {
  let i = cues.findIndex((c) => c.at > t);
  if (i < 0) i = cues.length;
  const a = cues[Math.max(0, i - 1)];
  const b = cues[Math.min(cues.length - 1, i)];
  const k = a === b ? 0 : smooth(clamp((t - a.at) / (b.at - a.at)));
  const va = values(a);
  return values(b).map((v, n) => mix(va[n], v, k));
};

export const createStage = async ({ canvas, wrap, parts: [secA, secB, secC], labels, lines, stops, onHold, onHeld, onActive }) => {
  const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(FOV, 1, 20, 4000);

  // A photo studio: dark room, one big soft light off to the side, two thin strips for the edges.
  const env = (() => {
    const s = new THREE.Scene();
    s.add(new THREE.Mesh(new THREE.BoxGeometry(100, 100, 100), new THREE.MeshBasicMaterial({ color: "#2a292b", side: THREE.BackSide })));
    const panel = (w, h, power, at, color = "#ffffff") => {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(power), side: THREE.DoubleSide }));
      m.position.set(...at);
      m.lookAt(0, 0, 0);
      s.add(m);
    };
    panel(34, 24, 5.2, [-26, 26, 24]);
    panel(3, 46, 11, [34, 6, 14]);
    panel(2.4, 40, 8, [-36, -4, -8]);
    panel(40, 10, 2.2, [0, 44, -10]);
    panel(26, 8, 1.1, [6, -40, 16], "#ffd9c4");
    panel(70, 26, 0.75, [6, 22, 46]);
    panel(16, 60, 1.5, [-30, 0, 38]);
    const pm = new THREE.PMREMGenerator(renderer);
    const t = pm.fromScene(s, 0.025).texture;
    pm.dispose();
    return t;
  })();

  await Promise.race([document.fonts.load('600 40px "Inter"'), new Promise((r) => setTimeout(r, 1200))]).catch(() => {});
  const M = buildMachine();
  scene.add(M.root);
  M.paperMat.map = T.receipt(receiptRows);
  M.materials.forEach((m) => {
    if (!("envMap" in m) || m.isMeshBasicMaterial) return;
    m.envMap = env;
    m.envMapIntensity = m.userData.env;
  });
  const reflective = M.materials.filter((m) => m.envMap);

  const key = new THREE.DirectionalLight("#fff6ec", 1.5);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  Object.assign(key.shadow.camera, { left: -170, right: 170, top: 210, bottom: -210, near: 50, far: 900 });
  key.shadow.radius = 5;
  key.shadow.bias = -0.0008;
  key.shadow.normalBias = 0.4;
  scene.add(key, key.target);

  const shade = new THREE.Mesh(new THREE.PlaneGeometry(190, 285), new THREE.MeshBasicMaterial({ map: T.softShadow(), transparent: true, depthWrite: false, toneMapped: false }));
  shade.renderOrder = -2;
  scene.add(shade);
  const beam = new THREE.Mesh(new THREE.PlaneGeometry(900, 900), new THREE.MeshBasicMaterial({ map: T.beam(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }));
  beam.position.z = -260;
  beam.renderOrder = -1;
  scene.add(beam);
  const dust = (() => {
    const n = 130;
    const p = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) p.set([(Math.random() - 0.5) * 460, (Math.random() - 0.5) * 360, (Math.random() - 0.5) * 260], i * 3);
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(p, 3));
    const d = new THREE.Points(g, new THREE.PointsMaterial({ map: T.glow("rgba(255,244,230,1)"), size: 2.6, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0 }));
    scene.add(d);
    return d;
  })();

  let W = 1;
  let H = 1;
  let phone = false;
  let dpr = Math.min(window.devicePixelRatio || 1, 1.75);
  const resize = () => {
    W = canvas.clientWidth || 1;
    H = canvas.clientHeight || 1;
    phone = W < 900;
    renderer.setPixelRatio(dpr);
    renderer.setSize(W, H, false);
    camera.aspect = W / H;
    lines.setAttribute("viewBox", `0 0 ${W} ${H}`);
  };
  const ro = new ResizeObserver(resize);
  ro.observe(canvas);

  const scrollT = () => {
    const y = -wrap.getBoundingClientRect().top;
    const b = secB.offsetTop;
    const c = secC.offsetTop;
    if (y < b) return clamp(y / b);
    if (y < c) return 1 + ((y - b) / (c - b)) * 6;
    return 7 + clamp((y - c) / Math.max(1, secC.offsetHeight - H));
  };
  const caseAt = (t) => (t < FIRST || t > FIRST + EACH * 6 ? -1 : Math.min(5, Math.floor((t - FIRST) / EACH)));
  const goTo = (i) => {
    const t = FIRST + EACH * (i + 0.5);
    const top = window.scrollY + wrap.getBoundingClientRect().top + secB.offsetTop + ((t - 1) / 6) * secB.offsetHeight;
    window.scrollTo({ top, behavior: still ? "auto" : "smooth" });
  };

  // The machine is only heard while it is the section in the middle of the screen.
  let here = false;
  const play = (name, ...rest) => here && askTurn("machine", sound.quiet) && sound.wake() && sound[name](...rest);

  /* The payment. `sim` is what the simulator last told us: which stops are lit, and what to say. */
  const S = { hold: 0, holding: false, paid: false, print: 0, printing: false, fall: 0, tap: 0, tapFor: 0, shake: 0, zoom: 0, blueprint: false, sim: null };
  const print = () => {
    S.printing = true;
    S.fall = 0;
    S.print = still ? 1 : 0;
    S.printing = !still;
    if (!still) play("printing", true);
  };
  const tear = () => {
    if (S.print > 0 && !S.fall) S.fall = 0.001;
    S.printing = false;
    sound.printing(false);
  };
  // sim: { states: [5], at, view: [kind, title, text] | null, broken, done }
  const show = (sim, fresh) => {
    if (fresh) {
      tear();
      S.paid = false;
      if (!S.hold) S.tapFor = 0.9;
    }
    S.sim = sim;
    drawn = "";
    const kind = sim?.view?.[0];
    if (!sim?.news || !kind) {
      /* nothing to announce */
    } else if (kind === "ok") play("approved");
    else if (kind === "fail") play("declined");
    else if (kind === "wait") play("tick", 0.6);
    if (!sim?.news) return;
    if (kind === "fail") S.shake = 1;
    if (kind === "ok" && !sim.broken) {
      S.paid = true;
      print();
    }
  };

  const drag = { x: 0, y: 0, on: false, px: 0, py: 0 };
  const mouse = { x: 0, y: 0, sx: 0, sy: 0 };
  const down = (e) => {
    drag.on = true;
    drag.px = e.clientX;
    drag.py = e.clientY;
    canvas.setPointerCapture(e.pointerId);
    canvas.classList.add("is-held");
  };
  const move = (e) => {
    if (!drag.on) return;
    drag.x += (e.clientX - drag.px) * 0.007;
    if (e.pointerType === "mouse") drag.y = clamp(drag.y + (e.clientY - drag.py) * 0.005, -0.8, 0.8);
    drag.px = e.clientX;
    drag.py = e.clientY;
  };
  const up = () => {
    drag.on = false;
    canvas.classList.remove("is-held");
  };
  const look = (e) => {
    if (e.pointerType !== "mouse") return;
    mouse.x = (e.clientX / window.innerWidth) * 2 - 1;
    mouse.y = (e.clientY / window.innerHeight) * 2 - 1;
  };
  canvas.addEventListener("pointerdown", down);
  canvas.addEventListener("pointermove", move);
  canvas.addEventListener("pointerup", up);
  canvas.addEventListener("pointercancel", up);
  window.addEventListener("pointermove", look, { passive: true });

  /* The machine's own screen */
  let drawn = "";
  const drawScreen = (time, active, away) => {
    const { ctx: x, tex, w, h } = M.display;
    const view = S.sim?.view;
    const mode = active === 0 ? "result" : away ? "idle" : S.hold > 0.01 && !S.sim ? "read" : view && view[0] !== "busy" ? "view" : S.sim ? "flow" : "idle";
    const id = mode === "read" ? `read${Math.floor(time * 24)}` : mode === "idle" ? `idle${Math.floor(time * 2.4) % 5}` : mode === "flow" ? `flow${Math.floor(time * 8)}` : mode;
    if (id === drawn) return;
    drawn = id;
    const text = (s, px, py, size, color = "#fff", weight = 600, align = "center") => {
      x.font = `${weight} ${size}px ${T.SANS}`;
      x.textAlign = align;
      x.fillStyle = color;
      x.fillText(s, px, py);
    };
    const wrapText = (s, y, size, color) => {
      x.font = `500 ${size}px ${T.SANS}`;
      const out = [""];
      s.split(" ").forEach((word) => {
        const next = `${out.at(-1)} ${word}`.trim();
        if (x.measureText(next).width > w - 90) out.push(word);
        else out[out.length - 1] = next;
      });
      out.slice(0, 3).forEach((l, i) => text(l, w / 2, y + i * size * 1.3, size, color, 500));
    };
    const waves = (cy, lit) => {
      x.lineCap = "round";
      x.lineWidth = 13;
      for (let i = 0; i < 4; i++) {
        x.strokeStyle = i < lit ? "#45e08c" : "rgba(255,255,255,.2)";
        x.beginPath();
        x.arc(w / 2 - 50, cy, 26 + i * 25, -0.62, 0.62);
        x.stroke();
      }
    };
    x.fillStyle = "#101113";
    x.fillRect(0, 0, w, h);
    if (mode === "idle") {
      text("chaiwala@bank", w / 2, 92, 34, "#a5a5aa", 500);
      text("₹20", w / 2, 222, 144);
      waves(350, Math.floor(time * 2.4) % 5);
      text("Tap to pay with UPI", w / 2, 482, 42);
    } else if (mode === "read") {
      waves(210, Math.ceil(S.hold * 4));
      text("Reading your phone", w / 2, 392, 50);
      x.fillStyle = "rgba(255,255,255,.16)";
      x.fillRect(120, 440, 400, 12);
      x.fillStyle = "#45e08c";
      x.fillRect(120, 440, 400 * S.hold, 12);
    } else if (mode === "view") {
      const [kind, title, body = ""] = view;
      const [bg, mark] = { ok: ["#12784a", "tick"], wait: ["#b46a05", "dots"], fail: ["#c3141c", "cross"] }[kind];
      x.fillStyle = bg;
      x.fillRect(0, 0, w, h);
      x.fillStyle = "#fff";
      x.beginPath();
      x.arc(w / 2, 170, 84, 0, 7);
      x.fill();
      x.strokeStyle = x.fillStyle = bg;
      x.lineWidth = 19;
      x.lineCap = x.lineJoin = "round";
      x.beginPath();
      if (mark === "tick") {
        x.moveTo(w / 2 - 38, 172);
        x.lineTo(w / 2 - 9, 203);
        x.lineTo(w / 2 + 42, 140);
      } else if (mark === "cross") {
        x.moveTo(w / 2 - 28, 142);
        x.lineTo(w / 2 + 28, 198);
        x.moveTo(w / 2 + 28, 142);
        x.lineTo(w / 2 - 28, 198);
      } else [-36, 0, 36].forEach((d) => { x.moveTo(w / 2 + d, 170); x.lineTo(w / 2 + d + 0.1, 170); });
      x.stroke();
      text(title, w / 2, 346, title.length > 14 ? 58 : 70);
      wrapText(body, 408, 34, "rgba(255,255,255,.94)");
    } else if (mode === "flow") {
      const tone = { go: "#45e08c", done: "#45e08c", wait: "#ffb020", fail: "#ff5a60", undo: "#5cb8ff" };
      const { states, at } = S.sim;
      text("₹20 on its way", 52, 70, 36, "#a5a5aa", 500, "left");
      stops.forEach((name, i) => {
        const y = 142 + i * 88;
        const on = states[i];
        const now = i === at;
        if (i < 4) {
          x.fillStyle = states[i + 1] ? "#45e08c" : "rgba(255,255,255,.18)";
          x.fillRect(75, y + 6, 6, 78);
        }
        x.fillStyle = on ? tone[on] : "#3a3b40";
        x.beginPath();
        x.arc(78, y, now ? 20 + Math.sin(time * 8) * 4 : 15, 0, 7);
        x.fill();
        text(name, 126, y + 14, 42, on ? "#fff" : "rgba(255,255,255,.5)", now ? 700 : 500, "left");
      });
    } else {
      text("UPI payments that go through", w / 2, 96, 34, "#a5a5aa", 500);
      text("92%", w / 2, 290, 190);
      text("was 79%, four months earlier", w / 2, 372, 34, "#a5a5aa", 500);
      x.fillStyle = "rgba(255,255,255,.16)";
      x.fillRect(70, 430, 500, 16);
      x.fillStyle = "#45e08c";
      x.fillRect(70, 430, 460, 16);
    }
    tex.needsUpdate = true;
  };

  const paper0 = new THREE.Color("#f6f5f2");
  const dark0 = new THREE.Color("#0c0c0e");
  const bg = new THREE.Color();
  const cur = cueAt(scrollT());
  const q = new THREE.Quaternion();
  const qd = new THREE.Quaternion();
  const e3 = new THREE.Euler();
  const v3 = new THREE.Vector3();
  const farP = new THREE.Vector3(170, 120, 150);
  const nearP = new THREE.Vector3(34, 104, 24);
  let time = 0;
  let last = 0;
  let wasActive = -2;
  let lastTicks = 0;
  let slow = 1 / 60;
  let frames = 0;
  let painted = "";
  let introT = still ? 1 : 0;
  const ledOn = new THREE.Color();

  const step = (dt, forced) => {
    time += dt;
    const t = forced ?? scrollT();
    const target = cueAt(t);
    const wantZoom = S.sim?.broken && t < 0.6 ? 1 : 0;
    S.zoom += (wantZoom - S.zoom) * (still ? 1 : 1 - Math.exp(-dt * 3.2));
    const z = smooth(S.zoom) * clamp(1 - t * 1.4);
    [...near.rot, ...near.look, ...near.frame].forEach((v, i) => (target[i] = mix(target[i], v, z)));
    const ease = still ? 1 : 1 - Math.exp(-dt * 6.5);
    for (let i = 0; i < cur.length; i++) cur[i] += (target[i] - cur[i]) * ease;
    const [rx, ry, rz, lx, ly, lz, fw, fh, side, phoneUp, apart, dark] = cur;
    introT = Math.min(1, introT + dt / 1.4);
    const intro = 1 - (1 - introT) ** 3;

    // Hold, approve, print
    if (S.holding) {
      S.hold = Math.min(1, S.hold + dt / 1.15);
      if (S.hold >= 1) {
        S.holding = false;
        onHeld();
      }
    } else S.hold = Math.max(0, S.hold - dt * 1.8);
    onHold(S.hold);
    S.tapFor = Math.max(0, S.tapFor - dt);
    const wantTap = S.tapFor > 0 ? 1 : S.holding || S.hold > 0.4 ? smooth(clamp(S.hold * 1.3)) : 0;
    S.tap += (wantTap - S.tap) * (1 - Math.exp(-dt * (wantTap > S.tap ? 9 : 4)));
    if (S.printing) {
      S.print = Math.min(1, S.print + dt / 2.6);
      if (S.print >= 1) {
        S.printing = false;
        sound.printing(false);
      }
    }
    if (t > 0.5 && S.print > 0 && !S.fall) tear();
    if (S.fall) {
      S.fall = Math.min(1, S.fall + dt / 0.9);
      if (S.fall >= 1) S.fall = S.print = 0;
    }
    const P = S.print * 26;
    const L = Math.min(1, (Math.floor(P) + smooth(clamp((P % 1) * 1.6))) / 26) * T.RECEIPT.h;
    M.layPaper(L, still ? 0 : Math.sin(time * 1.3) * 0.05);
    const f2 = S.fall * S.fall;
    M.paperHolder.position.set(S.fall * 30, S.fall ? 12 * S.fall - 260 * f2 : 0, S.fall * 60);
    M.paperHolder.rotation.set(S.fall * 0.9, 0, -S.fall * 0.7);
    M.paperMat.opacity = 1 - f2;

    // Pose
    const grow = L * 0.85 * clamp(1 - t * 2.4) * (1 - f2);
    if (!drag.on) {
      const k = Math.exp(-dt * 1.6);
      drag.x *= k;
      drag.y *= k;
    }
    mouse.sx += (mouse.x - mouse.sx) * (1 - Math.exp(-dt * 4));
    mouse.sy += (mouse.y - mouse.sy) * (1 - Math.exp(-dt * 4));
    const float = still ? 0 : (1 - apart * 0.8) * (1 - z * 0.6);
    q.setFromEuler(e3.set(rx + Math.sin(time * 0.7) * 0.022 * float, ry + Math.sin(time * 0.52) * 0.05 * float - (1 - intro) * 1.6, rz));
    qd.setFromEuler(e3.set(drag.y + mouse.sy * 0.05, drag.x + mouse.sx * 0.09, 0));
    M.root.quaternion.copy(qd).multiply(q);
    v3.set(lx, ly + grow * 0.62, lz).applyQuaternion(M.root.quaternion);
    M.root.position.copy(v3).negate();
    S.shake = Math.max(0, S.shake - dt * 2.4);
    if (!still) M.root.position.x += Math.sin(time * 62) * 3.2 * S.shake * S.shake + (S.printing ? Math.sin(time * 190) * 0.12 : 0);
    M.root.position.y += Math.sin(time * 0.9) * 1.4 * float - (1 - intro) * 50;

    const tan = Math.tan((FOV * Math.PI) / 360);
    camera.position.z = Math.max((fh + grow) / (2 * tan), fw / (2 * tan * camera.aspect * (phone ? 0.94 : 1))) * (phone ? mix(mix(1.75, 1.95, z), 1, smooth(clamp(apart * 1.6))) : 1);
    camera.setViewOffset(W, H, phone ? 0 : -side * W, (phone ? phoneUp : -0.02) * H, W, H);
    camera.updateMatrixWorld();

    // Take it apart: front parts leave first and come back last
    let landed = 0;
    const active = caseAt(t);
    M.parts.forEach((p) => {
      const k = smooth(clamp((apart - (1 - p.order) * 0.42) / 0.58));
      landed += k > 0.5;
      const mine = active < 0 || machineParts[active].part === p.id;
      p.focus += ((mine ? 1 : 0) - p.focus) * (1 - Math.exp(-dt * 7));
      p.obj.position.copy(p.lift).multiplyScalar(k);
      const pick = active >= 0 && mine ? p.focus * k : 0;
      p.grown = (p.grown ?? 0) + (pick - (p.grown ?? 0)) * (1 - Math.exp(-dt * 7));
      p.obj.scale.setScalar(1 + p.grown * 0.07);
      p.obj.position.x -= p.box[0] * p.grown * 0.07;
      p.obj.position.y -= p.box[1] * p.grown * 0.07;
      const shine = mix(0.62, 1.15, p.focus) * mix(1.1, 1.35, dark);
      const tint = mix(0.72, 1, p.focus);
      p.mats.forEach((m) => {
        if (m.envMap) m.envMapIntensity = m.userData.env * shine;
        if (m.userData.color && !m.userData.led) m.color.copy(m.userData.color).multiplyScalar(tint);
      });
    });
    if (landed !== lastTicks && dt < 0.2 && time > 1) play("tick", 0.8 + landed * 0.07);
    lastTicks = landed;
    M.keys.forEach(({ g, z: z0, i }) => {
      g.position.z = z0 + Math.sin(clamp(apart) * Math.PI) * (6 + (i % 4) * 4) + (active === 1 ? Math.max(0, Math.sin(time * 3 - i * 0.45)) * 3 : 0);
    });
    const spin = S.printing ? dt * 9 : active === 4 ? dt * 1.6 : 0;
    M.roll.rotation.x += spin * 0.4;
    M.gears.forEach(({ g, d }) => (g.rotation.x += spin * d));

    // Lights: green as it goes through, amber while it waits, red when it stops
    const kind = S.sim?.view?.[0];
    const state = S.sim?.states[S.sim.at];
    ledOn.set(kind === "fail" || state === "fail" ? "#ff3038" : kind === "wait" || state === "wait" ? "#ffae1a" : "#33ff80");
    const lit = t > 0.7 ? 0 : S.sim ? (kind && kind !== "busy" ? 4 : S.sim.at + 1) : S.hold * 4.2;
    M.leds.forEach(({ m, s }, i) => {
      m.userData.led = true;
      const on = clamp(lit - i) * (state === "wait" && !still ? 0.6 + 0.4 * Math.sin(time * 7) : 1);
      m.color.setRGB(mix(0.03, ledOn.r, on), mix(0.12, ledOn.g, on), mix(0.07, ledOn.b, on));
      s.material.color.copy(ledOn);
      s.material.opacity = on * mix(0.22, 0.9, dark);
      s.visible = on > 0.01 && !S.blueprint;
    });

    // The phone comes in to tap
    M.phone.visible = S.tap > 0.004;
    M.phone.position.lerpVectors(farP, nearP, S.tap);
    M.phone.rotation.set(mix(0.5, -0.12, S.tap), mix(-0.9, -0.12, S.tap), mix(-1.1, -0.52, S.tap));

    // Studio light follows the pointer
    reflective.forEach((m) => m.envMapRotation.set(mouse.sy * 0.4, -mouse.sx * 0.75 + (still ? 0 : Math.sin(time * 0.23) * 0.12), 0));
    key.position.set(-90 + mouse.sx * 90, 230 - mouse.sy * 60, 330);
    key.intensity = mix(1.7, 2, dark);
    shade.position.set(14 - mouse.sx * 14, -24, -110);
    shade.material.opacity = 0.42 * (1 - dark) * (1 - apart) * intro;
    shade.rotation.z = rz;
    shade.visible = shade.material.opacity > 0.01;
    beam.material.opacity = dark * 0.75 * (S.blueprint ? 0.2 : 1);
    beam.visible = dust.visible = dark > 0.02;
    dust.material.opacity = dark * 0.5;
    dust.rotation.y = time * 0.02;

    drawScreen(time, active, t > 1.3);
    bg.lerpColors(paper0, dark0, smooth(clamp(dark)));
    const hex = `#${bg.getHexString()}`;
    if (hex !== painted) wrap.style.setProperty("--stage", (painted = hex));
    wrap.classList.toggle("is-dark", dark > 0.5);
    const open = t > 1.45 && t < 6.35;
    wrap.classList.toggle("is-open", open);
    if (active !== wasActive) {
      wasActive = active;
      onActive(active);
    }
    renderer.render(scene, camera);
    if (!phone && t > 1.3 && t < 6.6) drawLines(active);
  };

  const drawLines = (active) => {
    const box = canvas.getBoundingClientRect();
    machineParts.forEach((c, i) => {
      const p = M.parts.find((k) => k.id === c.part);
      const [cx, cy, cz, hw, hh] = p.box;
      let best = null;
      for (const [sx, sy] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) {
        p.obj.localToWorld(v3.set(cx + sx * hw * 0.9, cy + sy * hh * 0.9, cz)).project(camera);
        const px = (v3.x * 0.5 + 0.5) * W;
        const py = (-v3.y * 0.5 + 0.5) * H;
        if (!best || (c.side === "left" ? px < best[0] : px > best[0])) best = [px, py];
      }
      const r = labels()[i].getBoundingClientRect();
      const x0 = (c.side === "left" ? r.right + 10 : r.left - 10) - box.left;
      const y0 = r.top + 30 - box.top;
      const g = lines.children[i];
      g.firstChild.setAttribute("points", `${x0},${y0} ${mix(x0, best[0], 0.45)},${y0} ${best[0]},${best[1]}`);
      g.lastChild.setAttribute("cx", best[0]);
      g.lastChild.setAttribute("cy", best[1]);
      g.classList.toggle("on", i === active);
    });
  };

  // Prepare every material first, so the first scroll never stutters.
  resize();
  M.phone.visible = true;
  await renderer.compileAsync(scene, camera).catch(() => {});
  M.phone.visible = false;

  let raf = 0;
  let onScreen = false;
  const loop = (now) => {
    raf = requestAnimationFrame(loop);
    if (window.__m3hold) return;
    const raw = (now - last) / 1000;
    last = now;
    step(Math.min(raw, 0.05));
    // Slow device: extra pixels go first, then moving shadows, and only then real sharpness.
    if (time < 2.5 || raw > 0.4) {
      slow = 1 / 60;
      frames = 0;
      return;
    }
    slow = slow * 0.95 + raw * 0.05;
    if (++frames > 90 && slow > 1 / 38) {
      if (dpr > 1) dpr = Math.max(1, dpr - 0.25);
      else if (key.castShadow) key.castShadow = false;
      else dpr = 0.8;
      resize();
      frames = 0;
    }
  };
  const wake = () => {
    cancelAnimationFrame(raf);
    if (onScreen && !document.hidden) {
      last = performance.now();
      raf = requestAnimationFrame(loop);
    } else dropTurn("machine");
  };
  const io = new IntersectionObserver(([entry]) => {
    onScreen = entry.isIntersecting;
    wake();
  });
  io.observe(canvas);
  const middle = new IntersectionObserver(
    ([entry]) => {
      here = entry.isIntersecting;
      if (!here) dropTurn("machine");
    },
    { rootMargin: "-50% 0px -50% 0px" }
  );
  middle.observe(wrap);
  document.addEventListener("visibilitychange", wake);
  step(0.016);

  const api = {
    hold: (on) => {
      if (on) api.sound.start();
      if (on && (S.sim || S.print)) {
        tear();
        S.sim = null;
        S.hold = 0;
      }
      S.holding = on;
    },
    show,
    goTo,
    sound: {
      start: () => {
        if (here) takeTurn("machine", sound.quiet);
        sound.start();
      },
    },
    blueprint: (on) => (S.blueprint = M.setBlueprint(on)),
    destroy: () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      middle.disconnect();
      ro.disconnect();
      document.removeEventListener("visibilitychange", wake);
      window.removeEventListener("pointermove", look);
      dropTurn("machine");
      scene.traverse((o) => {
        o.geometry?.dispose();
        [o.material].flat().forEach((m) => m?.dispose());
      });
      env.dispose();
      renderer.dispose();
    },
  };
  // Used by the automated checks to freeze and photograph a moment.
  if (window.__m3test) window.__m3 = { S, step, api, stats: () => ({ dpr, ms: Math.round(slow * 1000), shadows: key.castShadow }) };
  return api;
};
