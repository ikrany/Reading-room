import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

const socket = io();

const UI_TEXT = {
  en: {
    title: 'Enter Online Reading Room', name: 'Your Name', namePh: 'e.g. Alex',
    lang: 'Language Hall', avatar: 'Choose Avatar', enter: 'Walk Into Reading Room',
    stats: '📊 Stats', totalTitle: 'Total Reading Time', booksTitle: 'Cumulative Booklist',
    none: 'None', bookPh: 'Enter the book you are reading', start: 'Start Reading',
    stop: 'Stop Reading', seat: 'Find Seat', rename: 'Rename', online: 'Online',
    hall: 'Hall', min: 'min', noBook: 'Not reading now', reading: 'Reading',
    readFor: 'Read', needBook: 'Please enter a book title first', newNamePrompt: 'Enter new name:',
    avatarNames: ['Reader A', 'Reader B', 'Reader C', 'Reader D']
  },
  zh: {
    title: '进入线上阅览室', name: '你的名字', namePh: '比如：小明',
    lang: '选择语言分馆', avatar: '选择角色形象', enter: '走进阅览室',
    stats: '📊 统计', totalTitle: '全馆累计阅读', booksTitle: '累积书单',
    none: '暂无', bookPh: '输入你正在读的书名', start: '开始阅读',
    stop: '结束阅读', seat: '随机找座', rename: '改名', online: '在线',
    hall: '语言馆', min: '分钟', noBook: '暂时没有在读的书', reading: '正在读',
    readFor: '已读', needBook: '先输入书名', newNamePrompt: '输入新名字：',
    avatarNames: ['读者 A', '读者 B', '读者 C', '读者 D']
  },
  ja: {
    title: 'オンライン閲覧室に入る', name: '名前', namePh: '例：太郎',
    lang: '言語ホール', avatar: 'キャラクター選択', enter: '閲覧室に入る',
    stats: '📊 統計', totalTitle: '累計読書時間', booksTitle: '累積書単',
    none: 'なし', bookPh: '読んでいる本のタイトル', start: '読書開始',
    stop: '読書終了', seat: '席を探す', rename: '名前変更', online: 'オンライン',
    hall: 'ホール', min: '分', noBook: '現在読んでいません', reading: '読書中',
    readFor: '読了', needBook: '先に書名を入力してください', newNamePrompt: '新しい名前：',
    avatarNames: ['読者 A', '読者 B', '読者 C', '読者 D']
  },
  ko: {
    title: '온라인 열람실 입장', name: '이름', namePh: '예: 지민',
    lang: '언어 홀', avatar: '캐릭터 선택', enter: '열람실 들어가기',
    stats: '📊 통계', totalTitle: '총 독서 시간', booksTitle: '누적 책 목록',
    none: '없음', bookPh: '읽고 있는 책 제목', start: '독서 시작',
    stop: '독서 종료', seat: '자리 찾기', rename: '이름 변경', online: '온라인',
    hall: '홀', min: '분', noBook: '지금 읽고 있지 않음', reading: '읽는 중',
    readFor: '읽음', needBook: '먼저 책 제목을 입력하세요', newNamePrompt: '새 이름:',
    avatarNames: ['독자 A', '독자 B', '독자 C', '독자 D']
  },
  fr: {
    title: 'Entrer dans la salle de lecture', name: 'Votre nom', namePh: 'ex. Alex',
    lang: 'Hall de langue', avatar: 'Choisir un avatar', enter: 'Entrer',
    stats: '📊 Stats', totalTitle: 'Temps total de lecture', booksTitle: 'Liste des livres',
    none: 'Aucun', bookPh: 'Livre en cours de lecture', start: 'Commencer',
    stop: 'Arrêter', seat: 'Trouver une place', rename: 'Renommer', online: 'En ligne',
    hall: 'Hall', min: 'min', noBook: 'Ne lit pas', reading: 'Lecture',
    readFor: 'Lu', needBook: 'Entrez un titre', newNamePrompt: 'Nouveau nom :',
    avatarNames: ['Lecteur A', 'Lecteur B', 'Lecteur C', 'Lecteur D']
  },
  de: {
    title: 'Lesesaal betreten', name: 'Dein Name', namePh: 'z.B. Alex',
    lang: 'Sprachsaal', avatar: 'Avatar wählen', enter: 'Lesesaal betreten',
    stats: '📊 Statistik', totalTitle: 'Gesamte Lesezeit', booksTitle: 'Bücherliste',
    none: 'Keine', bookPh: 'Aktuelles Buch', start: 'Lesen starten',
    stop: 'Lesen beenden', seat: 'Platz finden', rename: 'Umbenennen', online: 'Online',
    hall: 'Saal', min: 'Min', noBook: 'Liest gerade nicht', reading: 'Liest',
    readFor: 'Gelesen', needBook: 'Bitte Buchtitel eingeben', newNamePrompt: 'Neuer Name:',
    avatarNames: ['Leser A', 'Leser B', 'Leser C', 'Leser D']
  },
  es: {
    title: 'Entrar a la sala de lectura', name: 'Tu nombre', namePh: 'ej. Alex',
    lang: 'Sala de idioma', avatar: 'Elegir avatar', enter: 'Entrar',
    stats: '📊 Estadísticas', totalTitle: 'Tiempo total de lectura', booksTitle: 'Lista de libros',
    none: 'Ninguno', bookPh: 'Libro que estás leyendo', start: 'Empezar a leer',
    stop: 'Terminar', seat: 'Buscar asiento', rename: 'Cambiar nombre', online: 'En línea',
    hall: 'Sala', min: 'min', noBook: 'No está leyendo', reading: 'Leyendo',
    readFor: 'Leído', needBook: 'Introduce un título', newNamePrompt: 'Nuevo nombre:',
    avatarNames: ['Lector A', 'Lector B', 'Lector C', 'Lector D']
  },
  ru: {
    title: 'Войти в читальный зал', name: 'Ваше имя', namePh: 'напр. Алекс',
    lang: 'Языковой зал', avatar: 'Выбрать аватар', enter: 'Войти',
    stats: '📊 Статистика', totalTitle: 'Общее время чтения', booksTitle: 'Список книг',
    none: 'Нет', bookPh: 'Книга, которую вы читаете', start: 'Начать чтение',
    stop: 'Закончить', seat: 'Найти место', rename: 'Переименовать', online: 'Онлайн',
    hall: 'Зал', min: 'мин', noBook: 'Не читает', reading: 'Читает',
    readFor: 'Прочитано', needBook: 'Введите название книги', newNamePrompt: 'Новое имя:',
    avatarNames: ['Читатель A', 'Читатель B', 'Читатель C', 'Читатель D']
  },
  ar: {
    title: 'ادخل إلى قاعة القراءة', name: 'اسمك', namePh: 'مثال: أحمد',
    lang: 'قاعة اللغة', avatar: 'اختر الشخصية', enter: 'دخول',
    stats: '📊 إحصائيات', totalTitle: 'إجمالي وقت القراءة', booksTitle: 'قائمة الكتب',
    none: 'لا شيء', bookPh: 'الكتاب الذي تقرأه', start: 'بدء القراءة',
    stop: 'إنهاء القراءة', seat: 'ابحث عن مقعد', rename: 'تغيير الاسم', online: 'متصل',
    hall: 'القاعة', min: 'دقيقة', noBook: 'لا يقرأ حالياً', reading: 'يقرأ',
    readFor: 'قرأ', needBook: 'أدخل اسم الكتاب أولاً', newNamePrompt: 'الاسم الجديد:',
    avatarNames: ['قارئ أ', 'قارئ ب', 'قارئ ج', 'قارئ د']
  }
};

let currentLang = localStorage.getItem('readerLang') || 'en';
let selectedAvatar = localStorage.getItem('readerAvatar') || 'reader1';
let latestUsers = [];
let isReading = false;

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

const userMeshes = new Map();
const avatarDefs = {
  reader1: { top: 0xa05a3a, bottom: 0x3a2a1a, hair: 0x2a1a10, skin: 0xf0c8a0 },
  reader2: { top: 0x3e7a58, bottom: 0x2a2418, hair: 0x1a1a1a, skin: 0xe8bc90 },
  reader3: { top: 0x3b6d9b, bottom: 0x222a33, hair: 0x4a3020, skin: 0xf2cfa8 },
  reader4: { top: 0x9b3a3a, bottom: 0x2a1c1c, hair: 0x5a3a20, skin: 0xe6b888 }
};

function makeLabelSprite(text) {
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

function makeAvatar(key) {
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

function updateUsers(users) {
  latestUsers = users;
  const seen = new Set();
  users.forEach(u => {
    seen.add(u.id);
    let obj = userMeshes.get(u.id);
    if (!obj) {
      obj = makeAvatar(u.avatar);
      obj.userData = { id: u.id };
      scene.add(obj);
      userMeshes.set(u.id, obj);
    }
    const oldLabel = obj.getObjectByName('nameLabel');
    if (oldLabel) { obj.remove(oldLabel); oldLabel.material.map.dispose(); oldLabel.material.dispose(); }
    const label = makeLabelSprite(u.name);
    label.position.y = 2.2; label.name = 'nameLabel'; obj.add(label);
    if (u.seatId !== null && seatPositions[u.seatId]) {
      const p = seatPositions[u.seatId];
      obj.position.set(p.x, 0, p.z - 0.15); obj.rotation.y = Math.PI;
    } else {
      obj.position.set(u.x || 0, 0, u.z || 4);
    }
    const book = obj.getObjectByName('bookMesh');
    if (book) book.visible = !!u.book;
  });
  for (const [id, obj] of userMeshes.entries()) {
    if (!seen.has(id)) { scene.remove(obj); userMeshes.delete(id); }
  }
}

function getText() { return UI_TEXT[currentLang] || UI_TEXT.en; }

function updateHUD(data) {
  const t = getText();
  document.getElementById('statusBox').innerHTML = `${t.online}: <b>${data.users.length}</b> · ${t.hall}: <b>${currentLang}</b>`;
  document.getElementById('totalMinutes').textContent = `${data.totalMinutes} ${t.min}`;
  const booksEl = document.getElementById('booksContent');
  booksEl.innerHTML = data.books.length ? data.books.map(b => `<div>《${b}》</div>`).join('') : t.none;
}

socket.on('room', data => { updateUsers(data.users); updateHUD(data); });

const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();
renderer.domElement.addEventListener('click', e => {
  const rect = renderer.domElement.getBoundingClientRect();
  pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
  pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
  raycaster.setFromCamera(pointer, camera);
  const hits = raycaster.intersectObjects(Array.from(userMeshes.values()), true);
  if (hits.length) {
    let p = hits[0].object;
    while (p && !p.userData?.id) p = p.parent;
    if (p?.userData?.id) {
      const u = latestUsers.find(x => x.id === p.userData.id);
      if (u) {
        const t = getText();
        const info = document.getElementById('userInfo');
        const mins = u.startedAt ? Math.max(1, Math.round((Date.now() - u.startedAt) / 60000)) : (u.minutes || 0);
        info.innerHTML = `<b>${u.name}</b><br>${u.book ? `${t.reading}: 《${u.book}》` : t.noBook}<br>${t.readFor}: ${mins} ${t.min}`;
        info.classList.add('show');
        clearTimeout(window._infoTimer);
        window._infoTimer = setTimeout(() => info.classList.remove('show'), 4000);
      }
    }
  }
});

const avatarGrid = document.getElementById('avatarGrid');
function renderAvatarCards() {
  const t = getText();
  avatarGrid.innerHTML = '';
  Object.entries(avatarDefs).forEach(([key, d], idx) => {
    const card = document.createElement('div');
    card.className = 'avatar-card' + (key === selectedAvatar ? ' selected' : '');
    card.dataset.key = key;
    const cvs = document.createElement('canvas');
    cvs.width = 64; cvs.height = 80;
    const ctx = cvs.getContext('2d');
    ctx.fillStyle = '#2e2216'; ctx.fillRect(0, 0, 64, 80);
    ctx.fillStyle = '#' + d.bottom.toString(16).padStart(6, '0'); ctx.fillRect(22, 50, 20, 22);
    ctx.fillStyle = '#' + d.top.toString(16).padStart(6, '0'); ctx.fillRect(18, 30, 28, 24);
    ctx.fillStyle = '#' + d.skin.toString(16).padStart(6, '0'); ctx.beginPath(); ctx.arc(32, 20, 11, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#' + d.hair.toString(16).padStart(6, '0'); ctx.beginPath(); ctx.arc(32, 17, 12, Math.PI, 0); ctx.fill();
    card.appendChild(cvs);
    const label = document.createElement('div');
    label.textContent = t.avatarNames[idx];
    card.appendChild(label);
    card.addEventListener('click', () => {
      selectedAvatar = key;
      document.querySelectorAll('.avatar-card').forEach(c => c.classList.remove('selected'));
      card.classList.add('selected');
    });
    avatarGrid.appendChild(card);
  });
}

function applyLanguageUI(lang) {
  const t = UI_TEXT[lang] || UI_TEXT.en;
  document.getElementById('entryTitle').textContent = t.title;
  document.getElementById('labelName').textContent = t.name;
  document.getElementById('nameInput').placeholder = t.namePh;
  document.getElementById('labelLang').textContent = t.lang;
  document.getElementById('labelAvatar').textContent = t.avatar;
  document.getElementById('enterBtn').textContent = t.enter;
  document.getElementById('statsToggle').textContent = t.stats;
  document.getElementById('statsTotalTitle').textContent = t.totalTitle;
  document.getElementById('statsBooksTitle').textContent = t.booksTitle;
  document.getElementById('bookInput').placeholder = t.bookPh;
  document.getElementById('readBtn').textContent = t.start;
  document.getElementById('stopBtn').textContent = t.stop;
  document.getElementById('seatBtn').textContent = t.seat;
  document.getElementById('nameBtn').textContent = t.rename;
  renderAvatarCards();
}

document.getElementById('langSelect').addEventListener('change', e => {
  currentLang = e.target.value;
  applyLanguageUI(currentLang);
});

document.getElementById('enterBtn').addEventListener('click', () => {
  const name = document.getElementById('nameInput').value.trim() || 'Guest';
  currentLang = document.getElementById('langSelect').value;
  localStorage.setItem('readerName', name);
  localStorage.setItem('readerLang', currentLang);
  localStorage.setItem('readerAvatar', selectedAvatar);
  socket.emit('join', { lang: currentLang, name, avatar: selectedAvatar });
  document.getElementById('entryOverlay').classList.add('hidden');
  document.getElementById('controls').style.display = 'flex';
});

document.getElementById('nameInput').value = localStorage.getItem('readerName') || '';
document.getElementById('langSelect').value = currentLang;
applyLanguageUI(currentLang);

document.getElementById('readBtn').addEventListener('click', () => {
  const t = getText();
  const book = document.getElementById('bookInput').value.trim();
  if (!book) return alert(t.needBook);
  socket.emit('startReading', { book });
  isReading = true;
  document.getElementById('readBtn').style.display = 'none';
  document.getElementById('stopBtn').style.display = 'inline-block';
});

document.getElementById('stopBtn').addEventListener('click', () => {
  socket.emit('stopReading');
  isReading = false;
  document.getElementById('stopBtn').style.display = 'none';
  document.getElementById('readBtn').style.display = 'inline-block';
});

document.getElementById('seatBtn').addEventListener('click', () => {
  const idx = Math.floor(Math.random() * seatPositions.length);
  socket.emit('sit', { seatId: idx });
});

document.getElementById('nameBtn').addEventListener('click', () => {
  const newName = prompt(getText().newNamePrompt);
  if (newName && newName.trim()) {
    localStorage.setItem('readerName', newName.trim());
    socket.emit('rename', { name: newName.trim() });
  }
});

document.getElementById('statsToggle').addEventListener('click', () => {
  document.getElementById('statsPanel').classList.toggle('open');
});

function animate() {
  requestAnimationFrame(animate);
  controls.update();
  renderer.render(scene, camera);
}
animate();

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});
