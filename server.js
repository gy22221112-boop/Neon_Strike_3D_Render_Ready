const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const path = require('path');
const app = express();
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: '*' } });
const players = new Map();
app.use(express.static(path.join(__dirname, 'public')));
app.get('/health', (_req,res)=>res.json({ok:true,players:players.size}));
io.on('connection', socket => {
  socket.on('join', data => {
    players.set(socket.id,{id:socket.id,name:String(data?.name||'Player').slice(0,20),x:0,z:18,yaw:0});
    io.emit('players',[...players.values()]);
  });
  socket.on('move', data => {
    const p=players.get(socket.id); if(!p||!data)return;
    p.x=Math.max(-25,Math.min(25,Number(data.x)||0));
    p.z=Math.max(-23,Math.min(23,Number(data.z)||0));
    p.yaw=Number(data.yaw)||0;
    socket.broadcast.emit('players',[...players.values()]);
  });
  socket.on('shoot', data => {
    socket.broadcast.emit('opponentShot',{id:socket.id,weapon:String(data?.weapon||'')});
  });
  socket.on('disconnect',()=>{players.delete(socket.id);io.emit('players',[...players.values()]);io.emit('playerLeft',socket.id)});
});
const port=process.env.PORT||10000;
server.listen(port,'0.0.0.0',()=>console.log('NEON STRIKE server listening on '+port));
