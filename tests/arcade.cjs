const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');

test('each cabinet runs, scores or finishes, restarts and releases its keyboard controls',()=>{
  const listeners=new Map(),elements={},saved=new Map();
  const noop=()=>{};
  const ctx=new Proxy({},{get:()=>noop});
  const document={getElementById(id){
    return elements[id]??={style:{setProperty:noop},focus:noop,showModal:noop,getContext:()=>ctx,
      setPointerCapture:noop,getBoundingClientRect:()=>({left:0,top:0,width:640,height:400})};
  }};
  let tick;
  const run=vm.runInNewContext(fs.readFileSync('arcade.js','utf8')+';cabinetSession',{
    document,performance:{now:()=>0},requestAnimationFrame:fn=>{tick=fn;return 1;},
    cancelAnimationFrame:()=>tick=null,addEventListener:(key,fn)=>listeners.set(key,fn),
    removeEventListener:key=>listeners.delete(key),
    localStorage:{getItem:key=>saved.get(key),setItem:(key,value)=>saved.set(key,value)}
  });
  for(let i=0;i<5;i++){
    run(i);
    const {cabinet,cabStart,cabScore,gameScreen}=elements;
    cabStart.onclick();
    assert.equal(cabStart.hidden,true);
    gameScreen.onpointerdown({clientX:80,clientY:100,pointerId:1});
    gameScreen.onlostpointercapture();
    for(let j=1;j<=1200 && cabStart.hidden;j++)tick(j*50);
    assert.match(cabScore.textContent,/SCORE \d+ +BEST \d+/);
    assert.ok(!cabStart.hidden||!cabScore.textContent.startsWith('SCORE 0 '));
    if(!cabStart.hidden){
      assert.equal(saved.has('arcade.best.'+i),true);
      cabStart.onclick();
      assert.ok(cabStart.hidden);
    }
    cabinet.onclose();
    assert.equal(listeners.size,0);
    assert.equal(tick,null);
  }
});
