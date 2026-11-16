'use strict';
// Party UI and name-tag browser check using an in-memory Peer transport.
// Real WebRTC coverage remains in online-browser-smoke.js.
// Runs with the system Chrome/Chromium and only Node.js built-ins.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const http = require('node:http');
const {spawn, spawnSync} = require('node:child_process');

const delay = ms => new Promise(resolve => setTimeout(resolve, ms));
async function eventually(fn, timeout=20000) {
  const start=Date.now();
  let lastError;
  while(Date.now()-start<timeout) {
    try {const result=await fn(); if(result) return result;}catch(e){lastError=e;}
    await delay(120);
  }
  throw new Error('Timed out waiting for browser: '+(lastError?.message||'condition false'));
}
const types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.png':'image/png','.ico':'image/x-icon'};
const server=http.createServer((req,res)=>{
  let name=decodeURIComponent(new URL(req.url,'http://127.0.0.1').pathname);
  if(name==='/')name='/index.html';
  const file=path.resolve(process.cwd(),'.'+name);
  if(!file.startsWith(process.cwd()+path.sep)) {
    res.writeHead(403);return res.end();
  }
  try {
    let body=fs.readFileSync(file);
    if(name==='/game.js')body=Buffer.from(body.toString().replace('window.rocketArena = {','window.__partyRoom=onlineRoom;window.__partyTags=()=>carNameTags;window.rocketArena = {'));
    res.writeHead(200,{'Content-Type':types[path.extname(file)]||'application/octet-stream'});
    res.end(body);
  } catch(e){res.writeHead(404);res.end('Not found');}
});
function chromeExecutable() {
  for(const name of [process.env.CHROME_BIN,'google-chrome','google-chrome-stable','chromium','chromium-browser']) {
    if(!name)continue;
    const p=spawnSync('which',[name],{encoding:'utf8'});
    if(p.status===0)return p.stdout.trim();
  }
  throw new Error('Chrome/Chromium is unavailable');
}
async function main() {
  const executable=chromeExecutable();
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  const url='http://127.0.0.1:'+server.address().port+'/';
  const profile=fs.mkdtempSync(path.join(os.tmpdir(),'rocket-ball-smoke-'));
  const chrome=spawn(executable,[
    '--headless=new','--no-sandbox','--disable-dev-shm-usage',
    '--enable-webgl','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader',
    '--disable-background-networking','--no-first-run',
    '--remote-debugging-port=0','--user-data-dir='+profile,'about:blank'
  ],{stdio:'ignore'});
  let socket;
  try {
    const port=await eventually(()=>{
      const p=path.join(profile,'DevToolsActivePort');
      if(!fs.existsSync(p))return null;
      const v=Number(fs.readFileSync(p,'utf8').split('\n')[0]);
      return Number.isInteger(v)?v:null;
    },40000);
    const targets=await eventually(async()=>{
      const response=await fetch('http://127.0.0.1:'+port+'/json/list');
      const json=await response.json();
      return json.find(x=>x.type==='page')||null;
    });
    socket=new WebSocket(targets.webSocketDebuggerUrl);
    await new Promise((resolve,reject)=>{
      socket.addEventListener('open',resolve,{once:true});
      socket.addEventListener('error',reject,{once:true});
    });
    let seq=0;
    const pending=new Map(),errors=[];
    socket.addEventListener('message',event=>{
      const msg=JSON.parse(event.data);
      if(msg.method==='Runtime.exceptionThrown')errors.push(msg.params.exceptionDetails?.exception?.description||msg.params.exceptionDetails?.text||'Script exception');
      if(msg.id&&pending.has(msg.id)){
        const p=pending.get(msg.id); pending.delete(msg.id);
        if(msg.error)p.reject(new Error(JSON.stringify(msg.error)));
        else p.resolve(msg.result);
      }
    });
    function call(method,params={}) {
      const id=++seq;
      return new Promise((resolve,reject)=>{
        pending.set(id,{resolve,reject});
        socket.send(JSON.stringify({id,method,params}));
      });
    }
    async function evalJS(expr,userGesture=false){
      const result=await call('Runtime.evaluate',{expression:expr,returnByValue:true,awaitPromise:true,userGesture});
      if(result.exceptionDetails)throw new Error(result.exceptionDetails.text+' '+JSON.stringify(result.exceptionDetails.exception));
      return result.result?.value;
    }
    await call('Page.enable');
    await call('Runtime.enable');
    await call('Page.navigate',{url});
    await eventually(()=>evalJS('!!window.rocketArena'),45000);
    await evalJS(`
      class Events { constructor(){this.handlers={};} on(name,fn){(this.handlers[name]??=[]).push(fn);return this;} emit(name,...args){for(const fn of this.handlers[name]||[])fn(...args);} }
      const peers=new Map();
      class Link extends Events {
        constructor(){super();this.open=false;}
        send(packet){if(this.open)queueMicrotask(()=>{if(this.other.open)this.other.emit('data',structuredClone(packet));});}
        close(){if(!this.open)return;this.open=this.other.open=false;this.emit('close');this.other.emit('close');}
      }
      class TestPeer extends Events {
        constructor(id){super();this.id=id;peers.set(id,this);setTimeout(()=>this.emit('open',id),0);}
        connect(id){const a=new Link(),b=new Link();a.other=b;b.other=a;setTimeout(()=>{peers.get(id).emit('connection',b);a.open=b.open=true;a.emit('open');b.emit('open');},0);return a;}
        destroy(){peers.delete(this.id);}
      }
      window.__partyRoom.Peer=TestPeer;
      window.partyMember=new RocketRooms.Room({Peer:TestPeer,onStart:s=>window.memberSession=s});
      document.getElementById('name').value='LEADER';
      document.getElementById('partyCreate').click();
    `,true);
    await eventually(()=>evalJS('window.__partyRoom.state==="waiting"'));
    await evalJS('partyMember.joinParty(window.__partyRoom.code,{name:"<FRIEND>"})');
    await eventually(()=>evalJS('!document.getElementById("partyStart").hidden'));
    assert.equal(await evalJS('window.rocketArena.state'),'menu');
    assert.deepEqual(await evalJS('Array.from(document.querySelectorAll("#partyMembers li"),n=>n.textContent)'),['LEADER · LEADER','<FRIEND> · MEMBER']);
    assert.equal(await evalJS('document.querySelector("#partyMembers friend")===null'),true);
    await evalJS('document.getElementById("partyStart").click()',true);
    await eventually(()=>evalJS('window.rocketArena.state==="play"&&!!window.memberSession'),20000);
    await eventually(()=>evalJS('window.__partyTags().filter(t=>t.visible).length===2'));
    assert.deepEqual(await evalJS('window.__partyTags().map(t=>t.userData.playerName)'),['LEADER','<FRIEND>']);
    assert.equal(await evalJS('window.__partyTags().every((t,i)=>Math.abs(t.position.y-window.rocketArena.cars[i].y-3.6)<.2)'),true);
    await evalJS('document.getElementById("onlineMatchLeave").click()');
    await eventually(()=>evalJS('window.rocketArena.state==="menu"&&window.__partyTags().every(t=>!t.visible)'));
    assert.equal(await evalJS('document.getElementById("partyMembers").hidden'),true);
    assert.deepEqual(errors,[]);
    console.log('PASS: party UI with in-memory peer transport, safe roster names, leader start, world-space car tags and leave cleanup');
  } finally {
    if(socket)socket.close();chrome.kill();
    await Promise.race([new Promise(resolve=>chrome.once('exit',resolve)),delay(1500)]);
    server.close();
    try{fs.rmSync(profile,{recursive:true,force:true,maxRetries:4,retryDelay:200});}catch(_){}
  }
}
main().then(()=>process.exit(0)).catch(err=>{console.error(err);process.exit(1);});
