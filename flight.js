// SI units internally. Short-field arcade tuning for the 560 m city runway.
function flightStep(p, car, input, dt, kind) {
  const {power, elevator, bank, rudder, brake} = input;
  const light = kind === 'sr22';
  const clean = light ? 26 : ['atr42','plane','crj700'].includes(kind) ? 33 : 40;
  const g = 9.81;
  if(power || elevator || p.spoil || !p.gear || p.grounded || car.v<clean) p.approachAssist=false;
  const approachHold = p.approachAssist;
  const accel = approachHold ? (55-car.v)*0.6 : power*(light ? 7 : 10) - airResistance(p,car.v)
    - (p.grounded ? (brake ? 28 : 0.45) : g*Math.sin(p.pitch));
  car.v = Math.max(0, Math.min(light ? 92 : 175, car.v + accel*dt));
  const v = car.v;
  const authority = Math.min(1,v/clean);
  p.roll += ((p.grounded ? 0 : bank*0.98*authority)-p.roll)*3*dt;
  const bankFactor = Math.cos(p.roll);
  p.stallSpeed = clean*(1-0.09*p.flaps)/Math.sqrt(bankFactor);
  const ratio = v/p.stallSpeed;
  const turn = p.grounded
    ? Math.max(-1,Math.min(1,bank+rudder))*Math.min(v/6,1)*1.12/(1+v*0.038)
    : (g*Math.tan(p.roll)/Math.max(v,10)+rudder*0.22)*authority;
  car.h += turn*dt;

  const deficit = Math.max(0,1-ratio);
  const target = p.grounded ? Math.max(0,elevator)*0.16 :
    elevator*0.43*authority**2 - 0.55*Math.min(1,deficit*3);
  p.pitch += (target-p.pitch)*2.3*dt;
  // Limit trim and pitch response by available lift. No airspeed means
  // no lift, even on approach. Banking and spoilers reduce vertical support.
  const capacity = ratio**2*(p.spoil ? 0.32 : 1);
  const trim = approachHold ? -0.052 : -0.012;
  const desired = v*Math.sin(p.pitch+trim);
  const lift = Math.max(0,Math.min(g*capacity, g+(desired-p.vy)*1.65));
  p.stalled = !p.grounded && capacity<1;
  if (p.grounded && (ratio<1.08 || p.pitch<0.05 || capacity<=1)) return;
  p.vy += (lift-g-0.003*p.vy*Math.abs(p.vy))*dt;
  p.y += p.vy*dt;
}

// Fixed-wing autopilot. Targets are in display units and outputs feed the
// normal flight model, so neither servo can bypass gravity or a stall.
function flightDirector(p,car){
  const approach=p.approachAssist;
  return {
    ap:false,at:false,trim:approach?-0.12:0,
    throttle:p.grounded?0:approach?0.88:0.29,
    heading:(Math.round(car.h*180/Math.PI)%360+360)%360,
    altitude:p.grounded?1500:Math.round(p.y*3.28084),
    speed:p.grounded?115:Math.round(car.v*1.94384)
  };
}

function advancedInputs(d,p,car,input,dt,kind){
  const limit=(v,min,max)=>Math.max(min,Math.min(max,v));
  const light=kind==='sr22';
  if(p.grounded || p.stalled || input.bank || input.elevator || input.rudder || input.trim)d.ap=false;
  if(input.power || input.brake || p.grounded || p.stalled)d.at=false;
  d.trim=limit(d.trim+(input.trim||0)*dt*0.14,-0.35,0.35);
  let bank=input.bank;
  let elevator=limit(input.elevator+(p.grounded?0:d.trim),-1,1);
  if(d.ap){
    const delta=d.heading*Math.PI/180-car.h;
    bank=limit(Math.atan2(Math.sin(delta),Math.cos(delta))*1.8,-0.45,0.45);
    // Capture the selected altitude gradually. Avoid pitching up at low speed.
    const margin=car.v-(p.stallSpeed||40)*1.1;
    const vs=limit((d.altitude/3.28084-p.y)*0.28,-9,limit(margin*0.65,0,9));
    elevator=limit((Math.asin(limit(vs/Math.max(1,car.v),-0.4,0.4))+0.012)/0.43,-0.65,0.65);
  }
  if(d.at){
    const v=car.v;
    const drag=airResistance(p,v);
    const requested=(drag+9.81*Math.sin(p.pitch)+(d.speed/1.94384-v)*0.65)/(light?7:10);
    d.throttle+=limit(requested-d.throttle,-dt*0.65,dt*0.65);
  }else d.throttle+=input.power*dt*0.55;
  d.throttle=limit(d.throttle,0,1);
  return {...input,bank,elevator,power:d.throttle};
}

function airResistance(p,v){
  const coefficient=0.00048+p.flaps*0.00065+(p.gear?0.001:0)+(p.spoil?0.005:0);
  return coefficient*v*v+0.012*v;
}
