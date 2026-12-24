// Run from repository root with node --test tests/simulation.cjs
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const {flightStep,flightDirector,advancedInputs} = vm.runInNewContext(fs.readFileSync('flight.js','utf8')+';({flightStep,flightDirector,advancedInputs})');
const neutral={power:0,elevator:0,bank:0,rudder:0,brake:false};
const plane=()=>({y:180,vy:0,pitch:0,roll:0,gear:true,flaps:0});
test('zero speed always drops, even on assisted final',()=>{
  for(const hz of [30,90,144]){
    const p={...plane(),phase:'approach',approachAssist:true},c={v:0,h:0};
    for(let i=0;i<2*hz;i++)flightStep(p,c,neutral,1/hz,'jet');
    assert.ok(p.stalled && p.y<163 && p.vy< -17 && p.pitch<0);
    for(let i=0;i<7*hz;i++)flightStep(p,c,{...neutral,power:1},1/hz,'jet');
    assert.ok(!p.stalled && p.y>0 && p.vy> -4);
  }
});
test('all aircraft can rotate before the end of the main runway',()=>{
  for(const kind of ['jet','sr22','plane','a380','b773','dc10','crj700','atr42']){
    const p={...plane(),grounded:true,y:0},c={v:0,h:0};
    let x=-240;
    for(let i=0;i<1800&&p.y<1;i++){
      flightStep(p,c,{...neutral,power:1,elevator:c.v*1.94384>=(kind==='sr22'?60:90)?1:0},1/90,kind);
      if(p.y>0)p.grounded=false;
      x+=c.v/90;
    }
    assert.ok(x<280&&p.y>=1,kind);
  }
});
test('two clients exchange transforms and expire stale peers via simulated MQTT',()=>{
  const sockets=[];
  class Socket {
    constructor(){sockets.push(this);this.readyState=1;this.bufferedAmount=0;}
    send(bytes){
      if(bytes[0]===16)this.onmessage({data:Uint8Array.of(32,2,0,0).buffer});
      if(bytes[0]===130)this.onmessage({data:Uint8Array.of(144,3,0,1,0).buffer});
      if(bytes[0]===48)for(const s of sockets){
        for(const chunk of [bytes.slice(0,2),bytes.slice(2)])s.onmessage({data:chunk.buffer});
      }
    }
    close(){}
  }
  const shared=vm.runInNewContext(fs.readFileSync('traffic.js','utf8')+';sharedTraffic',
    {WebSocket:Socket,crypto,performance,TextEncoder,TextDecoder,setTimeout,clearTimeout});
  const make=()=>({position:{x:0,y:0,z:0},rotation:{x:0,y:0,z:0},dispose(){}});
  const a=shared('toronto',make),b=shared('toronto',make);
  for(const s of sockets)s.onopen();
  const node={position:{asArray:()=>[3333.124,555.555,1222.333]},rotation:{asArray:()=>[0,1,0]}};
  const t=performance.now();
  a.update(t,.1,'plane',node);b.update(t,.1,'car',node);
  assert.equal(a.status,'Online · 2 players');
  assert.equal([...b.peers.values()][0].node.position.y,555.555);
  a.update(t+5000,.1,'plane',node);
  assert.equal(a.peers.size,0);
  a.close();b.close();
});
test('local tabs work without the broker and stay separated by world',async()=>{
  const shared=vm.runInNewContext(fs.readFileSync('traffic.js','utf8')+';sharedTraffic',
    {BroadcastChannel,crypto,performance,TextEncoder,TextDecoder,setTimeout,clearTimeout});
  const make=()=>({dispose(){}});
  const a=shared('toronto',make),b=shared('toronto',make),c=shared('london',make);
  try{
    a.update(performance.now(),.1,'car',{position:{asArray:()=>[1,2,3]},rotation:{asArray:()=>[0,0,0]}});
    await new Promise(r=>setTimeout(r,100));
    assert.equal(b.peers.size,1);
    assert.equal(c.peers.size,0);
  }finally{a.close();b.close();c.close();}
});
test('chat reaches players in the same room only, is cleaned, and is rate limited',async()=>{
  const shared=vm.runInNewContext(fs.readFileSync('traffic.js','utf8')+';sharedTraffic',
    {BroadcastChannel,crypto,performance,TextEncoder,TextDecoder,setTimeout,clearTimeout});
  const make=()=>({dispose(){}});
  const a=shared('room-x',make),b=shared('room-x',make),c=shared('room-y',make);
  const got=[],other=[];b.onChat=m=>got.push(m);c.onChat=m=>other.push(m);
  try{
    assert.equal(a.chat('Ann','hi \u0007there'),true);
    assert.equal(a.chat('','empty name'),false);
    a.chat('Ann','too soon');
    await new Promise(r=>setTimeout(r,700));
    a.chat('Ann','x'.repeat(500));
    await new Promise(r=>setTimeout(r,100));
    assert.equal(got[0].text,'hi there');
    assert.equal(got.length,2);                 // the "too soon" line is dropped by the receiver's rate limit
    assert.equal(got[1].text.length,120);
    assert.equal(other.length,0);
  }finally{a.close();b.close();c.close();}
});
test('advanced flight captures all three targets across north and releases on manual input',()=>{
  const p={...plane(),gear:false},c={v:65,h:350*Math.PI/180};
  const d=Object.assign(flightDirector(p,c),{ap:true,at:true,speed:150,heading:20,altitude:1200});
  for(let i=0;i<4050;i++){
    const command=advancedInputs(d,p,c,neutral,1/90,'jet');
    if(!i)assert.ok(command.bank>0);
    flightStep(p,c,command,1/90,'jet');
  }
  assert.ok(Math.abs(c.h*180/Math.PI-380)<1);
  assert.ok(Math.abs(c.v*1.94384-150)<1);
  assert.ok(Math.abs(p.y*3.28084-1200)<5);
  advancedInputs(d,p,c,{...neutral,bank:1},.01,'jet');
  assert.ok(!d.ap && d.at);
  advancedInputs(d,p,c,{...neutral,power:-1},.01,'jet');
  assert.ok(!d.at);
  const held=d.throttle;
  advancedInputs(d,p,c,neutral,.01,'jet');
  assert.equal(d.throttle,held);
});
test('a stall cuts advanced servos and gravity still acts',()=>{
  const p={...plane(),stalled:true},c={v:0,h:0};
  const d=Object.assign(flightDirector(p,c),{ap:true,at:true});
  flightStep(p,c,advancedInputs(d,p,c,neutral,.01,'jet'),.01,'jet');
  assert.ok(!d.ap && !d.at && p.vy<0 && p.stalled);
});
