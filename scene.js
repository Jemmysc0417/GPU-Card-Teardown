import * as THREE from 'three';
import { OrbitControls } from './vendor/OrbitControls.js';

/* ==========================================================================
   TEARDOWN ATLAS — procedural ROG Matrix RTX 5090
   A deliberately lightweight, geometry-only studio model.
   ========================================================================== */

const TAU = Math.PI * 2;
const DEG = Math.PI / 180;
const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);

const FAN_X = [-1.08, 0.02, 1.12];
const FAN_RADIUS = 0.48;

const clamp = (v, min, max) => Math.min(max, Math.max(min, v));
const lerp = (a, b, t) => a + (b - a) * t;

function mulberry32(seed) {
  return function random() {
    let t = (seed += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function roundedRectShape(width, depth, radius) {
  const x = -width / 2;
  const y = -depth / 2;
  const r = Math.min(radius, width / 2, depth / 2);
  const s = new THREE.Shape();
  s.moveTo(x + r, y);
  s.lineTo(x + width - r, y);
  s.quadraticCurveTo(x + width, y, x + width, y + r);
  s.lineTo(x + width, y + depth - r);
  s.quadraticCurveTo(x + width, y + depth, x + width - r, y + depth);
  s.lineTo(x + r, y + depth);
  s.quadraticCurveTo(x, y + depth, x, y + depth - r);
  s.lineTo(x, y + r);
  s.quadraticCurveTo(x, y, x + r, y);
  s.closePath();
  return s;
}

/**
 * Build a flat plate in the XZ plane, extruded upward along Y.
 * The 2D shape is built with its local Y axis inverted so that the
 * resulting world Z coordinates remain intuitive.
 */
function plateGeometry(width, depth, radius, thickness, holes = [], bevel = 0) {
  const shape = roundedRectShape(width, depth, radius);
  for (const h of holes) {
    const path = new THREE.Path();
    path.absarc(h.x, -(h.z || 0), h.r, 0, TAU, true);
    shape.holes.push(path);
  }
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: thickness,
    steps: 1,
    curveSegments: 44,
    bevelEnabled: bevel > 0,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: 2
  });
  geo.rotateX(-Math.PI / 2);
  geo.computeVertexNormals();
  return geo;
}

function makeCanvasTexture(width, height, paint) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  paint(ctx, width, height);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  texture.needsUpdate = true;
  return texture;
}

function drawTrackedText(ctx, text, x, y, tracking, align = 'center') {
  const chars = Array.from(text);
  const widths = chars.map((char) => ctx.measureText(char).width);
  const total = widths.reduce((a, b) => a + b, 0) + tracking * Math.max(0, chars.length - 1);
  let cursor = align === 'center' ? x - total / 2 : align === 'right' ? x - total : x;
  for (let i = 0; i < chars.length; i += 1) {
    ctx.fillText(chars[i], cursor, y);
    cursor += widths[i] + tracking;
  }
  return total;
}

function makeTextTexture(text, options = {}) {
  const {
    width = 1024,
    height = 160,
    font = '600 84px Bahnschrift, Arial Narrow, Arial, sans-serif',
    color = '#e9e7e1',
    tracking = 8,
    sub = '',
    subColor = '#8f9799',
    subFont = '500 25px "Cascadia Mono", Consolas, monospace',
    subTracking = 4,
    align = 'center',
    accent = ''
  } = options;

  return makeCanvasTexture(width, height, (ctx) => {
    ctx.clearRect(0, 0, width, height);
    ctx.textBaseline = 'middle';
    ctx.font = font;
    ctx.fillStyle = color;
    const y = sub ? height * 0.43 : height * 0.53;
    const total = drawTrackedText(ctx, text, width / 2, y, tracking, align);
    if (sub) {
      ctx.font = subFont;
      ctx.fillStyle = subColor;
      drawTrackedText(ctx, sub, width / 2, height * 0.74, subTracking, align);
    }
    if (accent) {
      ctx.fillStyle = accent;
      const x = align === 'center' ? width / 2 - total / 2 : width - total - 20;
      ctx.fillRect(x, height - 16, Math.min(total, width - 40), 3);
    }
  });
}

function drawEye(ctx, cx, cy, scale, bodyColor = '#e7e4de', slashColor = '#e1323a') {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);
  ctx.lineWidth = 18;
  ctx.strokeStyle = bodyColor;
  ctx.lineJoin = 'miter';
  ctx.beginPath();
  ctx.moveTo(-166, 0);
  ctx.quadraticCurveTo(-54, -102, 48, -86);
  ctx.quadraticCurveTo(120, -76, 166, 0);
  ctx.quadraticCurveTo(70, 88, -20, 84);
  ctx.quadraticCurveTo(-117, 78, -166, 0);
  ctx.closePath();
  ctx.stroke();
  ctx.fillStyle = bodyColor;
  ctx.beginPath();
  ctx.moveTo(-56, 0);
  ctx.quadraticCurveTo(6, -47, 61, -5);
  ctx.quadraticCurveTo(11, 48, -56, 0);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = slashColor;
  ctx.lineWidth = 28;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-115, 94);
  ctx.lineTo(120, -91);
  ctx.stroke();
  ctx.restore();
}

function makeEyeTexture() {
  return makeCanvasTexture(512, 512, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    drawEye(ctx, w / 2, h / 2, 1.2);
  });
}

function makeFanLogoTexture() {
  return makeCanvasTexture(512, 512, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = '#0b0d0e';
    ctx.beginPath();
    ctx.arc(w / 2, h / 2, w * 0.48, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = '#7e2327';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(w / 2, h / 2, w * 0.455, 0, TAU);
    ctx.stroke();
    drawEye(ctx, w / 2, h / 2, 0.62, '#d9d6d0', '#e94043');
  });
}

function makePCBTexture() {
  return makeCanvasTexture(2048, 760, (ctx, w, h) => {
    const rng = mulberry32(5090);

    // Base laminate and subtle pour pattern.
    ctx.fillStyle = '#0a0e0c';
    ctx.fillRect(0, 0, w, h);
    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, 'rgba(88, 102, 92, .12)');
    grad.addColorStop(0.46, 'rgba(24, 40, 32, .04)');
    grad.addColorStop(1, 'rgba(152, 125, 75, .08)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    ctx.save();
    // Fine copper traces.
    for (let i = 0; i < 150; i += 1) {
      const startX = rng() * w;
      const startY = rng() * h;
      const horizontal = rng() > 0.42;
      ctx.strokeStyle = rng() > 0.78 ? 'rgba(151, 119, 72, .28)' : 'rgba(72, 93, 80, .24)';
      ctx.lineWidth = 0.7 + rng() * 1.8;
      ctx.beginPath();
      ctx.moveTo(startX, startY);
      if (horizontal) {
        const len = 40 + rng() * 360;
        const mid = startX + len * (0.3 + rng() * 0.4);
        ctx.lineTo(mid, startY);
        ctx.lineTo(mid + 10 + rng() * 32, startY + (rng() > 0.5 ? 1 : -1) * (8 + rng() * 28));
        ctx.lineTo(startX + len, startY + (rng() > 0.5 ? 1 : -1) * (8 + rng() * 28));
      } else {
        const len = 24 + rng() * 190;
        ctx.lineTo(startX + (rng() > 0.5 ? 1 : -1) * (6 + rng() * 28), startY + len * 0.5);
        ctx.lineTo(startX + (rng() > 0.5 ? 1 : -1) * (6 + rng() * 28), startY + len);
      }
      ctx.stroke();
    }

    // Vias and pads.
    for (let i = 0; i < 260; i += 1) {
      const x = 28 + rng() * (w - 56);
      const y = 24 + rng() * (h - 48);
      const r = 1.2 + rng() * 2.7;
      ctx.fillStyle = rng() > 0.76 ? 'rgba(187, 151, 88, .5)' : 'rgba(113, 130, 115, .32)';
      ctx.beginPath();
      ctx.arc(x, y, r, 0, TAU);
      ctx.fill();
    }

    // Immersion-gold pads under the core and memory.
    ctx.strokeStyle = 'rgba(187, 151, 88, .22)';
    ctx.lineWidth = 2;
    const padRows = [0.27, 0.5, 0.73];
    for (const yRatio of padRows) {
      const y = h * yRatio;
      for (let i = 0; i < 18; i += 1) {
        const x = w * 0.2 + i * 30;
        ctx.fillStyle = 'rgba(178, 140, 77, .24)';
        ctx.fillRect(x, y, 16, 6);
      }
    }

    // Silkscreen detail / text.
    ctx.strokeStyle = 'rgba(212, 214, 205, .24)';
    ctx.lineWidth = 2;
    ctx.strokeRect(40, 36, w - 80, h - 72);
    ctx.strokeStyle = 'rgba(212, 214, 205, .1)';
    ctx.setLineDash([8, 8]);
    ctx.strokeRect(62, 58, w - 124, h - 116);
    ctx.setLineDash([]);

    ctx.font = '500 23px "Cascadia Mono", Consolas, monospace';
    ctx.fillStyle = 'rgba(201, 201, 188, .55)';
    ctx.fillText('ROG MATRIX RTX 5090', 86, 98);
    ctx.fillStyle = 'rgba(201, 201, 188, .32)';
    ctx.font = '400 17px "Cascadia Mono", Consolas, monospace';
    ctx.fillText('ROG-MATRIX-RTX5090-P32G-30TH   /   REV 1.00', 86, h - 77);
    ctx.fillText('3OZ COPPER / AUTO-EXTREME / 30TH ANNIVERSARY', 1080, h - 77);

    // Board identifiers.
    ctx.fillStyle = 'rgba(223, 48, 56, .65)';
    ctx.font = '600 36px Bahnschrift, Arial, sans-serif';
    ctx.fillText('30', 1460, h - 104);
    ctx.fillStyle = 'rgba(214, 212, 203, .3)';
    ctx.font = '400 15px "Cascadia Mono", Consolas, monospace';
    ctx.fillText('30TH ANNIVERSARY EDITION / LIMITED 1000', 1510, h - 108);

    // Keepout marks around the core.
    ctx.strokeStyle = 'rgba(200, 202, 192, .23)';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(w * 0.34, h * 0.23, w * 0.32, h * 0.54);
    ctx.fillStyle = 'rgba(214, 212, 203, .37)';
    ctx.font = '400 15px "Cascadia Mono", Consolas, monospace';
    ctx.fillText('GB202 CORE KEEP-OUT', w * 0.345, h * 0.205);

    // Barcode.
    const bx = w - 265;
    const by = 62;
    for (let i = 0; i < 34; i += 1) {
      ctx.fillStyle = 'rgba(225, 224, 211, .34)';
      ctx.fillRect(bx + i * 5.2, by, rng() > 0.5 ? 2 : 1, 38);
    }
    ctx.fillStyle = 'rgba(214, 212, 203, .28)';
    ctx.font = '400 10px "Cascadia Mono", Consolas, monospace';
    ctx.fillText('ROG-5090-MX-30TH', bx, by + 57);

    // Power warning mark.
    ctx.fillStyle = 'rgba(223, 48, 56, .5)';
    ctx.font = '700 18px Bahnschrift, Arial, sans-serif';
    ctx.fillText('HIGH CURRENT / 12V-2x6 + GC-HPWR', 96, 154);

    ctx.restore();
  });
}

function makeStudioEnvironment(renderer) {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  const bg = ctx.createLinearGradient(0, 0, 0, 512);
  bg.addColorStop(0, '#161c20');
  bg.addColorStop(0.34, '#0b1013');
  bg.addColorStop(0.56, '#070a0c');
  bg.addColorStop(1, '#020303');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 1024, 512);

  function softBox(x, y, w, h, color) {
    const g = ctx.createRadialGradient(x + w / 2, y + h / 2, 1, x + w / 2, y + h / 2, Math.max(w, h) / 2);
    g.addColorStop(0, color);
    g.addColorStop(0.48, color.replace(/[\d.]+\)$/, '0.18)'));
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.fillRect(x, y, w, h);
  }

  softBox(80, 45, 410, 220, 'rgba(244, 239, 229, 0.82)');
  softBox(650, 90, 260, 160, 'rgba(132, 170, 196, 0.55)');
  softBox(360, 15, 340, 90, 'rgba(255, 255, 255, 0.28)');
  softBox(495, 300, 280, 120, 'rgba(158, 37, 40, 0.28)');
  const horizon = ctx.createLinearGradient(0, 300, 0, 512);
  horizon.addColorStop(0, 'rgba(115, 126, 130, 0.06)');
  horizon.addColorStop(1, 'rgba(0, 0, 0, 0.2)');
  ctx.fillStyle = horizon;
  ctx.fillRect(0, 300, 1024, 212);

  const texture = new THREE.CanvasTexture(canvas);
  texture.mapping = THREE.EquirectangularReflectionMapping;
  texture.colorSpace = THREE.SRGBColorSpace;
  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();
  const env = pmrem.fromEquirectangular(texture).texture;
  pmrem.dispose();
  texture.dispose();
  return env;
}

/* ========================================================================== */

export class GPUViewer {
  constructor(options) {
    this.canvas = options.canvas;
    this.container = options.container;
    this.annotationLayer = options.annotationLayer;
    this.hoverCard = options.hoverCard;
    this.cameraReadout = options.cameraReadout;
    this.parts = options.parts;
    this.onPick = options.onPick || (() => {});
    this.onReady = options.onReady || (() => {});
    this.onError = options.onError || (() => {});
    this.onFirstInteraction = options.onFirstInteraction || (() => {});
    this.onSelectState = options.onSelectState || (() => {});

    this.scene = null;
    this.camera = null;
    this.renderer = null;
    this.controls = null;
    this.assembly = null;
    this.raycaster = new THREE.Raycaster();
    this.pointer = new THREE.Vector2(-10, -10);
    this.pointerDown = null;
    this.pickables = [];
    this.partGroups = new Map();
    this.anchors = new Map();
    this.partMeta = new Map();
    this.hotspots = new Map();
    this.topGroups = [];
    this.rotors = [];
    this.fanRoots = [];
    this.selectedId = null;
    this.hoveredId = null;
    this.labelsEnabled = true;
    this.explodeTarget = 1;
    this.explodeCurrent = 1;
    this.cameraTween = null;
    this.clock = new THREE.Clock();
    this.initialized = false;
    this.raf = 0;
    this.outlineEdges = [];
    this._tempVec = new THREE.Vector3();
    this._tempVec2 = new THREE.Vector3();
    this._tempBox = new THREE.Box3();
    this.defaultCameraDirection = new THREE.Vector3()
      .setFromSphericalCoords(1, 58 * DEG, 38 * DEG)
      .normalize();
    this.interacted = false;

    this._onResize = this._onResize.bind(this);
    this._onPointerMove = this._onPointerMove.bind(this);
    this._onPointerDown = this._onPointerDown.bind(this);
    this._onPointerUp = this._onPointerUp.bind(this);
    this._onPointerLeave = this._onPointerLeave.bind(this);
    this._tick = this._tick.bind(this);

    this.parts.forEach((part) => this.partMeta.set(part.id, part));

    try {
      this._initRenderer();
      this._buildScene();
      this._initControls();
      this._bindEvents();
      this._initAnnotations();
      this._resize(true);
      this._applyExplode();
      this.fitAll(false);
      this.renderer.render(this.scene, this.camera);
      this.initialized = true;
      this.clock.start();
      this.raf = requestAnimationFrame(this._tick);
      requestAnimationFrame(() => this.onReady());
    } catch (error) {
      console.error(error);
      this.onError(error);
    }
  }

  /* ------------------------------------------------------------------------
     Renderer and scene fundamentals
     ------------------------------------------------------------------------ */

  _initRenderer() {
    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
      preserveDrawingBuffer: false
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.34;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.setClearColor(0x000000, 0);

    this.scene = new THREE.Scene();
    this.scene.environment = makeStudioEnvironment(this.renderer);
    this.scene.environmentIntensity = 1.35;

    this.camera = new THREE.PerspectiveCamera(34, 1, 0.02, 60);
    this.camera.position.set(4.4, 4.2, 5.2);
    this.camera.lookAt(0, 0.4, 0);

    // Key light: warm-neutral studio source.
    const key = new THREE.DirectionalLight(0xfff3e4, 5.8);
    key.position.set(4.2, 7.5, 5.8);
    key.castShadow = true;
    key.shadow.mapSize.set(2048, 2048);
    key.shadow.camera.left = -5.5;
    key.shadow.camera.right = 5.5;
    key.shadow.camera.top = 5.5;
    key.shadow.camera.bottom = -5.5;
    key.shadow.camera.near = 0.5;
    key.shadow.camera.far = 18;
    key.shadow.bias = -0.00015;
    key.shadow.normalBias = 0.018;
    key.shadow.radius = 4;
    this.scene.add(key);

    const fill = new THREE.DirectionalLight(0x7e9aae, 3.4);
    fill.position.set(-5.5, 3.5, 3);
    this.scene.add(fill);

    const frontal = new THREE.DirectionalLight(0xdde7e9, 3.2);
    frontal.position.set(0.5, 5.8, 8.2);
    this.scene.add(frontal);

    const rim = new THREE.DirectionalLight(0xff4240, 2.4);
    rim.position.set(3.8, 2.8, -5.2);
    this.scene.add(rim);

    const lower = new THREE.DirectionalLight(0x83929b, 1.8);
    lower.position.set(-1.5, -4.5, 1.6);
    this.scene.add(lower);

    this.scene.add(new THREE.HemisphereLight(0xd2dde0, 0x130d0e, 1.12));

    // Soft shadow catcher. It remains transparent so the technical grid shows.
    const floorMaterial = new THREE.ShadowMaterial({ color: 0x000000, opacity: 0.36, depthWrite: false });
    this.floor = new THREE.Mesh(new THREE.PlaneGeometry(18, 18), floorMaterial);
    this.floor.rotation.x = -Math.PI / 2;
    this.floor.position.y = -1.78;
    this.floor.receiveShadow = true;
    this.floor.renderOrder = -2;
    this.scene.add(this.floor);
  }

  _initControls() {
    this.controls = new OrbitControls(this.camera, this.canvas);
    this.controls.target.set(0, 0.5, 0);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.07;
    this.controls.rotateSpeed = 0.58;
    this.controls.zoomSpeed = 0.78;
    this.controls.panSpeed = 0.55;
    this.controls.minDistance = 0.55;
    this.controls.maxDistance = 15;
    this.controls.minPolarAngle = 0.08;
    this.controls.maxPolarAngle = Math.PI - 0.08;
    this.controls.screenSpacePanning = true;
    this.controls.addEventListener('start', () => {
      this.cameraTween = null;
      this.canvas.classList.add('is-dragging');
      if (!this.interacted) {
        this.interacted = true;
        this.onFirstInteraction();
      }
    });
    this.controls.addEventListener('end', () => {
      this.canvas.classList.remove('is-dragging');
    });
    this.controls.update();
  }

  _bindEvents() {
    this.resizeObserver = new ResizeObserver(this._onResize);
    this.resizeObserver.observe(this.container);
    window.addEventListener('resize', this._onResize);
    this.canvas.addEventListener('pointermove', this._onPointerMove);
    this.canvas.addEventListener('pointerdown', this._onPointerDown);
    this.canvas.addEventListener('pointerup', this._onPointerUp);
    this.canvas.addEventListener('pointerleave', this._onPointerLeave);
    this.canvas.addEventListener('pointercancel', this._onPointerUp);
    this.canvas.addEventListener('contextmenu', (e) => e.preventDefault());
    this.renderer.domElement.addEventListener('webglcontextlost', (e) => {
      e.preventDefault();
      this.onError(new Error('WebGL context lost'));
    });
  }

  /* ------------------------------------------------------------------------
     Materials and geometry helpers
     ------------------------------------------------------------------------ */

  _createMaterials() {
    const std = (color, metalness, roughness, extra = {}) =>
      new THREE.MeshStandardMaterial({ color, metalness, roughness, ...extra });

    this.mat = {
      red: std(0xc01c25, 0.78, 0.23),
      redDeep: std(0x841218, 0.72, 0.31),
      redGlow: new THREE.MeshStandardMaterial({
        color: 0xe62028,
        emissive: 0xa50d13,
        emissiveIntensity: 0.55,
        metalness: 0.45,
        roughness: 0.28
      }),
      black: std(0x1e2225, 0.3, 0.44),
      blackSoft: std(0x22272a, 0.2, 0.58),
      graphite: std(0x333a3e, 0.52, 0.4),
      darkMetal: std(0x474f54, 0.84, 0.3),
      steel: std(0xc9cfd1, 0.95, 0.22),
      aluminum: std(0xb8c0c2, 0.9, 0.26),
      aluminumDark: std(0x646e73, 0.84, 0.34),
      aluminumMatte: std(0x99a1a4, 0.82, 0.36),
      copper: std(0xcb8050, 0.96, 0.19),
      copperBright: std(0xeca878, 0.96, 0.12),
      gold: std(0xd7ab61, 0.96, 0.2),
      goldBright: std(0xf5ca7b, 0.82, 0.12),
      pcb: std(0x0c140f, 0.25, 0.68),
      pcbEdge: std(0x17231b, 0.4, 0.5),
      silicon: new THREE.MeshPhysicalMaterial({
        color: 0x4a5662,
        metalness: 0.86,
        roughness: 0.16,
        clearcoat: 1,
        clearcoatRoughness: 0.08,
        iridescence: 0.48,
        iridescenceIOR: 1.8
      }),
      fanBlade: std(0x2e3336, 0.38, 0.3),
      fanBladeEdge: std(0x3a4144, 0.42, 0.25),
      fanFrame: std(0x1e2325, 0.24, 0.44),
      foam: std(0x232728, 0.02, 0.94),
      pad: std(0x3d4648, 0.1, 0.78),
      ceramic: std(0x9a917f, 0.3, 0.46),
      capacitor: std(0x33383a, 0.5, 0.4)
    };
  }

  _mesh(geometry, material, options = {}) {
    const mesh = new THREE.Mesh(geometry, material);
    mesh.castShadow = options.castShadow !== false;
    mesh.receiveShadow = options.receiveShadow !== false;
    if (options.position) mesh.position.set(...options.position);
    if (options.rotation) mesh.rotation.set(...options.rotation);
    return mesh;
  }

  _plate(width, depth, radius, thickness, material, y, options = {}) {
    const geometry = plateGeometry(width, depth, radius, thickness, options.holes || [], options.bevel || 0);
    const mesh = this._mesh(geometry, material);
    mesh.position.y = y;
    if (options.castShadow === false) mesh.castShadow = false;
    return mesh;
  }

  _box(width, height, depth, material, position, options = {}) {
    const geometry = new THREE.BoxGeometry(width, height, depth);
    const mesh = this._mesh(geometry, material);
    mesh.position.set(...position);
    if (options.castShadow === false) mesh.castShadow = false;
    return mesh;
  }

  _cylinder(radiusTop, radiusBottom, height, segments, material, position, options = {}) {
    const geometry = new THREE.CylinderGeometry(radiusTop, radiusBottom, height, segments, 1, Boolean(options.open));
    const mesh = this._mesh(geometry, material, { castShadow: options.castShadow });
    mesh.position.set(...position);
    if (options.rotation) mesh.rotation.set(...options.rotation);
    return mesh;
  }

  _torus(radius, tube, material, position, options = {}) {
    const geometry = new THREE.TorusGeometry(radius, tube, options.radialSegments || 10, options.tubularSegments || 72);
    const mesh = this._mesh(geometry, material);
    mesh.rotation.x = Math.PI / 2;
    mesh.position.set(...position);
    if (options.rotation) mesh.rotation.set(...options.rotation);
    return mesh;
  }

  _decalTop(parent, texture, width, height, x, y, z, rotation = 0, opacity = 1) {
    const geometry = new THREE.PlaneGeometry(width, height);
    geometry.rotateX(-Math.PI / 2);
    const material = new THREE.MeshBasicMaterial({
      map: texture,
      transparent: true,
      opacity,
      depthWrite: false,
      toneMapped: false,
      side: THREE.DoubleSide,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2
    });
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(x, y, z);
    mesh.rotation.y = rotation;
    mesh.renderOrder = 8;
    mesh.castShadow = false;
    mesh.receiveShadow = false;
    mesh.userData.noPick = true;
    mesh.userData.noOutline = true;
    parent.add(mesh);
    return mesh;
  }

  _decalBottom(parent, texture, width, height, x, y, z, rotation = 0, opacity = 1) {
    const geometry = new THREE.PlaneGeometry(width, height);
    geometry.rotateX(Math.PI / 2);
    const material = new THREE.MeshBasicMaterial({
      map: texture,
      transparent: true,
      opacity,
      depthWrite: false,
      toneMapped: false,
      side: THREE.DoubleSide,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2
    });
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(x, y, z);
    mesh.rotation.y = rotation;
    mesh.renderOrder = 8;
    mesh.castShadow = false;
    mesh.receiveShadow = false;
    mesh.userData.noPick = true;
    mesh.userData.noOutline = true;
    parent.add(mesh);
    return mesh;
  }

  _screw(x, y, z, scale = 1, material = this.mat.steel, group = null) {
    const g = new THREE.Group();
    const head = this._cylinder(0.018 * scale, 0.02 * scale, 0.008 * scale, 14, material, [0, 0.004 * scale, 0]);
    const slot = this._box(0.023 * scale, 0.002 * scale, 0.004 * scale, this.mat.black, [0, 0.0087 * scale, 0], { castShadow: false });
    g.add(head, slot);
    g.position.set(x, y, z);
    (group || this.assembly).add(g);
    g.userData.noPick = true;
    return g;
  }

  _registerPart(id, group, config) {
    group.userData.partId = id;
    this.partGroups.set(id, group);
    group.traverse((child) => {
      if (child.isMesh && !child.userData.partId) {
        // Nearest registered ancestor is resolved during picking.
      }
    });
    const anchor = new THREE.Object3D();
    anchor.position.set(...(config.anchor || [0, 0, 0]));
    group.add(anchor);
    this.anchors.set(id, anchor);
    if (config.explode) {
      this.topGroups.push({
        id,
        group,
        base: group.position.clone(),
        offset: new THREE.Vector3(...config.explode)
      });
    }
    return group;
  }

  /* ------------------------------------------------------------------------
     Scene construction
     ------------------------------------------------------------------------ */

  _buildScene() {
    this._createMaterials();
    this.assembly = new THREE.Group();
    this.assembly.name = 'ROG Matrix RTX 5090 / exploded assembly';
    this.scene.add(this.assembly);

    this.tex = {
      eye: makeEyeTexture(),
      fanLogo: makeFanLogoTexture(),
      pcb: makePCBTexture(),
      gd: makeTextTexture('GDDR7', {
        width: 256,
        height: 96,
        font: '500 38px "Cascadia Mono", Consolas, monospace',
        color: 'rgba(220, 218, 206, .64)',
        tracking: 2
      }),
      gb202: makeTextTexture('GB202', {
        width: 512,
        height: 128,
        font: '500 52px "Cascadia Mono", Consolas, monospace',
        color: 'rgba(223, 221, 209, .58)',
        tracking: 4
      }),
      geforce: makeTextTexture('GEFORCE RTX', {
        width: 1024,
        height: 128,
        font: '600 76px Bahnschrift, Arial Narrow, Arial, sans-serif',
        color: '#d8d7d2',
        tracking: 10
      }),
      matrix: makeTextTexture('ROG MATRIX / 30TH', {
        width: 1024,
        height: 120,
        font: '500 50px "Cascadia Mono", Consolas, monospace',
        color: '#c6c7c2',
        tracking: 6
      }),
      anniversary: makeTextTexture('30', {
        width: 320,
        height: 320,
        font: '700 190px Bahnschrift, Arial Narrow, Arial, sans-serif',
        color: 'rgba(231, 227, 217, .8)',
        tracking: 0
      }),
      vc: makeTextTexture('VAPOR CHAMBER / LIQUID METAL', {
        width: 1024,
        height: 110,
        font: '500 34px "Cascadia Mono", Consolas, monospace',
        color: 'rgba(247, 235, 216, .45)',
        tracking: 5
      }),
      power: makeTextTexture('POWER DETECTOR +', {
        width: 512,
        height: 110,
        font: '500 24px "Cascadia Mono", Consolas, monospace',
        color: 'rgba(219, 214, 202, .55)',
        tracking: 3
      }),
      bios: makeTextTexture('DUAL BIOS', {
        width: 320,
        height: 100,
        font: '500 26px "Cascadia Mono", Consolas, monospace',
        color: 'rgba(220, 216, 204, .55)',
        tracking: 3
      }),
      io: makeTextTexture('DISPLAY OUTPUTS', {
        width: 512,
        height: 100,
        font: '500 24px "Cascadia Mono", Consolas, monospace',
        color: 'rgba(220, 218, 208, .5)',
        tracking: 3
      }),
      dpLabel: makeTextTexture('DP 2.1b', {
        width: 320,
        height: 72,
        font: '500 28px "Cascadia Mono", Consolas, monospace',
        color: 'rgba(221, 219, 210, .68)',
        tracking: 2
      }),
      hdmiLabel: makeTextTexture('HDMI 2.1b', {
        width: 400,
        height: 72,
        font: '500 28px "Cascadia Mono", Consolas, monospace',
        color: 'rgba(221, 219, 210, .68)',
        tracking: 2
      }),
      serial: makeTextTexture('MATRIX / 30TH ANNIVERSARY / 001-1000', {
        width: 1024,
        height: 100,
        font: '400 26px "Cascadia Mono", Consolas, monospace',
        color: 'rgba(220, 218, 208, .4)',
        tracking: 4
      })
    };

    this._buildBackplate();
    this._buildPCB();
    this._buildVaporChamber();
    this._buildHeatsink();
    this._buildFans();
    this._buildShroud();
    this._buildIOBracket();
    this._addTechnicalEdges();

    // Collect pickable meshes once.
    this.assembly.traverse((child) => {
      if (child.isMesh && !child.userData.noPick) this.pickables.push(child);
    });
  }

  _addTechnicalEdges() {
    const edgeMaterial = new THREE.LineBasicMaterial({
      color: 0x8b969b,
      transparent: true,
      opacity: 0.22,
      depthWrite: false,
      toneMapped: false
    });
    this.assembly.traverse((mesh) => {
      if (!mesh.isMesh || mesh.isInstancedMesh) return;
      if (mesh.userData.noOutline || mesh.userData.noPick) return;
      const materials = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
      if (materials.some((material) => material && material.transparent)) return;
      const geometry = mesh.geometry;
      if (!geometry || !geometry.attributes.position) return;
      if (!geometry.boundingSphere) geometry.computeBoundingSphere();
      if (!geometry.boundingSphere || geometry.boundingSphere.radius < 0.06) return;
      const lines = new THREE.LineSegments(new THREE.EdgesGeometry(geometry, 38), edgeMaterial);
      lines.renderOrder = 4;
      lines.castShadow = false;
      lines.receiveShadow = false;
      lines.raycast = () => {};
      lines.userData.noPick = true;
      lines.userData.noOutline = true;
      mesh.add(lines);
    });
  }

  _buildBackplate() {
    const g = new THREE.Group();
    const hole = [{ x: FAN_X[2], z: 0, r: 0.54 }];
    const plate = this._plate(3.68, 1.46, 0.12, 0.026, this.mat.darkMetal, -0.388, {
      holes: hole,
      bevel: 0.004
    });
    plate.receiveShadow = true;
    g.add(plate);

    // Inner structural ribs. These are visible when the assembly is exploded.
    for (const z of [-0.46, -0.16, 0.16, 0.46]) {
      const rib = this._box(2.9, 0.032, 0.055, this.mat.aluminumDark, [-0.13, -0.35, z]);
      g.add(rib);
    }
    for (const x of [-1.52, -0.7, 0.15, 1.7]) {
      const rib = this._box(0.055, 0.03, 1.05, this.mat.aluminumDark, [x, -0.348, 0]);
      g.add(rib);
    }

    // Six standoff posts.
    const posts = [
      [-1.52, -0.49],
      [-0.2, -0.49],
      [0.94, -0.49],
      [-1.52, 0.49],
      [-0.2, 0.49],
      [0.94, 0.49]
    ];
    for (const [x, z] of posts) {
      g.add(this._cylinder(0.045, 0.05, 0.055, 18, this.mat.aluminumDark, [x, -0.33, z]));
      this._screw(x, -0.3, z, 0.82, this.mat.steel, g);
    }

    // Back-side thermal pads.
    for (const [x, z] of [[-0.76, 0.28], [-0.76, -0.28], [0.78, 0.28], [0.78, -0.28]]) {
      const pad = this._box(0.28, 0.012, 0.19, this.mat.pad, [x, -0.352, z], { castShadow: false });
      g.add(pad);
    }

    // Red anodised perimeter line and fan ring on the exterior face.
    for (const z of [-0.69, 0.69]) {
      g.add(this._box(3.36, 0.014, 0.022, this.mat.redDeep, [0, -0.4, z], { castShadow: false }));
    }
    g.add(this._torus(0.585, 0.026, this.mat.red, [FAN_X[2], -0.402, 0], { radialSegments: 12 }));
    g.add(this._torus(0.545, 0.012, this.mat.aluminumDark, [FAN_X[2], -0.406, 0], { radialSegments: 8 }));

    // Exterior graphics, readable from below.
    this._decalBottom(g, this.tex.eye, 0.46, 0.34, 0.72, -0.414, 0.25, Math.PI, 0.82);
    this._decalBottom(g, this.tex.anniversary, 0.38, 0.38, -1.46, -0.414, -0.31, 0, 0.9);
    this._decalBottom(g, this.tex.geforce, 1.3, 0.16, -0.55, -0.414, 0.6, 0, 0.65);
    this._decalBottom(g, this.tex.serial, 1.2, 0.12, -0.16, -0.414, -0.61, Math.PI, 0.52);
    this._decalTop(g, this.tex.matrix, 0.95, 0.11, -0.58, -0.342, 0.42, 0, 0.45);
    this._decalTop(g, this.tex.anniversary, 0.48, 0.48, -0.82, -0.34, -0.1, 0, 0.2);
    this._decalTop(g, this.tex.serial, 1.36, 0.095, 0.36, -0.34, -0.55, Math.PI, 0.28);
    this._decalTop(g, this.tex.eye, 0.3, 0.26, 1.41, -0.34, 0.38, 0, 0.2);

    // Ventilation slots near the opposite end.
    for (let i = 0; i < 7; i += 1) {
      g.add(this._box(0.034, 0.006, 0.34, this.mat.black, [-1.58 + i * 0.075, -0.358, -0.18], { castShadow: false }));
    }

    this.assembly.add(g);
    this._registerPart('backplate', g, {
      explode: [0.62, -0.68, 0.08],
      anchor: [-0.3, -0.36, 0.48]
    });
  }

  _buildFans() {
    const fanIds = ['fan-a', 'fan-b', 'fan-c'];
    const fanExplode = [
      [-0.2, 1.36, 0.02],
      [0.06, 1.36, 0.02],
      [0.32, 1.36, 0.02]
    ];

    fanIds.forEach((id, index) => {
      const g = new THREE.Group();
      const fanRoot = this._createFan({
        radius: FAN_RADIUS,
        accent: index === 2,
        logo: index === 2
      });
      fanRoot.position.set(FAN_X[index], 0.27, 0);
      g.add(fanRoot);
      g.position.set(0, 0, 0);
      this.assembly.add(g);
      this._registerPart(id, g, {
        explode: fanExplode[index],
        anchor: [FAN_X[index], 0.38, 0]
      });
      const rotorState = this.rotors[this.rotors.length - 1];
      if (rotorState) rotorState.partId = id;
      this.fanRoots.push(fanRoot);
    });

    // Rear exhaust fan sits below the backplate, facing downward.
    const rear = new THREE.Group();
    const rearRoot = this._createFan({ radius: FAN_RADIUS, accent: true, logo: true, flipped: true });
    rearRoot.rotation.x = Math.PI;
    rearRoot.position.set(0, 0, 0);
    rear.add(rearRoot);
    rear.position.set(FAN_X[2], -0.47, 0);
    this.assembly.add(rear);
    this._registerPart('fan-rear', rear, {
      explode: [0.62, -0.94, 0.06],
      anchor: [0, -0.03, 0]
    });
    const rearRotorState = this.rotors[this.rotors.length - 1];
    if (rearRotorState) rearRotorState.partId = 'fan-rear';
    this.fanRoots.push(rearRoot);
  }

  _createFan({ radius, accent = false, logo = false, flipped = false }) {
    const root = new THREE.Group();
    const frame = new THREE.Group();
    root.add(frame);

    // Outer fan barrel.
    const barrel = new THREE.Mesh(
      new THREE.CylinderGeometry(radius + 0.065, radius + 0.075, 0.105, 64, 1, true),
      new THREE.MeshStandardMaterial({
        color: 0x0b0d0e,
        metalness: 0.2,
        roughness: 0.55,
        side: THREE.DoubleSide
      })
    );
    barrel.castShadow = true;
    barrel.receiveShadow = true;
    frame.add(barrel);

    // Top and bottom rims.
    const rimMat = this.mat.black;
    const rimTop = new THREE.Mesh(new THREE.RingGeometry(radius + 0.002, radius + 0.077, 64), rimMat);
    rimTop.rotation.x = -Math.PI / 2;
    rimTop.position.y = 0.054;
    rimTop.receiveShadow = true;
    frame.add(rimTop);

    const innerRing = this._torus(radius + 0.004, 0.015, this.mat.graphite, [0, 0.06, 0], { radialSegments: 8 });
    frame.add(innerRing);

    if (accent) {
      frame.add(this._torus(radius + 0.052, 0.012, this.mat.red, [0, 0.066, 0], { radialSegments: 8 }));
      frame.add(this._torus(radius + 0.082, 0.007, this.mat.redDeep, [0, 0.057, 0], { radialSegments: 6 }));
    }

    // Stator struts.
    for (let i = 0; i < 5; i += 1) {
      const angle = (i / 5) * TAU + 0.2;
      const strut = new THREE.Mesh(
        new THREE.BoxGeometry(radius * 0.88, 0.014, 0.026),
        this.mat.darkMetal
      );
      strut.position.set(
        Math.cos(angle) * radius * 0.45,
        -0.025,
        Math.sin(angle) * radius * 0.45
      );
      strut.rotation.y = -angle;
      strut.castShadow = false;
      frame.add(strut);
    }

    // Rotor.
    const rotor = new THREE.Group();
    rotor.position.y = 0.018;
    const bladeGeometry = this._createBladeGeometry(radius);
    for (let i = 0; i < 9; i += 1) {
      const blade = new THREE.Mesh(bladeGeometry, i % 2 === 0 ? this.mat.fanBlade : this.mat.fanBladeEdge);
      blade.rotation.y = (i / 9) * TAU;
      blade.castShadow = true;
      blade.receiveShadow = true;
      rotor.add(blade);
    }

    const hub = new THREE.Mesh(
      new THREE.CylinderGeometry(radius * 0.285, radius * 0.25, 0.06, 40),
      this.mat.black
    );
    hub.position.y = 0.043;
    hub.castShadow = true;
    hub.receiveShadow = true;
    rotor.add(hub);

    const hubCap = new THREE.Mesh(
      new THREE.CylinderGeometry(radius * 0.205, radius * 0.215, 0.009, 36),
      this.mat.fanBladeEdge
    );
    hubCap.position.y = 0.077;
    hubCap.receiveShadow = true;
    rotor.add(hubCap);
    rotor.add(this._torus(radius * 0.222, 0.005, this.mat.redDeep, [0, 0.083, 0], { radialSegments: 6 }));

    if (logo) {
      const capMaterial = new THREE.MeshBasicMaterial({
        map: this.tex.fanLogo,
        transparent: true,
        depthWrite: false,
        toneMapped: false
      });
      const cap = new THREE.Mesh(new THREE.CircleGeometry(radius * 0.2, 48), capMaterial);
      cap.rotation.x = -Math.PI / 2;
      cap.position.y = 0.084;
      cap.renderOrder = 7;
      cap.userData.noPick = true;
      rotor.add(cap);
    }

    frame.add(rotor);
    this.rotors.push({ rotor, speed: 0.55 + Math.random() * 0.15, baseY: rotor.position.y });

    // Four mounting screws in the front face.
    for (const sx of [-1, 1]) {
      for (const sz of [-1, 1]) {
        const bolt = this._screw(sx * (radius + 0.15), 0.054, sz * (radius * 0.78), 0.72, this.mat.steel, frame);
        bolt.castShadow = false;
      }
    }

    if (flipped) root.rotation.z = 0;

    return root;
  }

  _createBladeGeometry(radius) {
    const r0 = radius * 0.25;
    const r1 = radius * 0.96;
    const shape = new THREE.Shape();
    shape.moveTo(r0, radius * 0.025);
    shape.bezierCurveTo(
      r0 + radius * 0.12,
      radius * 0.18,
      r1 - radius * 0.1,
      radius * 0.17,
      r1,
      radius * 0.02
    );
    shape.bezierCurveTo(
      r1 - radius * 0.06,
      -radius * 0.1,
      r0 + radius * 0.18,
      -radius * 0.13,
      r0,
      -radius * 0.052
    );
    shape.closePath();
    const geometry = new THREE.ExtrudeGeometry(shape, {
      depth: 0.012,
      steps: 1,
      curveSegments: 10,
      bevelEnabled: true,
      bevelThickness: 0.003,
      bevelSize: 0.002,
      bevelSegments: 1
    });
    geometry.rotateX(-Math.PI / 2 + 0.28);
    return geometry;
  }

  _buildShroud() {
    const g = new THREE.Group();
    const holes = FAN_X.map((x) => ({ x, z: 0, r: 0.525 }));

    const redFrame = this._plate(3.7, 1.47, 0.17, 0.036, this.mat.red, 0.335, {
      holes,
      bevel: 0.005
    });
    const blackInset = this._plate(3.57, 1.34, 0.135, 0.031, this.mat.black, 0.357, {
      holes: FAN_X.map((x) => ({ x, z: 0, r: 0.514 })),
      bevel: 0.004
    });
    g.add(redFrame, blackInset);

    for (const z of [-0.65, 0.65]) {
      g.add(this._box(3.62, 0.042, 0.085, this.mat.red, [0, 0.386, z]));
      g.add(this._box(3.28, 0.013, 0.028, this.mat.aluminumDark, [-0.05, 0.404, z], { castShadow: false }));
    }

    for (const x of [-1.83, 1.83]) {
      g.add(this._box(0.045, 0.085, 1.37, this.mat.red, [x, 0.355, 0]));
    }

    // Ring details around the three fan apertures.
    FAN_X.forEach((x, index) => {
      const ringMaterial = index === 2 ? this.mat.red : this.mat.graphite;
      g.add(this._torus(0.535, index === 2 ? 0.026 : 0.017, ringMaterial, [x, 0.394, 0], {
        radialSegments: 10,
        tubularSegments: 80
      }));
      if (index === 2) {
        g.add(this._torus(0.604, 0.011, this.mat.redGlow, [x, 0.4, 0], {
          radialSegments: 6,
          tubularSegments: 80
        }));
        g.add(this._torus(0.625, 0.005, this.mat.aluminumDark, [x, 0.398, 0], {
          radialSegments: 5,
          tubularSegments: 80
        }));
      }
    });

    // Fine structural bridge between fan apertures.
    for (const x of [-0.53, 0.57]) {
      g.add(this._box(0.015, 0.008, 1.15, this.mat.aluminumDark, [x, 0.393, 0], { castShadow: false }));
    }

    // Decals sit just above the red rails to avoid z-fighting.
    this._decalTop(g, this.tex.eye, 0.32, 0.28, -1.55, 0.414, 0.605, 0, 0.9);
    this._decalTop(g, this.tex.geforce, 1.35, 0.16, -0.7, 0.414, 0.605, 0, 0.9);
    this._decalTop(g, this.tex.matrix, 0.93, 0.11, 0.67, 0.414, 0.605, 0, 0.65);
    this._decalTop(g, this.tex.anniversary, 0.22, 0.22, -1.57, 0.414, -0.595, 0, 0.7);
    this._decalTop(g, this.tex.serial, 0.74, 0.07, 0.67, 0.414, -0.6, Math.PI, 0.48);

    // Corner fixings.
    for (const x of [-1.66, 1.66]) {
      for (const z of [-0.58, 0.58]) {
        this._screw(x, 0.404, z, 0.78, this.mat.steel, g);
      }
    }

    // Red side skirt, visible at oblique angles.
    g.add(this._box(0.09, 0.06, 1.2, this.mat.redDeep, [1.84, 0.34, 0], { castShadow: false }));
    g.add(this._box(0.09, 0.06, 1.2, this.mat.redDeep, [-1.84, 0.34, 0], { castShadow: false }));

    this.assembly.add(g);
    this._registerPart('shroud', g, {
      explode: [0.76, 1.84, -0.12],
      anchor: [0, 0.4, 0]
    });
  }

  _buildHeatsink() {
    const g = new THREE.Group();
    const base = this._plate(3.05, 1.28, 0.085, 0.07, this.mat.copper, 0.055, { bevel: 0.006 });
    g.add(base);

    // Dense fin stack. Instancing keeps the scene light despite ~58 plates.
    const finCount = 58;
    const finGeometry = new THREE.BoxGeometry(0.018, 0.2, 1.23);
    const fins = new THREE.InstancedMesh(finGeometry, this.mat.aluminumMatte, finCount);
    fins.castShadow = true;
    fins.receiveShadow = true;
    const dummy = new THREE.Object3D();
    for (let i = 0; i < finCount; i += 1) {
      const x = -1.49 + (i / (finCount - 1)) * 2.98;
      // A shallow central valley that mirrors the fan geometry.
      const central = Math.exp(-Math.pow((x - 0.03) / 0.8, 2));
      const height = 0.2 - central * 0.035;
      dummy.position.set(x, 0.11 + height * 0.5, 0);
      dummy.scale.set(1, height / 0.2, 1);
      dummy.updateMatrix();
      fins.setMatrixAt(i, dummy.matrix);
    }
    fins.instanceMatrix.needsUpdate = true;
    g.add(fins);

    // Side frames.
    for (const z of [-0.64, 0.64]) {
      g.add(this._box(3.08, 0.08, 0.035, this.mat.aluminumDark, [0, 0.16, z]));
    }
    for (const x of [-1.58, 1.58]) {
      g.add(this._box(0.035, 0.09, 1.28, this.mat.aluminumDark, [x, 0.16, 0]));
    }

    // Copper heatpipes following the fin field.
    const pipeMat = this.mat.copperBright;
    const zPositions = [-0.46, -0.32, -0.17, 0.17, 0.32, 0.46];
    zPositions.forEach((z, index) => {
      const y = 0.222 + (index % 3) * 0.011;
      const bend = index % 2 === 0 ? 0.075 : -0.075;
      const points = [
        V3(-1.38, y - 0.01, z),
        V3(-1.16, y, z + bend * 0.15),
        V3(-0.15, y + 0.004, z + bend * 0.55),
        V3(1.02, y, z + bend),
        V3(1.36, y - 0.012, z + bend)
      ];
      const curve = new THREE.CatmullRomCurve3(points);
      const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 32, 0.021, 8, false), pipeMat);
      tube.castShadow = true;
      tube.receiveShadow = true;
      g.add(tube);
    });

    // Two larger heatpipes at the outer edges.
    for (const z of [-0.56, 0.56]) {
      const curve = new THREE.CatmullRomCurve3([
        V3(-1.45, 0.243, z),
        V3(-0.7, 0.252, z * 0.82),
        V3(0.6, 0.252, z * 1.04),
        V3(1.42, 0.238, z)
      ]);
      const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 40, 0.027, 8, false), pipeMat);
      tube.castShadow = true;
      g.add(tube);
    }

    // Mounting rails and captive screws.
    for (const x of [-1.31, 1.31]) {
      for (const z of [-0.43, 0.43]) {
        g.add(this._cylinder(0.045, 0.05, 0.1, 16, this.mat.darkMetal, [x, 0.065, z]));
        this._screw(x, 0.13, z, 0.75, this.mat.steel, g);
      }
    }

    // Red label strip at the end of the fin stack.
    g.add(this._box(0.022, 0.1, 0.94, this.mat.redDeep, [1.6, 0.17, 0], { castShadow: false }));
    this._decalTop(g, this.tex.matrix, 0.74, 0.08, 0.62, 0.252, -0.57, 0, 0.35);

    this.assembly.add(g);
    this._registerPart('heatsink', g, {
      explode: [-0.5, 0.69, 0.04],
      anchor: [0, 0.27, 0.2]
    });
  }

  _buildVaporChamber() {
    const g = new THREE.Group();
    const plate = this._plate(2.74, 1.16, 0.1, 0.045, this.mat.copper, 0.018, { bevel: 0.004 });
    g.add(plate);

    // Mirrored contact plateau and liquid-metal interface.
    const contact = this._plate(0.7, 0.7, 0.075, 0.014, this.mat.copperBright, 0.063, { bevel: 0.003 });
    g.add(contact);
    const interfacePlate = this._plate(0.6, 0.6, 0.04, 0.005, this.mat.silicon, 0.078);
    g.add(interfacePlate);

    // Additional contact strips over the memory rows.
    for (const z of [-0.39, 0.39]) {
      g.add(this._box(2.12, 0.015, 0.16, this.mat.copperBright, [0, 0.074, z]));
    }

    // Retention brackets.
    for (const x of [-1.3, 1.3]) {
      for (const z of [-0.5, 0.5]) {
        g.add(this._box(0.17, 0.03, 0.11, this.mat.darkMetal, [x, 0.078, z]));
        this._screw(x, 0.1, z, 0.72, this.mat.steel, g);
      }
    }

    // Lightweight support ribs on the upper face.
    for (const x of [-0.98, 0.98]) {
      g.add(this._box(0.023, 0.012, 0.75, this.mat.copper, [x, 0.077, 0], { castShadow: false }));
    }

    this._decalTop(g, this.tex.vc, 1.16, 0.125, 0.0, 0.083, -0.48, Math.PI, 0.5);

    this.assembly.add(g);
    this._registerPart('vapor-chamber', g, {
      explode: [-0.08, 0.32, 0.01],
      anchor: [0, 0.095, 0]
    });
  }

  _buildPCB() {
    const g = new THREE.Group();
    g.userData.partId = 'pcb';

    const boardHoles = [
      { x: -1.55, z: 0.5, r: 0.026 },
      { x: 1.55, z: 0.5, r: 0.026 },
      { x: -1.55, z: -0.5, r: 0.026 },
      { x: 1.55, z: -0.5, r: 0.026 }
    ];
    const board = this._plate(3.48, 1.24, 0.055, 0.028, this.mat.pcb, -0.045, {
      holes: boardHoles,
      bevel: 0.003
    });
    g.add(board);

    // Printed artwork / traces on the component side.
    const pcbSurface = new THREE.Mesh(
      new THREE.PlaneGeometry(3.44, 1.2),
      new THREE.MeshStandardMaterial({
        map: this.tex.pcb,
        roughness: 0.72,
        metalness: 0.16,
        polygonOffset: true,
        polygonOffsetFactor: -1,
        polygonOffsetUnits: -1
      })
    );
    pcbSurface.rotation.x = -Math.PI / 2;
    pcbSurface.position.y = -0.013;
    pcbSurface.receiveShadow = true;
    pcbSurface.userData.noPick = true;
    g.add(pcbSurface);

    // A thin copper route edge, visible on the side of the board.
    for (const z of [-0.625, 0.625]) {
      g.add(this._box(3.42, 0.007, 0.008, this.mat.copper, [0, -0.04, z], { castShadow: false }));
    }

    this._buildEdgeConnectors(g);
    this._buildPowerConnectors(g);
    this._buildGpu(g);
    this._buildMemory(g);
    this._buildVrm(g);
    this._buildBios(g);

    // Mounting hardware and board standoffs.
    for (const h of boardHoles) {
      g.add(this._cylinder(0.042, 0.044, 0.022, 18, this.mat.gold, [h.x, -0.012, h.z]));
      this._screw(h.x, -0.001, h.z, 0.65, this.mat.darkMetal, g);
    }

    // Two 4-pin fan headers next to the 12V connector.
    for (const [x, z] of [[0.44, 0.55], [0.58, 0.55]]) {
      g.add(this._box(0.075, 0.04, 0.05, this.mat.blackSoft, [x, 0.006, z]));
      for (let p = 0; p < 4; p += 1) {
        g.add(this._box(0.006, 0.025, 0.006, this.mat.gold, [x - 0.023 + p * 0.014, 0.033, z], { castShadow: false }));
      }
    }

    // Small board-level hardware near the right edge.
    for (let i = 0; i < 6; i += 1) {
      g.add(this._box(0.035, 0.02, 0.018, this.mat.ceramic, [1.18 + i * 0.045, 0.005, 0.55], { castShadow: false }));
    }

    // This is a separate top-level part group, but the subassemblies below
    // are independently registered so clicks resolve to the nearest component.
    this.assembly.add(g);
    this._registerPart('pcb', g, {
      explode: [0, 0, 0],
      anchor: [-1.34, 0.04, 0.45]
    });
  }

  _buildEdgeConnectors(pcbGroup) {
    // Main PCIe x16 edge.
    const pcieGroup = new THREE.Group();
    const goldMat = this.mat.goldBright;
    const body = this._box(1.02, 0.045, 0.09, this.mat.blackSoft, [-1.03, -0.044, -0.635]);
    pcieGroup.add(body);
    const positions = [];
    for (let side = 0; side < 2; side += 1) {
      for (let i = 0; i < 16; i += 1) {
        positions.push([-1.46 + i * 0.03 + side * 0.015, -0.016, -0.636]);
      }
    }
    for (let i = 0; i < 20; i += 1) {
      positions.push([-0.95 + i * 0.021, -0.062, -0.636]);
    }
    const pinGeo = new THREE.BoxGeometry(0.018, 0.008, 0.12);
    const pins = new THREE.InstancedMesh(pinGeo, goldMat, positions.length);
    const dummy = new THREE.Object3D();
    positions.forEach((p, i) => {
      dummy.position.set(...p);
      dummy.updateMatrix();
      pins.setMatrixAt(i, dummy.matrix);
    });
    pins.castShadow = false;
    pcieGroup.add(pins);

    // A cut key in the edge connector.
    pcieGroup.add(this._box(0.055, 0.05, 0.13, this.mat.black, [-0.74, -0.055, -0.636], { castShadow: false }));

    // Detachable GC-HPWR / BTF gold-finger module.
    pcieGroup.add(this._box(0.48, 0.048, 0.1, this.mat.blackSoft, [1.16, -0.046, -0.636]));
    const btfPins = new THREE.InstancedMesh(new THREE.BoxGeometry(0.017, 0.01, 0.14), goldMat, 18);
    for (let i = 0; i < 18; i += 1) {
      dummy.position.set(0.94 + i * 0.025, -0.016, -0.636);
      dummy.updateMatrix();
      btfPins.setMatrixAt(i, dummy.matrix);
    }
    btfPins.castShadow = false;
    pcieGroup.add(btfPins);
    pcieGroup.add(this._box(0.075, 0.025, 0.15, this.mat.aluminumDark, [0.88, -0.06, -0.65]));

    pcieGroup.userData.noPick = true;
    pcbGroup.add(pcieGroup);
  }

  _buildPowerConnectors(pcbGroup) {
    const power = new THREE.Group();
    power.userData.partId = 'power';

    // Front 12V-2x6 socket. The opening faces up like the real connector.
    const socketBase = this._box(0.25, 0.115, 0.17, this.mat.blackSoft, [0.1, 0.042, 0.585]);
    power.add(socketBase);
    power.add(this._box(0.21, 0.016, 0.13, this.mat.black, [0.1, 0.102, 0.585]));
    for (let row = 0; row < 2; row += 1) {
      for (let col = 0; col < 8; col += 1) {
        power.add(this._box(0.016, 0.025, 0.014, this.mat.gold, [
          0.1 - 0.087 + col * 0.025,
          0.112,
          0.585 - 0.04 + row * 0.08
        ], { castShadow: false }));
      }
    }
    // Connector shell details.
    power.add(this._box(0.27, 0.015, 0.19, this.mat.graphite, [0.1, 0.104, 0.585], { castShadow: false }));
    this._decalTop(power, this.tex.power, 0.33, 0.075, 0.1, 0.14, 0.48, Math.PI, 0.62);

    // The detachable GC-HPWR rail itself is mounted to the lower edge; its
    // black housing and thumb tab communicate the removable function.
    power.add(this._box(0.36, 0.06, 0.13, this.mat.graphite, [1.14, -0.085, -0.61]));
    power.add(this._box(0.09, 0.045, 0.08, this.mat.redDeep, [1.32, -0.1, -0.56]));
    this._decalTop(power, this.tex.matrix, 0.5, 0.06, 1.09, 0.12, 0.53, Math.PI, 0.35);

    // A small protective metal cover is part of the dual-input assembly.
    const cover = this._box(0.29, 0.014, 0.17, this.mat.aluminumDark, [0.1, 0.153, 0.575]);
    cover.rotation.z = -0.03;
    power.add(cover);

    pcbGroup.add(power);
    this._registerPart('power', power, {
      explode: [0, 0, 0],
      anchor: [0.1, 0.16, 0.6]
    });
  }

  _buildGpu(pcbGroup) {
    const gpu = new THREE.Group();
    gpu.userData.partId = 'gpu';
    gpu.position.set(0.05, 0, 0.02);

    // Package substrate.
    gpu.add(this._box(0.66, 0.018, 0.66, this.mat.pcbEdge, [0, -0.002, 0]));
    gpu.add(this._box(0.59, 0.014, 0.59, this.mat.graphite, [0, 0.012, 0]));

    // Stiffener / underfill frame.
    for (const side of [-1, 1]) {
      gpu.add(this._box(0.59, 0.009, 0.025, this.mat.aluminumDark, [0, 0.024, side * 0.28]));
      gpu.add(this._box(0.025, 0.009, 0.59, this.mat.aluminumDark, [side * 0.28, 0.024, 0]));
    }

    // Bare silicon die.
    const die = this._plate(0.47, 0.47, 0.012, 0.014, this.mat.silicon, 0.026, { bevel: 0.002 });
    gpu.add(die);
    gpu.add(this._plate(0.51, 0.51, 0.014, 0.006, this.mat.copperBright, 0.045));
    gpu.add(this._plate(0.48, 0.48, 0.01, 0.003, this.mat.silicon, 0.052));

    // Alignment markers.
    for (const [x, z] of [[-0.28, -0.28], [0.28, -0.28], [-0.28, 0.28]]) {
      gpu.add(this._box(0.025, 0.006, 0.007, this.mat.gold, [x, 0.026, z], { castShadow: false }));
    }

    // Ceramic capacitors around the package.
    const capGeo = new THREE.BoxGeometry(0.025, 0.018, 0.014);
    const caps = new THREE.InstancedMesh(capGeo, this.mat.ceramic, 32);
    const dummy = new THREE.Object3D();
    for (let i = 0; i < 32; i += 1) {
      const ring = i < 24 ? 0.335 : 0.36;
      const angle = (i / (i < 24 ? 24 : 8)) * TAU + (i < 24 ? 0.1 : 0.25);
      dummy.position.set(Math.cos(angle) * ring, 0.03, Math.sin(angle) * ring);
      dummy.rotation.y = -angle;
      dummy.updateMatrix();
      caps.setMatrixAt(i, dummy.matrix);
    }
    caps.castShadow = false;
    gpu.add(caps);

    this._decalTop(gpu, this.tex.gb202, 0.28, 0.07, -0.16, 0.033, -0.33, 0, 0.75);

    pcbGroup.add(gpu);
    this._registerPart('gpu', gpu, {
      explode: [0, 0, 0],
      anchor: [0, 0.07, 0]
    });
  }

  _buildMemory(pcbGroup) {
    const g = new THREE.Group();
    g.userData.partId = 'memory';
    const xs = [-0.95, -0.32, 0.32, 0.95];
    const zs = [-0.42, 0.42];
    const chipGeo = new THREE.BoxGeometry(0.205, 0.045, 0.205);
    const labelGeo = new THREE.PlaneGeometry(0.13, 0.045);
    const labelMat = new THREE.MeshBasicMaterial({
      map: this.tex.gd,
      transparent: true,
      depthWrite: false,
      toneMapped: false,
      opacity: 0.8
    });

    for (const [side, y] of [['front', 0.006], ['back', -0.068]]) {
      for (const z of zs) {
        for (const x of xs) {
          const chip = new THREE.Mesh(chipGeo, this.mat.pcbEdge);
          chip.position.set(x, y, z);
          chip.castShadow = true;
          chip.receiveShadow = true;
          g.add(chip);
          const littleDot = this._box(0.022, 0.004, 0.022, this.mat.ceramic, [x - 0.07, y + 0.024, z - 0.07], { castShadow: false });
          g.add(littleDot);
          if (side === 'front') {
            const label = new THREE.Mesh(labelGeo, labelMat);
            label.rotation.x = -Math.PI / 2;
            label.position.set(x, y + 0.024, z);
            label.renderOrder = 6;
            label.userData.noPick = true;
            g.add(label);
          } else {
            const label = new THREE.Mesh(labelGeo, labelMat);
            label.rotation.x = Math.PI / 2;
            label.position.set(x, y - 0.024, z);
            label.renderOrder = 6;
            label.userData.noPick = true;
            g.add(label);
          }
        }
      }
    }

    // Silver retention frame segments between memory rows.
    for (const x of [-1.16, 1.16]) {
      g.add(this._box(0.03, 0.025, 0.78, this.mat.aluminumDark, [x, 0.022, 0]));
    }

    pcbGroup.add(g);
    this._registerPart('memory', g, {
      explode: [0, 0, 0],
      anchor: [0.95, 0.07, 0.42]
    });
  }

  _buildVrm(pcbGroup) {
    const g = new THREE.Group();
    g.userData.partId = 'vrm';
    const dummy = new THREE.Object3D();

    // 24 power chokes: two rows of twelve, mirroring the 24+7 layout.
    const chokePositions = [];
    for (let i = 0; i < 12; i += 1) {
      const x = -1.47 + i * 0.255;
      chokePositions.push([x, 0.035, 0.55], [x, 0.035, -0.55]);
    }
    const chokeGeo = new THREE.BoxGeometry(0.16, 0.07, 0.14);
    const chokes = new THREE.InstancedMesh(chokeGeo, this.mat.blackSoft, chokePositions.length);
    chokes.castShadow = true;
    chokes.receiveShadow = true;
    chokePositions.forEach((p, i) => {
      dummy.position.set(...p);
      dummy.updateMatrix();
      chokes.setMatrixAt(i, dummy.matrix);
    });
    g.add(chokes);

    const chokeTopGeo = new THREE.BoxGeometry(0.125, 0.012, 0.105);
    const chokeTops = new THREE.InstancedMesh(chokeTopGeo, this.mat.aluminumDark, chokePositions.length);
    chokePositions.forEach((p, i) => {
      dummy.position.set(p[0], p[1] + 0.04, p[2]);
      dummy.updateMatrix();
      chokeTops.setMatrixAt(i, dummy.matrix);
    });
    g.add(chokeTops);

    // DrMOS / power-stage blocks along the same rows.
    const mosfetPositions = [];
    for (let i = 0; i < 13; i += 1) {
      const x = -1.56 + i * 0.255;
      mosfetPositions.push([x, 0.016, 0.38], [x, 0.016, -0.38]);
    }
    const mosfetGeo = new THREE.BoxGeometry(0.105, 0.028, 0.09);
    const mosfets = new THREE.InstancedMesh(mosfetGeo, this.mat.black, mosfetPositions.length);
    mosfetPositions.forEach((p, i) => {
      dummy.position.set(...p);
      dummy.updateMatrix();
      mosfets.setMatrixAt(i, dummy.matrix);
    });
    g.add(mosfets);

    // Solid capacitors around the board.
    const capPositions = [
      [-1.62, 0.45], [-1.62, 0.3], [-1.62, 0.15], [-1.62, -0.15], [-1.62, -0.3], [-1.62, -0.45],
      [1.62, 0.45], [1.62, 0.3], [1.62, 0.15], [1.62, -0.15], [1.62, -0.3], [1.62, -0.45],
      [-1.26, 0.08], [-1.1, 0.06], [1.24, 0.09], [1.4, 0.05]
    ];
    const capGeo = new THREE.CylinderGeometry(0.034, 0.034, 0.085, 12);
    const caps = new THREE.InstancedMesh(capGeo, this.mat.capacitor, capPositions.length);
    const capTops = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.033, 0.033, 0.004, 12), this.mat.steel, capPositions.length);
    capPositions.forEach(([x, z], i) => {
      dummy.position.set(x, 0.045, z);
      dummy.updateMatrix();
      caps.setMatrixAt(i, dummy.matrix);
      dummy.position.set(x, 0.09, z);
      dummy.updateMatrix();
      capTops.setMatrixAt(i, dummy.matrix);
    });
    g.add(caps, capTops);

    // A few larger inductors at the top edge for visual rhythm.
    for (let i = 0; i < 4; i += 1) {
      g.add(this._box(0.16, 0.055, 0.12, this.mat.graphite, [0.48 + i * 0.19, 0.03, 0.55]));
    }

    // Board-level red LED and current-label detail.
    g.add(this._box(0.035, 0.012, 0.02, this.mat.redGlow, [-0.34, 0.075, 0.5], { castShadow: false }));
    this._decalTop(g, this.tex.power, 0.33, 0.07, -0.56, 0.005, 0.46, 0, 0.36);

    pcbGroup.add(g);
    this._registerPart('vrm', g, {
      explode: [0, 0, 0],
      anchor: [-1.38, 0.1, 0.55]
    });
  }

  _buildBios(pcbGroup) {
    const g = new THREE.Group();
    g.userData.partId = 'bios';
    g.position.set(-1.38, 0.02, 0.47);

    g.add(this._box(0.18, 0.035, 0.075, this.mat.blackSoft, [0, 0.02, 0]));
    g.add(this._box(0.06, 0.055, 0.033, this.mat.graphite, [0, 0.06, 0]));
    const toggle = this._box(0.025, 0.035, 0.018, this.mat.red, [0.035, 0.094, 0]);
    g.add(toggle);
    g.add(this._box(0.12, 0.005, 0.012, this.mat.gold, [-0.1, 0.04, 0.015], { castShadow: false }));
    this._decalTop(g, this.tex.bios, 0.2, 0.06, 0, 0.004, 0.12, 0, 0.65);

    pcbGroup.add(g);
    this._registerPart('bios', g, {
      explode: [0, 0, 0],
      anchor: [0, 0.09, 0.04]
    });
  }

  _buildIOBracket() {
    const g = new THREE.Group();
    g.position.set(-1.84, -0.035, 0);

    const plate = this._box(0.025, 0.64, 1.4, this.mat.steel, [0, 0, 0]);
    g.add(plate);

    // Mounting flange and lip.
    g.add(this._box(0.13, 0.035, 1.4, this.mat.steel, [0.05, -0.32, 0]));
    g.add(this._box(0.02, 0.6, 0.05, this.mat.aluminumDark, [0.02, 0, 0.7]));

    const portZ = [-0.48, -0.24, 0, 0.24, 0.48];
    portZ.forEach((z, index) => {
      const isHDMI = index === 1 || index === 3;
      const portW = isHDMI ? 0.22 : 0.2;
      const port = new THREE.Group();
      port.position.set(-0.02, 0.045, z);

      const shell = this._box(0.07, 0.12, portW + 0.05, this.mat.aluminumDark, [0, 0, 0]);
      port.add(shell);
      const opening = this._box(0.075, 0.076, portW, this.mat.black, [-0.023, -0.005, 0]);
      port.add(opening);
      const tongue = this._box(0.04, 0.012, portW * 0.7, this.mat.steel, [-0.045, -0.018, 0]);
      port.add(tongue);
      if (isHDMI) {
        port.add(this._box(0.08, 0.014, portW * 0.84, this.mat.gold, [-0.025, -0.008, 0], { castShadow: false }));
      } else {
        port.add(this._box(0.08, 0.01, portW * 0.72, this.mat.gold, [-0.025, -0.01, 0], { castShadow: false }));
      }
      g.add(port);

      const labelTex = isHDMI ? this.tex.hdmiLabel : this.tex.dpLabel;
      const labelMaterial = new THREE.MeshBasicMaterial({
        map: labelTex,
        transparent: true,
        depthWrite: false,
        toneMapped: false,
        opacity: 0.78,
        side: THREE.DoubleSide
      });
      const portLabel = new THREE.Mesh(new THREE.PlaneGeometry(0.18, 0.041), labelMaterial);
      portLabel.rotation.y = -Math.PI / 2;
      portLabel.position.set(-0.061, 0.145, z);
      portLabel.renderOrder = 8;
      portLabel.userData.noPick = true;
      portLabel.userData.noOutline = true;
      g.add(portLabel);
    });

    // Ventilation cut-outs on the bracket.
    for (let i = 0; i < 6; i += 1) {
      g.add(this._box(0.028, 0.055, 0.035, this.mat.black, [0.03, -0.15, -0.56 + i * 0.045], { castShadow: false }));
    }

    // Mounting screws.
    for (const z of [-0.61, 0.61]) {
      g.add(this._cylinder(0.03, 0.03, 0.012, 14, this.mat.steel, [0.045, 0.19, z], { rotation: [0, 0, Math.PI / 2] }));
      g.add(this._cylinder(0.03, 0.03, 0.012, 14, this.mat.steel, [0.045, -0.27, z], { rotation: [0, 0, Math.PI / 2] }));
    }

    // Small labels are printed on the outward face.
    const labelMat = new THREE.MeshBasicMaterial({
      map: this.tex.io,
      transparent: true,
      depthWrite: false,
      toneMapped: false,
      opacity: 0.42,
      side: THREE.DoubleSide
    });
    const label = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 0.11), labelMat);
    label.rotation.y = -Math.PI / 2;
    label.position.set(-0.016, -0.24, 0.15);
    label.renderOrder = 8;
    label.userData.noPick = true;
    g.add(label);

    this.assembly.add(g);
    this._registerPart('io', g, {
      explode: [-0.92, 0.02, 0.02],
      anchor: [0, 0, 0.35]
    });
  }

  /* ------------------------------------------------------------------------
     Annotations
     ------------------------------------------------------------------------ */

  _initAnnotations() {
    if (!this.annotationLayer) return;
    const majorAssemblies = new Set([
      'shroud', 'fan-a', 'fan-b', 'fan-c', 'fan-rear',
      'backplate', 'heatsink', 'vapor-chamber', 'pcb', 'io'
    ]);
    this.parts.forEach((part) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = `hotspot${majorAssemblies.has(part.id) ? '' : ' is-minor'}`;
      button.dataset.part = part.id;
      button.setAttribute('aria-label', `查看部件 ${part.num} ${part.name} 的规格参数`);
      button.innerHTML = `<span aria-hidden="true">${part.num}</span><span class="hotspot__label">${part.en}<span>${part.name}</span></span>`;
      button.addEventListener('click', (event) => {
        event.stopPropagation();
        this.onPick(part.id, 'annotation');
      });
      button.addEventListener('pointerenter', () => {
        button.classList.add('is-hover');
      });
      this.annotationLayer.appendChild(button);
      this.hotspots.set(part.id, button);
    });
    this._updateAnnotationVisibility();
  }

  _updateAnnotationVisibility() {
    if (!this.annotationLayer) return;
    this.annotationLayer.classList.toggle('is-compact', this.explodeCurrent < 0.24);
    this.annotationLayer.classList.toggle('is-off', !this.labelsEnabled);
  }

  _updateAnnotations() {
    if (!this.annotationLayer || !this.labelsEnabled) return;
    const width = this.container.clientWidth;
    const height = this.container.clientHeight;
    if (!width || !height) return;
    const compact = this.explodeCurrent < 0.24;
    const externalOnly = new Set(['shroud', 'fan-a', 'fan-b', 'fan-c', 'backplate', 'io']);

    this.anchors.forEach((anchor, id) => {
      const el = this.hotspots.get(id);
      if (!el) return;
      const group = this.partGroups.get(id);
      if ((compact && !externalOnly.has(id)) || (group && !group.visible)) {
        el.style.display = 'none';
        return;
      }
      const world = anchor.getWorldPosition(this._tempVec);
      const projected = world.clone().project(this.camera);
      if (projected.z < -1 || projected.z > 1) {
        el.style.display = 'none';
        return;
      }
      const x = (projected.x * 0.5 + 0.5) * width;
      const y = (-projected.y * 0.5 + 0.5) * height;
      if (x < -30 || x > width + 30 || y < -30 || y > height + 30) {
        el.style.display = 'none';
        return;
      }
      el.style.display = '';
      const flip = x > width - 140;
      el.classList.toggle('is-flipped', flip);
      el.style.left = `${x}px`;
      el.style.top = `${y}px`;
      el.classList.toggle('is-active', this.selectedId === id);
    });
  }

  _setHotspotState(id) {
    this.hotspots.forEach((el, key) => {
      el.classList.toggle('is-active', key === id);
    });
  }

  /* ------------------------------------------------------------------------
     Selection and highlight
     ------------------------------------------------------------------------ */

  _collectOwnMeshes(root) {
    const list = [];
    const visit = (node) => {
      if (node !== root && node.userData && node.userData.partId) return;
      if (node.isMesh) list.push(node);
      for (const child of node.children) visit(child);
    };
    visit(root);
    return list;
  }

  _clearHighlight() {
    for (const edge of this.outlineEdges) {
      if (edge.parent) edge.parent.remove(edge);
      if (edge.geometry) edge.geometry.dispose();
    }
    this.outlineEdges = [];
  }

  _addHighlight(partId) {
    this._clearHighlight();
    const root = this.partGroups.get(partId);
    if (!root) return;
    const meshes = this._collectOwnMeshes(root);
    const material = new THREE.LineBasicMaterial({
      color: 0xffa097,
      transparent: true,
      opacity: 0.72,
      depthTest: true,
      depthWrite: false,
      toneMapped: false
    });
    for (const mesh of meshes) {
      if (mesh.userData.noOutline || mesh.userData.noPick) continue;
      if (mesh.isInstancedMesh) continue;
      const geometry = mesh.geometry;
      if (!geometry || !geometry.attributes.position) continue;
      if (!geometry.boundingSphere) geometry.computeBoundingSphere();
      if (geometry.boundingSphere && geometry.boundingSphere.radius < 0.028) continue;
      const edges = new THREE.LineSegments(new THREE.EdgesGeometry(geometry, 28), material);
      edges.renderOrder = 100;
      edges.raycast = () => {};
      mesh.add(edges);
      this.outlineEdges.push(edges);
    }
  }

  selectPart(id, options = {}) {
    if (!id || !this.partGroups.has(id)) return;
    this.selectedId = id;
    this._applyIsolation(id);
    this._addHighlight(id);
    this._setHotspotState(id);
    if (options.focus !== false) this.focusPart(id, !options.instant);
    this.onSelectState(id);
  }

  clearSelection(options = {}) {
    this.selectedId = null;
    this._clearHighlight();
    this._setHotspotState(null);
    this._applyIsolation(null);
    if (options.fit !== false) this.fitAll(true);
    this.onSelectState(null);
  }

  _applyIsolation(selectedId) {
    const upperGroups = {
      'fan-a': ['shroud'],
      'fan-b': ['shroud'],
      'fan-c': ['shroud'],
      'fan-rear': [],
      shroud: [],
      backplate: ['fan-rear'],
      heatsink: ['shroud', 'fan-a', 'fan-b', 'fan-c'],
      'vapor-chamber': ['shroud', 'fan-a', 'fan-b', 'fan-c', 'heatsink'],
      pcb: ['shroud', 'fan-a', 'fan-b', 'fan-c', 'heatsink', 'vapor-chamber', 'backplate', 'fan-rear', 'io'],
      gpu: ['shroud', 'fan-a', 'fan-b', 'fan-c', 'heatsink', 'vapor-chamber', 'backplate', 'fan-rear', 'io'],
      memory: ['shroud', 'fan-a', 'fan-b', 'fan-c', 'heatsink', 'vapor-chamber', 'backplate', 'fan-rear', 'io'],
      vrm: ['shroud', 'fan-a', 'fan-b', 'fan-c', 'heatsink', 'vapor-chamber', 'backplate', 'fan-rear', 'io'],
      bios: ['shroud', 'fan-a', 'fan-b', 'fan-c', 'heatsink', 'vapor-chamber', 'backplate', 'fan-rear', 'io'],
      power: ['shroud', 'fan-a', 'fan-b', 'fan-c', 'heatsink', 'vapor-chamber', 'backplate', 'fan-rear', 'io'],
      io: []
    };
    const hidden = new Set(selectedId ? (upperGroups[selectedId] || []) : []);
    for (const [id, group] of this.partGroups) {
      // Nested board components remain part of the PCB; only top-level
      // assemblies participate in isolation.
      if (!this.topGroups.some((item) => item.group === group)) continue;
      group.visible = !hidden.has(id);
    }
    this.isolationActive = hidden.size > 0;
  }

  getPartGroup(id) {
    return this.partGroups.get(id) || null;
  }

  debugBoxes() {
    const out = {};
    for (const [id, group] of this.partGroups) {
      group.updateWorldMatrix(true, true);
      const box = new THREE.Box3().setFromObject(group, true);
      const size = box.getSize(new THREE.Vector3());
      const center = box.getCenter(new THREE.Vector3());
      out[id] = {
        size: size.toArray().map((v) => +v.toFixed(2)),
        center: center.toArray().map((v) => +v.toFixed(2)),
        visible: group.visible
      };
    }
    const model = this.getModelBox();
    out.__model = {
      size: model.size.toArray().map((v) => +v.toFixed(2)),
      center: model.center.toArray().map((v) => +v.toFixed(2))
    };
    return out;
  }

  focusPart(id, animate = true) {
    const group = this.partGroups.get(id);
    if (!group) return;
    group.updateWorldMatrix(true, true);
    const box = new THREE.Box3().setFromObject(group, true);
    if (box.isEmpty()) return;
    const center = box.getCenter(new THREE.Vector3());

    const meta = this.partMeta.get(id) || {};
    let direction;
    const boardPart = ['pcb', 'gpu', 'memory', 'vrm', 'bios', 'power'].includes(id);
    if (boardPart) {
      direction = new THREE.Vector3(0.95, 1.05, 1.28);
    } else if (['fan-a', 'fan-b', 'fan-c', 'fan-rear'].includes(id)) {
      direction = new THREE.Vector3(0.9, 0.74, 1.3);
    } else if (['backplate', 'io'].includes(id)) {
      direction = new THREE.Vector3(-1.05, 0.36, 1.1);
    } else if (id === 'shroud') {
      direction = new THREE.Vector3(0.65, 0.95, 1.15);
    } else {
      direction = new THREE.Vector3(0.95, 0.68, 1.25);
    }
    if (meta.view === 'bottom' || id === 'fan-rear') {
      direction = new THREE.Vector3(0.9, -0.8, 1.15);
    }
    if (meta.view === 'left' || id === 'io') {
      direction = new THREE.Vector3(-1.26, 0.45, 0.95);
    }
    direction.normalize();

    const limits = boardPart
      ? { x: 0.78, y: 0.74 }
      : { x: 0.84, y: 0.8 };
    let distance = this._fitBoxDistance(box, center, direction, limits);
    distance = clamp(distance, boardPart ? 0.9 : 1.4, 11);

    const endTarget = center.clone();
    const endPos = center.clone().addScaledVector(direction, distance);

    this._animateCamera(endTarget, endPos, animate ? 780 : 0);
  }

  _fitBoxDistance(box, center, direction, limits = { x: 0.84, y: 0.8 }) {
    const corners = [
      new THREE.Vector3(box.min.x, box.min.y, box.min.z),
      new THREE.Vector3(box.min.x, box.min.y, box.max.z),
      new THREE.Vector3(box.min.x, box.max.y, box.min.z),
      new THREE.Vector3(box.min.x, box.max.y, box.max.z),
      new THREE.Vector3(box.max.x, box.min.y, box.min.z),
      new THREE.Vector3(box.max.x, box.min.y, box.max.z),
      new THREE.Vector3(box.max.x, box.max.y, box.min.z),
      new THREE.Vector3(box.max.x, box.max.y, box.max.z)
    ];
    const probe = new THREE.PerspectiveCamera(this.camera.fov, this.camera.aspect, 0.02, 80);
    const fits = (distance) => {
      probe.position.copy(center).addScaledVector(direction, distance);
      probe.lookAt(center);
      probe.updateMatrixWorld();
      probe.updateProjectionMatrix();
      for (const corner of corners) {
        const p = corner.clone().project(probe);
        if (Math.abs(p.x) > limits.x || Math.abs(p.y) > limits.y) return false;
      }
      return true;
    };
    let low = 0.35;
    let high = 16;
    for (let i = 0; i < 26; i += 1) {
      const mid = (low + high) / 2;
      if (fits(mid)) high = mid;
      else low = mid;
    }
    return high;
  }

  _animateCamera(target, position, duration = 700) {
    if (!duration) {
      this.controls.target.copy(target);
      this.camera.position.copy(position);
      this.controls.update();
      return;
    }
    this.cameraTween = {
      start: performance.now(),
      duration,
      fromTarget: this.controls.target.clone(),
      fromPosition: this.camera.position.clone(),
      toTarget: target.clone(),
      toPosition: position.clone()
    };
  }

  _updateCameraTween(now) {
    if (!this.cameraTween) return;
    const t = clamp((now - this.cameraTween.start) / this.cameraTween.duration, 0, 1);
    const eased = 1 - Math.pow(1 - t, 3);
    this.controls.target.lerpVectors(this.cameraTween.fromTarget, this.cameraTween.toTarget, eased);
    this.camera.position.lerpVectors(this.cameraTween.fromPosition, this.cameraTween.toPosition, eased);
    if (t >= 1) this.cameraTween = null;
  }

  /* ------------------------------------------------------------------------
     Camera helpers and explode
     ------------------------------------------------------------------------ */

  getModelBox() {
    this.assembly.updateWorldMatrix(true, true);
    const box = new THREE.Box3().setFromObject(this.assembly, true);
    if (box.isEmpty()) {
      return { box, center: V3(0, 0.4, 0), size: V3(3.7, 2, 1.5) };
    }
    return { box, center: box.getCenter(new THREE.Vector3()), size: box.getSize(new THREE.Vector3()) };
  }

  fitAll(animate = false, direction = this.defaultCameraDirection) {
    if (!this.camera || !this.assembly) return;
    const { box, center } = this.getModelBox();
    const dir = direction.clone().normalize();
    const corners = [
      new THREE.Vector3(box.min.x, box.min.y, box.min.z),
      new THREE.Vector3(box.min.x, box.min.y, box.max.z),
      new THREE.Vector3(box.min.x, box.max.y, box.min.z),
      new THREE.Vector3(box.min.x, box.max.y, box.max.z),
      new THREE.Vector3(box.max.x, box.min.y, box.min.z),
      new THREE.Vector3(box.max.x, box.min.y, box.max.z),
      new THREE.Vector3(box.max.x, box.max.y, box.min.z),
      new THREE.Vector3(box.max.x, box.max.y, box.max.z)
    ];
    const probe = new THREE.PerspectiveCamera(this.camera.fov, this.camera.aspect, 0.02, 80);
    const xLimit = 0.92;
    const yLimit = 0.9;
    const fits = (distance) => {
      probe.position.copy(center).addScaledVector(dir, distance);
      probe.lookAt(center);
      probe.updateMatrixWorld();
      probe.updateProjectionMatrix();
      for (const corner of corners) {
        const p = corner.clone().project(probe);
        if (Math.abs(p.x) > xLimit || Math.abs(p.y) > yLimit) return false;
      }
      return true;
    };
    let low = 2.2;
    let high = 16;
    for (let i = 0; i < 26; i += 1) {
      const mid = (low + high) / 2;
      if (fits(mid)) high = mid;
      else low = mid;
    }
    // The world-space AABB includes empty corners on an exploded, oblique
    // assembly. Tighten the framing slightly while preserving a safe margin.
    // Portrait viewports use the complete bound so no side of the card clips.
    const fitFactor = this.camera.aspect < 1 ? 1 : 0.93;
    const distance = high * fitFactor;
    const target = center.clone();
    const position = center.clone().addScaledVector(dir, distance);
    this._animateCamera(target, position, animate ? 760 : 0);
  }

  setExplodeTarget(value) {
    this.explodeTarget = clamp(value, 0, 1);
    this._updateAnnotationVisibility();
    this._applyExplode();
  }

  setExplodeImmediate(value) {
    this.explodeTarget = clamp(value, 0, 1);
    this.explodeCurrent = this.explodeTarget;
    this._updateAnnotationVisibility();
    this._applyExplode();
  }

  _applyExplode() {
    const e = this.explodeCurrent;
    this.topGroups.forEach(({ group, base, offset }) => {
      group.position.set(
        base.x + offset.x * e,
        base.y + offset.y * e,
        base.z + offset.z * e
      );
    });
    if (this.floor) {
      const below = -1.78 + Math.max(0, e) * 0.2;
      this.floor.position.y = below;
    }
  }

  setView(azimuthDeg, polarDeg) {
    if (!this.controls) return;
    this.cameraTween = null;
    const distance = this.camera.position.distanceTo(this.controls.target);
    const spherical = new THREE.Spherical(distance, clamp(polarDeg * DEG, 0.08, Math.PI - 0.08), azimuthDeg * DEG);
    this.camera.position.copy(this.controls.target).add(new THREE.Vector3().setFromSpherical(spherical));
    this.controls.update();
  }

  setTargetY(y) {
    if (!this.controls) return;
    this.controls.target.y = y;
    this.controls.update();
  }

  zoomBy(factor) {
    if (!this.controls) return;
    this.cameraTween = null;
    const direction = this.camera.position.clone().sub(this.controls.target);
    let distance = direction.length() * factor;
    distance = clamp(distance, this.controls.minDistance, this.controls.maxDistance);
    direction.setLength(distance);
    this.camera.position.copy(this.controls.target).add(direction);
    this.controls.update();
    this.onFirstInteraction();
  }

  setLabelsEnabled(enabled) {
    this.labelsEnabled = Boolean(enabled);
    this._updateAnnotationVisibility();
  }

  resetCamera() {
    this.fitAll(true);
  }

  /* ------------------------------------------------------------------------
     Pointer interaction
     ------------------------------------------------------------------------ */

  _setPointerFromEvent(event) {
    const rect = this.canvas.getBoundingClientRect();
    this.pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    this.pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
  }

  _pickPart() {
    this.raycaster.setFromCamera(this.pointer, this.camera);
    const intersections = this.raycaster.intersectObjects(this.pickables, false);
    for (const hit of intersections) {
      let node = hit.object;
      while (node) {
        if (node.userData && node.userData.partId) return node.userData.partId;
        node = node.parent;
      }
    }
    return null;
  }

  _onPointerMove(event) {
    if (!this.initialized) return;
    this._setPointerFromEvent(event);
    if (this.pointerDown) {
      this.hideHoverCard();
      return;
    }
    const partId = this._pickPart();
    this.hoveredId = partId;
    this.canvas.classList.toggle('is-hovering', Boolean(partId));
    if (partId) {
      this._showHoverCard(partId, event);
    } else {
      this.hideHoverCard();
    }
  }

  _showHoverCard(partId, event) {
    if (!this.hoverCard) return;
    const part = this.partMeta.get(partId);
    if (!part) return;
    this.hoverCard.innerHTML = `
      <span class="hover-card__index">${part.num} / ${part.category.toUpperCase()}</span>
      <span class="hover-card__name">${part.name}</span>
      <span class="hover-card__hint">CLICK TO INSPECT SPECIFICATION</span>`;
    const rect = this.container.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    const cardWidth = 210;
    const cardHeight = 72;
    const left = clamp(x + 14, 10, rect.width - cardWidth - 10);
    const top = clamp(y + 16, 10, rect.height - cardHeight - 10);
    this.hoverCard.style.left = `${left}px`;
    this.hoverCard.style.top = `${top}px`;
    this.hoverCard.classList.add('is-visible');
  }

  hideHoverCard() {
    if (this.hoverCard) this.hoverCard.classList.remove('is-visible');
  }

  _onPointerDown(event) {
    if (event.button !== undefined && event.button !== 0) return;
    this.pointerDown = { x: event.clientX, y: event.clientY, time: performance.now() };
    if (!this.interacted) {
      this.interacted = true;
      this.onFirstInteraction();
    }
    this.hideHoverCard();
  }

  _onPointerUp(event) {
    if (!this.pointerDown) return;
    const distance = Math.hypot(event.clientX - this.pointerDown.x, event.clientY - this.pointerDown.y);
    const elapsed = performance.now() - this.pointerDown.time;
    this.pointerDown = null;
    if (distance > 6 || elapsed > 700) return;
    this._setPointerFromEvent(event);
    const id = this._pickPart();
    if (id) {
      this.onPick(id, 'model');
    }
  }

  _onPointerLeave() {
    this.pointerDown = null;
    this.canvas.classList.remove('is-hovering');
    this.hideHoverCard();
  }

  /* ------------------------------------------------------------------------
     Frame loop
     ------------------------------------------------------------------------ */

  _onResize() {
    this._resize(false);
  }

  _resize(initial = false) {
    if (!this.renderer || !this.container) return;
    const width = Math.max(1, this.container.clientWidth);
    const height = Math.max(1, this.container.clientHeight);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.setSize(width, height, false);
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    if (initial && this.controls) {
      this.controls.update();
    }
  }

  _tick(now) {
    if (!this.initialized) return;
    this.raf = requestAnimationFrame(this._tick);
    const delta = Math.min(this.clock.getDelta(), 0.08);

    // Smooth explode state.
    const diff = this.explodeTarget - this.explodeCurrent;
    if (Math.abs(diff) > 0.0005) {
      this.explodeCurrent += diff * (1 - Math.exp(-delta * 7.2));
      this._applyExplode();
      this._updateAnnotationVisibility();
    } else if (this.explodeCurrent !== this.explodeTarget) {
      this.explodeCurrent = this.explodeTarget;
      this._applyExplode();
      this._updateAnnotationVisibility();
    }

    this._updateCameraTween(performance.now());
    this.controls.update();

    // The selected fan gets a slow, deliberately restrained rotation.
    for (const fan of this.rotors) {
      if (fan.partId && fan.partId === this.selectedId) {
        fan.rotor.rotation.y += delta * 0.38;
      }
    }

    this.renderer.render(this.scene, this.camera);
    this._updateAnnotations();

    if (this.cameraReadout) {
      const spherical = new THREE.Spherical().setFromVector3(
        this.camera.position.clone().sub(this.controls.target)
      );
      const azimuth = ((spherical.theta / DEG) % 360 + 360) % 360;
      const polar = spherical.phi / DEG;
      this.cameraReadout.textContent = `AZ ${azimuth.toFixed(0).padStart(2, '0')}° / PL ${polar.toFixed(0).padStart(2, '0')}°`;
    }
  }

  dispose() {
    cancelAnimationFrame(this.raf);
    this.resizeObserver?.disconnect();
    window.removeEventListener('resize', this._onResize);
    this.controls?.dispose();
    this.renderer?.dispose();
  }
}

export { FAN_X };
