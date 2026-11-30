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
app.get('/health', (_req,res)=>res.json({ok:true,players:players.size,mcp:'/mcp'}));
app.post('/mcp', express.json(), (req,res) => {
 const msg=req.body||{},id=msg.id??null,method=msg.method,reply=result=>res.json({jsonrpc:'2.0',id,result});
 if(method==='initialize')return reply({protocolVersion:'2025-03-26',capabilities:{tools:{}},serverInfo:{name:'neon-strike-game-agent',version:'1.0.0'}});
 if(method==='notifications/initialized')return res.status(202).end();
 if(method==='ping')return reply({});
 if(method==='tools/list')return reply({tools:[
  {name:'get_game_status',description:'Get current online lobby status and player teams.',inputSchema:{type:'object',properties:{},additionalProperties:false}},
  {name:'set_ai_teammate',description:'Enable or disable the local AI teammate for a player currently in the game.',inputSchema:{type:'object',properties:{playerId:{type:'string'},enabled:{type:'boolean'}},required:['playerId','enabled'],additionalProperties:false}},
  {name:'set_ai_mode',description:'Set AI teammate behaviour: follow, defend, or attack.',inputSchema:{type:'object',properties:{playerId:{type:'string'},mode:{type:'string',enum:['follow','defend','attack']}},required:['playerId','mode'],additionalProperties:false}}
 ]});
 if(method==='tools/call'){
  const name=msg.params?.name,args=msg.params?.arguments||{};
  if(name==='get_game_status')return reply({content:[{type:'text',text:JSON.stringify({players:players.size,lobby:[...players.values()].map(({friendId,name,team})=>({friendId,name,team}))})}]});
  const target=byFriendId.get(String(args.playerId||'').toUpperCase());
  if(!target||!players.has(target))return reply({isError:true,content:[{type:'text',text:'Player is not online. Start an online session first.'}]});
  if(name==='set_ai_teammate'&&typeof args.enabled==='boolean'){io.to(target).emit('agentCommand',{enabled:args.enabled});return reply({content:[{type:'text',text:'AI teammate command sent to '+args.playerId}]});}
  if(name==='set_ai_mode'&&['follow','defend','attack'].includes(args.mode)){io.to(target).emit('agentCommand',{mode:args.mode});return reply({content:[{type:'text',text:'AI mode command sent: '+args.mode}]});}
  return reply({isError:true,content:[{type:'text',text:'Unknown tool or invalid arguments'}]});
 }
 return res.status(400).json({jsonrpc:'2.0',id,error:{code:-32601,message:'Method not found'}});
});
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
