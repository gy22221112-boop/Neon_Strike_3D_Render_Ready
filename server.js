const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const path = require('path');
const crypto = require('crypto');

const app = express();
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: '*' } });

const PUBLIC = 'PUBLIC';           // shared lobby: anyone who does not pick a room
const MAX_ROOM = 10;               // 5v5
const players = new Map();         // socket.id -> player
const byFriendId = new Map();      // friendId -> socket.id
const rooms = new Map();           // room code -> Set of socket.id (PUBLIC always exists)
rooms.set(PUBLIC, new Set());
// Friend requests sent to players who were offline. In memory: lost on restart.
const pending = new Map();         // target friendId -> [{ friendId, name }]
const MAX_PENDING_PER_PLAYER = 50;
const MAX_PENDING_TARGETS = 1000;

app.use(express.static(path.join(__dirname, 'public')));
app.get('/health', (_req, res) => res.json({ ok: true, players: players.size, rooms: rooms.size - 1 }));

function roomPlayers(code) {
  return [...(rooms.get(code) || [])].map(id => players.get(id)).filter(Boolean);
}
function broadcastRoom(code) {
  io.to(code).emit('players', roomPlayers(code));
}
function broadcastPresence() {
  io.emit('presence', [...byFriendId.keys()]);
}
function leaveRoom(socketId) {
  const p = players.get(socketId);
  if (!p) return;
  const set = rooms.get(p.room);
  if (set) {
    set.delete(socketId);
    if (set.size === 0 && p.room !== PUBLIC) rooms.delete(p.room);
    else broadcastRoom(p.room);
  }
}
function joinRoom(socket, code) {
  const p = players.get(socket.id);
  if (!p) return false;
  const set = rooms.get(code);
  if (!set) { socket.emit('roomError', { message: 'Комната не найдена' }); return false; }
  if (set.size >= MAX_ROOM && !set.has(socket.id)) { socket.emit('matchFull', { message: 'Комната заполнена (5 на 5)' }); return false; }
  if (p.room !== code) {
    leaveRoom(socket.id);
    socket.leave(p.room);
    p.room = code;
  }
  socket.join(code);
  set.add(socket.id);
  // Team is balanced inside the room: join the smaller side.
  const blue = roomPlayers(code).filter(x => x.team === 'BLUE').length;
  const red = roomPlayers(code).filter(x => x.team === 'RED').length;
  p.team = blue <= red ? 'BLUE' : 'RED';
  socket.emit('roomJoined', { code, private: code !== PUBLIC });
  broadcastRoom(code);
  return true;
}
function newRoomCode() {
  let code;
  do { code = crypto.randomBytes(3).toString('hex').toUpperCase(); } while (rooms.has(code));
  return code;
}

io.on('connection', socket => {
  socket.on('join', data => {
    const friendId = String(data?.friendId || '').toUpperCase().replace(/[^A-Z0-9-]/g, '').slice(0, 16)
      || ('NS-' + crypto.randomBytes(3).toString('hex').toUpperCase());
    const old = byFriendId.get(friendId);
    if (old && old !== socket.id) {
      if (players.has(old)) { leaveRoom(old); players.delete(old); }
      io.to(old).emit('sessionReplaced');
    }
    const player = {
      id: socket.id, team: 'BLUE', friendId, room: PUBLIC,
      name: String(data?.name || 'Player').trim().slice(0, 20) || 'Player',
      x: 0, z: 18, yaw: 0,
    };
    players.set(socket.id, player);
    byFriendId.set(friendId, socket.id);
    socket.emit('identity', { friendId });
    socket.emit('pendingRequests', pending.get(friendId) || []);
    const wanted = String(data?.room || '').toUpperCase();
    if (wanted && wanted !== PUBLIC && rooms.has(wanted)) joinRoom(socket, wanted);
    else joinRoom(socket, PUBLIC);
    broadcastPresence();
  });

  socket.on('createRoom', () => {
    const p = players.get(socket.id);
    if (!p) return;
    const code = newRoomCode();
    rooms.set(code, new Set());
    joinRoom(socket, code);
  });

  socket.on('joinRoom', data => {
    const code = String(data?.code || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
    if (!code) return;
    joinRoom(socket, code === PUBLIC ? PUBLIC : code);
  });

  socket.on('leaveRoom', () => joinRoom(socket, PUBLIC));

  // «В МАТЧ»: if the sender is in the shared lobby, first open a private room for them, then invite.
  socket.on('roomInvite', data => {
    const me = players.get(socket.id);
    const to = String(data?.to || '').toUpperCase();
    if (!me || !to) return;
    if (me.room === PUBLIC) {
      const code = newRoomCode();
      rooms.set(code, new Set());
      joinRoom(socket, code);
    }
    const target = byFriendId.get(to);
    if (!target) { socket.emit('friendRequestStatus', { ok: false, message: 'Друг не в сети' }); return; }
    io.to(target).emit('roomInvite', { code: me.room, friendId: me.friendId, name: me.name });
    socket.emit('friendRequestStatus', { ok: true, message: 'Приглашение отправлено. Ждём друга' });
  });

  // Friend accepted an invite: join their room and tell the inviter to start the match together.
  socket.on('acceptInvite', data => {
    const code = String(data?.code || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
    const from = String(data?.from || '').toUpperCase();
    if (!rooms.has(code)) { socket.emit('roomError', { message: 'Приглашение устарело: комната закрыта' }); return; }
    if (!joinRoom(socket, code)) return;
    const inviter = byFriendId.get(from);
    if (inviter) io.to(inviter).emit('roomAccepted', { code, friendId: players.get(socket.id)?.friendId, name: players.get(socket.id)?.name });
  });

  socket.on('searchPlayers', query => {
    const q = String(query || '').trim().toLowerCase();
    if (!q) { socket.emit('searchResults', []); return; }
    const found = [...players.values()]
      .filter(p => p.id !== socket.id && (p.name.toLowerCase().includes(q) || p.friendId.toLowerCase() === q || p.friendId.toLowerCase().includes(q)))
      .slice(0, 20)
      .map(({ friendId, name }) => ({ friendId, name }));
    socket.emit('searchResults', found);
  });

  socket.on('friendRequest', data => {
    const to = String(data?.to || '').toUpperCase();
    const from = players.get(socket.id);
    if (!from || !to) return;
    if (to === from.friendId) { socket.emit('friendRequestStatus', { ok: false, message: 'Нельзя добавить себя' }); return; }
    const target = byFriendId.get(to);
    if (target) {
      io.to(target).emit('friendRequest', { friendId: from.friendId, name: from.name });
      socket.emit('friendRequestStatus', { ok: true, message: 'Заявка отправлена' });
      return;
    }
    if (!pending.has(to) && pending.size >= MAX_PENDING_TARGETS) {
      socket.emit('friendRequestStatus', { ok: false, message: 'Сервер не принимает заявки, попробуй позже' });
      return;
    }
    const list = pending.get(to) || [];
    if (!list.some(r => r.friendId === from.friendId) && list.length < MAX_PENDING_PER_PLAYER) {
      list.push({ friendId: from.friendId, name: from.name });
      pending.set(to, list);
    }
    socket.emit('friendRequestStatus', { ok: true, message: 'Игрок не в сети: заявка появится при его входе' });
  });

  socket.on('friendAccept', data => {
    const me = players.get(socket.id);
    const to = String(data?.to || '').toUpperCase();
    if (!me || !to) return;
    removePending(me.friendId, to);
    const requester = byFriendId.get(to);
    if (requester) io.to(requester).emit('friendAccepted', { friendId: me.friendId, name: me.name });
  });

  socket.on('friendDecline', data => {
    const me = players.get(socket.id);
    const to = String(data?.to || '').toUpperCase();
    if (me && to) removePending(me.friendId, to);
  });

  socket.on('move', data => {
    const p = players.get(socket.id);
    if (!p || !data) return;
    p.x = Math.max(-78, Math.min(78, Number(data.x) || 0));
    p.z = Math.max(-74, Math.min(74, Number(data.z) || 0));
    p.yaw = Number(data.yaw) || 0;
    socket.to(p.room).emit('players', roomPlayers(p.room));
  });

  socket.on('shoot', data => {
    const p = players.get(socket.id);
    if (p) socket.to(p.room).emit('opponentShot', { id: socket.id, weapon: String(data?.weapon || '') });
  });

  socket.on('disconnect', () => {
    const p = players.get(socket.id);
    if (!p) return;
    leaveRoom(socket.id);
    players.delete(socket.id);
    if (byFriendId.get(p.friendId) === socket.id) byFriendId.delete(p.friendId);
    io.emit('playerLeft', socket.id);
    broadcastPresence();
  });
});

function removePending(target, fromFriendId) {
  const list = pending.get(target);
  if (!list) return;
  const rest = list.filter(r => r.friendId !== fromFriendId);
  if (rest.length) pending.set(target, rest); else pending.delete(target);
}

const port = process.env.PORT || 10000;
server.listen(port, '0.0.0.0', () => console.log('NEON STRIKE server listening on ' + port));
