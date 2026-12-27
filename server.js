const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const path = require('path');

const app = express();
const server = http.createServer(app);
const io = new Server(server);

app.use(express.static(path.join(__dirname, 'public')));

const LANGUAGES = ['zh', 'en', 'ja', 'ko', 'fr', 'de', 'es', 'ru', 'ar'];

const rooms = {};
LANGUAGES.forEach(lang => {
  rooms[lang] = {
    users: {},
    totalMinutes: 0,
    books: new Set(),
    seats: Array.from({ length: 24 }, (_, i) => ({
      id: i,
      occupiedBy: null
    }))
  };
});

function roomSnapshot(lang) {
  const r = rooms[lang];
  return {
    users: Object.values(r.users).map(u => ({
      id: u.id,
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

io.on('connection', (socket) => {
  let currentLang = null;

  socket.on('join', ({ lang, name, avatar }) => {
    if (!rooms[lang]) return;
    currentLang = lang;
    const room = rooms[lang];
    let freeSeat = room.seats.find(s => !s.occupiedBy);
    let seatId = freeSeat ? freeSeat.id : null;
    if (freeSeat) freeSeat.occupiedBy = socket.id;

    room.users[socket.id] = {
      id: socket.id,
      name: name || '匿名读者',
      avatar: avatar || 'reader1',
      book: '',
      startedAt: null,
      minutes: 0,
      seatId,
      x: 0,
      z: 0,
      state: 'idle'
    };
    socket.join(lang);
    broadcast(lang);
  });

  socket.on('move', ({ x, z, state }) => {
    if (!currentLang) return;
    const u = rooms[currentLang].users[socket.id];
    if (!u) return;
    u.x = x;
    u.z = z;
    u.state = state || u.state;
    broadcast(currentLang);
  });

  socket.on('sit', ({ seatId }) => {
    if (!currentLang) return;
    const room = rooms[currentLang];
    const u = room.users[socket.id];
    if (!u) return;
    if (u.seatId !== null && room.seats[u.seatId]) {
      room.seats[u.seatId].occupiedBy = null;
    }
    const seat = room.seats[seatId];
    if (!seat || seat.occupiedBy) return;
    seat.occupiedBy = socket.id;
    u.seatId = seatId;
    u.state = 'seated';
    broadcast(currentLang);
  });

  socket.on('startReading', ({ book }) => {
    if (!currentLang) return;
    const room = rooms[currentLang];
    const u = room.users[socket.id];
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
    const u = room.users[socket.id];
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
    const u = rooms[currentLang].users[socket.id];
    if (!u) return;
    u.name = (name || '').trim() || '匿名读者';
    broadcast(currentLang);
  });

  socket.on('disconnect', () => {
    if (!currentLang) return;
    const room = rooms[currentLang];
    const u = room.users[socket.id];
    if (!u) return;
    if (u.startedAt) {
      const mins = Math.max(1, Math.round((Date.now() - u.startedAt) / 60000));
      room.totalMinutes += mins;
      if (u.book) room.books.add(u.book);
    }
    if (u.seatId !== null && room.seats[u.seatId]) {
      room.seats[u.seatId].occupiedBy = null;
    }
    delete room.users[socket.id];
    broadcast(currentLang);
  });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log('Reading room running on port ' + PORT);
});
