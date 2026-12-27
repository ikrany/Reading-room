import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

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

  scene.add(new THREE.AmbientLight(0xfff1dc, 1.05));
  scene.add(new THREE.HemisphereLight(0xfff8e8, 0x6a5030, 1.0));
  const key = new THREE.DirectionalLight(0xffe4b8, 1.8);
  key.position.set(9, 18, 12);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  key.shadow.camera.left = -18; key.shadow.camera.right = 18;
  key.shadow.camera.top = 18; key.shadow.camera.bottom = -18;
  scene.add(key);

  const floor = new THREE.Mesh(new THREE.PlaneGeometry(34, 26), new THREE.MeshStandardMaterial({ color: 0x9a7650, roughness: 0.8 }));
  floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);

  const rug = new THREE.Mesh(new THREE.PlaneGeometry(14, 7), new THREE.MeshStandardMaterial({ color: 0x8a4a36, roughness: 0.95 }));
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
    for (let row = 0; row < 4; row++) {
      for (let col = 0; col < 9; col++) {
        const b = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.6 + Math.random() * 0.2, 0.35),
          new THREE.MeshStandardMaterial({ color: bookColors[(row + col + i) % bookColors.length], roughness: 0.7 }));
        b.position.set(-1.55 + col * 0.37, 0.65 + row * 1.0, 0.36);
        shelf.add(b);
      }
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

  [-6, 0, 6].forEach(x => {
    const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.35, 16, 16),
      new THREE.MeshStandardMaterial({ color: 0xffe8b8, emissive: 0xffd080, emissiveIntensity: 1.3 }));
    lamp.position.set(x, 6.4, -2); scene.add(lamp);
    const pl = new THREE.PointLight(0xffd898, 1.5, 15, 2);
    pl.position.set(x, 6.2, -2); scene.add(pl);
  });

  const tableMat = new THREE.MeshStandardMaterial({ color: 0x8a603a, roughness: 0.7 });
  const chairMat = new THREE.MeshStandardMaterial({ color: 0x9a7248, roughness: 0.75 });
  const lampShadeMat = new THREE.MeshStandardMaterial({ color: 0x3a8a60, roughness: 0.4, emissive: 0x1a5d3a, emissiveIntensity: 0.6 });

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
      }
    }
  }

  const avatarDefs = {
    reader1: { top: 0xa05a3a, bottom: 0x3a2a1a, hair: 0x2a1a10, skin: 0xf0c8a0 },
    reader2: { top: 0x3e7a58, bottom: 0x2a2418, hair: 0x1a1a1a, skin: 0xe8bc90 },
    reader3: { top: 0x3b6d9b, bottom: 0x222a33, hair: 0x4a3020, skin: 0xf2cfa8 },
    reader4: { top: 0x9b3a3a, bottom: 0x2a1c1c, hair: 0x5a3a20, skin: 0xe6b888 }
  };

  return { renderer, scene, camera, controls, seatPositions, avatarDefs };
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
