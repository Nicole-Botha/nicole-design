// Round 80 · interactive 3D model of the Makers Avenue "Compose" panel.
// Drag to orbit. Hover (or tap) to slide the steel tubes apart and show how the timber panel slots in.
// Pick a colourway on the left to recolour the panel.
import * as THREE from "../assets/vendor/three.module.min.js";
const HOLES = [{"t":"p","pts":[[0.3182,0.2993],[0.318,0.3047],[0.3175,0.3101],[0.3167,0.3155],[0.3156,0.3209],[0.3172,0.3269],[0.3155,0.3322],[0.3163,0.3385],[0.3167,0.345],[0.3167,0.3515],[0.3162,0.3582],[0.3179,0.3666],[0.3163,0.3736],[0.3142,0.3806],[0.314,0.3895],[0.3108,0.3966],[0.3071,0.4036],[0.3048,0.4128],[0.2998,0.4197],[0.2944,0.4265],[0.29,0.4355],[0.2833,0.4419],[0.2749,0.4455],[0.2673,0.4514],[0.2593,0.4569],[0.2517,0.4648],[0.2426,0.4696],[0.2326,0.4713],[0.2232,0.4781],[0.2128,0.4816],[0.2022,0.4818],[0.1914,0.4844],[0.1802,0.4864],[0.1688,0.4879],[0.1572,0.4888],[0.1454,0.4892],[0.1334,0.4889],[0.1213,0.4881],[0.1091,0.4866],[0.0954,0.487],[0.0831,0.4841],[0.0707,0.4807],[0.0603,0.4742],[0.0503,0.4674],[0.0407,0.46],[0.0337,0.4502],[0.0251,0.4421],[0.0219,0.4301],[0.0247,0.4148],[0.0313,0.3987],[0.0339,0.3863],[0.1379,0.3286],[0.1506,0.3198],[0.1524,0.3164],[0.1575,0.3123],[0.1568,0.3102],[0.1562,0.308],[0.1557,0.3059],[0.1585,0.3034],[0.1584,0.3013],[0.1614,0.2993],[0.1584,0.2972],[0.1585,0.2951],[0.1588,0.2931],[0.1593,0.2911],[0.1598,0.2891],[0.1604,0.2871],[0.1612,0.2852],[0.1564,0.281],[0.1575,0.2789],[0.156,0.2754],[0.1575,0.2733],[0.154,0.2679],[0.1535,0.2639],[0.1509,0.2579],[0.1468,0.2496],[0.1435,0.2408],[0.141,0.2316],[0.134,0.2152],[0.1254,0.1932],[0.1191,0.1703],[0.1154,0.1466],[0.1219,0.1376],[0.128,0.1262],[0.1344,0.1123],[0.1438,0.1039],[0.1553,0.1014],[0.1664,0.0967],[0.1779,0.0925],[0.1899,0.0889],[0.2022,0.0858],[0.2147,0.0861],[0.2274,0.0842],[0.2395,0.0884],[0.2517,0.0904],[0.2647,0.0903],[0.2758,0.0962],[0.2876,0.1],[0.2978,0.1068],[0.3075,0.1141],[0.315,0.1241],[0.3217,0.1344],[0.3275,0.1447],[0.3304,0.1574],[0.3322,0.1698],[0.333,0.1821],[0.3326,0.194],[0.3289,0.2073],[0.329,0.2167],[0.3257,0.2274],[0.3271,0.2347],[0.3223,0.2444],[0.3225,0.2513],[0.3192,0.259],[0.3185,0.2654],[0.3203,0.2709],[0.3156,0.2777],[0.3167,0.283],[0.3175,0.2884],[0.318,0.2938]]},{"t":"c","x":0.569,"y":0.1562,"r":0.0638},{"t":"c","x":0.8581,"y":0.1574,"r":0.0632},{"t":"c","x":0.5611,"y":0.327,"r":0.0381},{"t":"c","x":0.563,"y":0.4742,"r":0.0385},{"t":"c","x":0.8422,"y":0.4744,"r":0.0372},{"t":"c","x":0.1321,"y":0.5937,"r":0.0398},{"t":"c","x":0.3571,"y":0.6179,"r":0.0654},{"t":"p","pts":[[0.7268,0.7254],[0.7205,0.7273],[0.7172,0.7289],[0.7169,0.7307],[0.7104,0.7313],[0.7131,0.7334],[0.7096,0.7341],[0.7091,0.7355],[0.7084,0.7368],[0.7077,0.7382],[0.7015,0.7367],[0.7034,0.7392],[0.7001,0.7386],[0.6993,0.7396],[0.6984,0.7405],[0.702,0.7453],[0.6987,0.7442],[0.6995,0.7472],[0.6982,0.7481],[0.6969,0.749],[0.697,0.7522],[0.6969,0.7554],[0.6964,0.7588],[0.6966,0.7648],[0.7234,0.8456],[0.7179,0.8529],[0.7124,0.8628],[0.7043,0.8641],[0.6962,0.8651],[0.6883,0.8713],[0.6798,0.8687],[0.6717,0.8629],[0.6641,0.8595],[0.6567,0.8558],[0.6498,0.8518],[0.6433,0.8475],[0.6362,0.8456],[0.6304,0.8408],[0.6262,0.8332],[0.62,0.8305],[0.6155,0.8252],[0.6115,0.8196],[0.6079,0.814],[0.6048,0.8084],[0.6001,0.8047],[0.5956,0.8009],[0.5936,0.795],[0.5921,0.7891],[0.5885,0.7849],[0.5851,0.7805],[0.5821,0.776],[0.582,0.77],[0.5796,0.7654],[0.5803,0.7596],[0.5754,0.7558],[0.5768,0.7501],[0.5755,0.7453],[0.5776,0.7399],[0.5769,0.7351],[0.5796,0.7301],[0.5795,0.7254],[0.5827,0.7209],[0.5831,0.7163],[0.5869,0.7122],[0.5878,0.7079],[0.592,0.7043],[0.5963,0.7011],[0.6008,0.6982],[0.6025,0.6946],[0.6044,0.691],[0.6092,0.6889],[0.6114,0.6856],[0.6138,0.6825],[0.6164,0.6795],[0.6192,0.6765],[0.6244,0.6758],[0.6273,0.6732],[0.6305,0.6708],[0.6319,0.6663],[0.6337,0.6618],[0.6359,0.6573],[0.6385,0.6528],[0.6415,0.6484],[0.645,0.6441],[0.6478,0.6373],[0.6514,0.6305],[0.6563,0.6265],[0.6607,0.6172],[0.6667,0.6137],[0.6731,0.6104],[0.6798,0.6074],[0.6868,0.6048],[0.6942,0.6025],[0.7019,0.6006],[0.7091,0.6018],[0.7171,0.6006],[0.7253,0.5999],[0.7315,0.6048],[0.7384,0.6074],[0.7453,0.6103],[0.7535,0.6111],[0.7583,0.617],[0.7645,0.6209],[0.7686,0.6272],[0.7742,0.6315],[0.7773,0.638],[0.7846,0.6408],[0.787,0.6476],[0.7914,0.6528],[0.7928,0.6596],[0.7938,0.6664],[0.7999,0.6706],[0.7943,0.6797],[0.7939,0.6862],[0.7871,0.6942],[0.7827,0.7007],[0.7687,0.7085],[0.7448,0.7162],[0.739,0.7198],[0.733,0.7229]]},{"t":"c","x":0.1233,"y":0.7375,"r":0.0376},{"t":"c","x":0.3444,"y":0.8009,"r":0.0654},{"t":"c","x":0.8578,"y":0.8105,"r":0.0646},{"t":"c","x":0.5042,"y":0.8499,"r":0.0379},{"t":"c","x":0.121,"y":0.8643,"r":0.0389}];
const PANEL_ASPECT = 0.8961;

const PW = 0.9;                       // panel width
const PH = PW / PANEL_ASPECT;         // panel height
const PT = 0.035;                     // panel thickness
const R = 0.085;                      // tube outer radius
const RI = 0.074;                     // tube inner radius
const BI = 0.058;                     // bushing inner radius
const TL = PH * 1.55;                 // tube length
const INSERT = 0.06;                  // how far the panel edge sits inside each tube
const TUBE_X = PW / 2 - INSERT + R;   // tube centre when assembled
const SPREAD = 0.2;                  // extra spread when exploded
const SLOT = 0.26;                    // half-angle of the tube slot (radians)

const COLOURWAYS = [
  { id: "pink", name: "Bubblegum Pink", hex: "#FCB0D4", img: "assets/images/extracted/makers-swatch-pink.png" },
  { id: "blue", name: "Sky Blue", hex: "#20C8F4", img: "assets/images/extracted/makers-swatch-blue.png" },
  { id: "yellow", name: "Lemon Yellow", hex: "#F8F04C", img: "assets/images/extracted/makers-swatch-yellow.png" },
  { id: "brown", name: "Dark Walnut", hex: "#ffffff", walnut: true, img: "assets/images/extracted/makers-swatch-brown.png" },
];

const TOYS = [
  { id: "blocks", name: "Building blocks" },
  { id: "rings", name: "Stacking rings" },
  { id: "ball", name: "Ball" },
  { id: "xylo", name: "Xylophone" },
  { id: "gears", name: "Spinning gears" },
  { id: "abacus", name: "Bead slider" },
  { id: "mirror", name: "Play mirror" },
  { id: "plant", name: "Potted plant" },
  { id: "teddy", name: "Teddy bear" },
  { id: "window", name: "Peek window", blob: true },
  { id: "net", name: "Rope net", blob: true },
  { id: "cushion", name: "Cushion nook", blob: true },
];

function grainTexture() {
  const c = document.createElement("canvas");
  c.width = 512; c.height = 512;
  const g = c.getContext("2d");
  g.fillStyle = "#f4f1ec";
  g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 140; i++) {
    const y = Math.random() * 512;
    g.strokeStyle = `rgba(90,70,50,${0.03 + Math.random() * 0.07})`;
    g.lineWidth = 0.6 + Math.random() * 2.2;
    g.beginPath();
    g.moveTo(0, y);
    for (let x = 0; x <= 512; x += 32) g.lineTo(x, y + Math.sin((x + i * 13) / 60) * 3 + (Math.random() - 0.5) * 1.5);
    g.stroke();
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

// dark walnut: colour map plus a matching bump map, drawn from the same seeded grain
function walnutTextures() {
  const S = 1024;
  let seed = 7;
  const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  const mk = () => { const c = document.createElement("canvas"); c.width = c.height = S; return c; };
  const cCol = mk(), cBump = mk();
  const g = cCol.getContext("2d"), b = cBump.getContext("2d");
  const base = g.createLinearGradient(0, 0, 0, S);
  base.addColorStop(0, "#3a2416"); base.addColorStop(0.35, "#452c1b"); base.addColorStop(0.6, "#352114"); base.addColorStop(1, "#40291a");
  g.fillStyle = base; g.fillRect(0, 0, S, S);
  b.fillStyle = "#808080"; b.fillRect(0, 0, S, S);
  // long straight-ish grain lines (they run along u, which maps to the panel's height)
  for (let i = 0; i < 420; i++) {
    const y0 = rnd() * S, amp = 2 + rnd() * 6, f = 0.004 + rnd() * 0.01, ph = rnd() * 6.28;
    const dark = rnd() < 0.62;
    const a = 0.05 + rnd() * (dark ? 0.22 : 0.12);
    g.strokeStyle = dark ? `rgba(20,11,6,${a})` : `rgba(120,80,50,${a})`;
    b.strokeStyle = dark ? `rgba(40,40,40,${a * 2})` : `rgba(200,200,200,${a * 1.5})`;
    const w = 0.6 + rnd() * (dark ? 2.6 : 1.4);
    g.lineWidth = b.lineWidth = w;
    g.beginPath(); b.beginPath();
    for (let x = -8; x <= S + 8; x += 8) {
      const y = y0 + Math.sin(x * f + ph) * amp + Math.sin(x * f * 3.1 + ph * 2) * amp * 0.3;
      if (x < 0) { g.moveTo(x, y); b.moveTo(x, y); } else { g.lineTo(x, y); b.lineTo(x, y); }
    }
    g.stroke(); b.stroke();
  }
  // cathedral figure: nested arches in a few places
  for (let k = 0; k < 4; k++) {
    const cx = rnd() * S, cy = rnd() * S, n = 8 + Math.floor(rnd() * 8);
    for (let j = 0; j < n; j++) {
      const rx = 30 + j * (14 + rnd() * 6), ry = 6 + j * (3 + rnd() * 2);
      g.strokeStyle = `rgba(22,12,6,${0.08 + rnd() * 0.12})`; g.lineWidth = 1 + rnd() * 1.6;
      b.strokeStyle = "rgba(50,50,50,.25)"; b.lineWidth = g.lineWidth;
      g.beginPath(); g.ellipse(cx, cy, rx, ry, 0, Math.PI * 0.05, Math.PI * 0.95, true); g.stroke();
      b.beginPath(); b.ellipse(cx, cy, rx, ry, 0, Math.PI * 0.05, Math.PI * 0.95, true); b.stroke();
    }
  }
  // fine pores
  const img = g.getImageData(0, 0, S, S), d = img.data;
  for (let i = 0; i < d.length; i += 4) { const n = (rnd() - 0.5) * 14; d[i] += n; d[i + 1] += n * 0.8; d[i + 2] += n * 0.6; }
  g.putImageData(img, 0, 0);
  const map = new THREE.CanvasTexture(cCol);
  map.wrapS = map.wrapT = THREE.RepeatWrapping; map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 8;
  const bump = new THREE.CanvasTexture(cBump);
  bump.wrapS = bump.wrapT = THREE.RepeatWrapping;
  return { map, bump };
}

function smooth(pts, n = 2) {
  let p = pts;
  for (let k = 0; k < n; k++) {
    p = p.map((_, i) => {
      const a = p[(i - 1 + p.length) % p.length], b = p[i], c = p[(i + 1) % p.length];
      return [(a[0] + 2 * b[0] + c[0]) / 4, (a[1] + 2 * b[1] + c[1]) / 4];
    });
  }
  return p;
}

const toX = (x) => (x - 0.5) * PW;
const toY = (y) => (0.5 - y) * PH;

function panelGeometry() {
  const s = new THREE.Shape();
  s.moveTo(-PW / 2, -PH / 2); s.lineTo(PW / 2, -PH / 2); s.lineTo(PW / 2, PH / 2); s.lineTo(-PW / 2, PH / 2); s.closePath();
  HOLES.forEach((h) => {
    const p = new THREE.Path();
    if (h.t === "c") {
      p.absarc(toX(h.x), toY(h.y), h.r * PW, 0, Math.PI * 2, true);
    } else {
      const pts = smooth(h.pts, 3).map(([x, y]) => new THREE.Vector2(toX(x), toY(y))).reverse();
      p.setFromPoints(pts);
      p.closePath();
    }
    s.holes.push(p);
  });
  const geo = new THREE.ExtrudeGeometry(s, { depth: PT, bevelEnabled: true, bevelThickness: 0.004, bevelSize: 0.004, bevelSegments: 2, curveSegments: 28 });
  geo.translate(0, 0, -PT / 2);
  // planar UVs so the grain runs vertically across the face
  const pos = geo.attributes.position, uv = geo.attributes.uv;
  for (let i = 0; i < pos.count; i++) uv.setXY(i, pos.getY(i) * 0.9 + pos.getZ(i), pos.getX(i) * 1.6);
  geo.computeVertexNormals();
  return geo;
}

// C-shaped profile (tube or bushing) with the slot facing +x, extruded along y
function cProfile(rOut, rIn, half, length) {
  const s = new THREE.Shape();
  s.absarc(0, 0, rOut, half, Math.PI * 2 - half, false);
  s.absarc(0, 0, rIn, Math.PI * 2 - half, half, true);
  s.closePath();
  const geo = new THREE.ExtrudeGeometry(s, { depth: length, bevelEnabled: false, curveSegments: 40 });
  geo.rotateX(-Math.PI / 2);         // extrude along +y
  geo.translate(0, -length / 2, 0);
  geo.computeVertexNormals();
  return geo;
}

export function mountCompose3D(root) {
  root.innerHTML = `
    <div class="s3d-head"><span class="mono-label">Interactive model · Compose panel</span><span class="s3d-hint">Drag to rotate · Hover to pull apart · Pick a colourway · Drag toys onto the holes</span></div>
    <div class="c3d-wrap">
      <div class="c3d-swatches" role="radiogroup" aria-label="Panel colourway">
        ${COLOURWAYS.map((c, i) => `<button type="button" class="c3d-swatch${i === 3 ? " is-on" : ""}" role="radio" aria-checked="${i === 3}" data-c="${i}" title="${c.name}"><img src="${c.img}" alt=""><span>${c.name}</span></button>`).join("")}
      </div>
      <div class="s3d-stage c3d-stage"><canvas class="s3d-canvas" aria-label="3D Compose panel. Drag to rotate; hover to pull the tubes apart."></canvas><div class="s3d-labels"></div></div>
    </div>
    <div class="s3d-tray c3d-toys">
      ${TOYS.map((t) => `<button type="button" class="s3d-chip c3d-toy" data-toy="${t.id}"><span class="c3d-toy-ico c3d-ico-${t.id}" aria-hidden="true"><i></i><i></i><i></i></span>${t.name}<small>${t.blob ? "Big holes" : "Drag onto a hole"}</small></button>`).join("")}
    </div>
    <div class="s3d-tray">
      <button type="button" class="s3d-btn" data-act="explode" aria-pressed="false">Pull apart</button>
      <button type="button" class="s3d-btn" data-act="clear">Clear toys</button>
      <button type="button" class="s3d-btn" data-act="labels" aria-pressed="true">Hide labels</button>
      <button type="button" class="s3d-btn" data-act="reset">Reset view</button>
    </div>`;
  const stage = root.querySelector(".c3d-stage");
  const canvas = root.querySelector("canvas");

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(32, 4 / 3, 0.05, 50);
  const target = new THREE.Vector3(0, TL / 2, 0);

  // a soft studio environment so the galvanised steel reads as metal
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envScene = new THREE.Scene();
  const envGeo = new THREE.SphereGeometry(10, 32, 16);
  const envMat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    uniforms: {},
    vertexShader: "varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }",
    fragmentShader: "varying vec3 vP; void main(){ float h = normalize(vP).y; vec3 top = vec3(1.0); vec3 mid = vec3(0.78,0.80,0.83); vec3 bot = vec3(0.35,0.34,0.33); vec3 c = h > 0.0 ? mix(mid, top, smoothstep(0.0,0.6,h)) : mix(mid, bot, smoothstep(0.0,-0.5,h)); vec3 n = normalize(vP); float strip = smoothstep(0.90,0.97, abs(n.x)) * smoothstep(-0.2,0.3,n.y); float top2 = smoothstep(0.85,0.95,n.y); float back = smoothstep(0.93,0.99,-n.z)*smoothstep(-0.1,0.4,n.y); c += strip*1.4 + top2*0.8 + back*0.9; c *= mix(vec3(0.55,0.5,0.45), vec3(1.0), smoothstep(-0.6,0.1,n.y)); gl_FragColor = vec4(c,1.0); }",
  });
  envScene.add(new THREE.Mesh(envGeo, envMat));
  scene.environment = pmrem.fromScene(envScene, 0.02).texture;

  scene.add(new THREE.HemisphereLight(0xf3f6ff, 0x6c6256, 0.6));
  const key = new THREE.DirectionalLight(0xfff4e2, 1.8);
  key.position.set(2.2, 3.6, 3.2);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  key.shadow.bias = -0.0004;
  key.shadow.normalBias = 0.01;
  Object.assign(key.shadow.camera, { left: -2, right: 2, top: 2.4, bottom: -1, near: 0.5, far: 10 });
  key.shadow.radius = 4;
  scene.add(key);
  const rim = new THREE.DirectionalLight(0xffe2c0, 0.9);
  rim.position.set(-1.8, 2.6, -3);
  scene.add(rim);
  const fill = new THREE.DirectionalLight(0xdfe8ff, 0.5);
  fill.position.set(-3, 2, -2);
  scene.add(fill);

  const floor = new THREE.Mesh(new THREE.PlaneGeometry(8, 8), new THREE.ShadowMaterial({ opacity: 0.24 }));
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  scene.add(floor);

  const model = new THREE.Group();
  scene.add(model);

  const grain = grainTexture();
  const walnut = walnutTextures();
  // satin oiled finish: a light clearcoat catches the key light across the grain
  const panelMat = new THREE.MeshPhysicalMaterial({ color: 0xffffff, map: walnut.map, bumpMap: walnut.bump, bumpScale: 1.2, roughness: 0.55, metalness: 0, clearcoat: 0.35, clearcoatRoughness: 0.45, sheen: 0.2, sheenRoughness: 0.6 });
  const panel = new THREE.Mesh(panelGeometry(), panelMat);
  panel.position.y = TL / 2;
  panel.castShadow = true; panel.receiveShadow = true;
  model.add(panel);

  // brushed bronze: vertical brushing streaks in the roughness and a faint patina in the colour
  const brush = (() => {
    const c = document.createElement("canvas");
    c.width = 256; c.height = 512;
    const g = c.getContext("2d");
    g.fillStyle = "#808080"; g.fillRect(0, 0, 256, 512);
    for (let i = 0; i < 900; i++) {
      const x = Math.random() * 256, v = 110 + Math.random() * 40;
      g.strokeStyle = `rgba(${v},${v},${v},${0.15 + Math.random() * 0.2})`;
      g.lineWidth = 0.5 + Math.random() * 1.2;
      g.beginPath(); g.moveTo(x, 0); g.lineTo(x + (Math.random() - 0.5) * 2, 512); g.stroke();
    }
    const t = new THREE.CanvasTexture(c);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(6, 1);
    return t;
  })();
  const tint = (() => {
    const c = document.createElement("canvas");
    c.width = 256; c.height = 512;
    const g = c.getContext("2d");
    g.fillStyle = "#b8855a"; g.fillRect(0, 0, 256, 512);
    for (let i = 0; i < 18; i++) {
      const x = Math.random() * 256, y = Math.random() * 512, r = 10 + Math.random() * 50;
      const gr = g.createRadialGradient(x, y, 0, x, y, r);
      const warm = Math.random() < 0.5;
      gr.addColorStop(0, warm ? "rgba(150,100,60,.10)" : "rgba(210,170,120,.10)");
      gr.addColorStop(1, "rgba(0,0,0,0)");
      g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2);
    }
    for (let i = 0; i < 500; i++) {
      const x = Math.random() * 256;
      g.strokeStyle = `rgba(${Math.random() < 0.5 ? "130,90,55" : "225,185,135"},${0.02 + Math.random() * 0.03})`;
      g.lineWidth = 0.6;
      g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 512); g.stroke();
    }
    const t = new THREE.CanvasTexture(c);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.colorSpace = THREE.SRGBColorSpace;
    t.repeat.set(4, 1);
    return t;
  })();
  const steel = new THREE.MeshPhysicalMaterial({ color: 0xffffff, map: tint, metalness: 1, roughness: 0.26, roughnessMap: brush, clearcoat: 0.6, clearcoatRoughness: 0.12, envMapIntensity: 1.25, side: THREE.DoubleSide });
  const rubber = new THREE.MeshStandardMaterial({ color: 0xeeeeea, metalness: 0, roughness: 0.85, side: THREE.DoubleSide });
  const tubeGeo = cProfile(R, RI, SLOT, TL);
  const bushGeo = cProfile(RI - 0.0005, BI, SLOT * 0.55, TL * 0.985);
  const capGeo = new THREE.RingGeometry(RI, R, 40, 1, SLOT, Math.PI * 2 - SLOT * 2);

  const tubes = [-1, 1].map((side) => {
    const g = new THREE.Group();
    const t = new THREE.Mesh(tubeGeo, steel);
    const b = new THREE.Mesh(bushGeo, rubber);
    t.castShadow = b.castShadow = true;
    const inner = new THREE.Group();
    inner.add(t, b);
    inner.rotation.y = side < 0 ? 0 : Math.PI;   // slot faces the panel
    g.add(inner);
    g.position.set(side * TUBE_X, TL / 2, 0);
    g.userData.side = side;
    model.add(g);
    return g;
  });

  // ---------- labels ----------
  const labelLayer = root.querySelector(".s3d-labels");
  const LABELS = [
    { text: "Bronze-finish steel framing", dx: 34, dy: -46, at: () => [tubes[0], new THREE.Vector3(0, TL * 0.46, 0)] },
    { text: "Dark walnut panel", dx: 54, dy: -54, at: () => [panel, new THREE.Vector3(PW * 0.3, PH * 0.42, PT / 2)] },
    { text: "Rubber bushings", dx: -60, dy: 40, at: () => [tubes[1], new THREE.Vector3(0, -TL * 0.38, 0)] },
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
      const [obj, p] = L.at();
      obj.updateWorldMatrix(true, false);
      v3.copy(p).applyMatrix4(obj.matrixWorld).project(camera);
      L.el.style.transform = `translate(${(v3.x * 0.5 + 0.5) * w}px, ${(-v3.y * 0.5 + 0.5) * h}px)`;
    });
  }

  // ---------- toys: pegs and ledges that slot into the panel's round holes ----------
  const toyMat = (c, r = 0.45) => new THREE.MeshPhysicalMaterial({ color: c, roughness: r, clearcoat: 0.5, clearcoatRoughness: 0.3 });
  const PLAY = [0xe8473c, 0xf5c533, 0x2f8fd8, 0x46b06a, 0xf28fb8, 0x8f63d1];
  const holeSpots = HOLES.filter((h) => h.t === "c" && h.r * PW > 0.018).map((h) => ({ x: toX(h.x), y: toY(h.y), r: h.r * PW, toy: null }));
  // Round 87 · the two big blob openings take their own toys (window, net, cushion)
  HOLES.filter((h) => h.t === "p").forEach((h) => {
    const pts = smooth(h.pts, 3).map(([x, y]) => [toX(x), toY(y)]);
    const cx = pts.reduce((a, q) => a + q[0], 0) / pts.length, cy = pts.reduce((a, q) => a + q[1], 0) / pts.length;
    holeSpots.push({ x: cx, y: cy, r: 0.07, blob: true, pts: pts.map(([x, y]) => new THREE.Vector2(x - cx, y - cy)), toy: null });
  });
  const BLOB_TOYS = new Set(TOYS.filter((t) => t.blob).map((t) => t.id));
  const pegWood = new THREE.MeshStandardMaterial({ color: 0xc89b62, roughness: 0.6 });
  function makeBlobToy(id, spot, g) {
    const shapeAt = (k) => new THREE.Shape(spot.pts.map((v) => v.clone().multiplyScalar(k)));
    const loop = new THREE.CatmullRomCurve3(spot.pts.map((v) => new THREE.Vector3(v.x * 0.985, v.y * 0.985, 0)), true);
    if (id === "window") {
      const col = [0xf28fb8, 0x2f8fd8, 0xf5c533, 0x46b06a][Math.floor(Math.random() * 4)];
      const pane = new THREE.Mesh(new THREE.ShapeGeometry(shapeAt(0.99), 40), new THREE.MeshPhysicalMaterial({ color: col, transparent: true, opacity: 0.42, roughness: 0.08, metalness: 0, clearcoat: 1, side: THREE.DoubleSide, depthWrite: false }));
      g.add(pane);
      const rim = new THREE.Mesh(new THREE.TubeGeometry(loop, 160, 0.006, 8, true), toyMat(col, 0.3));
      [-1, 1].forEach((sd) => { const m = rim.clone(); m.position.z = sd * (PT / 2 + 0.002); g.add(m); });
    } else if (id === "net") {
      const c = document.createElement("canvas"); c.width = c.height = 128; const x = c.getContext("2d");
      x.strokeStyle = "#efe3c8"; x.lineWidth = 9; x.lineCap = "round";
      x.beginPath(); x.moveTo(0, 0); x.lineTo(128, 128); x.moveTo(128, 0); x.lineTo(0, 128); x.stroke();
      x.fillStyle = "#d8c49b"; [[0, 0], [128, 0], [0, 128], [128, 128], [64, 64]].forEach(([a, b]) => { x.beginPath(); x.arc(a, b, 9, 0, 7); x.fill(); });
      const tex = new THREE.CanvasTexture(c); tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.repeat.set(1 / 0.045, 1 / 0.045); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
      const net = new THREE.Mesh(new THREE.ShapeGeometry(shapeAt(0.99), 40), new THREE.MeshStandardMaterial({ map: tex, transparent: true, alphaTest: 0.4, side: THREE.DoubleSide, roughness: 0.9 }));
      net.castShadow = true; g.add(net);
      const rope = new THREE.Mesh(new THREE.TubeGeometry(loop, 160, 0.008, 8, true), new THREE.MeshStandardMaterial({ color: 0xd8c49b, roughness: 0.95 }));
      rope.castShadow = true; g.add(rope);
    } else if (id === "cushion") {
      const col = [0xf28fb8, 0x8fc6e8, 0xf5d36b, 0x9fd3a0][Math.floor(Math.random() * 4)];
      const geo = new THREE.ExtrudeGeometry(shapeAt(0.9), { depth: PT * 0.6, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.02, bevelSegments: 6, curveSegments: 40 });
      geo.translate(0, 0, -PT * 0.3);
      const fab = new THREE.MeshStandardMaterial({ color: col, roughness: 0.95 });
      const cu = new THREE.Mesh(geo, fab); cu.castShadow = true; g.add(cu);
      const btn = new THREE.Mesh(new THREE.SphereGeometry(0.008, 10, 8), toyMat(0xffffff)); btn.position.z = PT * 0.3 + 0.03; g.add(btn);
    }
    g.userData.grow = 0; g.scale.setScalar(0.001);
    return g;
  }
  function makeToy(id, r, spot) {
    const g = new THREE.Group();
    if (spot && spot.blob) return makeBlobToy(id, spot, g);
    const side = 1; // front face
    const peg = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.92, r * 0.92, PT + 0.03, 24), pegWood);
    peg.rotation.x = Math.PI / 2; peg.position.z = 0.005; g.add(peg);
    if (id === "blocks") {
      // Round 84 · the tower builds outward from the panel face (like the ring stack), on a square base plate
      const base = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.075, 0.012), pegWood);
      base.position.z = PT / 2 + 0.006; base.castShadow = true; g.add(base);
      const tw = new THREE.Group(); tw.rotation.x = Math.PI / 2; tw.position.z = PT / 2 + 0.012; g.add(tw);
      const sizes = [0.05, 0.042, 0.034];
      let y = 0;
      sizes.forEach((sz, i) => {
        const b = new THREE.Mesh(new THREE.BoxGeometry(sz, sz, sz), toyMat(PLAY[(i * 2 + Math.floor(Math.random() * 6)) % 6]));
        y += sz / 2; b.position.set((i - 1) * 0.004, y, 0); b.rotation.y = (Math.random() - 0.5) * 0.5; y += sz / 2;
        b.castShadow = true; tw.add(b);
      });
      const tri = new THREE.Mesh(new THREE.ConeGeometry(0.026, 0.04, 3), toyMat(PLAY[1])); tri.position.set(0, y + 0.02, 0); tri.castShadow = true; tw.add(tri);
    } else if (id === "rings") {
      const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.14, 12), pegWood);
      rod.rotation.x = Math.PI / 2; rod.position.z = PT / 2 + 0.07; g.add(rod);
      [0.034, 0.03, 0.026, 0.022].forEach((rr, i) => {
        const t = new THREE.Mesh(new THREE.TorusGeometry(rr, 0.011, 12, 28), toyMat(PLAY[i]));
        t.position.z = PT / 2 + 0.02 + i * 0.026; t.castShadow = true; g.add(t);
      });
      const cap = new THREE.Mesh(new THREE.SphereGeometry(0.016, 16, 12), toyMat(PLAY[4])); cap.position.z = PT / 2 + 0.14; g.add(cap);
    } else if (id === "ball") {
      const cup = new THREE.Mesh(new THREE.TorusGeometry(r * 0.95, 0.008, 10, 28), pegWood); cup.position.z = PT / 2 + 0.006; g.add(cup);
      const ball = new THREE.Mesh(new THREE.SphereGeometry(Math.max(0.045, r * 1.25), 28, 20), toyMat(PLAY[Math.floor(Math.random() * 6)], 0.3));
      ball.position.z = PT / 2 + Math.max(0.03, r * 0.9); ball.castShadow = true; g.add(ball);
      const stripe = new THREE.Mesh(new THREE.TorusGeometry(Math.max(0.045, r * 1.25) * 1.002, 0.006, 8, 32), toyMat(0xffffff, 0.3));
      stripe.position.copy(ball.position); stripe.rotation.y = Math.PI / 2; g.add(stripe);
    } else if (id === "xylo") {
      // Round 86 · xylophone on a little shelf (replaces the toy car)
      const y0 = -r * 0.6;
      const shelf = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.012, 0.09), pegWood); shelf.position.set(0, y0, PT / 2 + 0.045); g.add(shelf);
      [-1, 1].forEach((sd) => { const rail = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.008, 0.008), pegWood); rail.position.set(0, y0 + 0.01, PT / 2 + 0.045 + sd * 0.028); rail.rotation.y = sd * 0.08; g.add(rail); });
      const keyM = (c) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.35, metalness: 0.55 });
      [0xe8473c, 0xf28c33, 0xf5c533, 0x46b06a, 0x2f8fd8, 0x8f63d1].forEach((c, k) => {
        const len = 0.075 - k * 0.006;
        const bar = new THREE.Mesh(new THREE.BoxGeometry(0.019, 0.007, len), keyM(c)); bar.position.set(-0.06 + k * 0.024, y0 + 0.018, PT / 2 + 0.045); bar.castShadow = true; g.add(bar);
      });
      const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.003, 0.003, 0.08, 8), pegWood); stick.rotation.set(0, 0.5, Math.PI / 2); stick.position.set(0.01, y0 + 0.03, PT / 2 + 0.085); g.add(stick);
      const ball = new THREE.Mesh(new THREE.SphereGeometry(0.008, 12, 10), toyMat(0xf4f1ea)); ball.position.set(-0.025, y0 + 0.03, PT / 2 + 0.105); g.add(ball);
    } else if (id === "gears") {
      // Round 85 · two meshing gears that turn on their own
      const gear = (R, teeth, col) => {
        const sh = new THREE.Shape();
        for (let k = 0; k < teeth * 2; k++) { const a0 = (k / (teeth * 2)) * Math.PI * 2, a1 = ((k + 1) / (teeth * 2)) * Math.PI * 2, rr = k % 2 ? R : R * 1.18;
          if (k === 0) sh.moveTo(Math.cos(a0) * rr, Math.sin(a0) * rr); else sh.lineTo(Math.cos(a0) * rr, Math.sin(a0) * rr); sh.lineTo(Math.cos(a1) * rr, Math.sin(a1) * rr); }
        const hole = new THREE.Path(); hole.absarc(0, 0, R * 0.22, 0, Math.PI * 2, true); sh.holes.push(hole);
        const m = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: 0.014, bevelEnabled: true, bevelSize: 0.002, bevelThickness: 0.002, bevelSegments: 1 }), toyMat(col)); m.castShadow = true; return m;
      };
      const g1 = gear(0.045, 10, PLAY[1]); g1.position.set(0, 0, PT / 2 + 0.008); g1.userData.spin = 1.1; g.add(g1);
      const g2 = gear(0.03, 7, PLAY[2]); g2.position.set(0.072, 0.03, PT / 2 + 0.008); g2.userData.spin = -1.1 * (10 / 7); g.add(g2);
      const axle = new THREE.Mesh(new THREE.CylinderGeometry(0.0075, 0.0075, 0.04, 12), pegWood); axle.rotation.x = Math.PI / 2; axle.position.set(0.072, 0.03, PT / 2 + 0.016); g.add(axle);
      g.userData.spinners = [g1, g2];
    } else if (id === "abacus") {
      // bead slider: a bent wire loop with sliding beads
      const curve = new THREE.CatmullRomCurve3([new THREE.Vector3(-0.09, -0.02, 0), new THREE.Vector3(-0.07, -0.02, 0.06), new THREE.Vector3(-0.02, 0.05, 0.09), new THREE.Vector3(0.04, -0.01, 0.08), new THREE.Vector3(0.08, 0.04, 0.05), new THREE.Vector3(0.09, 0.04, 0)]);
      const wire = new THREE.Mesh(new THREE.TubeGeometry(curve, 60, 0.0045, 8), new THREE.MeshStandardMaterial({ color: 0xc8a067, metalness: 0.8, roughness: 0.3 }));
      wire.position.z = PT / 2; wire.castShadow = true; g.add(wire);
      [0.2, 0.3, 0.38, 0.55, 0.63, 0.8].forEach((t, i) => {
        const bead = new THREE.Mesh(i % 2 ? new THREE.SphereGeometry(0.016, 16, 12) : new THREE.CylinderGeometry(0.015, 0.015, 0.022, 16), toyMat(PLAY[i % 6]));
        bead.position.copy(curve.getPoint(t)); bead.position.z += PT / 2; bead.castShadow = true; g.add(bead);
      });
    } else if (id === "mirror") {
      const frame = new THREE.Mesh(new THREE.TorusGeometry(0.055, 0.009, 14, 40), toyMat(PLAY[4])); frame.position.z = PT / 2 + 0.03; frame.castShadow = true; g.add(frame);
      const glass = new THREE.Mesh(new THREE.CircleGeometry(0.055, 40), new THREE.MeshPhysicalMaterial({ color: 0xdfe6ea, metalness: 1, roughness: 0.04 })); glass.position.z = PT / 2 + 0.028; g.add(glass);
      const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.016, 0.022, 16), toyMat(PLAY[4])); stem.rotation.x = Math.PI / 2; stem.position.z = PT / 2 + 0.011; g.add(stem);
    } else if (id === "plant") {
      const shelf = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.012, 0.08), pegWood); shelf.position.set(0, -r * 0.6, PT / 2 + 0.04); g.add(shelf);
      const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.022, 0.045, 20), new THREE.MeshStandardMaterial({ color: 0xc9714a, roughness: 0.85 }));
      pot.position.set(0, -r * 0.6 + 0.028, PT / 2 + 0.04); pot.castShadow = true; g.add(pot);
      const leafM = new THREE.MeshStandardMaterial({ color: 0x4f9a54, roughness: 0.55, side: THREE.DoubleSide });
      for (let k = 0; k < 7; k++) {
        const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.02, 12, 8), leafM); leaf.scale.set(0.45, 1.5, 0.18);
        const a = (k / 7) * Math.PI * 2; leaf.position.set(Math.cos(a) * 0.012, -r * 0.6 + 0.075 + (k % 2) * 0.01, PT / 2 + 0.04 + Math.sin(a) * 0.012);
        leaf.rotation.set(Math.sin(a) * 0.5, a, Math.cos(a) * 0.5); leaf.castShadow = true; g.add(leaf);
      }
    } else if (id === "teddy") {
      const fur = new THREE.MeshStandardMaterial({ color: 0xb7834f, roughness: 0.95 }), muz = new THREE.MeshStandardMaterial({ color: 0xe6c9a0, roughness: 0.9 }), eye = new THREE.MeshStandardMaterial({ color: 0x1b1410, roughness: 0.3 });
      const z0 = PT / 2 + 0.035;
      const add = (geo, m, x, y, z, sx = 1, sy = 1, sz = 1) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z0 + z); o.scale.set(sx, sy, sz); o.castShadow = true; g.add(o); return o; };
      const S = (rr) => new THREE.SphereGeometry(rr, 20, 14);
      add(S(0.038), fur, 0, -0.02, 0, 1, 1.1, 0.85);
      add(S(0.03), fur, 0, 0.042, 0.006);
      add(S(0.012), fur, -0.024, 0.066, 0.002); add(S(0.012), fur, 0.024, 0.066, 0.002);
      add(S(0.012), muz, 0, 0.036, 0.03, 1, 0.8, 0.7);
      add(S(0.0045), eye, -0.011, 0.05, 0.03); add(S(0.0045), eye, 0.011, 0.05, 0.03); add(S(0.0045), eye, 0, 0.038, 0.038);
      add(S(0.014), fur, -0.04, -0.01, 0.012, 1, 1.3, 1); add(S(0.014), fur, 0.04, -0.01, 0.012, 1, 1.3, 1);
      add(S(0.016), fur, -0.022, -0.06, 0.02, 1, 0.8, 1.2); add(S(0.016), fur, 0.022, -0.06, 0.02, 1, 0.8, 1.2);
    }
    g.userData.grow = 0;
    g.scale.setScalar(0.001);
    return g;
  }
  const growingToys = [];
  function placeToy(id, spot) {
    if (spot.toy) panel.remove(spot.toy);
    const t = makeToy(id, spot.r, spot);
    t.position.set(spot.x, spot.y, 0);
    panel.add(t);
    spot.toy = t;
    growingToys.push(t);
  }
  const firstFree = (blob) => holeSpots.find((h) => !h.toy && !!h.blob === !!blob) || (blob ? holeSpots.find((h) => h.blob) : null);
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2(), tmpV = new THREE.Vector3();
  function pickHole(cx, cy, blob) {
    const r = canvas.getBoundingClientRect();
    if (cx < r.left || cx > r.right || cy < r.top || cy > r.bottom) return null;
    ndc.set(((cx - r.left) / r.width) * 2 - 1, -((cy - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ndc, camera);
    const hit = ray.intersectObject(panel, false)[0];
    let local;
    if (hit) local = panel.worldToLocal(tmpV.copy(hit.point));
    else {
      // through a hole: intersect the panel plane instead
      const pl = new THREE.Plane(new THREE.Vector3(0, 0, 1).applyQuaternion(panel.getWorldQuaternion(new THREE.Quaternion())), 0);
      pl.constant = -pl.normal.dot(panel.getWorldPosition(new THREE.Vector3()));
      const pt = ray.ray.intersectPlane(pl, new THREE.Vector3());
      if (!pt) return null;
      local = panel.worldToLocal(pt);
      if (Math.abs(local.x) > PW / 2 || Math.abs(local.y) > PH / 2) return null;
    }
    let best = null, bd = 1e9;
    holeSpots.forEach((h) => { if (!!h.blob !== !!blob) return; const d = Math.hypot(h.x - local.x, h.y - local.y); if (d < bd) { bd = d; best = h; } });
    return bd < (blob ? 0.22 : 0.14) ? best : null;
  }
  const ghost = new THREE.Mesh(new THREE.RingGeometry(0.02, 0.028, 32), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.9, depthTest: false }));
  ghost.visible = false; ghost.renderOrder = 10; panel.add(ghost);
  const setGhost = (h) => { ghost.visible = !!h; if (h) { ghost.position.set(h.x, h.y, PT / 2 + 0.01); const k = (h.r + 0.012) / 0.028; ghost.scale.setScalar(k); } };
  let floater = null, chipDrag = null;
  root.querySelectorAll(".c3d-toy").forEach((chip) => {
    chip.addEventListener("pointerdown", (e) => { e.preventDefault(); chip.setPointerCapture(e.pointerId); chipDrag = { chip, id: chip.dataset.toy, sx: e.clientX, sy: e.clientY, moved: false, target: null }; });
    chip.addEventListener("pointermove", (e) => {
      if (!chipDrag || chipDrag.chip !== chip) return;
      if (!chipDrag.moved && Math.hypot(e.clientX - chipDrag.sx, e.clientY - chipDrag.sy) > 6) {
        chipDrag.moved = true;
        floater = document.createElement("div"); floater.className = "s3d-floater";
        floater.innerHTML = chip.querySelector(".c3d-toy-ico").outerHTML; document.body.appendChild(floater);
        stage.classList.add("is-dropzone");
      }
      if (!chipDrag.moved) return;
      floater.style.transform = `translate(${e.clientX + 14}px, ${e.clientY - 52}px)`;
      const h = pickHole(e.clientX, e.clientY, BLOB_TOYS.has(chipDrag.id));
      chipDrag.target = h; setGhost(h); floater.classList.toggle("is-over", !!h);
    });
    const up = () => {
      if (!chipDrag || chipDrag.chip !== chip) return;
      if (chipDrag.moved) { if (chipDrag.target) placeToy(chipDrag.id, chipDrag.target); }
      else { const h = firstFree(BLOB_TOYS.has(chipDrag.id)); if (h) placeToy(chipDrag.id, h); }
      setGhost(null); if (floater) { floater.remove(); floater = null; }
      stage.classList.remove("is-dropzone"); chipDrag = null;
    };
    chip.addEventListener("pointerup", up); chip.addEventListener("pointercancel", up);
  });
  root.querySelector('[data-act="clear"]').addEventListener("click", () => { holeSpots.forEach((h) => { if (h.toy) panel.remove(h.toy); h.toy = null; }); });

  // ---------- orbit ----------
  const START = { theta: 0.55, phi: 1.36, radius: 4.1 };
  const view = { ...START }, goal = { ...START };
  function placeCamera() {
    camera.position.set(
      target.x + view.radius * Math.sin(view.phi) * Math.sin(view.theta),
      target.y + view.radius * Math.cos(view.phi),
      target.z + view.radius * Math.sin(view.phi) * Math.cos(view.theta)
    );
    camera.lookAt(target);
  }
  let drag = null, idle = 0;
  canvas.addEventListener("pointerdown", (e) => {
    canvas.setPointerCapture(e.pointerId);
    drag = { x: e.clientX, y: e.clientY, moved: false };
    canvas.style.cursor = "grabbing";
  });
  canvas.addEventListener("pointermove", (e) => {
    if (!drag) return;
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    if (Math.abs(dx) + Math.abs(dy) > 3) drag.moved = true;
    goal.theta -= dx * 0.008;
    goal.phi = Math.min(Math.PI - 0.06, Math.max(0.06, goal.phi - dy * 0.006));
    drag.x = e.clientX; drag.y = e.clientY;
    idle = 0;
  });
  const up = (e) => {
    if (drag && !drag.moved && e.pointerType !== "mouse") setExplode(!exploded); // tap toggles on touch
    drag = null;
    canvas.style.cursor = "";
  };
  canvas.addEventListener("pointerup", up);
  canvas.addEventListener("pointercancel", up);
  canvas.addEventListener("wheel", (e) => {
    e.preventDefault();
    goal.radius = Math.min(5.5, Math.max(1.8, goal.radius * (1 + Math.sign(e.deltaY) * 0.08)));
  }, { passive: false });

  // ---------- explode on hover ----------
  let exploded = false, pinned = false, spread = 0;
  const explodeBtn = root.querySelector('[data-act="explode"]');
  function setExplode(on) {
    exploded = on;
    explodeBtn.textContent = on ? "Assemble" : "Pull apart";
    explodeBtn.setAttribute("aria-pressed", String(on));
  }
  stage.addEventListener("pointerenter", (e) => { if (e.pointerType === "mouse" && !pinned) setExplode(true); });
  stage.addEventListener("pointerleave", (e) => { if (e.pointerType === "mouse" && !pinned) setExplode(false); });
  explodeBtn.addEventListener("click", () => { pinned = !exploded; setExplode(!exploded); });

  // ---------- colourways ----------
  const swatches = [...root.querySelectorAll(".c3d-swatch")];
  const colGoal = new THREE.Color(0xffffff);
  swatches.forEach((b) => b.addEventListener("click", () => {
    swatches.forEach((x) => { x.classList.toggle("is-on", x === b); x.setAttribute("aria-checked", String(x === b)); });
    const cw = COLOURWAYS[+b.dataset.c];
    colGoal.set(cw.hex);
    if (cw.walnut) { panelMat.map = walnut.map; panelMat.roughness = 0.55; panelMat.clearcoat = 0.35; panelMat.color.set(0xffffff); }
    else { panelMat.map = grain; panelMat.roughness = 0.62; panelMat.clearcoat = 0.15; }
    panelMat.needsUpdate = true;
  }));

  const labelsBtn = root.querySelector('[data-act="labels"]');
  labelsBtn.addEventListener("click", () => {
    labelLayer.hidden = !labelLayer.hidden;
    labelsBtn.textContent = labelLayer.hidden ? "Show labels" : "Hide labels";
    labelsBtn.setAttribute("aria-pressed", String(!labelLayer.hidden));
  });
  root.querySelector('[data-act="reset"]').addEventListener("click", () => { Object.assign(goal, START); pinned = false; setExplode(false); });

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
    idle += dt;
    if (!reduce && !drag && idle > 2.5) goal.theta += dt * 0.12;      // slow turntable when idle
    const k = reduce ? 1 : 1 - Math.pow(0.0015, dt);
    view.theta += (goal.theta - view.theta) * k;
    view.phi += (goal.phi - view.phi) * k;
    view.radius += (goal.radius - view.radius) * k;
    // tubes slide out first from the bottom, then the top follows (a staggered spread)
    const ks = reduce ? 1 : 1 - Math.pow(0.02, dt);
    spread += ((exploded ? 1 : 0) - spread) * ks;
    const ss = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
    const bot = ss(0, 0.65, spread) * SPREAD, top = ss(0.3, 1, spread) * SPREAD;
    tubes.forEach((g) => {
      const s = g.userData.side;
      g.position.x = s * (TUBE_X + (bot + top) / 2);
      g.rotation.z = s * Math.atan((bot - top) / TL);
    });
    panel.position.y = TL / 2 + 0.05 * spread;
    holeSpots.forEach((h) => { if (h.toy && h.toy.userData.spinners) h.toy.userData.spinners.forEach((m) => { m.rotation.z += dt * m.userData.spin * (reduce ? 0 : 1); }); });
    for (let i = growingToys.length - 1; i >= 0; i--) {
      const t = growingToys[i];
      t.userData.grow = Math.min(1, t.userData.grow + dt * (reduce ? 99 : 3.4));
      const u = t.userData.grow, e = 1 - Math.pow(1 - u, 3) + Math.sin(u * Math.PI) * 0.12;
      t.scale.setScalar(Math.max(0.001, e));
      if (u >= 1) { t.scale.setScalar(1); growingToys.splice(i, 1); }
    }
    panelMat.color.lerp(colGoal, reduce ? 1 : 1 - Math.pow(0.001, dt));
    placeCamera();
    renderer.render(scene, camera);
    placeLabels();
  }
  function dispose() {
    cancelAnimationFrame(raf);
    if (floater) floater.remove();
    ro.disconnect();
    io.disconnect();
    pmrem.dispose();
    renderer.dispose();
  }
  placeCamera();
  frame();
  placeToy("blocks", holeSpots[0]); placeToy("ball", holeSpots[Math.min(5, holeSpots.length - 1)]);
  growingToys.forEach((t) => { t.userData.grow = 1; t.scale.setScalar(1); }); growingToys.length = 0;
  root.__compose = { setExplode: (on) => { pinned = on; setExplode(on); }, pick: (i) => swatches[i].click() };
  return { dispose };
}
