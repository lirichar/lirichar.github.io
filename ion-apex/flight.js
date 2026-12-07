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

}

// Round each design vertex with a circular arc tangent to both straights.
function roundedCircuit(vertices,radius) {
  const corners=vertices.map(([x,y,localRadius],i)=>{
    const [ax,ay]=vertices[(i+vertices.length-1)%vertices.length];
    const [bx,by]=vertices[(i+1)%vertices.length];
    const before=Math.hypot(x-ax,y-ay), after=Math.hypot(bx-x,by-y);
    const ux=(x-ax)/before, uy=(y-ay)/before, vx=(bx-x)/after, vy=(by-y)/after;
    const turn=Math.atan2(ux*vy-uy*vx,ux*vx+uy*vy);
    const ratio=Math.tan(Math.abs(turn)/2);
    const trim=Math.min((localRadius||radius)*ratio,before*.49,after*.49);
    const r=trim/ratio, side=Math.sign(turn), sx=x-ux*trim,sy=y-uy*trim;
    const cx=sx-uy*r*side,cy=sy+ux*r*side;
    return {sx,sy,ex:x+vx*trim,ey:y+vy*trim,cx,cy,r,turn,a:Math.atan2(sy-cy,sx-cx)};
  });
  const first=corners[0],last=corners.at(-1);
  const startX=(last.ex+first.sx)/2,startY=(last.ey+first.sy)/2;
  const path=new CoursePath(startX,startY);
  for(const c of corners)path.line(c.sx,c.sy).arc(c.cx,c.cy,c.r,c.a,c.turn);
  return path.line(startX,startY).points;
}

function twinTide() {
  return roundedCircuit([[570,0,154],[570,314,154],[175,314,154],[175,628,154],
    [760,628],[950,454],[1160,454],[1360,620],[1620,396],[1620,30],[1410,-184],
    [1090,-184],[878,-415],[640,-415],[438,-235],[170,-235],[-20,-438],[-305,-438],[-305,0]],122);
}

function tidalLoop() {
  const points=[];
  for(let i=0;i<=960;i++){
    const t=i/960*TAU+.72;
    const r=1+.155*Math.cos(5*t+.45)+.065*Math.sin(3*t-.45)+.025*Math.cos(8*t+.3);
    points.push({x:880*r*Math.cos(t),y:705*r*Math.sin(t)});
  }
  return points;
}

function prismRun() {
  return roundedCircuit([[120,-230],[360,35],[576,35],[790,-260],[1040,-260],[1260,10],
    [1500,-115],[1730,116],[1580,370],[1280,365],[1080,635],[825,635],[630,412],
    [394,500],[180,762],[-125,666],[-300,365],[-110,248],[-205,-90]],124);
}

function faultLine() {
  return roundedCircuit([[550,-140],[890,-430],[1340,-430],[1340,-160],[1070,-160],[850,64],
    [380,64],[380,314],[1060,314],[1270,120],[1530,120],[1530,570],[1180,765],[910,580],
    [620,820],[240,760],[60,530],[-260,530],[-260,220],[80,220],[80,-140]],112);
}

const COURSES = [
  {id:'twin-tide', name:'双潮折返', code:'Twin Tide', half:64, accent:'#79f4d7', hue:164, preview:640,
   description:'双 U 折返接错位短弯，出弯后马上换边。', build:twinTide},
  {id:'tidal-loop', name:'潮汐环线', code:'Tidal Loop', half:65, accent:'#90ceff', hue:211, preview:700,
   description:'五瓣连续弧线，交替切入内弯和外弧。', build:tidalLoop},
  {id:'prism-run', name:'棱镜蛇道', code:'Prism Run', half:58, accent:'#c7a4ff', hue:267, preview:520,
   description:'两列交错蛇弯，找准每次松开转向的时机。', build:prismRun},
  {id:'fault-line', name:'断层斜切', code:'Fault Line', half:54, accent:'#ffab83', hue:18, preview:650,
   description:'三层相邻回头弯串起斜切窄道，双键减速入弯。', build:faultLine}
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
