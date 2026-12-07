'use strict';

const TAU = Math.PI * 2;
const clamp = (x, low, high) => Math.max(low, Math.min(high, x));
const wrapDistance = (s, length) => ((s % length) + length) % length;
const angleDelta = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b));
const mix = (a, b, t) => a + (b - a) * t;
const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

// All geometry, collision queries and lap timing use world space.
class CoursePath {
  constructor(x, y) { this.points = [{x, y}]; }

  line(x, y) {
    this.points.push({x, y});
    return this;
  }

  arc(cx, cy, radius, start, sweep) {
    const steps = Math.ceil(Math.abs(sweep) * radius / 7);
    for (let i = 1; i <= steps; i++) {
      const a = start + sweep * i / steps;
      this.line(cx + Math.cos(a) * radius, cy + Math.sin(a) * radius);
    }
    return this;
  }

  curve(bx, by, cx, cy, x, y) {
    const a = this.points.at(-1);
    const steps = Math.ceil((Math.hypot(bx-a.x, by-a.y) + Math.hypot(cx-bx, cy-by) + Math.hypot(x-cx, y-cy)) / 8);
    for (let i = 1; i <= steps; i++) {
      const t = i / steps, u = 1-t;
      this.line(u**3*a.x + 3*u*u*t*bx + 3*u*t*t*cx + t**3*x,
                u**3*a.y + 3*u*u*t*by + 3*u*t*t*cy + t**3*y);
    }
    return this;
  }
}

function twinTide() {
  return new CoursePath(590, 460)
    .line(1760, 460).arc(1760, 720, 260, -Math.PI/2, Math.PI)
    .line(880, 980).arc(880, 1220, 240, -Math.PI/2, -Math.PI)
    .line(2340, 1460).curve(2730,1460, 3000,1270, 3000,880)
    .line(3000,130).curve(3000,-270, 2750,-460, 2380,-460)
    .line(720,-460).curve(190,-460, -80,-220, -80,65)
    .curve(-80,325, 150,460, 425,460).line(590,460).points;
}

function tidalLoop() {
  const points = [];
  for (let i = 0; i <= 960; i++) {
    const t = i / 960 * TAU + Math.PI/2;
    const r = 1 + .11*Math.cos(3*t+.4) + .044*Math.sin(5*t);
    points.push({x:1850*r*Math.cos(t), y:1120*r*Math.sin(t)});
  }
  return points;
}

function prismRun() {
  return new CoursePath(0, 0)
    .line(700,0).curve(1000,0, 1060,-530, 1410,-530)
    .curve(1730,-530, 1770,80, 2150,80)
    .curve(2440,80, 2580,-270, 2850,-270)
    .curve(3290,-270, 3280,610, 2890,760)
    .line(1790,1183).curve(1380,1341, 1050,1200, 790,1040)
    .line(-90,498).curve(-400,307, -330,0, 0,0).points;
}

function faultLine() {
  return new CoursePath(0,0)
    .line(470,-470).curve(700,-700, 880,-720, 1100,-500)
    .line(1420,-180).curve(1620,20, 1770,30, 1970,-170)
    .line(2350,-550).curve(2590,-790, 2990,-460, 2750,-130)
    .line(1880,1066).curve(1600,1451, 1200,1360, 960,1120)
    .line(620,780).curve(430,590, 315,635, 160,790)
    .line(-100,1050).curve(-395,1345, -820,970, -550,595)
    .curve(-385,366, -160,160, 0,0).points;
}

const COURSES = [
  {id:'twin-tide', name:'双潮折返', code:'Twin Tide', half:91, accent:'#79f4d7', hue:164, preview:1450,
   description:'两处方向相反的 U 形弯。提前转动船头，用惯性带过弯心。', build:twinTide},
  {id:'tidal-loop', name:'潮汐环线', code:'Tidal Loop', half:112, accent:'#90ceff', hue:211, preview:1280,
   description:'宽阔的弧形长弯，适合练习让尾喷流斜指外墙。', build:tidalLoop},
  {id:'prism-run', name:'棱镜蛇道', code:'Prism Run', half:80, accent:'#c7a4ff', hue:267, preview:1040,
   description:'连续变向的 S 弯。松开转向，给飞船留一点横移空间。', build:prismRun},
  {id:'fault-line', name:'断层斜切', code:'Fault Line', half:66, accent:'#ffab83', hue:18, preview:690,
   description:'斜向窄道连着短弯。同时按住左右转向可减速入弯。', build:faultLine}
];

// Uniform arc-length samples keep wall normals stable through joins and hairpins.
function buildTrack(spec) {
  const raw = spec.build(), edges = [], cumulative = [0];
  let length = 0;
  for (let i = 1; i < raw.length; i++) {
    const size = distance(raw[i-1], raw[i]);
    if (size < .0001) continue;
    length += size;
    edges.push({a:raw[i-1], b:raw[i], size});
    cumulative.push(length);
  }
  const count = Math.ceil(length / 9), spacing = length/count, points = [];
  let edge = 0;
  for (let i = 0; i < count; i++) {
    const s = i * spacing;
    while (cumulative[edge+1] < s) edge++;
    const {a,b,size} = edges[edge], u = (s-cumulative[edge])/size;
    points.push({x:mix(a.x,b.x,u), y:mix(a.y,b.y,u)});
  }
  let minX=Infinity, minY=Infinity, maxX=-Infinity, maxY=-Infinity;
  for (let i=0; i<count; i++) {
    const p=points[i], prev=points[(i+count-1)%count], next=points[(i+1)%count];
    const span=distance(prev,next);
    p.tx=(next.x-prev.x)/span; p.ty=(next.y-prev.y)/span;
    minX=Math.min(minX,p.x); maxX=Math.max(maxX,p.x);
    minY=Math.min(minY,p.y); maxY=Math.max(maxY,p.y);
  }
  return {...spec, points, spacing, length, bounds:{minX,minY,maxX,maxY}};
}

function trackPoint(track, index, u) {
  const a=track.points[index], b=track.points[(index+1)%track.points.length];
  const tx=mix(a.tx,b.tx,u), ty=mix(a.ty,b.ty,u), norm=Math.hypot(tx,ty);
  return {x:mix(a.x,b.x,u),y:mix(a.y,b.y,u),tx:tx/norm,ty:ty/norm,
          index,s:(index+u)*track.spacing};
}

function atDistance(track,s) {
  const f=wrapDistance(s,track.length)/track.spacing, i=Math.floor(f);
  return trackPoint(track,i%track.points.length,f-i);
}

function locate(track,x,y,hint) {
  const points=track.points, count=points.length;
  let best=Infinity, bestIndex=hint, bestU=0;
  // Follow the current branch even where a return straight runs alongside it.
  for (let j=-5;j<=5;j++) {
    const i=(hint+j+count)%count, a=points[i], b=points[(i+1)%count];
    const dx=b.x-a.x, dy=b.y-a.y;
    const u=clamp(((x-a.x)*dx+(y-a.y)*dy)/(dx*dx+dy*dy),0,1);
    const d=(x-a.x-u*dx)**2+(y-a.y-u*dy)**2;
    if(d<best) {best=d;bestIndex=i;bestU=u;}
  }
  return trackPoint(track,bestIndex,bestU);
}

function nearestWall(track,ship,at) {
  const side=(ship.y-at.y)*at.tx-(ship.x-at.x)*at.ty;
  const sign=side>=0?1:-1;
  return {nx:at.ty*sign, ny:-at.tx*sign, gap:track.half-Math.abs(side), side:sign};
}

const FLIGHT = {step:1/120, cruise:235, max:620, accel:150, brakeSpeed:52, turn:3.2};
const HULL = [[13,0],[1,5.8],[-8.8,8],[-7.3,3],[-7.3,-3],[-8.8,-8],[1,-5.8]];
const NOZZLE = 7.3, JET_REACH = 76;
const JET_FAN = [-.64,-.30,0,.30,.64].map(a=>({cos:Math.cos(a),sin:Math.sin(a)}));

// Trace the exhaust cone against the local rail. The angle to its normal and
// the available standoff determine how much of the jet actually reaches it.
function exhaustAt(ship,wall) {
  const fx=Math.cos(ship.angle), fy=Math.sin(ship.angle);
  const origin={x:ship.x-fx*NOZZLE,y:ship.y-fy*NOZZLE};
  const gap=Math.max(0,wall.gap-NOZZLE*(fx*wall.nx+fy*wall.ny));
  let strongest=0, total=0;
  const rays=JET_FAN.map(({cos,sin})=>{
    const dx=-fx*cos+fy*sin, dy=-fy*cos-fx*sin;
    const incidence=-(dx*wall.nx+dy*wall.ny);
    const range=incidence>.002?gap/incidence:Infinity;
    const gain=Math.max(0,1-range/JET_REACH)*(.26+.74*Math.max(0,incidence));
    strongest=Math.max(strongest,gain);total+=gain;
    return {dx,dy,range,gain};
  });
  // Even the edge of the fan can drive a fast slide. More direct incidence
  // extends that gain continuously up to the full wall-thrust speed.
  const coupling=clamp(strongest*.44+total/rays.length*.70,0,1);
  const strength=-Math.expm1(-3.1*coupling)/-Math.expm1(-3.1);
  return {origin,rays,strength};
}

function hullContact(ship,wall) {
  // Average tied support vertices so a symmetric impact has zero torque.
  const c=Math.cos(ship.angle), s=Math.sin(ship.angle);
  let reach=-Infinity,rx=0,ry=0,hits=0;
  for(const [u,v] of HULL) {
    const x=c*u-s*v, y=s*u+c*v, d=-(x*wall.nx+y*wall.ny);
    if(d>reach+.002){reach=d;rx=x;ry=y;hits=1;}
    else if(Math.abs(d-reach)<=.002){rx+=x;ry+=y;hits++;}
  }
  return {depth:reach-wall.gap,rx:rx/hits,ry:ry/hits};
}

function createFlight(track) {
  const at=atDistance(track,0);
  const ship={x:at.x,y:at.y,vx:0,vy:0,angle:Math.atan2(at.ty,at.tx),turnRate:0,
    impactSpin:0, contactSide:0, slideSign:1, lastImpact:null,
    progress:0, elapsed:0, at, strength:0, braking:false};
  ship.wall=nearestWall(track,ship,at);
  return ship;
}

function advanceEngine(ship,steer,brake,dt) {
  ship.braking=brake;
  ship.turnRate=mix(ship.turnRate,steer*FLIGHT.turn,1-Math.exp(-dt*13));
  ship.angle+=(ship.turnRate+ship.impactSpin)*dt;
  ship.impactSpin*=Math.exp(-dt*9);
  const sample=exhaustAt(ship,ship.wall);
  ship.strength=brake?0:sample.strength;
  const {nx,ny}=ship.wall, {tx,ty}=ship.at;
  const yawFromJet=Math.cos(ship.angle)*ny-Math.sin(ship.angle)*nx;
  ship.angle+=yawFromJet*ship.strength*.32*dt;
  const fx=Math.cos(ship.angle), fy=Math.sin(ship.angle);
  const facingNormal=fx*nx+fy*ny;
  const speed=Math.hypot(ship.vx,ship.vy);
  const target=brake?FLIGHT.brakeSpeed:mix(FLIGHT.cruise,FLIGHT.max,ship.strength);
  const rate=brake?720:(target>=speed?FLIGHT.accel+820*ship.strength:75+.22*Math.max(0,speed-FLIGHT.cruise));
  if(ship.contactSide===ship.wall.side && facingNormal<0) {
    // Resolve engine acceleration in the rail's frame while the nose presses
    // on it. Separating velocity and steering remain live throughout contact.
    const facingTangent=fx*tx+fy*ty;
    const along=ship.vx*tx+ship.vy*ty;
    const steerTangent=steer*(-fy*tx+fx*ty);
    let desired=target*facingTangent;
    if(Math.abs(desired)<target*.10) {
      // Only for a nearly square, stalled push: let the craft creep towards
      // the pilot's turn or its incoming slide, even at perfect symmetry.
      const side=Math.abs(steerTangent)>.1?Math.sign(steerTangent):ship.slideSign;
      desired=side*target*.10;
    }
    const nextAlong=along+clamp(desired-along,-rate*dt,rate*dt);
    const nextNormal=ship.vx*nx+ship.vy*ny+facingNormal*FLIGHT.accel*dt;
    ship.vx=nextAlong*tx+nextNormal*nx;
    ship.vy=nextAlong*ty+nextNormal*ny;
  } else {
    const nextSpeed=speed+clamp(target-speed,-rate*dt,rate*dt);
    // The nose turns first. Tangential momentum persists longer during a wall glide.
    const course=speed>2?Math.atan2(ship.vy,ship.vx):ship.angle;
    const grip=brake?6.5:mix(3.35,2.65,ship.strength);
    const heading=course+angleDelta(ship.angle,course)*(1-Math.exp(-grip*dt));
    ship.vx=Math.cos(heading)*nextSpeed;
    ship.vy=Math.sin(heading)*nextSpeed;
  }
}

function advanceFlight(track,ship,steer,brake,dt) {
  ship.elapsed+=dt;
  advanceEngine(ship,steer,brake,dt);
  ship.x+=ship.vx*dt; ship.y+=ship.vy*dt;
  let at=locate(track,ship.x,ship.y,ship.at.index);
  let wall=nearestWall(track,ship,at);
  const contact=hullContact(ship,wall);
  const closing=Math.max(0,-ship.vx*wall.nx-ship.vy*wall.ny);
  const restingContact=ship.contactSide===wall.side && contact.depth>=-.12 && closing>0;
  if(contact.depth>=0 || restingContact) {
    const hitX=ship.x+contact.rx, hitY=ship.y+contact.ry;
    const correction=Math.max(0,contact.depth+.06);
    ship.x+=wall.nx*correction;
    ship.y+=wall.ny*correction;
    if(ship.contactSide!==wall.side) {
      // Small normal rebound and impact-dependent friction. The tangent
      // keeps its sign, so a glancing hit carries the craft along the rail.
      const along=ship.vx*at.tx+ship.vy*at.ty;
      ship.slideSign=Math.abs(along)>.1?Math.sign(along):1;
      const friction=Math.sign(along)*Math.min(Math.abs(along)*.18,closing*.10);
      const rebound=Math.min(26,closing*.16);
      const arm=contact.rx*wall.ny-contact.ry*wall.nx;
      const normalSpeed=ship.vx*wall.nx+ship.vy*wall.ny+arm*(ship.turnRate+ship.impactSpin);
      const impulse=Math.max(0,-normalSpeed)/(1+arm*arm/1300);
      ship.impactSpin=clamp(ship.impactSpin+arm*impulse/1300,-1.05,1.05);
      ship.vx+=rebound*wall.nx-friction*at.tx;
      ship.vy+=rebound*wall.ny-friction*at.ty;
      ship.contactSide=wall.side;
      ship.lastImpact={x:hitX,y:hitY,nx:wall.nx,ny:wall.ny,time:ship.elapsed,speed:closing};
    }
    ship.vx+=closing*wall.nx;ship.vy+=closing*wall.ny;
    at=locate(track,ship.x,ship.y,at.index);
    wall=nearestWall(track,ship,at);
  } else if(contact.depth < -3 || ship.contactSide!==wall.side) {
    ship.contactSide=0;
  }
  let ds=at.s-ship.at.s;
  if(ds>track.length/2) ds-=track.length;
  if(ds< -track.length/2) ds+=track.length;
  ship.progress+=ds;ship.at=at;ship.wall=wall;
}
