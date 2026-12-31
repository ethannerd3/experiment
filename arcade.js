// Original cabinet games. Each game uses a 640 by 400 playfield in logical pixels.
const cabinets=[
  ['NIGHT SHIFT','#38e9fc','A / D or drag to steer past traffic'],
  ['SKY THREAD','#ffd357','Hold Space or press the screen to climb through gates'],
  ['PULSE GRID','#ff65ab','Click the glowing targets before they fade'],
  ['ORBIT HAUL','#72ffaf','A / D or drag to catch crystals and avoid red mines'],
  ['PRISM BREAK','#b39aff','A / D or drag to return the ball and break all tiles'],
  ['FLIPIT','#79a8ff','Five-letter word game by Mike and Ike’s 1'],
  ['ENDLESS DOWNHILL','#f97316','Uploaded Ball Roll game'],
  ['NEON BREAKOUT','#22d3ee','Uploaded Neon Breaker game'],
  ['PURPLE CIRCLES','#c084fc','Uploaded Purple Circles game'],
  ['METRIC TOWER DEFENSE','#4ade80','Uploaded Tower Defence game'],
  ['NEW SKY','#60a5fa','Huge flight simulator · milottc.github.io/newsky'],
  ['HOLDOUT','#f43f5e','Top-down survival shooter · WASD to move, mouse to aim and shoot'],
  ['BLOCKY SNAKE','#4ade80','Arrow keys, WASD or swipe · eat apples, never bite yourself'],
  ['NEON PONG','#22d3ee','W / S, arrows or mouse · first to 7 beats the CPU'],
  ['MEMORY MATCH','#c084fc','Click two cards to find all eight pairs'],
  ['WHACK-A-BLOCK','#fb923c','Click the orange blocks, never the red ones · 30 seconds'],
  ['BLOCK STACK','#facc15','Click or press Space to drop · keep the tower balanced'],
  ["NEON TILE RUSH",'#ff517c','Babylon.js 3D survival · WASD move · Space jump · press 13 for 2× points'],
  ['PAINT CREW SWIRL','#ffb733','Pick colors and drag the paw brush through every drop to blend.'],
  ["DON'T PRESS 13: RUSH",'#35d2a4','Original Roblox rules browser port']
];

function cabinetSession(id){
  const [name,color,help]=cabinets[id];
  const externalGames={
    5:{src:'https://mikeandikes1.github.io/flipit/',title:'FlipIt arcade game'},
    6:{src:'ballroll.html',title:'Endless Downhill'},
    7:{src:'neonbreaker.html',title:'Neon Breakout'},
    8:{src:'purplecircles.html',title:'Purple Circle Game'},
    9:{src:'towerdefence.html',title:'Metric Tower Defense'},
    10:{src:'https://milottc.github.io/newsky/',title:'New Sky Flight Simulator'},
    11:{src:'holdout.html',title:'Holdout'},
    12:{src:'snake.html',title:'Blocky Snake'},
    13:{src:'pong.html',title:'Neon Pong'},
    14:{src:'memory.html',title:'Memory Match'},
    15:{src:'whack.html',title:'Whack-a-Block'},
    16:{src:'stack.html',title:'Block Stack'},
    17:{src:'neon-tile-rush.html',title:'Neon Tile Rush'},
    18:{src:'paint-crew.html',title:'Paint Crew Swirl'},
    19:{src:'dontpress13.html',title:"Don't Press 13: Rush"}
  };
  if(externalGames[id]){
    const panel=document.getElementById('cabinet'),screen=document.getElementById('gameScreen'),external=document.getElementById('externalCabinet'),again=document.getElementById('cabStart');
    panel.style.setProperty('--glow',color);
    document.getElementById('cabName').textContent=name;
    document.getElementById('cabHelp').textContent=help;
    screen.style.display='none';again.style.display='none';external.style.display='block';
    external.style.height=id===17?'min(78vh,720px)':id===10?'min(78vh,620px)':'min(68vh,520px)';
    external.title=externalGames[id].title;
    external.src=externalGames[id].src;
    const fallback=document.getElementById('externalFallback');
    fallback.style.display='block';
    fallback.href=externalGames[id].src;
    panel.showModal();return;
  }
  const panel=document.getElementById('cabinet'),screen=document.getElementById('gameScreen');
  screen.style.display='block';document.getElementById('externalCabinet').style.display='none';document.getElementById('cabStart').style.display='block';
  document.getElementById('externalFallback').style.display='none';
  const ctx=screen.getContext('2d'),key='arcade.best.'+id;
  let best=0,score=0,time=0,frame=0,last=0,started=false,over=false;
  let x=320,y=200,vy=0,vx=185,items=[],spawn=0,aim=null,press=false,keys={},lives=3;
  try{best=Number(localStorage.getItem(key))||0;}catch{}
  panel.style.setProperty('--glow',color);
  document.getElementById('cabName').textContent=name;
  document.getElementById('cabHelp').textContent=help;
  const again=document.getElementById('cabStart');
  const range=(v,a,b)=>Math.min(b,Math.max(a,v));
  const random=(a,b)=>a+Math.random()*(b-a);
  function start(){
    score=time=spawn=0;started=true;over=false;x=320;y=200;vy=0;aim=null;lives=3;items=[];
    if(id===4){
      y=275;vy=-215;vx=175;
      for(let r=0;r<4;r++)for(let i=0;i<9;i++)items.push({x:40+63*i,y:50+r*25,row:r});
    }
    last=performance.now();again.hidden=true;screen.focus();
  }
  function finish(){
    over=true;again.hidden=false;again.textContent='Play again';
    best=Math.max(best,score);
    try{localStorage.setItem(key,String(best));}catch{}
  }
  function pointer(e){
    const rect=screen.getBoundingClientRect();
    return [(e.clientX-rect.left)*640/rect.width,(e.clientY-rect.top)*400/rect.height];
  }
  screen.onpointerdown=e=>{
    if(!started||over)return;
    screen.setPointerCapture(e.pointerId);
    const [px,py]=pointer(e);
    press=true;aim=px;
    if(id===2){
      const n=items.findIndex(a=>Math.hypot(a.x-px,a.y-py)<28);
      if(n>=0){items.splice(n,1);score+=10;}
    }
  };
  screen.onpointermove=e=>{if(press||e.pointerType==='mouse')aim=pointer(e)[0];};
  screen.onlostpointercapture=()=>press=false;
  function keyboard(e){
    if(e.code==='Escape')return;
    e.preventDefault();
    keys[e.code]=e.type==='keydown';
    if(!e.repeat&&keys[e.code]&&(e.code==='Space'||e.code==='Enter')&&(!started||over))start();
    if(keys[e.code])aim=null;
  }
  const blur=()=>{keys={};press=false;};
  addEventListener('blur',blur);
  addEventListener('keydown',keyboard);
  addEventListener('keyup',keyboard);
  function update(dt){
    time+=dt;spawn-=dt;
    const steer=Number(!!(keys.KeyD||keys.ArrowRight))-Number(!!(keys.KeyA||keys.ArrowLeft));
    const edge=id===0?143:id===4?52:30;
    x=range(x+(aim===null?steer*420*dt:range(aim-x,-560*dt,560*dt)),edge,640-edge);
    if(id===1){
      vy=range(vy+dt*(keys.Space||keys.ArrowUp||press?-510:380),-220,220);
      y+=vy*dt;
      if(y<10||y>390)return finish();
    }
    if(id===4){
      // Keep the moving ball independent of the paddle.
      let bx=items.ball??320;
      bx+=vx*dt;y+=vy*dt;
      if(bx<9||bx>631){vx=-vx;bx=range(bx,9,631);}
      if(y<10){vy=Math.abs(vy);y=10;}
      if(vy>0&&y>353&&y<372&&Math.abs(bx-x)<58){
        vy=-Math.abs(vy);vx=range((bx-x)*5,-285,285);y=353;
      }
      if(y>408){
        if(--lives<=0)return finish();
        y=270;bx=320;vy=-215;vx=175;
      }
      items.ball=bx;
      const hit=items.findIndex(a=>Math.abs(bx-a.x)<37&&Math.abs(y-a.y)<18);
      if(hit>=0){items.splice(hit,1);vy*=-1;score+=25;if(!items.length)finish();}
      return;
    }
    if(spawn<=0){
      if(id===0)items.push({x:170+Math.floor(Math.random()*5)*75,y:-45});
      if(id===1)items.push({x:680,y:random(105,295)});
      if(id===2)items.push({x:random(40,600),y:random(50,360),ttl:1.65});
      if(id===3)items.push({x:random(36,604),y:-20,mine:Math.random()<.27});
      spawn=Math.max(.35,[.81,1.65,.92,.72][id]-time*.009);
    }
    for(let i=items.length-1;i>=0;i--){
      const a=items[i];
      if(id===0){
        a.y+=dt*Math.min(500,205+time*6);
        if(Math.abs(a.x-x)<36&&Math.abs(a.y-339)<60)return finish();
        if(a.y>438){items.splice(i,1);score+=10;}
      }else if(id===1){
        a.x-=dt*Math.min(295,158+time*3);
        if(Math.abs(a.x-120)<31&&Math.abs(a.y-y)>65)return finish();
        if(a.x<90&&!a.passed){score+=10;a.passed=true;}
        if(a.x< -20)items.splice(i,1);
      }else if(id===2){
        if((a.ttl-=dt)<0){items.splice(i,1);lives--;}
      }else{
        a.y+=dt*Math.min(370,160+time*4);
        if(Math.abs(a.y-352)<19&&Math.abs(a.x-x)<43){
          if(a.mine)lives--;else score+=10;
          items.splice(i,1);
        }else if(a.y>415){if(!a.mine)lives--;items.splice(i,1);}
      }
      if(lives<=0)return finish();
    }
  }
  function box(x,y,w,h,c){ctx.fillStyle=c;ctx.fillRect(x,y,w,h);}
  function disc(x,y,r,c){ctx.fillStyle=c;ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill();}
  function label(t,y,size,c){ctx.fillStyle=c;ctx.font='bold '+size+'px monospace';ctx.textAlign='center';ctx.fillText(t,320,y);}
  function vehicle(x,y,c){
    box(x-17,y-30,34,60,c);box(x-13,y-16,26,17,'#12203b');box(x-11,y+11,22,8,'#12203b');
    for(const side of [-1,1])box(x+side*11-4,y-28,8,5,'white');
  }
  function draw(){
    box(0,0,640,400,'#080d24');
    for(let i=0;i<85;i++)box(i*127%640,(i*53+time*18)%400,2,2,'#495486');
    if(id===0){
      box(120,0,400,400,'#1d2344');
      for(let i=0;i<=5;i++)for(let j=-1;j<10;j++)box(132+i*75,j*48+(time*260)%48,2,25,i%5?'#596292':color);
      vehicle(x,339,color);items.forEach(a=>vehicle(a.x,a.y,'#ff537e'));
    }else if(id===1){
      for(const a of items)for(const h of [a.y-76,a.y+76]){
        box(a.x-16,h-(h<a.y?400:0),32,400,'#544788');box(a.x-20,h-3,40,6,color);
      }
      ctx.fillStyle=color;ctx.beginPath();ctx.moveTo(135,y);ctx.lineTo(102,y-11);ctx.lineTo(110,y);ctx.lineTo(102,y+11);ctx.fill();
    }else if(id===2){
      items.forEach(a=>{disc(a.x,a.y,28,color);disc(a.x,a.y,24,'#321438');disc(a.x,a.y,13*a.ttl,color);});
    }else if(id===3){
      box(x-34,352,68,9,color);box(x-21,361,42,7,'#4499c2');
      items.forEach(a=>{disc(a.x,a.y,13,a.mine?'#ff365d':color);disc(a.x,a.y,5,a.mine?'#671035':'white');});
    }else{
      items.forEach(a=>box(a.x-29,a.y-9,58,18,[color,'#ec7cc1','#74e0f9','#ffca77'][a.row]));
      box(x-50,362,100,10,color);disc(items.ball??320,y,8,'white');
    }
    if(!started||over){
      box(0,0,640,400,'#080d24d9');label(over?(id===4&&!items.length?'BOARD CLEARED':'GAME OVER'):name,188,40,color);
      label(over?'SCORE  '+score:'READY PLAYER 01',228,18,'white');
    }
    document.getElementById('cabScore').textContent='SCORE '+score+'   BEST '+best+(id>=2?'   ♥ '+lives:'');
  }
  function tick(now){
    let dt=Math.min(.05,(now-last)/1000);last=now;
    while(started&&!over&&dt>0){update(Math.min(dt,.008));dt-=.008;}
    draw();frame=requestAnimationFrame(tick);
  }
  again.textContent='Start game';again.hidden=false;again.onclick=start;
  panel.onclose=()=>{
    cancelAnimationFrame(frame);
    removeEventListener('keydown',keyboard);removeEventListener('keyup',keyboard);removeEventListener('blur',blur);
    screen.onpointerdown=screen.onpointermove=screen.onlostpointercapture=again.onclick=panel.onclose=null;
  };
  panel.showModal();draw();frame=requestAnimationFrame(tick);
}
