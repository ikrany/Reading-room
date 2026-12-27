const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const path = require('path');
const fs = require('fs');

const app = express();
const server = http.createServer(app);
const io = new Server(server);

app.use(express.static(path.join(__dirname, 'public')));

const LANGUAGES = [
  'en', 'zh', 'hi', 'es', 'ar', 'fr', 'bn', 'pt', 'id', 'ru',
  'ur', 'de', 'ja', 'vi', 'tr', 'ko', 'it', 'ms', 'th', 'nl',
  'pl', 'sv', 'no', 'da', 'fi', 'cs', 'he'
];

const OFFLINE_END_MS = 2 * 60 * 60 * 1000;

// ---------- 多语言黑名单 ----------
let Mohazab, createGuard;
try {
  const moh = require('mohazab');
  Mohazab = moh.Mohazab || moh.default || moh;
} catch (e) {
  console.warn('mohazab not installed, skipping');
}
try {
  const sg = require('slurguard');
  createGuard = sg.createGuard;
} catch (e) {
  console.warn('slurguard not installed, skipping');
}

// 中文专用词库（可选）：如果你把 Sensitive-lexicon 的 txt 放到项目根目录
let zhBadWords = [];
try {
  const txt = fs.readFileSync(path.join(__dirname, 'sensitive-lexicon.txt'), 'utf8');
  zhBadWords = txt.split('\n').map(w => w.trim()).filter(Boolean);
} catch (e) {
  console.warn('sensitive-lexicon.txt not found, skipping zh extra list');
}

// 按语言缓存过滤器，避免每次新建
const mohCache = new Map();
const sgCache = new Map();

function getMoh(lang) {
  if (!Mohazab) return null;
  if (!mohCache.has(lang)) {
    try {
      mohCache.set(lang, new Mohazab({ languages: [lang], minSeverity: 2 }));
    } catch (e) {
      mohCache.set(lang, null);
    }
  }
  return mohCache.get(lang);
}

function getSg(lang) {
  if (!createGuard) return null;
  if (!sgCache.has(lang)) {
    try {
      sgCache.set(lang, createGuard({ preset: 'standard', locale: lang, maxLength: 64 }));
    } catch (e) {
      sgCache.set(lang, null);
    }
  }
  return sgCache.get(lang);
}

function isBadBook(book, lang) {
  const text = (book || '').trim();
  if (!text) return false;

  // 1. 中文专用词库（仅 zh 房间）
  if (lang === 'zh' && zhBadWords.length) {
    const lower = text.toLowerCase();
    for (const w of zhBadWords) {
      if (lower.includes(w.toLowerCase())) return true;
    }
  }

  // 2. mohazab（按语言）
  const moh = getMoh(lang);
  if (moh) {
    try {
      const r = moh.check ? moh.check(text) : false;
      if (r === true) return true;
      if (r && r.matches && r.matches.length) return true;
    } catch (e) {}
  }

  // 3. slurguard 兜底
  const sg = getSg(lang);
  if (sg) {
    try {
      const v = sg.check(text);
      if (v && v.verdict === 'refuse') return true;
    } catch (e) {}
  }

  return false;
}
// ---------- 黑名单结束 ----------

const rooms = {};
LANGUAGES.forEach(lang => {
  rooms[lang] = {
    users: {},
    totalMinutes: 0,
    books: new Set(),
    seats: Array.from({ length: 24 }, (_, i) => ({ id: i, occupiedBy: null }))
  };
});

function roomSnapshot(lang) {
  const r = rooms[lang];
  return {
    users: Object.values(r.users).filter(u => !u.offline).map(u => ({
      id: u.clientId, name: u.name, avatar: u.avatar, book: u.book,
      startedAt: u.startedAt, minutes: u.minutes, seatId: u.seatId,
      x: u.x, z: u.z, state: u.state
    })),
    totalMinutes: r.totalMinutes,
    books: Array.from(r.books),
    seats: r.seats
  };
}

function settleReading(room, u, endTime) {
  if (!u || !u.startedAt) return;
  const mins = Math.max(1, Math.round((endTime - u.startedAt) / 60000));
  u.minutes = mins;
  u.startedAt = null;
  u.state = 'seated';
  room.totalMinutes += mins;
  u.totalMinutes = (u.totalMinutes || 0) + mins;
}

function getAdmins(lang) {
  const room = rooms[lang];
  const list = Object.values(room.users)
    .filter(u => (u.totalMinutes || 0) > 0)
    .sort((a, b) => (b.totalMinutes || 0) - (a.totalMinutes || 0));
  const limit = list.length >= 10 ? 10 : 3;
  return new Set(list.slice(0, limit).map(u => u.clientId));
}

io.on('connection', (socket) => {
  let currentLang = null;
  let currentClientId = null;

  function sendSelf() {
    if (!currentLang || !rooms[currentLang]) return;
    const snap = roomSnapshot(currentLang);
    snap.isAdmin = getAdmins(currentLang).has(currentClientId);
    socket.emit('room', snap);
  }

  function leaveCurrentRoom() {
    if (!currentLang) return;
    const oldRoom = rooms[currentLang];
    if (!oldRoom) return;
    const oldUser = oldRoom.users[currentClientId];
    if (oldUser) {
      if (oldUser._timer) clearTimeout(oldUser._timer);
      settleReading(oldRoom, oldUser, Date.now());
      if (oldUser.seatId !== null && oldRoom.seats[oldUser.seatId]) {
        oldRoom.seats[oldUser.seatId].occupiedBy = null;
      }
      delete oldRoom.users[currentClientId];
    }
    socket.leave(currentLang);
  }

  socket.on('join', ({ lang, name, avatar, clientId }) => {
    if (!rooms[lang]) return;
    currentLang = lang;
    currentClientId = clientId || socket.id;
    const room = rooms[lang];

    const existing = room.users[currentClientId];
    if (existing) {
      if (existing._timer) clearTimeout(existing._timer);
      existing._timer = null;
      existing.socketId = socket.id;
      existing.offline = false;
      existing.name = name || existing.name || 'Guest';
      existing.avatar = avatar || existing.avatar || 'reader1';
      if (existing.seatId !== null && room.seats[existing.seatId]?.occupiedBy !== currentClientId) {
        existing.seatId = null;
      }
      socket.join(lang);
      sendSelf();
      return;
    }

    let freeSeat = room.seats.find(s => !s.occupiedBy);
    let seatId = freeSeat ? freeSeat.id : null;
    if (freeSeat) freeSeat.occupiedBy = currentClientId;

    room.users[currentClientId] = {
      clientId: currentClientId, socketId: socket.id, name: name || 'Guest',
      avatar: avatar || 'reader1', book: '', startedAt: null, minutes: 0,
      totalMinutes: 0, seatId, x: 0, z: 4, state: 'seated', offline: false, _timer: null
    };
    socket.join(lang);
    sendSelf();
  });

  socket.on('switchRoom', ({ lang, name, avatar }) => {
    if (!rooms[lang]) return;
    if (lang === currentLang) return;
    leaveCurrentRoom();

    const room = rooms[lang];
    let freeSeat = room.seats.find(s => !s.occupiedBy);
    let seatId = freeSeat ? freeSeat.id : null;
    if (freeSeat) freeSeat.occupiedBy = currentClientId;

    room.users[currentClientId] = {
      clientId: currentClientId, socketId: socket.id, name: name || 'Guest',
      avatar: avatar || 'reader1', book: '', startedAt: null, minutes: 0,
      totalMinutes: 0, seatId, x: 0, z: 4, state: 'seated', offline: false, _timer: null
    };
    currentLang = lang;
    socket.join(lang);
    sendSelf();
  });

  socket.on('sit', ({ seatId }) => {
    if (!currentLang) return;
    const room = rooms[currentLang];
    const u = room.users[currentClientId];
    if (!u) return;
    if (u.seatId !== null && room.seats[u.seatId]) room.seats[u.seatId].occupiedBy = null;
    const seat = room.seats[seatId];
    if (!seat || (seat.occupiedBy && seat.occupiedBy !== currentClientId)) return;
    seat.occupiedBy = currentClientId;
    u.seatId = seatId;
    u.state = 'seated';
    sendSelf();
  });

  socket.on('startReading', ({ book }) => {
    if (!currentLang) return;
    const room = rooms[currentLang];
    const u = room.users[currentClientId];
    if (!u) return;

    const title = (book || '').trim();
    if (!title) return;

    if (isBadBook(title, currentLang)) {
      socket.emit('bookRejected');
      return;
    }

    u.book = title;
    u.startedAt = Date.now();
    u.minutes = 0;
    u.state = 'reading';
    room.books.add(title);
    sendSelf();
  });

  socket.on('stopReading', () => {
    if (!currentLang) return;
    const room = rooms[currentLang];
    const u = room.users[currentClientId];
    if (!u || !u.startedAt) return;
    settleReading(room, u, Date.now());
    sendSelf();
  });

  socket.on('rename', ({ name }) => {
    if (!currentLang) return;
    const u = rooms[currentLang].users[currentClientId];
    if (!u) return;
    u.name = (name || '').trim() || 'Guest';
    sendSelf();
  });

  socket.on('editBook', ({ oldBook, newBook }) => {
    if (!currentLang) return;
    const room = rooms[currentLang];
    if (!getAdmins(currentLang).has(currentClientId)) return;
    const next = (newBook || '').trim();
    if (!next) return;
    if (isBadBook(next, currentLang)) {
      socket.emit('bookRejected');
      return;
    }
    if (room.books.has(oldBook)) {
      room.books.delete(oldBook);
      room.books.add(next);
    }
    Object.values(room.users).forEach(u => {
      if (u.book === oldBook) u.book = next;
    });
    sendSelf();
  });

  socket.on('deleteBook', ({ book }) => {
    if (!currentLang) return;
    const room = rooms[currentLang];
    if (!getAdmins(currentLang).has(currentClientId)) return;
    room.books.delete(book);
    Object.values(room.users).forEach(u => {
      if (u.book === book) u.book = '';
    });
    sendSelf();
  });

  socket.on('disconnect', () => {
    if (!currentLang) return;
    const room = rooms[currentLang];
    const u = room.users[currentClientId];
    if (!u) return;

    u.socketId = null;
    u.offline = true;

    if (u._timer) clearTimeout(u._timer);
    u._timer = setTimeout(() => {
      const latest = room.users[currentClientId];
      if (latest && latest.offline) {
        if (latest.startedAt) {
          settleReading(room, latest, Date.now());
        }
      }
    }, OFFLINE_END_MS);
  });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => console.log('Reading room running on port ' + PORT));
