// Public, non-authoritative traffic. MQTT 3.1.1 QoS 0 over WebSocket.
// Only transmit anonymous game transforms. Never load assets from a peer.
function sharedTraffic(room, makeModel) {
  const id=Array.from(crypto.getRandomValues(new Uint8Array(8)),b=>b.toString(16).padStart(2,'0')).join('');
  const topic='ethannerd3/experiment/v1/'+room;
  const local=typeof BroadcastChannel==='function'?new BroadcastChannel(topic):null;
  const peers=new Map(), enc=new TextEncoder(), dec=new TextDecoder();
  let sequence=0, chatSequence=0, last=-Infinity, socket, online=false, stopped=false, timer, retry=1500;
  function receive(raw){
    if(typeof raw!=='string'||raw.length>300)return;
    let msg;
    try{msg=JSON.parse(raw);}catch{return;}
    if(msg&&!Array.isArray(msg)&&msg.t==='c')return receiveChat(msg);
    if(!Array.isArray(msg)||msg.length!==9)return;
    const [key,n,type,...pose]=msg;
    if(typeof key!=='string'||!/^[a-f0-9]{16}$/.test(key)||key===id||
       !Number.isSafeInteger(n)||!['plane','heli','car','walk','boat','train'].includes(type)||
       pose.some(v=>!Number.isFinite(v)||Math.abs(v)>20000))return;
    let p=peers.get(key);
    if(!p){
      if(peers.size>=24)return;
      p={node:makeModel(type),type,n:-1};
      peers.set(key,p);
    }
    if(p.n>=n)return;
    if(p.type!==type){p.node.dispose();p.node=makeModel(type);p.type=type;p.pose=null;}
    p.snap=!p.pose||Math.hypot(...pose.slice(0,3).map((v,i)=>v-p.pose[i]))>120;
    p.pose=pose;p.n=n;p.time=performance.now();
  }
  // Chat: short plain-text lines. Everything is length-limited, stripped of control characters, ordered per sender and
  // rate-limited per sender; the page must render it as text only.
  const chatSeen=new Map();
  const clean=(t,max)=>String(t).replace(/[\u0000-\u001f\u007f\u200b-\u200f\u202a-\u202e]/g,'').trim().slice(0,max);
  function receiveChat(m){
    if(typeof m.k!=='string'||!/^[a-f0-9]{16}$/.test(m.k)||m.k===id||!Number.isSafeInteger(m.s)||
       typeof m.n!=='string'||typeof m.m!=='string')return;
    const name=clean(m.n,16),text=clean(m.m,120);
    if(!name||!text)return;
    const prev=chatSeen.get(m.k),now=performance.now();
    if(prev&&(m.s<=prev.s||now-prev.t<600))return;
    if(!prev&&chatSeen.size>=64)return;
    chatSeen.set(m.k,{s:m.s,t:now});
    api.onChat?.({key:m.k,name,text});
  }
  if(local)local.onmessage=e=>receive(e.data);
  function str(text){
    const data=enc.encode(text);
    return [data.length>>8,data.length&255,...data];
  }
  function send(op,body){
    let size=body.length;
    const header=[op];
    do{header.push((size&127)|(size>127?128:0));size>>=7;}while(size);
    socket.send(Uint8Array.from([...header,...body]));
  }
  function connect(){
    if(stopped)return;
    try{socket=new WebSocket('wss://broker.emqx.io:8084/mqtt','mqtt');}
    catch{return;}
    socket.binaryType='arraybuffer';
    timer=setTimeout(()=>socket.close(),12000);
    socket.onopen=()=>send(16,[...str('MQTT'),4,2,0,30,...str('bd'+id)]);
    socket.onclose=()=>{
      clearTimeout(timer);online=false;
      if(!stopped)timer=setTimeout(connect,retry);
      retry=Math.min(60000,retry*2);
    };
    let pending=new Uint8Array();
    socket.onmessage=e=>{
      if(e.data.byteLength>65536)return socket.close();
      const bytes=new Uint8Array(pending.length+e.data.byteLength);
      bytes.set(pending);bytes.set(new Uint8Array(e.data),pending.length);
      pending=bytes;
      while(pending.length>=2){
        let i=1,size=0,b;
        do{
          if(i===pending.length)return;
          b=pending[i++];size+=(b&127)*128**(i-2);
          if(i>3||size>1024)return socket.close();
        }while(b&128);
        if(pending.length<i+size)return;
        const op=pending[0],body=pending.subarray(i,i+size);
        pending=pending.subarray(i+size);
        if(op===32 && body[1]===0)send(130,[0,1,...str(topic),0]);
        if(op===144 && body[2]===0){clearTimeout(timer);online=true;retry=1500;}
        if(op===48 && online){
          const end=2+body[0]*256+body[1];
          if(dec.decode(body.subarray(2,end))===topic)receive(dec.decode(body.subarray(end)));
        }
      }
    };
  }
  connect();
  const api={
    peers,
    onChat:null,
    chat(name,text){
      name=clean(name,16);text=clean(text,120);
      if(!name||!text)return false;
      const raw=JSON.stringify({t:'c',k:id,s:++chatSequence,n:name,m:text});
      local?.postMessage(raw);
      if(online&&socket.readyState===1)send(48,[...str(topic),...enc.encode(raw)]);
      return true;
    },
    get status(){return (online?'Online':local?'Local':'Solo')+' · '+(1+peers.size)+' player'+(peers.size?'s':'');},
    update(now,dt,type,node){
      if(now-last>=125){
        last=now;
        const pose=[...node.position.asArray(),...node.rotation.asArray()].map(v=>+v.toFixed(3));
        const raw=JSON.stringify([id,++sequence,type,...pose]);
        local?.postMessage(raw);
        if(online&&socket.readyState===1&&socket.bufferedAmount<4096)send(48,[...str(topic),...enc.encode(raw)]);
      }
      for(const [key,p] of peers){
        if(now-p.time>4500){p.node.dispose();peers.delete(key);continue;}
        const k=p.snap?1:1-Math.exp(-12*dt);
        p.snap=false;
        for(const [i,axis] of ['x','y','z'].entries()){
          p.node.position[axis]+=(p.pose[i]-p.node.position[axis])*k;
          const a=p.pose[i+3]-p.node.rotation[axis];
          p.node.rotation[axis]+=Math.atan2(Math.sin(a),Math.cos(a))*k;
        }
      }
    },
    close(){
      stopped=true;clearTimeout(timer);socket?.close();local?.close();
      for(const p of peers.values())p.node.dispose();
      peers.clear();
    }
  };
  return api;
}
