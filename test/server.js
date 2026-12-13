const aedes=require('aedes')();const http=require('http');const ws=require('ws');const fs=require('fs');
const srv=http.createServer((q,r)=>{r.setHeader('content-type','text/html');r.end(fs.readFileSync(require('path').join(__dirname,'..','index.html')))});
const wss=new ws.WebSocketServer({server:srv,path:'/mqtt'});
wss.on('connection',s=>{const d=ws.createWebSocketStream(s);aedes.handle(d)});
srv.listen(8765,()=>console.log('up'));
