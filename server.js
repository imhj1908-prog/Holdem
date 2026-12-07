const http=require('http'),fs=require('fs'),path=require('path'),{WebSocketServer}=require('ws');
const PORT=process.env.PORT||3000,TTL=6*3600e3;
const page=fs.readFileSync(path.join(__dirname,'public','index.html'));
const DOCS=new Map(),ROOMS=new Map(),CL=new Set();
const OK=/^rooms(\/[\w.~:@+-]{1,64}){1,6}$/;
const parent=p=>p.slice(0,p.lastIndexOf('/'));
const srv=http.createServer((q,r)=>{if(q.url==='/healthz')return r.end('ok');
r.writeHead(200,{'content-type':'text/html; charset=utf-8','cache-control':'no-cache'});r.end(page)});
const wss=new WebSocketServer({server:srv,maxPayload:128*1024});
const list=p=>[...DOCS].filter(([k])=>parent(k)===p).map(([k,v])=>({id:k.slice(p.length+1),data:v}));
function push(c,s,sid){if(c.readyState!==1)return;
c.send(JSON.stringify(s.col?{sid,docs:list(s.path)}:{sid,exists:DOCS.has(s.path),id:s.path.split('/').pop(),data:DOCS.get(s.path)}))}
function touch(p){ROOMS.set(p.split('/')[1],Date.now());
for(const c of CL)for(const [sid,s] of c.subs)if(s.col?parent(p)===s.path:p===s.path)push(c,s,sid)}
wss.on('connection',c=>{c.subs=new Map();CL.add(c);c.on('close',()=>CL.delete(c));
c.on('message',raw=>{let m;try{m=JSON.parse(raw)}catch{return}
const rep=o=>c.readyState===1&&c.send(JSON.stringify(Object.assign({id:m.id},o)));
if(m.t==='ping')return;
if(typeof m.path!=='string'||!OK.test(m.path))return rep({err:'bad path'});
switch(m.t){
case'get':return rep({exists:DOCS.has(m.path),data:DOCS.get(m.path)});
case'list':return rep({docs:list(m.path)});
case'set':case'upd':{const d=m.data,cur=DOCS.get(m.path);
if(!d||typeof d!=='object'||Array.isArray(d)||JSON.stringify(d).length>65536)return rep({err:'bad data'});
if(m.t==='upd'&&!cur)return rep({err:'not found'});
if(!cur&&DOCS.size>=5000)return rep({err:'full'});
DOCS.set(m.path,m.t==='upd'?Object.assign({},cur,d):d);rep({});touch(m.path);return}
case'sub':if(c.subs.size<64){const s={path:m.path,col:!!m.col};c.subs.set(m.sid,s);push(c,s,m.sid)}return;
case'unsub':c.subs.delete(m.sid);return}})});
setInterval(()=>{const t=Date.now();for(const [code,ts] of ROOMS)if(t-ts>TTL){ROOMS.delete(code);
for(const k of [...DOCS.keys()])if(k.split('/')[1]===code)DOCS.delete(k)}},6e5).unref();
srv.listen(PORT,()=>console.log('http://localhost:'+PORT));
