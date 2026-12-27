import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

const HALL_STYLES = {
  en: { floor: 0x7a5a3c, wall: 0xd8c7a8, rug: 0x3f5a4a, shelf: 0x5e4026, table: 0x6e4a2e, chair: 0x7a5436, lamp: 0xffd27a, ambient: 0xffe8c8, haze: 0x8a7458 },
  zh: { floor: 0x5c2e24, wall: 0xd9c2a3, rug: 0x7a2420, shelf: 0x3e1f18, table: 0x4a231c, chair: 0x5a2c22, lamp: 0xffb85c, ambient: 0xffe0b8, haze: 0x6e4a36 },
  ja: { floor: 0xc4ad88, wall: 0xe8dfc8, rug: 0x6b705c, shelf: 0x8a6a44, table: 0x9a7a52, chair: 0x8a6840, lamp: 0xffe4a8, ambient: 0xfff2dc, haze: 0xb8a888 },
  ko: { floor: 0xb8a080, wall: 0xe6decb, rug: 0x5a6b6a, shelf: 0x7a5a3a, table: 0x8a6a48, chair: 0x7a5c3c, lamp: 0xfff0c8, ambient: 0xfff4e0, haze: 0xa89878 },
  fr: { floor: 0x9a7a52, wall: 0xe2d4bc, rug: 0x5a3a3a, shelf: 0x6b4a32, table: 0x7a5638, chair: 0x6e4c30, lamp: 0xffd898, ambient: 0xffedd2, haze: 0x9a8464 },
  de: { floor: 0x5a4636, wall: 0xc8bca8, rug: 0x4a4a3a, shelf: 0x4a3626, table: 0x5a4230, chair: 0x4e3a2a, lamp: 0xffd090, ambient: 0xffe8cc, haze: 0x6e5e4c },
  es: { floor: 0xa86a42, wall: 0xe6c89a, rug: 0x9a3a2a, shelf: 0x6e3e24, table: 0x7a482c, chair: 0x6a3e26, lamp: 0xffc070, ambient: 0xffdfb0, haze: 0x9e6e4a },
  ru: { floor: 0x4a3a2e, wall: 0x7a8a6e, rug: 0x3a4a3a, shelf: 0x3a2a1e, table: 0x4e3a2a, chair: 0x443222, lamp: 0xffc878, ambient: 0xffe0b0, haze: 0x5e5442 },
  ar: { floor: 0xc8a46e, wall: 0xe2c898, rug: 0x8a3a2a, shelf: 0x6e4a28, table: 0x8a6036, chair: 0x7a5430, lamp: 0xffb050, ambient: 0xffe2b0, haze: 0xb08c5a },
  it: { floor: 0x9e6e4a, wall: 0xead2b0, rug: 0x7a3a2a, shelf: 0x6a4228, table: 0x7a4e30, chair: 0x6e442a, lamp: 0xffc878, ambient: 0xffe6c0, haze: 0x9e7650 },
  pt: { floor: 0x8e6242, wall: 0xe6d2b2, rug: 0x5a3a4a, shelf: 0x5e3e28, table: 0x6e4a2e, chair: 0x5e3c26, lamp: 0xffd088, ambient: 0xffe9c8, haze: 0x8a6a4c },
  nl: { floor: 0x8a6a48, wall: 0xdfd2b8, rug: 0x3e5a5a, shelf: 0x5a402a, table: 0x6a4c30, chair: 0x5e422a, lamp: 0xffe0a0, ambient: 0xfff0d8, haze: 0x8e7858 },
  sv: { floor: 0xc8b290, wall: 0xf0eadc, rug: 0x7a8a9a, shelf: 0x9a7a54, table: 0xb08a60, chair: 0x9e7850, lamp: 0xfff0cc, ambient: 0xfff8e8, haze: 0xc0b098 },
  no: { floor: 0x9a7e5c, wall: 0xe8e2d4, rug: 0x4a5a6a, shelf: 0x6e5034, table: 0x8a6440, chair: 0x7a5636, lamp: 0xffe8b8, ambient: 0xfff4e0, haze: 0xa89a82 },
  da: { floor: 0xa88c68, wall: 0xeae2d2, rug: 0x5a6a5a, shelf: 0x7a5a3a, table: 0x946c44, chair: 0x805c3a, lamp: 0xffe0a8, ambient: 0xfff2dc, haze: 0xa89474 },
  fi: { floor: 0xb89c78, wall: 0xf0ebde, rug: 0x5a6e7a, shelf: 0x8a6a48, table: 0xa67e52, chair: 0x906a42, lamp: 0xfff0c8, ambient: 0xfff8e6, haze: 0xb8aa90 },
  pl: { floor: 0x7a5e42, wall: 0xdcd0ba, rug: 0x6a3a3a, shelf: 0x54402c, table: 0x644a30, chair: 0x58402a, lamp: 0xffdca0, ambient: 0xffecd0, haze: 0x7e6e58 },
  cs: { floor: 0x8a6a4a, wall: 0xe2d6be, rug: 0x4a5a4a, shelf: 0x5e462e, table: 0x705032, chair: 0x62462c, lamp: 0xffe0a0, ambient: 0xfff0d4, haze: 0x8e7a5e },
  he: { floor: 0xc0a272, wall: 0xe8d8b8, rug: 0x5a5a7a, shelf: 0x7a5a36, table: 0x967044, chair: 0x84603a, lamp: 0xffd890, ambient: 0xffedc8, haze: 0xac9068 },
  hi: { floor: 0xa86e46, wall: 0xe6cc9e, rug: 0x9a4a2a, shelf: 0x6e3e22, table: 0x7e4a28, chair: 0x6e4022, lamp: 0xffbc64, ambient: 0xffe0ac, haze: 0x9e724a },
  tr: { floor: 0xa47a52, wall: 0xe6d2ae, rug: 0x7a2e2a, shelf: 0x624226, table: 0x74502e, chair: 0x644226, lamp: 0xffc474, ambient: 0xffe4b8, haze: 0x9a7852 }
};

export function createRoom() {
  const canvas = document.getElementById('scene');
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x6a563e);
  scene.fog = new THREE.Fog(0x6a563e, 28, 55);

  const camera = new THREE.PerspectiveCamera(50, window.innerWidth / window.innerHeight, 0.1, 120);
  camera.position.set(0, 9, 15);
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.target.set(0, 1.6, 0);
  controls.enableDamping = true;
  controls.maxPolarAngle = Math.PI / 2.1;
  controls.minDistance = 5;
  controls.maxDistance = 28;

  const ambient = new THREE.AmbientLight(0xfff1dc, 1.05);
  scene.add(ambient);
  scene.add(new THREE.HemisphereLight(0xfff8e8, 0x6a5030, 1.0));
  const key = new THREE.DirectionalLight(0xffe4b8, 1.8);
  key.position.set(9, 18, 12);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  key.shadow.camera.left = -18; key.shadow.camera.right = 18;
  key.shadow.camera.top = 18; key.shadow.camera.bottom = -18;
  scene.add(key);

  const floorMat = new THREE.MeshStandardMaterial({ color: 0x9a7650, roughness: 0.8 });
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(34, 26), floorMat);
  floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);

  const rugMat = new THREE.MeshStandardMaterial({ color: 0x8a4a36, roughness: 0.95 });
  const rug = new THREE.Mesh(new THREE.PlaneGeometry(14, 7), rugMat);
  rug.rotation.x = -Math.PI / 2; rug.position.y = 0.01; scene.add(rug);

  const wallMat = new THREE.MeshStandardMaterial({ color: 0xb08a60, roughness: 0.9 });
  const backWall = new THREE.Mesh(new THREE.BoxGeometry(34, 8, 0.4), wallMat); backWall.position.set(0, 4, -13); scene.add(backWall);
  const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.4, 8, 26), wallMat); leftWall.position.set(-17, 4, 0); scene.add(leftWall);
  const rightWall = new THREE.Mesh(new THREE.BoxGeometry(0.4, 8, 26), wallMat); rightWall.position.set(17, 4, 0); scene.add(rightWall);

  const bookColors = [0xb04a3a, 0x4e7a5b, 0x4b6d9b, 0xb08a3f, 0x8b4f7a, 0xc06a4a, 0x5a8a7a];
  const shelfMat = new THREE.MeshStandardMaterial({ color: 0x7a5636, roughness: 0.8 });
  for (let i = 0; i < 6; i++) {
    const shelf = new THREE.Group();
    const frame = new THREE.Mesh(new THREE.BoxGeometry(3.8, 4.8, 0.6), shelfMat);
    frame.position.y = 2.4; frame.castShadow = true; shelf.add(frame);
    for (let row = 0; row < 4; row++) for (let col = 0; col < 9; col++) {
      const b = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.6 + Math.random() * 0.2, 0.35),
        new THREE.MeshStandardMaterial({ color: bookColors[(row + col + i) % bookColors.length], roughness: 0.7 }));
      b.position.set(-1.55 + col * 0.37, 0.65 + row * 1.0, 0.36);
      shelf.add(b);
    }
    shelf.position.set(-12.5 + i * 5, 0, -12.3);
    scene.add(shelf);
  }

  const windowMat = new THREE.MeshStandardMaterial({ color: 0xfff5dc, emissive: 0xffe8b8, emissiveIntensity: 1.0 });
  [-13, 13].forEach(x => {
    const win = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 3.4), windowMat);
    win.position.set(x, 4.4, -12.8); scene.add(win);
    const frame = new THREE.Mesh(new THREE.BoxGeometry(2.8, 3.8, 0.15), shelfMat);
    frame.position.set(x, 4.4, -12.9); scene.add(frame);
  });

  const pendantMats = [];
  const pendantLights = [];
  [-6, 0, 6].forEach(x => {
    const mat = new THREE.MeshStandardMaterial({ color: 0xffe8b8, emissive: 0xffd080, emissiveIntensity: 1.3 });
    const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.35, 16, 16), mat);
    lamp.position.set(x, 6.4, -2); scene.add(lamp);
    pendantMats.push(mat);
    const pl = new THREE.PointLight(0xffd898, 1.5, 15, 2);
    pl.position.set(x, 6.2, -2); scene.add(pl);
    pendantLights.push(pl);
  });

  const tableMat = new THREE.MeshStandardMaterial({ color: 0x8a603a, roughness: 0.7 });
  const chairMat = new THREE.MeshStandardMaterial({ color: 0x9a7248, roughness: 0.75 });
  const lampShadeMat = new THREE.MeshStandardMaterial({ color: 0x3a8a60, roughness: 0.4, emissive: 0x1a5d3a, emissiveIntensity: 0.6 });
  const deskLights = [];

  const seatPositions = [];
  for (let r = 0; r < 4; r++) {
    const z = -6 + r * 4.2;
    const table = new THREE.Mesh(new THREE.BoxGeometry(17, 0.25, 1.5), tableMat);
    table.position.set(0, 1.05, z); table.castShadow = true; table.receiveShadow = true; scene.add(table);
    [-8, 8].forEach(x => {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.3, 1.05, 1.3), tableMat);
      leg.position.set(x, 0.52, z); leg.castShadow = true; scene.add(leg);
    });
    for (let c = 0; c < 6; c++) {
      const x = -6.2 + c * 2.5;
      seatPositions.push({ x, z: z + 1.25 });
      const chair = new THREE.Group();
      const seat = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.14, 0.75), chairMat); seat.position.y = 0.58; seat.castShadow = true; chair.add(seat);
      const back = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.75, 0.12), chairMat); back.position.set(0, 1.0, 0.32); back.castShadow = true; chair.add(back);
      [-0.3, 0.3].forEach(dx => [-0.3, 0.3].forEach(dz => {
        const leg = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.58, 0.09), chairMat);
        leg.position.set(dx, 0.29, dz); chair.add(leg);
      }));
      chair.position.set(x, 0, z + 1.25); scene.add(chair);
      if (c % 2 === 0) {
        const base = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.16, 0.1, 12),
          new THREE.MeshStandardMaterial({ color: 0xd0aa6a, metalness: 0.6, roughness: 0.3 }));
        base.position.set(x + 1.25, 1.22, z); scene.add(base);
        const shade = new THREE.Mesh(new THREE.ConeGeometry(0.3, 0.32, 16, 1, true), lampShadeMat);
        shade.position.set(x + 1.25, 1.54, z); scene.add(shade);
        const pl = new THREE.PointLight(0xffd080, 1.4, 6, 2);
        pl.position.set(x + 1.25, 1.5, z); scene.add(pl);
        deskLights.push(pl);
      }
    }
  }

  // 每个分馆的文化装饰组
  const decoGroups = {};

  function makeFrameArt(color1, color2) {
    const g = new THREE.Group();
    const frame = new THREE.Mesh(new THREE.BoxGeometry(2.2, 1.4, 0.12), new THREE.MeshStandardMaterial({ color: 0x3a2a1a, roughness: 0.7 }));
    g.add(frame);
    const canvas = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 1.1), new THREE.MeshStandardMaterial({ color: color1, roughness: 0.8 }));
    canvas.position.z = 0.07;
    g.add(canvas);
    const inner = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 0.6), new THREE.MeshStandardMaterial({ color: color2, roughness: 0.8 }));
    inner.position.z = 0.08;
    g.add(inner);
    return g;
  }

  // 中文：水墨挂画 + 红灯笼
  {
    const g = new THREE.Group();
    [-7, 7].forEach(x => {
      const art = makeFrameArt(0xe8dfc8, 0x2a2a2a);
      art.position.set(x, 5.2, -12.7);
      g.add(art);
    });
    [-3, 3].forEach(x => {
      const lantern = new THREE.Mesh(new THREE.SphereGeometry(0.45, 16, 16),
        new THREE.MeshStandardMaterial({ color: 0xc0302a, emissive: 0x7a1510, emissiveIntensity: 0.8 }));
      lantern.scale.set(1, 0.85, 1);
      lantern.position.set(x, 5.6, 3);
      g.add(lantern);
      const pl = new THREE.PointLight(0xff6a4a, 0.6, 8, 2);
      pl.position.set(x, 5.4, 3);
      g.add(pl);
    });
    decoGroups.zh = g;
  }

  // 日语：屏风 + 纸灯笼
  {
    const g = new THREE.Group();
    const screen = new THREE.Mesh(new THREE.BoxGeometry(4, 2.8, 0.12), new THREE.MeshStandardMaterial({ color: 0xf0ead8, roughness: 0.9 }));
    screen.position.set(0, 2.6, -12.6);
    g.add(screen);
    for (let i = -2; i <= 2; i++) {
      const line = new THREE.Mesh(new THREE.BoxGeometry(0.06, 2.8, 0.14), new THREE.MeshStandardMaterial({ color: 0x3a2a1a }));
      line.position.set(i * 0.8, 2.6, -12.55);
      g.add(line);
    }
    [-5, 5].forEach(x => {
      const lantern = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.55, 16),
        new THREE.MeshStandardMaterial({ color: 0xfff0d0, emissive: 0xffd890, emissiveIntensity: 0.9 }));
      lantern.position.set(x, 5.2, 2);
      g.add(lantern);
    });
    decoGroups.ja = g;
  }

  // 韩语：韩纸窗 + 低矮屏风
  {
    const g = new THREE.Group();
    [-7, 7].forEach(x => {
      const paper = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 2.6), new THREE.MeshStandardMaterial({ color: 0xf5ecd8, emissive: 0xe8d8b0, emissiveIntensity: 0.5 }));
      paper.position.set(x, 4.2, -12.6);
      g.add(paper);
    });
    const low = new THREE.Mesh(new THREE.BoxGeometry(3.6, 1.4, 0.15), new THREE.MeshStandardMaterial({ color: 0x7a5a3a, roughness: 0.8 }));
    low.position.set(0, 1.2, 8.5);
    g.add(low);
    decoGroups.ko = g;
  }

  // 英语：壁炉 + 挂画
  {
    const g = new THREE.Group();
    const hearth = new THREE.Mesh(new THREE.BoxGeometry(3.2, 2.4, 0.5), new THREE.MeshStandardMaterial({ color: 0x5a4636, roughness: 0.9 }));
    hearth.position.set(-12, 1.2, 0);
    g.add(hearth);
    const fire = new THREE.Mesh(new THREE.BoxGeometry(1.4, 1.0, 0.1), new THREE.MeshStandardMaterial({ color: 0xff8a3a, emissive: 0xff6a1a, emissiveIntensity: 1.2 }));
    fire.position.set(-11.7, 0.8, 0.3);
    g.add(fire);
    const fl = new THREE.PointLight(0xff8a3a, 1.2, 10, 2);
    fl.position.set(-11.5, 1.2, 0.8);
    g.add(fl);
    [-6, 6].forEach(x => {
      const art = makeFrameArt(0x5a7a5a, 0x2a3a2a);
      art.position.set(x, 5.2, -12.7);
      g.add(art);
    });
    decoGroups.en = g;
  }

  // 法语：拱窗 + 金色吊灯
  {
    const g = new THREE.Group();
    [-7, 7].forEach(x => {
      const arch = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 1.2, 0.2, 24, 1, false, 0, Math.PI),
        new THREE.MeshStandardMaterial({ color: 0xfff0d0, emissive: 0xffe0a0, emissiveIntensity: 0.8 }));
      arch.rotation.z = Math.PI / 2;
      arch.rotation.y = Math.PI / 2;
      arch.position.set(x, 4.8, -12.6);
      g.add(arch);
    });
    const chandelier = new THREE.Mesh(new THREE.TorusGeometry(1.2, 0.08, 8, 24),
      new THREE.MeshStandardMaterial({ color: 0xd8b04a, metalness: 0.8, roughness: 0.3 }));
    chandelier.rotation.x = Math.PI / 2;
    chandelier.position.set(0, 5.6, 0);
    g.add(chandelier);
    decoGroups.fr = g;
  }

  // 德语：厚重木梁 + 挂画
  {
    const g = new THREE.Group();
    [-8, 0, 8].forEach(x => {
      const beam = new THREE.Mesh(new THREE.BoxGeometry(0.4, 6.5, 0.4), new THREE.MeshStandardMaterial({ color: 0x3a2a1a, roughness: 0.9 }));
      beam.position.set(x, 3.25, -12.5);
      g.add(beam);
    });
    const art = makeFrameArt(0x7a6a4a, 0x3a2a1a);
    art.position.set(0, 5.0, -12.6);
    g.add(art);
    decoGroups.de = g;
  }

  // 西语：拱门 + 铁艺灯
  {
    const g = new THREE.Group();
    [-8, 8].forEach(x => {
      const arch = new THREE.Mesh(new THREE.TorusGeometry(2.2, 0.18, 10, 24, Math.PI),
        new THREE.MeshStandardMaterial({ color: 0xc8a070, roughness: 0.8 }));
      arch.position.set(x, 4.0, -12.2);
      g.add(arch);
    });
    decoGroups.es = g;
  }

  // 俄语：墨绿墙裙 + 黄铜烛台
  {
    const g = new THREE.Group();
    const wainscot = new THREE.Mesh(new THREE.BoxGeometry(30, 2.2, 0.2), new THREE.MeshStandardMaterial({ color: 0x3e5a4a, roughness: 0.8 }));
    wainscot.position.set(0, 1.1, -12.75);
    g.add(wainscot);
    [-4, 4].forEach(x => {
      const candle = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 0.6, 8),
        new THREE.MeshStandardMaterial({ color: 0xfff0d0, emissive: 0xffd890, emissiveIntensity: 0.8 }));
      candle.position.set(x, 5.2, 2);
      g.add(candle);
    });
    decoGroups.ru = g;
  }

  // 阿拉伯：拱形壁龛 + 金色灯笼
  {
    const g = new THREE.Group();
    [-6, 6].forEach(x => {
      const niche = new THREE.Mesh(new THREE.BoxGeometry(2.6, 3.6, 0.3), new THREE.MeshStandardMaterial({ color: 0x7a5a32, roughness: 0.8 }));
      niche.position.set(x, 3.4, -12.6);
      g.add(niche);
      const glow = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 2.6), new THREE.MeshStandardMaterial({ color: 0xffd890, emissive: 0xffb850, emissiveIntensity: 0.9 }));
      glow.position.set(x, 3.4, -12.4);
      g.add(glow);
    });
    [-4, 0, 4].forEach(x => {
      const lantern = new THREE.Mesh(new THREE.OctahedronGeometry(0.32),
        new THREE.MeshStandardMaterial({ color: 0xffc050, emissive: 0xffa020, emissiveIntensity: 1.0, metalness: 0.5 }));
      lantern.position.set(x, 5.4, 2);
      g.add(lantern);
    });
    decoGroups.ar = g;
  }

  // 北欧（sv/no/da/fi）：极简木条 + 冷光
  ['sv', 'no', 'da', 'fi'].forEach(lang => {
    const g = new THREE.Group();
    [-6, 6].forEach(x => {
      const slat = new THREE.Mesh(new THREE.BoxGeometry(0.12, 5, 0.12), new THREE.MeshStandardMaterial({ color: 0xd8c8a8, roughness: 0.8 }));
      slat.position.set(x, 2.5, -12.6);
      g.add(slat);
    });
    decoGroups[lang] = g;
  });

  // 意大利/葡萄牙/荷兰：油画框 + 陶罐
  ['it', 'pt', 'nl'].forEach(lang => {
    const g = new THREE.Group();
    const art = makeFrameArt(0x9a5a3a, 0x3a2a1a);
    art.position.set(0, 5.0, -12.6);
    g.add(art);
    const vase = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.35, 0.8, 12),
      new THREE.MeshStandardMaterial({ color: 0xb06a3a, roughness: 0.8 }));
    vase.position.set(9, 0.4, -10);
    g.add(vase);
    decoGroups[lang] = g;
  });

  // 波兰/捷克：彩色玻璃窗
  ['pl', 'cs'].forEach(lang => {
    const g = new THREE.Group();
    [-7, 7].forEach(x => {
      const glass = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 2.6),
        new THREE.MeshStandardMaterial({ color: 0x7a9ac8, emissive: 0x4a6a9a, emissiveIntensity: 0.6 }));
      glass.position.set(x, 4.4, -12.6);
      g.add(glass);
    });
    decoGroups[lang] = g;
  });

  // 希伯来：石墙 + 烛台
  {
    const g = new THREE.Group();
    const stone = new THREE.Mesh(new THREE.BoxGeometry(30, 1.8, 0.2), new THREE.MeshStandardMaterial({ color: 0xb8a888, roughness: 0.95 }));
    stone.position.set(0, 0.9, -12.75);
    g.add(stone);
    [-3, 0, 3].forEach(x => {
      const candle = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 0.5, 8),
        new THREE.MeshStandardMaterial({ color: 0xfff0d0, emissive: 0xffd890, emissiveIntensity: 0.9 }));
      candle.position.set(x, 5.2, 2);
      g.add(candle);
    });
    decoGroups.he = g;
  }

  // 印地语：彩色织物挂毯 + 铜灯
  {
    const g = new THREE.Group();
    const tapestry = new THREE.Mesh(new THREE.PlaneGeometry(4, 2.4),
      new THREE.MeshStandardMaterial({ color: 0xc05a2a, roughness: 0.9 }));
    tapestry.position.set(0, 4.6, -12.55);
    g.add(tapestry);
    const border = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 0.2),
      new THREE.MeshStandardMaterial({ color: 0xd8b04a, metalness: 0.6, roughness: 0.4 }));
    border.position.set(0, 3.5, -12.5);
    g.add(border);
    decoGroups.hi = g;
  }

  // 土耳其：彩色玻璃灯 + 挂毯
  {
    const g = new THREE.Group();
    [-4, 0, 4].forEach(x => {
      const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.3, 16, 16),
        new THREE.MeshStandardMaterial({ color: 0xd85a3a, emissive: 0xc03a1a, emissiveIntensity: 0.9 }));
      lamp.position.set(x, 5.4, 2);
      g.add(lamp);
    });
    const rug2 = new THREE.Mesh(new THREE.PlaneGeometry(5, 2.5),
      new THREE.MeshStandardMaterial({ color: 0x8a2a2a, roughness: 0.95 }));
    rug2.rotation.x = -Math.PI / 2;
    rug2.position.set(0, 0.02, 6);
    g.add(rug2);
    decoGroups.tr = g;
  }

  Object.values(decoGroups).forEach(g => {
    g.visible = false;
    scene.add(g);
  });

  const avatarDefs = {
    reader1: { top: 0xa05a3a, bottom: 0x3a2a1a, hair: 0x2a1a10, skin: 0xf0c8a0 },
    reader2: { top: 0x3e7a58, bottom: 0x2a2418, hair: 0x1a1a1a, skin: 0xe8bc90 },
    reader3: { top: 0x3b6d9b, bottom: 0x222a33, hair: 0x4a3020, skin: 0xf2cfa8 },
    reader4: { top: 0x9b3a3a, bottom: 0x2a1c1c, hair: 0x5a3a20, skin: 0xe6b888 }
  };

  function applyHallStyle(lang) {
    const s = HALL_STYLES[lang] || HALL_STYLES.en;
    floorMat.color.setHex(s.floor);
    wallMat.color.setHex(s.wall);
    rugMat.color.setHex(s.rug);
    shelfMat.color.setHex(s.shelf);
    tableMat.color.setHex(s.table);
    chairMat.color.setHex(s.chair);
    ambient.color.setHex(s.ambient);
    scene.background.setHex(s.haze);
    scene.fog.color.setHex(s.haze);
    pendantLights.forEach(l => { l.color.setHex(s.lamp); });
    pendantMats.forEach(m => { m.emissive.setHex(s.lamp); });
    deskLights.forEach(l => { l.color.setHex(s.lamp); });
    const shadeEmissive = new THREE.Color(s.lamp).multiplyScalar(0.55);
    lampShadeMat.emissive.copy(shadeEmissive);

    Object.entries(decoGroups).forEach(([code, group]) => {
      group.visible = (code === lang);
    });
  }

  return { renderer, scene, camera, controls, seatPositions, avatarDefs, applyHallStyle };
}

export function makeLabelSprite(THREE, text) {
  const c = document.createElement('canvas');
  c.width = 256; c.height = 64;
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
  const legs = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.32, 0.6, 12), new THREE.MeshStandardMaterial({ color: d.bottom, roughness: 0.85 }));
  legs.position.y = 0.3; legs.castShadow = true; g.add(legs);
  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.36, 0.75, 12), new THREE.MeshStandardMaterial({ color: d.top, roughness: 0.8 }));
  torso.position.y = 0.95; torso.castShadow = true; g.add(torso);
  [-0.38, 0.38].forEach(dx => {
    const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.1, 0.55, 8), new THREE.MeshStandardMaterial({ color: d.top, roughness: 0.8 }));
    arm.position.set(dx, 0.95, 0.05); arm.rotation.z = dx > 0 ? -0.35 : 0.35; arm.castShadow = true; g.add(arm);
  });
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.28, 16, 16), new THREE.MeshStandardMaterial({ color: d.skin, roughness: 0.7 }));
  head.position.y = 1.55; head.castShadow = true; g.add(head);
  const hair = new THREE.Mesh(new THREE.SphereGeometry(0.295, 16, 16, 0, Math.PI * 2, 0, Math.PI * 0.55), new THREE.MeshStandardMaterial({ color: d.hair, roughness: 0.9 }));
  hair.position.y = 1.58; g.add(hair);
  const hairBack = new THREE.Mesh(new THREE.SphereGeometry(0.26, 12, 12), new THREE.MeshStandardMaterial({ color: d.hair, roughness: 0.9 }));
  hairBack.position.set(0, 1.5, -0.1); hairBack.scale.set(1, 0.8, 0.7); g.add(hairBack);
  const book = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.1, 0.3), new THREE.MeshStandardMaterial({ color: 0xf5e6c8, roughness: 0.6 }));
  book.position.set(0, 1.02, 0.4); book.name = 'bookMesh'; g.add(book);
  return g;
}
