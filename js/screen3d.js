// Round 68 · interactive 3D model of the Library of Hidden Arts brass mesh screen.
// Drag to orbit, tap a screen leaf to swing it open, drag a bookshelf onto a rail to hook it on.
import * as THREE from "../assets/vendor/three.module.min.js";

const H = 2.0;            // post height
const PANEL_BOTTOM = 0.06;
const PANEL_TOP = 1.86;
const LEFT_HINGE = 0.0;   // left post x
const RIGHT_HINGE = 1.5;  // right post x
const LEFT_W = 0.76;
const RIGHT_W = 0.64;
const OPEN_ANGLE = 1.15;

const BOOK_COLOURS = [0x3b2a22, 0x5a2e24, 0x2f3b34, 0x4a3a2a, 0x6b4a2f, 0x26323d, 0x7a5b3a, 0x3c3f2e, 0x5d4636, 0x1f2a2e];

function meshTexture() {
  const c = document.createElement("canvas");
  c.width = c.height = 128;
  const g = c.getContext("2d");
  g.clearRect(0, 0, 128, 128);
  g.strokeStyle = "#24211d";
  g.lineWidth = 7;
  g.lineCap = "square";
  // one diamond cell per tile: two diagonals that join seamlessly when repeated
  g.beginPath();
  g.moveTo(0, 0); g.lineTo(128, 128);
  g.moveTo(128, 0); g.lineTo(0, 128);
  g.stroke();
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

export function mountScreen3D(root) {
  root.innerHTML = `
    <div class="s3d-head"><span class="mono-label">Interactive model · Mesh screen</span><span class="s3d-hint">Drag to rotate · Tap a panel to open it · Drag a shelf onto the mesh</span></div>
    <div class="s3d-stage"><canvas class="s3d-canvas" aria-label="3D brass mesh screen. Drag to rotate, tap a screen leaf to open it."></canvas><div class="s3d-labels" aria-hidden="false"></div><div class="s3d-toast" aria-live="polite"></div></div>
    <div class="s3d-tray">
      <button type="button" class="s3d-chip" data-act="shelf"><span class="s3d-chip-ico" aria-hidden="true"><i></i><i></i><i></i><i></i><b></b></span>Bookshelf<small>Drag onto the mesh</small></button>
      <button type="button" class="s3d-btn" data-act="toggle">Open panels</button>
      <button type="button" class="s3d-btn" data-act="clear">Clear shelves</button>
      <button type="button" class="s3d-btn" data-act="labels" aria-pressed="true">Hide labels</button>
      <button type="button" class="s3d-btn" data-act="reset">Reset view</button>
    </div>`;
  const stage = root.querySelector(".s3d-stage");
  const canvas = root.querySelector(".s3d-canvas");
  const toast = root.querySelector(".s3d-toast");

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(34, 4 / 3, 0.05, 50);
  const target = new THREE.Vector3(0.2, 1.0, 0);

  // ---------- lights ----------
  scene.add(new THREE.HemisphereLight(0xf3f6ff, 0x6c6256, 1.1));
  const key = new THREE.DirectionalLight(0xfff4e2, 2.2);
  key.position.set(2.5, 4, 3.5);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  Object.assign(key.shadow.camera, { left: -4, right: 4, top: 4, bottom: -3, near: 0.5, far: 14 });
  key.shadow.radius = 4;
  scene.add(key);
  const fill = new THREE.DirectionalLight(0xdfe8ff, 0.7);
  fill.position.set(-3, 2, -2);
  scene.add(fill);

  const floor = new THREE.Mesh(new THREE.PlaneGeometry(12, 12), new THREE.ShadowMaterial({ opacity: 0.16 }));
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  scene.add(floor);

  // ---------- materials ----------
  const brass = new THREE.MeshStandardMaterial({ color: 0xa98547, metalness: 0.75, roughness: 0.32 });
  const brassDark = new THREE.MeshStandardMaterial({ color: 0x8a6a35, metalness: 0.7, roughness: 0.4 });
  const steel = new THREE.MeshStandardMaterial({ color: 0x2a2724, metalness: 0.55, roughness: 0.45 });
  const baseTex = meshTexture();
  const shelfWood = new THREE.MeshStandardMaterial({ color: 0xc89b4a, metalness: 0.55, roughness: 0.38 });

  const cast = (m) => { m.castShadow = true; m.receiveShadow = true; return m; };
  const tube = (r, len, mat) => cast(new THREE.Mesh(new THREE.CylinderGeometry(r, r, len, 24), mat));
  const box = (w, h, d, mat) => cast(new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat));

  const model = new THREE.Group();
  scene.add(model);

  // ---------- posts, rail and pendant ----------
  const postR = 0.026;
  const leftPost = tube(postR, H, brass); leftPost.position.set(LEFT_HINGE, H / 2, 0); model.add(leftPost);
  const rightPost = tube(postR, H - 0.08, brass); rightPost.position.set(RIGHT_HINGE, (H - 0.08) / 2, 0); model.add(rightPost);
  const railLen = RIGHT_HINGE + 1.25;
  const rail = tube(0.022, railLen, brass); rail.rotation.z = Math.PI / 2; rail.position.set(RIGHT_HINGE - railLen / 2, H, 0); model.add(rail);
  // rounded elbow into the right post
  const elbow = cast(new THREE.Mesh(new THREE.TorusGeometry(0.08, 0.022, 14, 24, Math.PI / 2), brass));
  elbow.position.set(RIGHT_HINGE - 0.08, H - 0.08, 0); model.add(elbow);
  // pendant drop and glowing orb
  const dropX = -0.7;
  const drop = tube(0.016, 0.34, brass); drop.position.set(dropX, H - 0.17, 0); model.add(drop);
  const cap = tube(0.05, 0.045, brassDark); cap.position.set(dropX, H - 0.355, 0); model.add(cap);
  const orb = new THREE.Mesh(new THREE.SphereGeometry(0.13, 32, 24), new THREE.MeshStandardMaterial({ color: 0xfff2cf, emissive: 0xffd98a, emissiveIntensity: 1.6, roughness: 0.4 }));
  orb.position.set(dropX, H - 0.5, 0); model.add(orb);
  const glow = new THREE.PointLight(0xffd58a, 2.2, 3.5, 1.6); glow.position.copy(orb.position); model.add(glow);

  // ---------- screen: every square and rectangle is its own hinged panel ----------
  const leaves = [];
  const cells = [];
  function makeLeaf(hingeX, width, dir, rows) {
    const x0 = hingeX + dir * 0.07;        // hinge edge of the panels, just off the post
    const bar = 0.024;
    const gap = 0.012;                     // hairline gap so each panel reads as its own piece
    const h = PANEL_TOP - PANEL_BOTTOM;
    const leaf = { dir, x0, w: width, cells: [] };
    let yTop = PANEL_TOP;
    rows.forEach((frac, i) => {
      const cellH = h * frac;
      const yBot = yTop - cellH;
      const top = yTop - (i ? gap / 2 : 0);
      const bot = yBot + (i < rows.length - 1 ? gap / 2 : 0);
      const ch = top - bot;
      const yMid = (top + bot) / 2;
      const pivot = new THREE.Group();
      pivot.position.set(x0, 0, 0);
      model.add(pivot);
      const cx = dir * width / 2;          // centre of the panel, relative to its hinge
      // frame
      const fT = box(width, bar, bar, steel); fT.position.set(cx, top - bar / 2, 0); pivot.add(fT);
      const fB = box(width, bar, bar, steel); fB.position.set(cx, bot + bar / 2, 0); pivot.add(fB);
      const fH = box(bar, ch, bar, steel); fH.position.set(dir * bar / 2, yMid, 0); pivot.add(fH);
      const fO = box(bar, ch, bar, steel); fO.position.set(dir * (width - bar / 2), yMid, 0); pivot.add(fO);
      // diamond mesh
      const tex = baseTex.clone();
      tex.needsUpdate = true;
      tex.repeat.set((width - bar) / 0.085, (ch - bar) / 0.085);
      const mesh = new THREE.Mesh(new THREE.PlaneGeometry(width - bar * 1.5, ch - bar * 1.5), new THREE.MeshStandardMaterial({ map: tex, alphaTest: 0.45, side: THREE.DoubleSide, metalness: 0.5, roughness: 0.5 }));
      mesh.position.set(cx, yMid, 0);
      mesh.castShadow = true;
      pivot.add(mesh);
      // hinge: a sleeve on the post and a tab reaching across to this panel
      const sleeve = tube(postR + 0.008, Math.min(0.1, ch * 0.4), brassDark); sleeve.position.set(hingeX, yMid, 0); model.add(sleeve);
      const tab = box(Math.abs(x0 - hingeX) - postR + 0.012, 0.045, 0.014, brassDark); tab.position.set(-dir * (Math.abs(x0 - hingeX) - postR) / 2 + dir * 0.006, yMid, 0); pivot.add(tab);
      // invisible hit surface for taps and shelf drops
      const hit = new THREE.Mesh(new THREE.PlaneGeometry(width + 0.04, ch + 0.02), new THREE.MeshBasicMaterial({ visible: false, side: THREE.DoubleSide }));
      hit.position.set(cx, yMid, 0);
      pivot.add(hit);
      const cell = { leaf, pivot, hit, dir, w: width, cx, top, bot, yMid, angle: 0, goal: 0, shelves: [], index: cells.length, isTop: i === 0 };
      hit.userData.cell = cell;
      leaf.cells.push(cell);
      cells.push(cell);
      yTop = yBot;
    });
    leaves.push(leaf);
    return leaf;
  }
  makeLeaf(LEFT_HINGE, LEFT_W, 1, [0.33, 0.17, 0.17, 0.17, 0.16]);
  makeLeaf(RIGHT_HINGE, RIGHT_W, -1, [0.18, 0.17, 0.65]);
  // panels that can carry a shelf hung over their top bar

  // ---------- bookshelves ----------
  let seed = 7;
  const rand = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
  function makeShelf(width) {
    const g = new THREE.Group();
    const depth = 0.17;
    const plank = box(width, 0.022, depth, shelfWood); plank.position.set(0, 0, depth / 2 + 0.02); g.add(plank);
    const lip = box(width, 0.03, 0.01, shelfWood); lip.position.set(0, 0.01, depth + 0.02); g.add(lip);
    // hooks that wrap over the rail
    [-1, 1].forEach((s) => {
      const hx = s * (width / 2 - 0.05);
      const up = box(0.016, 0.07, 0.012, brassDark); up.position.set(hx, 0.035, 0.022); g.add(up);
      const over = box(0.016, 0.012, 0.05, brassDark); over.position.set(hx, 0.068, 0.0); g.add(over);
      const back = box(0.016, 0.03, 0.012, brassDark); back.position.set(hx, 0.055, -0.022); g.add(back);
    });
    // a row of leather-bound books, with an occasional lean at the end
    let x = -width / 2 + 0.03;
    const end = width / 2 - 0.03 - width * 0.18 * rand();
    while (x < end) {
      const bw = 0.022 + rand() * 0.024;
      if (x + bw > end) break;
      const bh = 0.15 + rand() * 0.09;
      const bd = 0.11 + rand() * 0.04;
      const col = BOOK_COLOURS[Math.floor(rand() * BOOK_COLOURS.length)];
      const book = box(bw, bh, bd, new THREE.MeshStandardMaterial({ color: col, roughness: 0.75, metalness: 0.05 }));
      book.position.set(x + bw / 2, 0.011 + bh / 2, 0.02 + bd / 2 + 0.01);
      g.add(book);
      if (rand() > 0.45) {
        const band = box(bw + 0.002, 0.008, bd + 0.002, new THREE.MeshStandardMaterial({ color: 0xc9a45a, metalness: 0.8, roughness: 0.35 }));
        band.position.set(book.position.x, 0.011 + bh * (0.78 + rand() * 0.1), book.position.z);
        g.add(band);
      }
      x += bw + 0.002;
    }
    return g;
  }

  const ghostMat = new THREE.MeshStandardMaterial({ color: 0x7fb2ff, transparent: true, opacity: 0.45, depthWrite: false });
  let ghost = null;
  // shelves hook over a wire of the mesh: snap to the mesh pitch, keep inside the panel
  const PITCH = 0.085;
  const SHELF_GAP = 0.2;
  function hookY(cell, y) {
    const lo = cell.bot + 0.05, hi = cell.top - 0.05;
    const snapped = cell.top - 0.03 - Math.round((cell.top - 0.03 - y) / PITCH) * PITCH;
    return Math.min(hi, Math.max(lo, snapped));
  }
  const clash = (cell, y) => cell.shelves.some((s) => Math.abs(s.userData.y - y) < SHELF_GAP);

  function setGhost(cell, y) {
    if (!ghost) {
      ghost = box(1, 0.022, 0.17, ghostMat);
      ghost.castShadow = false;
    }
    if (!cell) { if (ghost.parent) ghost.parent.remove(ghost); return; }
    ghost.scale.x = cell.w - 0.06;
    ghost.position.set(cell.cx, y, 0.105);
    ghostMat.color.set(clash(cell, y) ? 0xff8a8a : 0x7fb2ff);
    if (ghost.parent !== cell.pivot) cell.pivot.add(ghost);
  }

  const growing = [];
  function placeShelf(cell, y) {
    if (clash(cell, y)) { say("Too close to another shelf"); return false; }
    const s = makeShelf(cell.w - 0.06);
    s.position.set(cell.cx, y, 0);
    s.userData.y = y;
    s.scale.set(1, 0.001, 1);
    cell.pivot.add(s);
    cell.shelves.push(s);
    s.userData.grow = 0;
    growing.push(s);
    say("Shelf hooked onto the mesh");
    return true;
  }

  // a free spot for a tap-to-add shelf: first panel, from the top down, with room
  function firstFreeSpot() {
    for (const c of cells) {
      for (let y = hookY(c, c.top - 0.06); y >= c.bot + 0.05; y -= PITCH) if (!clash(c, y)) return [c, y];
    }
    return null;
  }

  let toastTimer = 0;
  function say(msg) {
    toast.textContent = msg;
    toast.classList.add("is-on");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("is-on"), 1600);
  }

  // ---------- camera orbit ----------
  const START = { theta: -0.42, phi: 1.3, radius: 5.0 };
  const view = { ...START };
  const goal = { ...START };
  function placeCamera() {
    camera.position.set(
      target.x + view.radius * Math.sin(view.phi) * Math.sin(view.theta),
      target.y + view.radius * Math.cos(view.phi),
      target.z + view.radius * Math.sin(view.phi) * Math.cos(view.theta)
    );
    camera.lookAt(target);
  }

  const ray = new THREE.Raycaster();
  const ndc = new THREE.Vector2();
  function pick(clientX, clientY) {
    const r = canvas.getBoundingClientRect();
    if (clientX < r.left || clientX > r.right || clientY < r.top || clientY > r.bottom) return null;
    ndc.set(((clientX - r.left) / r.width) * 2 - 1, -((clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ndc, camera);
    const hits = ray.intersectObjects(cells.map((c) => c.hit), false);
    if (!hits.length) return null;
    const cell = hits[0].object.userData.cell;
    return { cell, leaf: cell.leaf, y: hits[0].point.y };
  }

  let drag = null;
  canvas.addEventListener("pointerdown", (e) => {
    canvas.setPointerCapture(e.pointerId);
    drag = { x: e.clientX, y: e.clientY, sx: e.clientX, sy: e.clientY, moved: false };
  });
  canvas.addEventListener("pointermove", (e) => {
    if (!drag) {
      canvas.style.cursor = pick(e.clientX, e.clientY) ? "pointer" : "grab";
      return;
    }
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    if (Math.hypot(e.clientX - drag.sx, e.clientY - drag.sy) > 5) drag.moved = true;
    goal.theta -= dx * 0.006;
    goal.phi = Math.min(1.62, Math.max(0.35, goal.phi - dy * 0.006));
    drag.x = e.clientX; drag.y = e.clientY;
    canvas.style.cursor = "grabbing";
  });
  const endDrag = (e) => {
    if (drag && !drag.moved) {
      const p = pick(e.clientX, e.clientY);
      if (p) { p.cell.goal = p.cell.goal ? 0 : OPEN_ANGLE; syncToggle(); }
    }
    drag = null;
    canvas.style.cursor = "grab";
  };
  canvas.addEventListener("pointerup", endDrag);
  canvas.addEventListener("pointercancel", () => { drag = null; });
  canvas.addEventListener("wheel", (e) => {
    e.preventDefault();
    goal.radius = Math.min(7, Math.max(2.4, goal.radius * (1 + Math.sign(e.deltaY) * 0.08)));
  }, { passive: false });

  // ---------- tray ----------
  const toggleBtn = root.querySelector('[data-act="toggle"]');
  let cascade = [];
  function syncToggle() {
    const anyOpen = cells.some((c) => c.goal);
    toggleBtn.textContent = anyOpen ? "Close panels" : "Open panels";
  }
  toggleBtn.addEventListener("click", () => {
    const open = toggleBtn.textContent.startsWith("Open");
    // a quick cascade, panel by panel
    cascade.forEach(clearTimeout);
    cascade = cells.map((c, i) => setTimeout(() => { c.goal = open ? OPEN_ANGLE : 0; }, i * 70));
    toggleBtn.textContent = open ? "Close panels" : "Open panels";
  });
  root.querySelector('[data-act="clear"]').addEventListener("click", () => {
    cells.forEach((c) => { c.shelves.forEach((x) => c.pivot.remove(x)); c.shelves = []; });
    say("Shelves cleared");
  });
  root.querySelector('[data-act="reset"]').addEventListener("click", () => Object.assign(goal, START));

  // drag a shelf from the tray onto the screen (pointer events, so touch works too)
  const chip = root.querySelector('[data-act="shelf"]');
  let floater = null, chipDrag = null;
  chip.addEventListener("pointerdown", (e) => {
    e.preventDefault();
    chip.setPointerCapture(e.pointerId);
    chipDrag = { sx: e.clientX, sy: e.clientY, moved: false, target: null };
  });
  chip.addEventListener("pointermove", (e) => {
    if (!chipDrag) return;
    if (!chipDrag.moved && Math.hypot(e.clientX - chipDrag.sx, e.clientY - chipDrag.sy) > 6) {
      chipDrag.moved = true;
      floater = document.createElement("div");
      floater.className = "s3d-floater";
      floater.innerHTML = chip.querySelector(".s3d-chip-ico").outerHTML;
      document.body.appendChild(floater);
      stage.classList.add("is-dropzone");
    }
    if (!chipDrag.moved) return;
    floater.style.transform = `translate(${e.clientX + 14}px, ${e.clientY - 52}px)`;
    const p = pick(e.clientX, e.clientY);
    if (p) {
      const y = hookY(p.cell, p.y);
      chipDrag.target = [p.cell, y];
      setGhost(p.cell, y);
      floater.classList.add("is-over");
    } else {
      chipDrag.target = null;
      setGhost(null);
      floater.classList.remove("is-over");
    }
  });
  const chipUp = () => {
    if (!chipDrag) return;
    if (chipDrag.moved) {
      if (chipDrag.target) placeShelf(...chipDrag.target);
      else say("Drop the shelf onto the mesh");
    } else {
      const free = firstFreeSpot();
      if (free) placeShelf(...free); else say("The mesh is full");
    }
    setGhost(null);
    if (floater) { floater.remove(); floater = null; }
    stage.classList.remove("is-dropzone");
    chipDrag = null;
  };
  chip.addEventListener("pointerup", chipUp);
  chip.addEventListener("pointercancel", chipUp);

  // ---------- material labels ----------
  const labelLayer = root.querySelector(".s3d-labels");
  const firstShelf = () => { for (const c of cells) if (c.shelves.length) return [c, c.shelves[0]]; return null; };
  const LABELS = [
    { text: "Refurbished galvanised steel frame", dx: -40, dy: -46, at: () => [model, new THREE.Vector3(-0.15, H, 0)] },
    { text: "Diamond mesh panel", dx: 66, dy: 56, at: () => [cells[5].pivot, new THREE.Vector3(cells[5].cx, cells[5].yMid, 0)] },
  ];
  LABELS.forEach((L) => {
    const el = document.createElement("div");
    el.className = "s3d-label";
    const len = Math.hypot(L.dx, L.dy), ang = Math.atan2(L.dy, L.dx);
    el.innerHTML = `<i class="s3d-dot"></i><i class="s3d-line" style="width:${len}px;transform:rotate(${ang}rad)"></i><span class="s3d-tag" style="left:${L.dx}px;top:${L.dy}px" data-side="${L.dx < 0 ? "l" : "r"}">${L.text}</span>`;
    labelLayer.appendChild(el);
    L.el = el;
  });
  const v3 = new THREE.Vector3();
  function placeLabels() {
    if (labelLayer.hidden) return;
    const w = stage.clientWidth, h = stage.clientHeight;
    LABELS.forEach((L) => {
      const a = L.at();
      if (!a) { L.el.style.display = "none"; return; }
      a[0].updateWorldMatrix(true, false);
      v3.copy(a[1]).applyMatrix4(a[0].matrixWorld).project(camera);
      if (v3.z > 1) { L.el.style.display = "none"; return; }
      L.el.style.display = "";
      L.el.style.transform = `translate(${(v3.x * 0.5 + 0.5) * w}px, ${(-v3.y * 0.5 + 0.5) * h}px)`;
    });
  }
  const labelsBtn = root.querySelector('[data-act="labels"]');
  labelsBtn.addEventListener("click", () => {
    labelLayer.hidden = !labelLayer.hidden;
    labelsBtn.textContent = labelLayer.hidden ? "Show labels" : "Hide labels";
    labelsBtn.setAttribute("aria-pressed", String(!labelLayer.hidden));
  });

  // ---------- sizing and loop ----------
  function resize() {
    const w = stage.clientWidth, h = stage.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  const ro = new ResizeObserver(resize);
  ro.observe(stage);
  resize();

  let visible = true;
  const io = new IntersectionObserver(([en]) => { visible = en.isIntersecting; });
  io.observe(stage);

  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const clock = new THREE.Clock();
  let raf = 0;
  function frame() {
    if (!root.isConnected) { dispose(); return; }
    raf = requestAnimationFrame(frame);
    if (!visible) return;
    const dt = Math.min(clock.getDelta(), 0.05);
    const k = reduce ? 1 : 1 - Math.pow(0.0015, dt);
    view.theta += (goal.theta - view.theta) * k;
    view.phi += (goal.phi - view.phi) * k;
    view.radius += (goal.radius - view.radius) * k;
    const kk = reduce ? 1 : 1 - Math.pow(0.004, dt);
    cells.forEach((c) => {
      c.angle += (c.goal - c.angle) * kk;
      c.pivot.rotation.y = -c.dir * c.angle;
    });
    for (let i = growing.length - 1; i >= 0; i--) {
      const s = growing[i];
      s.userData.grow = Math.min(1, s.userData.grow + dt * (reduce ? 99 : 3.2));
      const t = s.userData.grow;
      s.scale.y = 1 - Math.pow(1 - t, 3) + Math.sin(t * Math.PI) * 0.08;
      if (t >= 1) { s.scale.y = 1; growing.splice(i, 1); }
    }
    orb.material.emissiveIntensity = 1.5 + Math.sin(clock.elapsedTime * 1.3) * 0.08;
    placeCamera();
    renderer.render(scene, camera);
    placeLabels();
  }
  function dispose() {
    cancelAnimationFrame(raf);
    ro.disconnect();
    io.disconnect();
    renderer.dispose();
    if (floater) floater.remove();
  }
  placeCamera();
  frame();

  // start with one shelf hooked on, so the idea reads at a glance
  placeShelf(cells[3], hookY(cells[3], cells[3].top - 0.06));
  placeShelf(cells[0], hookY(cells[0], cells[0].bot + 0.12));
  growing.forEach((s) => { s.userData.grow = 1; s.scale.y = 1; });
  growing.length = 0;
  toast.classList.remove("is-on");
  root.__shelfCount = () => cells.reduce((n, c) => n + c.shelves.length, 0);
  return { dispose };
}
