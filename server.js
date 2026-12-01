const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const path = require('path');
const app = express();
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: '*' } });
const players = new Map();
const byFriendId = new Map();
app.use(express.static(path.join(__dirname, 'public')));
app.get('/health', (_req,res)=>res.json({ok:true,players:players.size}));
io.on('connection', socket => {
  socket.on('join', data => {
    if(!players.has(socket.id) && players.size>=10){socket.emit('matchFull',{message:'Матч 5 на 5 заполнен'});return;}
    const friendId = String(data?.friendId || '').toUpperCase().replace(/[^A-Z0-9-]/g,'').slice(0,16) || ('NS-'+Math.random().toString(36).slice(2,8).toUpperCase());
    const old = byFriendId.get(friendId);
    if (old && old !== socket.id) { players.delete(old); io.to(old).emit('sessionReplaced'); }
    const blueCount=[...players.values()].filter(p=>p.team==='BLUE').length; const redCount=[...players.values()].filter(p=>p.team==='RED').length; const team=blueCount<=redCount?'BLUE':'RED';
    const player = {id:socket.id,team,friendId,name:String(data?.name||'Player').trim().slice(0,20)||'Player',x:0,z:18,yaw:0};
    players.set(socket.id,player); byFriendId.set(friendId,socket.id);
    io.emit('players',[...players.values()]);
    socket.emit('identity',{friendId});
  });
  socket.on('searchPlayers', query => {
    const q=String(query||'').trim().toLowerCase();
    if(!q){socket.emit('searchResults',[]);return;}
    const found=[...players.values()].filter(p=>p.id!==socket.id && (p.name.toLowerCase().includes(q)||p.friendId.toLowerCase()===q||p.friendId.toLowerCase().includes(q))).slice(0,20).map(({friendId,name})=>({friendId,name}));
    socket.emit('searchResults',found);
  });
  socket.on('friendRequest', data => {
    const to=String(data?.to||'').toUpperCase(); const target=byFriendId.get(to); const from=players.get(socket.id);
    if(target&&from) io.to(target).emit('friendRequest',{friendId:from.friendId,name:from.name});
    else socket.emit('friendRequestStatus',{ok:false,message:'Игрок не в сети'});
  });
  socket.on('move', data => {
    const p=players.get(socket.id); if(!p||!data)return;
    p.x=Math.max(-78,Math.min(78,Number(data.x)||0));
    p.z=Math.max(-74,Math.min(74,Number(data.z)||0));
    p.yaw=Number(data.yaw)||0;
    socket.broadcast.emit('players',[...players.values()]);
  });
  socket.on('shoot', data => socket.broadcast.emit('opponentShot',{id:socket.id,weapon:String(data?.weapon||'')}));
  socket.on('disconnect',()=>{const p=players.get(socket.id);players.delete(socket.id);if(p&&byFriendId.get(p.friendId)===socket.id)byFriendId.delete(p.friendId);io.emit('players',[...players.values()]);io.emit('playerLeft',socket.id)});
});
const port=process.env.PORT||10000;
server.listen(port,'0.0.0.0',()=>console.log('NEON STRIKE server listening on '+port));
