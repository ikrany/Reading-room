import * as THREE from 'three';
import { createRoom, makeLabelSprite, makeAvatar } from './room3d.js';
import { UI_TEXT, LANG_NAMES } from './langs.js';

let clientId = localStorage.getItem('readerClientId');
if (!clientId) {
  clientId = 'c_' + Math.random().toString(36).slice(2) + Date.now().toString(36);
  localStorage.setItem('readerClientId', clientId);
}

const socket = io({
  reconnection: true,
  reconnectionDelay: 1000,
  reconnectionDelayMax: 5000
});

let currentLang = localStorage.getItem('readerLang') || 'en';
let selectedAvatar = localStorage.getItem('readerAvatar') || 'reader1';
let latestUsers = [];
let isAdmin = false;

const { renderer, scene, camera, controls, seatPositions, avatarDefs, applyHallStyle, ensureSeats } = createRoom();
const userMeshes = new Map();

function getText() {
  return UI_TEXT[currentLang] || UI_TEXT.en;
}

function updateUsers(users) {
  latestUsers = users;
  const seen = new Set();

  users.forEach(u => {
    seen.add(u.id);
    let obj = userMeshes.get(u.id);

    if (!obj) {
      obj = makeAvatar(THREE, u.avatar, avatarDefs);
      obj.userData = { id: u.id };
      scene.add(obj);
      userMeshes.set(u.id, obj);
    }

    const oldLabel = obj.getObjectByName('nameLabel');
    if (oldLabel) {
      obj.remove(oldLabel);
      oldLabel.material.map.dispose();
      oldLabel.material.dispose();
    }

    const label = makeLabelSprite(THREE, u.name);
    label.position.y = 2.2;
    label.name = 'nameLabel';
    obj.add(label);

    if (u.seatId !== null && seatPositions[u.seatId]) {
      const p = seatPositions[u.seatId];
      obj.position.set(p.x, 0, p.z - 0.15);
      obj.rotation.y = Math.PI;
    } else {
      obj.position.set(u.x || 0, 0, u.z || 4);
    }

    const book = obj.getObjectByName('bookMesh');
    if (book) book.visible = !!u.book;
  });

  for (const [id, obj] of userMeshes.entries()) {
    if (!seen.has(id)) {
      scene.remove(obj);
      userMeshes.delete(id);
    }
  }
}

function renderBookList(books) {
  const booksEl = document.getElementById('booksContent');
  if (!books || !books.length) {
    booksEl.textContent = getText().none;
    return;
  }
  booksEl.innerHTML = '';
  books.forEach(b => {
    const row = document.createElement('div');
    row.style.display = 'flex';
    row.style.justifyContent = 'space-between';
    row.style.alignItems = 'center';
    row.style.gap = '6px';

    const span = document.createElement('span');
    span.textContent = `《${b}》`;
    span.style.flex = '1';
    row.appendChild(span);

    if (isAdmin) {
      const editBtn = document.createElement('button');
      editBtn.textContent = '✏️';
      editBtn.style.cssText = 'background:none;border:none;color:#ffd9a0;cursor:pointer;font-size:12px;';
      editBtn.onclick = () => {
        const nb = prompt('修改书名：', b);
        if (nb && nb.trim()) socket.emit('editBook', { oldBook: b, newBook: nb.trim() });
      };
      row.appendChild(editBtn);

      const delBtn = document.createElement('button');
      delBtn.textContent = '🗑️';
      delBtn.style.cssText = 'background:none;border:none;color:#ff9a8a;cursor:pointer;font-size:12px;';
      delBtn.onclick = () => {
        if (confirm(`删除《${b}》？`)) socket.emit('deleteBook', { book: b });
      };
      row.appendChild(delBtn);
    }
    booksEl.appendChild(row);
  });
}

function updateHUD(data) {
  const t = getText();
  document.getElementById('statusBox').innerHTML =
    `🔁 ${t.online}: <b>${data.users.length}</b> · ${t.hall}: <b>${LANG_NAMES[currentLang] || currentLang}</b>`;
  document.getElementById('totalMinutes').textContent = `${data.totalMinutes} ${t.min}`;
  renderBookList(data.books);
}

socket.on('room', data => {
  isAdmin = !!data.isAdmin;
  updateUsers(data.users);
  ensureSeats(data.users.length);
  updateHUD(data);

  const statsToggle = document.getElementById('statsToggle');
  if (statsToggle) {
    const t = getText();
    statsToggle.textContent = isAdmin ? `${t.stats} 🛡️` : t.stats;
  }

  const me = data.users.find(u => u.id === clientId);
  if (me && me.startedAt) {
    document.getElementById('readBtn').style.display = 'none';
    document.getElementById('stopBtn').style.display = 'inline-block';
  } else {
    document.getElementById('readBtn').style.display = 'inline-block';
    document.getElementById('stopBtn').style.display = 'none';
  }
});

socket.on('bookRejected', () => {
  alert(currentLang === 'zh' ? '书名包含不当内容，请修改' : 'Book title contains inappropriate content, please change it.');
});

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
        const mins = u.startedAt
          ? Math.max(1, Math.round((Date.now() - u.startedAt) / 60000))
          : (u.minutes || 0);

        info.innerHTML = `<b>${u.name}</b><br>${
          u.book ? `${t.reading}: 《${u.book}》` : t.noBook
        }<br>${t.readFor}: ${mins} ${t.min}`;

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
    cvs.width = 64;
    cvs.height = 80;
    const ctx = cvs.getContext('2d');

    ctx.fillStyle = '#2e2216';
    ctx.fillRect(0, 0, 64, 80);
    ctx.fillStyle = '#' + d.bottom.toString(16).padStart(6, '0');
    ctx.fillRect(22, 50, 20, 22);
    ctx.fillStyle = '#' + d.top.toString(16).padStart(6, '0');
    ctx.fillRect(18, 30, 28, 24);
    ctx.fillStyle = '#' + d.skin.toString(16).padStart(6, '0');
    ctx.beginPath();
    ctx.arc(32, 20, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#' + d.hair.toString(16).padStart(6, '0');
    ctx.beginPath();
    ctx.arc(32, 17, 12, Math.PI, 0);
    ctx.fill();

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
  applyHallStyle(currentLang);
});

document.getElementById('enterBtn').addEventListener('click', () => {
  const name = document.getElementById('nameInput').value.trim() || 'Guest';
  currentLang = document.getElementById('langSelect').value;
  localStorage.setItem('readerName', name);
  localStorage.setItem('readerLang', currentLang);
  localStorage.setItem('readerAvatar', selectedAvatar);

  applyHallStyle(currentLang);
  socket.emit('join', { lang: currentLang, name, avatar: selectedAvatar, clientId });

  document.getElementById('entryOverlay').classList.add('hidden');
  document.getElementById('controls').style.display = 'flex';
});

document.getElementById('nameInput').value = localStorage.getItem('readerName') || '';
document.getElementById('langSelect').value = currentLang;
applyLanguageUI(currentLang);
applyHallStyle(currentLang);

document.getElementById('readBtn').addEventListener('click', () => {
  const t = getText();
  const book = document.getElementById('bookInput').value.trim();
  if (!book) return alert(t.needBook);
  socket.emit('startReading', { book });
  document.getElementById('readBtn').style.display = 'none';
  document.getElementById('stopBtn').style.display = 'inline-block';
});

document.getElementById('stopBtn').addEventListener('click', () => {
  socket.emit('stopReading');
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

const statusBox = document.getElementById('statusBox');
statusBox.style.cursor = 'pointer';
statusBox.addEventListener('click', () => {
  const t = getText();
  const existing = document.getElementById('switchModal');
  if (existing) existing.remove();

  const modal = document.createElement('div');
  modal.id = 'switchModal';
  modal.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,0.65);z-index:40;display:flex;align-items:center;justify-content:center;';

  const panel = document.createElement('div');
  panel.style.cssText = 'background:#4a3826;border:1px solid #8a6a44;border-radius:14px;padding:18px;width:85%;max-width:320px;max-height:80vh;overflow-y:auto;color:#f7ecd8;';
  panel.innerHTML = `<h3 style="margin:0 0 12px;color:#ffe0a8;font-size:16px;">${t.switchTitle}</h3>`;

  Object.entries(LANG_NAMES).forEach(([code, label]) => {
    const btn = document.createElement('button');
    btn.textContent = label;
    btn.style.cssText = 'display:block;width:100%;margin:6px 0;padding:10px;border-radius:8px;border:1px solid #8a6a44;background:#2e2216;color:#f7ecd8;font-size:15px;cursor:pointer;';

    if (code === currentLang) {
      btn.style.background = '#c98a3e';
      btn.style.color = '#1e1408';
      btn.style.fontWeight = '700';
    }

    btn.addEventListener('click', () => {
      modal.remove();
      if (code === currentLang) return;

      currentLang = code;
      localStorage.setItem('readerLang', currentLang);
      applyLanguageUI(currentLang);
      applyHallStyle(currentLang);

      const name = localStorage.getItem('readerName') || 'Guest';
      socket.emit('switchRoom', { lang: currentLang, name, avatar: selectedAvatar });
    });

    panel.appendChild(btn);
  });

  const closeBtn = document.createElement('button');
  closeBtn.textContent = '×';
  closeBtn.style.marginTop = '10px';
  closeBtn.style.width = '100%';
  closeBtn.style.padding = '8px';
  closeBtn.style.borderRadius = '8px';
  closeBtn.style.border = 'none';
  closeBtn.style.background = '#6b5338';
  closeBtn.style.color = '#f7ecd8';
  closeBtn.style.cursor = 'pointer';
  closeBtn.addEventListener('click', () => modal.remove());
  panel.appendChild(closeBtn);

  modal.appendChild(panel);
  modal.addEventListener('click', e => { if (e.target === modal) modal.remove(); });
  document.body.appendChild(modal);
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
