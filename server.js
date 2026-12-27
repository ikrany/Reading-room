const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const path = require('path');

const app = express();
const server = http.createServer(app);
const io = new Server(server);

app.use(express.static(path.join(__dirname, 'public')));

const LANGUAGES = ['en', 'zh', 'ja', 'ko', 'fr', 'de', 'es', 'ru', 'ar'];
const GRACE_MS = 10 * 60 * 1000;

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
    users: Object.values(r.users)
      .filter(u => !u.offline)
      .map(u => ({
        id: u.clientId,
        name: u.name,
        avatar: u.avatar,
        book: u.book,
        startedAt: u.startedAt,
        minutes: u.minutes,
        seatId: u.seatId,
        x: u.x,
        z: u.z,
        state: u.state
      })),
    totalMinutes: r.totalMinutes,
    books: Array.from(r.books),
    seats: r.seats
  };
}

function broadcast(lang) {
  io.to(lang).emit('room', roomSnapshot(lang));
}

function findUserBySocket(room, socketId) {
  return Object.values(room.users).find(u => u.socketId === socketId);
}

io.on('connection', (socket) => {
  let currentLang = null;
  let currentClientId = null;

  socket.on('join', ({ lang, name, avatar, clientId }) => {
    if (!rooms[lang]) return;
    currentLang = lang;
    currentClientId = clientId || socket.id;
    const room = rooms[lang];

    const existing = room.users[currentClientId];
    if (existing) {
      if (existing._timer) clearTimeout(existing._timer);
      existing.socketId = socket.id;
      existing.offline = false;
      existing.name = name || existing.name || 'Guest';
      existing.avatar = avatar || existing.avatar || 'reader1';
      if (existing.seatId !== null && room.seats[existing.seatId]?.occupiedBy !== currentClientId) {
        existing.seatId = null;
      }
      socket.join(lang);
      broadcast(lang);
      return;
    }

    let freeSeat = room.seats.find(s => !s.occupiedBy);
    let seatId = freeSeat ? freeSeat.id : null;
    if (freeSeat) freeSeat.occupiedBy = currentClientId;

    room.users[currentClientId] = {
      clientId: currentClientId,
      socketId: socket.id,
      name: name || 'Guest',
      avatar: avatar || 'reader1',
      book: '',
      startedAt: null,
      minutes: 0,
      seatId,
      x: 0,
      z: 4,
      state: 'seated',
      offline: false,
      _timer: null
    };
    socket.join(lang);
    broadcast(lang);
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
    broadcast(currentLang);
  });

  socket.on('startReading', ({ book }) => {
    if (!currentLang) return;
    const room = rooms[currentLang];
    const u = room.users[currentClientId];
    if (!u) return;
    u.book = (book || '').trim();
    u.startedAt = Date.now();
    u.minutes = 0;
    u.state = 'reading';
    if (u.book) room.books.add(u.book);
    broadcast(currentLang);
  });

  socket.on('stopReading', () => {
    if (!currentLang) return;
    const room = rooms[currentLang];
    const u = room.users[currentClientId];
    if (!u || !u.startedAt) return;
    const mins = Math.max(1, Math.round((Date.now() - u.startedAt) / 60000));
    u.minutes = mins;
    u.startedAt = null;
    u.state = 'seated';
    room.totalMinutes += mins;
    broadcast(currentLang);
  });

  socket.on('rename', ({ name }) => {
    if (!currentLang) return;
    const u = rooms[currentLang].users[currentClientId];
    if (!u) return;
    u.name = (name || '').trim() || 'Guest';
    broadcast(currentLang);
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
          const mins = Math.max(1, Math.round((Date.now() - latest.startedAt) / 60000));
          room.totalMinutes += mins;
        }
        if (latest.seatId !== null && room.seats[latest.seatId]) {
          room.seats[latest.seatId].occupiedBy = null;
        }
        delete room.users[currentClientId];
        broadcast(currentLang);
      }
    }, GRACE_MS);
  });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => console.log('Reading room running on port ' + PORT));
