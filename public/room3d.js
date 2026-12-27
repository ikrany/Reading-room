import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

const STYLES = {
  en:{floor:0x7a5a3c,wall:0xd8c7a8,rug:0x3f5a4a,shelf:0x5e4026,table:0x6e4a2e,chair:0x7a5436,lamp:0xffd27a,ambient:0xffe8c8,haze:0x8a7458,shade:0x2f6b4f},
  zh:{floor:0x5c2e24,wall:0xd9c2a3,rug:0x7a2420,shelf:0x3e1f18,table:0x4a231c,chair:0x5a2c22,lamp:0xffb85c,ambient:0xffe0b8,haze:0x6e4a36,shade:0xc0302a},
  hi:{floor:0xa86e46,wall:0xe6cc9e,rug:0x9a4a2a,shelf:0x6e3e22,table:0x7e4a28,chair:0x6e4022,lamp:0xffbc64,ambient:0xffe0ac,haze:0x9e724a,shade:0xb06a2a},
  es:{floor:0xa86a42,wall:0xe6c89a,rug:0x9a3a2a,shelf:0x6e3e24,table:0x7a482c,chair:0x6a3e26,lamp:0xffc070,ambient:0xffdfb0,haze:0x9e6e4a,shade:0x3a3a3a},
  ar:{floor:0xc8a46e,wall:0xe2c898,rug:0x8a3a2a,shelf:0x6e4a28,table:0x8a6036,chair:0x7a5430,lamp:0xffb050,ambient:0xffe2b0,haze:0xb08c5a,shade:0xd8a030},
  fr:{floor:0x9a7a52,wall:0xe2d4bc,rug:0x5a3a3a,shelf:0x6b4a32,table:0x7a5638,chair:0x6e4c30,lamp:0xffd898,ambient:0xffedd2,haze:0x9a8464,shade:0xd8c8a8},
  bn:{floor:0x9a4a2a,wall:0xe6c88a,rug:0x7a1a1a,shelf:0x5a3018,table:0x6e3a1e,chair:0x5e3018,lamp:0xffb040,ambient:0xffd898,haze:0x9a5a38,shade:0xb06a2a},
  pt:{floor:0x8e6242,wall:0xe6d2b2,rug:0x5a3a4a,shelf:0x5e3e28,table:0x6e4a2e,chair:0x5e3c26,lamp:0xffd088,ambient:0xffe9c8,haze:0x8a6a4c,shade:0xb06a3a},
  id:{floor:0x8a5a36,wall:0xe2cfa8,rug:0x6a3a2a,shelf:0x5a3a22,table:0x6e4626,chair:0x5e3a20,lamp:0xffc870,ambient:0xffe2b8,haze:0x8e6a44,shade:0xa87a3a},
  ru:{floor:0x4a3a2e,wall:0x7a8a6e,rug:0x3a4a3a,shelf:0x3a2a1e,table:0x4e3a2a,chair:0x443222,lamp:0xffc878,ambient:0xffe0b0,haze:0x5e5442,shade:0xc8a03a},
  ur:{floor:0x8a6a48,wall:0xe6d8b8,rug:0x3a5a4a,shelf:0x5a4028,table:0x6e5030,chair:0x5e4428,lamp:0xffd890,ambient:0xffecc8,haze:0x8e7a5a,shade:0x2f6b4f},
  de:{floor:0x5a4636,wall:0xc8bca8,rug:0x4a4a3a,shelf:0x4a3626,table:0x5a4230,chair:0x4e3a2a,lamp:0xffd090,ambient:0xffe8cc,haze:0x6e5e4c,shade:0x4a4a3a},
  ja:{floor:0xc4ad88,wall:0xe8dfc8,rug:0x6b705c,shelf:0x8a6a44,table:0x9a7a52,chair:0x8a6840,lamp:0xffe4a8,ambient:0xfff2dc,haze:0xb8a888,shade:0xfff2d8},
  vi:{floor:0xb89a6e,wall:0xe8dfc8,rug:0x4a6a4a,shelf:0x7a5a38,table:0x8a6840,chair:0x7a5834,lamp:0xffe0a0,ambient:0xfff2d8,haze:0xa89068,shade:0xa87a3a},
  tr:{floor:0xa47a52,wall:0xe6d2ae,rug:0x7a2e2a,shelf:0x624226,table:0x74502e,chair:0x644226,lamp:0xffc474,ambient:0xffe4b8,haze:0x9a7852,shade:0xd85a3a},
  ko:{floor:0xb8a080,wall:0xe6decb,rug:0x5a6b6a,shelf:0x7a5a3a,table:0x8a6a48,chair:0x7a5c3c,lamp:0xfff0c8,ambient:0xfff4e0,haze:0xa89878,shade:0xfff6e4},
  it:{floor:0x9e6e4a,wall:0xead2b0,rug:0x7a3a2a,shelf:0x6a4228,table:0x7a4e30,chair:0x6e442a,lamp:0xffc878,ambient:0xffe6c0,haze:0x9e7650,shade:0xb06a3a},
  ms:{floor:0x8a5a36,wall:0xe2cfa8,rug:0x6a3a2a,shelf:0x5a3a22,table:0x6e4626,chair:0x5e3a20,lamp:0xffc870,ambient:0xffe2b8,haze:0x8e6a44,shade:0xa87a3a},
  th:{floor:0xa87a42,wall:0xe8d2a0,rug:0x7a2e1a,shelf:0x6a4420,table:0x7e5228,chair:0x6e4620,lamp:0xffc050,ambient:0xffe0a8,haze:0x9e7440,shade:0xd8a030},
  nl:{floor:0x8a6a48,wall:0xdfd2b8,rug:0x3e5a5a,shelf:0x5a402a,table:0x6a4c30,chair:0x5e422a,lamp:0xffe0a0,ambient:0xfff0d8,haze:0x8e7858,shade:0xb06a3a},
  pl:{floor:0x7a5e42,wall:0xdcd0ba,rug:0x6a3a3a,shelf:0x54402c,table:0x644a30,chair:0x58402a,lamp:0xffdca0,ambient:0xffecd0,haze:0x7e6e58,shade:0x7a9ac8},
  sv:{floor:0xc8b290,wall:0xf0eadc,rug:0x7a8a9a,shelf:0x9a7a54,table:0xb08a60,chair:0x9e7850,lamp:0xfff0cc,ambient:0xfff8e8,haze:0xc0b098,shade:0xe8e8e8},
  no:{floor:0x9a7e5c,wall:0xe8e2d4,rug:0x4a5a6a,shelf:0x6e5034,table:0x8a6440,chair:0x7a5636,lamp:0xffe8b8,ambient:0xfff4e0,haze:0xa89a82,shade:0xdedede},
  da:{floor:0xa88c68,wall:0xeae2d2,rug:0x5a6a5a,shelf:0x7a5a3a,table:0x946c44,chair:0x805c3a,lamp:0xffe0a8,ambient:0xfff2dc,haze:0xa89474,shade:0xe8e0d0},
  fi:{floor:0xb89c78,wall:0xf0ebde,rug:0x5a6e7a,shelf:0x8a6a48,table:0xa67e52,chair:0x906a42,lamp:0xfff0c8,ambient:0xfff8e6,haze:0xb8aa90,shade:0xececec},
  cs:{floor:0x8a6a4a,wall:0xe2d6be,rug:0x4a5a4a,shelf:0x5e462e,table:0x705032,chair:0x62462c,lamp:0xffe0a0,ambient:0xfff0d4,haze:0x8e7a5e,shade:0x7a9ac8},
  he:{floor:0xc0a272,wall:0xe8d8b8,rug:0x5a5a7a,shelf:0x7a5a36,table:0x967044,chair:0x84603a,lamp:0xffd890,ambient:0xffedc8,haze:0xac9068,shade:0xd8c8a8}
};

export function createRoom() {
  const canvas = document.getElementById('scene');
  const renderer = new THREE.WebGLRenderer({ canvas, antialias:true });
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x6a563e);
  scene.fog = new THREE.Fog(0x6a563e, 35, 75);

  const camera = new THREE.PerspectiveCamera(50, window.innerWidth/window.innerHeight, 0.1, 160);
  camera.position.set(0, 9, 16);
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.target.set(0, 2, 0);
  controls.enableDamping = true;
  controls.maxPolarAngle = Math.PI/2.1;
  controls.minDistance = 5;
  controls.maxDistance = 40;

  const ambient = new THREE.AmbientLight(0xfff1dc, 1.1);
  scene.add(ambient);
  scene.add(new THREE.HemisphereLight(0xfff8e8, 0x6a5030, 1.0));
  const key = new THREE.DirectionalLight(0xffe4b8, 1.7);
  key.position.set(9, 22, 12);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  key.shadow.camera.left=-30; key.shadow.camera.right=30; key.shadow.camera.top=30; key.shadow.camera.bottom=-30;
  scene.add(key);

  const floorMat = new THREE.MeshStandardMaterial({ color:0x9a7650, roughness:0.8 });
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(80, 80), floorMat);
  floor.rotation.x = -Math.PI/2; floor.receiveShadow = true; scene.add(floor);

  const rugMat = new THREE.MeshStandardMaterial({ color:0x8a4a36, roughness:0.95 });
  const rug = new THREE.Mesh(new THREE.PlaneGeometry(16, 9), rugMat);
  rug.rotation.x = -Math.PI/2; rug.position.set(0, 0.01, 1); scene.add(rug);

  const wallMat = new THREE.MeshStandardMaterial({ color:0xb08a60, roughness:0.9 });
  const walls = new THREE.Group(); scene.add(walls);

  function rebuildWalls(halfW, backZ) {
    while (walls.children.length) walls.remove(walls.children[0]);
    const back = new THREE.Mesh(new THREE.BoxGeometry(halfW*2+1, 9, 0.4), wallMat); back.position.set(0, 4.5, backZ); walls.add(back);
    const l = new THREE.Mesh(new THREE.BoxGeometry(0.4, 9, 45), wallMat); l.position.set(-halfW, 4.5, 0); walls.add(l);
    const r = new THREE.Mesh(new THREE.BoxGeometry(0.4, 9, 45), wallMat); r.position.set(halfW, 4.5, 0); walls.add(r);
  }

  const bookColors = [0xb04a3a,0x4e7a5b,0x4b6d9b,0xb08a3f,0x8b4f7a,0xc06a4a,0x5a8a7a];
  const shelfMat = new THREE.MeshStandardMaterial({ color:0x7a5636, roughness:0.8 });
  const shelves = new THREE.Group(); scene.add(shelves);
  const shelfOffsets = [-12.5, -7.5, -2.5, 2.5, 7.5, 12.5];
  shelfOffsets.forEach((x, i) => {
    const shelf = new THREE.Group();
    const frame = new THREE.Mesh(new THREE.BoxGeometry(3.8, 4.8, 0.6), shelfMat);
    frame.position.y = 2.4; frame.castShadow = true; shelf.add(frame);
    for (let row = 0; row < 4; row++) for (let col = 0; col < 9; col++) {
      const b = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.6 + Math.random()*0.2, 0.35),
        new THREE.MeshStandardMaterial({ color: bookColors[(row+col+i)%bookColors.length], roughness:0.7 }));
      b.position.set(-1.55 + col*0.37, 0.65 + row*1.0, 0.36);
      shelf.add(b);
    }
    shelf.position.set(x, 0, -12.3);
    shelves.add(shelf);
  });

  const windowMat = new THREE.MeshStandardMaterial({ color:0xfff5dc, emissive:0xffe8b8, emissiveIntensity:1.0 });
  [-13, 13].forEach(x => {
    const win = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 3.4), windowMat);
    win.position.set(x, 4.4, -12.8); scene.add(win);
    const frame = new THREE.Mesh(new THREE.BoxGeometry(2.8, 3.8, 0.15), shelfMat);
    frame.position.set(x, 4.4, -12.9); scene.add(frame);
  });

  const tableMat = new THREE.MeshStandardMaterial({ color:0x8a603a, roughness:0.7 });
  const chairMat = new THREE.MeshStandardMaterial({ color:0x9a7248, roughness:0.75 });
  const lampShadeMat = new THREE.MeshStandardMaterial({ color:0x3a8a60, roughness:0.4, emissive:0x1a5d3a, emissiveIntensity:0.6 });
  const deskLights = [];
  const deskGroup = new THREE.Group(); scene.add(deskGroup);
  const seatPositions = [];
  let builtRows = 0, builtCols = 6;
  let currentHalfW = 17;

  function buildRow(r) {
    const z = -6 + r*4.2;
    const width = builtCols * 2.5 + 2;
    const table = new THREE.Mesh(new THREE.BoxGeometry(width, 0.25, 1.5), tableMat);
    table.position.set(0, 1.05, z); table.castShadow = true; table.receiveShadow = true; deskGroup.add(table);
    [-width/2 + 0.8, width/2 - 0.8].forEach(x => {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.3, 1.05, 1.3), tableMat);
      leg.position.set(x, 0.52, z); leg.castShadow = true; deskGroup.add(leg);
    });
    for (let c = 0; c < builtCols; c++) {
      const x = -(builtCols-1)*1.25 + c*2.5;
      seatPositions.push({ x, z: z + 1.25 });
      const chair = new THREE.Group();
      const seat = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.14, 0.75), chairMat); seat.position.y = 0.58; seat.castShadow = true; chair.add(seat);
      const back = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.75, 0.12), chairMat); back.position.set(0, 1.0, 0.32); back.castShadow = true; chair.add(back);
      [-0.3, 0.3].forEach(dx => [-0.3, 0.3].forEach(dz => {
        const leg = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.58, 0.09), chairMat);
        leg.position.set(dx, 0.29, dz); chair.add(leg);
      }));
      chair.position.set(x, 0, z + 1.25); deskGroup.add(chair);
      if (c % 2 === 0) {
        const base = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.16, 0.1, 12),
          new THREE.MeshStandardMaterial({ color:0xd0aa6a, metalness:0.6, roughness:0.3 }));
        base.position.set(x + 1.25, 1.22, z); deskGroup.add(base);
        const shade = new THREE.Mesh(new THREE.ConeGeometry(0.3, 0.32, 16, 1, true), lampShadeMat);
        shade.position.set(x + 1.25, 1.54, z); deskGroup.add(shade);
        const pl = new THREE.PointLight(0xffd080, 1.4, 6, 2);
        pl.position.set(x + 1.25, 1.5, z); deskGroup.add(pl);
        deskLights.push(pl);
      }
    }
    builtRows++;
  }

  function rebuildDesks(rows, cols) {
    while (deskGroup.children.length) deskGroup.remove(deskGroup.children[0]);
    seatPositions.length = 0; deskLights.length = 0;
    builtRows = 0; builtCols = cols;
    for (let r = 0; r < rows; r++) buildRow(r);
    currentHalfW = Math.max(17, cols*1.25 + 4);
    rebuildWalls(currentHalfW, -13);
  }

  rebuildDesks(4, 6);

  function ensureSeats(count) {
    const neededRows = Math.max(4, Math.ceil(count/6) + 1);
    const neededCols = Math.max(6, Math.ceil(Math.sqrt(count*1.5)));
    if (neededRows > builtRows || neededCols > builtCols) {
      rebuildDesks(Math.max(builtRows, neededRows), Math.max(builtCols, neededCols));
    }
  }

  const decoGroups = {};
  function makeFrameArt(c1, c2) {
    const g = new THREE.Group();
    const frame = new THREE.Mesh(new THREE.BoxGeometry(3.2, 2.2, 0.15), new THREE.MeshStandardMaterial({ color:0x3a2a1a, roughness:0.7 })); g.add(frame);
    const cvs = new THREE.Mesh(new THREE.PlaneGeometry(2.8, 1.8), new THREE.MeshStandardMaterial({ color:c1, roughness:0.8 })); cvs.position.z = 0.09; g.add(cvs);
    const inner = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 0.9), new THREE.MeshStandardMaterial({ color:c2, roughness:0.8 })); inner.position.z = 0.1; g.add(inner);
    return g;
  }

  function addPoint(lg, color, x, y, z, intensity, dist) {
    const pl = new THREE.PointLight(color, intensity, dist, 2);
    pl.position.set(x, y, z); lg.add(pl);
  }

  const lampTypes = {
    en:'industrial', zh:'lantern', hi:'oil', es:'ring', ar:'star', fr:'chandelier',
    bn:'oil', pt:'ceramic', id:'rattan', ru:'candelabra', ur:'oil', de:'industrial',
    ja:'paperCylinder', vi:'rattan', tr:'mosaic', ko:'paperDrum', it:'ceramic',
    ms:'rattan', th:'mosaic', nl:'ceramic', pl:'glass', sv:'minimal', no:'minimal',
    da:'minimal', fi:'minimal', cs:'glass', he:'candelabra'
  };

  function buildDeco(lang) {
    const cfg = STYLES[lang] || STYLES.en;
    const type = lampTypes[lang] || 'minimal';
    const g = new THREE.Group();
    const shadeMat = new THREE.MeshStandardMaterial({ color:cfg.shade, emissive:new THREE.Color(cfg.lamp).multiplyScalar(0.55), roughness:0.5 });
    [-5, 0, 5].forEach(x => {
      let m;
      if (type === 'lantern') { m = new THREE.Mesh(new THREE.SphereGeometry(0.42, 16, 16), shadeMat); m.scale.set(1, 0.85, 1); }
      else if (type === 'paperCylinder' || type === 'paperDrum') { m = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.65, 14), shadeMat); }
      else if (type === 'mosaic' || type === 'star') { m = new THREE.Mesh(new THREE.OctahedronGeometry(0.34), shadeMat); }
      else if (type === 'industrial') { m = new THREE.Mesh(new THREE.ConeGeometry(0.45, 0.4, 16, 1, true), new THREE.MeshStandardMaterial({ color:cfg.shade, side:THREE.DoubleSide })); }
      else if (type === 'oil') { m = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.22, 0.3, 12), shadeMat); }
      else if (type === 'chandelier' || type === 'candelabra') {
        const ring = new THREE.Mesh(new THREE.TorusGeometry(0.7, 0.06, 8, 20), new THREE.MeshStandardMaterial({ color:0xd8b04a, metalness:0.8, roughness:0.3 }));
        ring.rotation.x = Math.PI/2; ring.position.set(x, 5.8, -2); g.add(ring);
        m = new THREE.Mesh(new THREE.SphereGeometry(0.18, 12, 12), shadeMat);
      } else if (type === 'ring') {
        const ring = new THREE.Mesh(new THREE.TorusGeometry(0.7, 0.05, 8, 20), new THREE.MeshStandardMaterial({ color:0x2a2a2a, metalness:0.7 }));
        ring.rotation.x = Math.PI/2; ring.position.set(x, 5.8, -2); g.add(ring);
        m = new THREE.Mesh(new THREE.SphereGeometry(0.2, 12, 12), shadeMat);
      } else { m = new THREE.Mesh(new THREE.SphereGeometry(0.3, 16, 16), shadeMat); }
      m.position.set(x, 5.8, -2); g.add(m);
      addPoint(g, cfg.lamp, x, 5.6, -2, 1.3, 12);
    });

    // 挂画全部放左右两侧墙，后墙书架不放
    const sideColors = [cfg.rug, cfg.lamp, cfg.shelf, cfg.shade, cfg.chair];
    [-1, 1].forEach(side => {
      [-5, 0, 5].forEach((zOff, idx) => {
        const a = makeFrameArt(sideColors[(idx + (side > 0 ? 2 : 0)) % sideColors.length], cfg.wall);
        a.position.set(side * (currentHalfW - 0.25), 4.6, zOff);
        a.rotation.y = side > 0 ? -Math.PI / 2 : Math.PI / 2;
        g.add(a);
      });
    });
    decoGroups[lang] = g;
  }

  function applyHallStyle(lang) {
    const cfg = STYLES[lang] || STYLES.en;
    floorMat.color.setHex(cfg.floor);
    wallMat.color.setHex(cfg.wall);
    rugMat.color.setHex(cfg.rug);
    shelfMat.color.setHex(cfg.shelf);
    tableMat.color.setHex(cfg.table);
    chairMat.color.setHex(cfg.chair);
    ambient.color.setHex(cfg.ambient);
    scene.background.setHex(cfg.haze);
    scene.fog.color.setHex(cfg.haze);
    lampShadeMat.color.setHex(cfg.shade);
    lampShadeMat.emissive.copy(new THREE.Color(cfg.lamp).multiplyScalar(0.55));
    deskLights.forEach(l => l.color.setHex(cfg.lamp));
    Object.values(decoGroups).forEach(g => { if (g.parent) scene.remove(g); });
    if (!decoGroups[lang]) buildDeco(lang);
    scene.add(decoGroups[lang]);
  }

  applyHallStyle('en');

  const avatarDefs = {
    reader1:{top:0xa05a3a,bottom:0x3a2a1a,hair:0x2a1a10,skin:0xf0c8a0},
    reader2:{top:0x3e7a58,bottom:0x2a2418,hair:0x1a1a1a,skin:0xe8bc90},
    reader3:{top:0x3b6d9b,bottom:0x222a33,hair:0x4a3020,skin:0xf2cfa8},
    reader4:{top:0x9b3a3a,bottom:0x2a1c1c,hair:0x5a3a20,skin:0xe6b888}
  };

  return { renderer, scene, camera, controls, seatPositions, avatarDefs, applyHallStyle, ensureSeats };
}

export function makeLabelSprite(THREE, text) {
  const c = document.createElement('canvas'); c.width = 256; c.height = 64;
  const ctx = c.getContext('2d');
  ctx.fillStyle = 'rgba(40,30,18,0.8)'; ctx.fillRect(0, 0, 256, 64);
  ctx.fillStyle = '#ffe0a8'; ctx.font = 'bold 28px sans-serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(text.slice(0, 10), 128, 32);
  const tex = new THREE.CanvasTexture(c);
  const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true }));
  sprite.scale.set(2.4, 0.6, 1);
  return sprite;
}

export function makeAvatar(THREE, key, avatarDefs) {
  const d = avatarDefs[key] || avatarDefs.reader1;
  const g = new THREE.Group();
  const legs = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.32, 0.6, 12), new THREE.MeshStandardMaterial({ color:d.bottom, roughness:0.85 })); legs.position.y = 0.3; legs.castShadow = true; g.add(legs);
  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.36, 0.75, 12), new THREE.MeshStandardMaterial({ color:d.top, roughness:0.8 })); torso.position.y = 0.95; torso.castShadow = true; g.add(torso);
  [-0.38, 0.38].forEach(dx => { const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.1, 0.55, 8), new THREE.MeshStandardMaterial({ color:d.top, roughness:0.8 })); arm.position.set(dx, 0.95, 0.05); arm.rotation.z = dx>0 ? -0.35 : 0.35; arm.castShadow = true; g.add(arm); });
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.28, 16, 16), new THREE.MeshStandardMaterial({ color:d.skin, roughness:0.7 })); head.position.y = 1.55; head.castShadow = true; g.add(head);
  const hair = new THREE.Mesh(new THREE.SphereGeometry(0.295, 16, 16, 0, Math.PI*2, 0, Math.PI*0.55), new THREE.MeshStandardMaterial({ color:d.hair, roughness:0.9 })); hair.position.y = 1.58; g.add(hair);
  const hairBack = new THREE.Mesh(new THREE.SphereGeometry(0.26, 12, 12), new THREE.MeshStandardMaterial({ color:d.hair, roughness:0.9 })); hairBack.position.set(0, 1.5, -0.1); hairBack.scale.set(1, 0.8, 0.7); g.add(hairBack);
  const book = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.1, 0.3), new THREE.MeshStandardMaterial({ color:0xf5e6c8, roughness:0.6 })); book.position.set(0, 1.02, 0.4); book.name = 'bookMesh'; g.add(book);
  return g;
}
