'use strict';

const TILE = 384;
function canvasOf(w,h) {
  const canvas=document.createElement('canvas');
  canvas.width=w;canvas.height=h;
  return canvas;
}
function polygon(ctx,points,fill) {
  ctx.beginPath();ctx.moveTo(points[0][0],points[0][1]);
  for(let i=1;i<points.length;i++) ctx.lineTo(points[i][0],points[i][1]);
  ctx.closePath();ctx.fillStyle=fill;ctx.fill();
}
function terrain(x,y) {
  return .75*Math.sin(x*.0032+.8*Math.sin(y*.0037)) +
         .67*Math.cos(y*.0038-x*.0017) + .29*Math.sin(x*.0061+y*.0044);
}
function drawContours(ctx,x0,y0) {
  const grid=32, terrainLines=new Path2D();
  for(let y=y0;y<y0+TILE;y+=grid) for(let x=x0;x<x0+TILE;x+=grid) {
    const v=[terrain(x,y),terrain(x+grid,y),terrain(x+grid,y+grid),terrain(x,y+grid)];
    const lo=Math.ceil(Math.min(...v)/.145), hi=Math.floor(Math.max(...v)/.145);
    for(let k=lo;k<=hi;k++) {
      const z=k*.145, pts=[];
      if((v[0]<z)!==(v[1]<z)) pts.push([x+grid*(z-v[0])/(v[1]-v[0]),y]);
      if((v[1]<z)!==(v[2]<z)) pts.push([x+grid,y+grid*(z-v[1])/(v[2]-v[1])]);
      if((v[3]<z)!==(v[2]<z)) pts.push([x+grid*(z-v[3])/(v[2]-v[3]),y+grid]);
      if((v[0]<z)!==(v[3]<z)) pts.push([x,y+grid*(z-v[0])/(v[3]-v[0])]);
      for(let i=1;i<pts.length;i+=2) {
        terrainLines.moveTo(...pts[i-1]);terrainLines.lineTo(...pts[i]);
      }
    }
  }
  ctx.lineWidth=1;ctx.strokeStyle='rgba(143,196,195,.13)';ctx.stroke(terrainLines);
}
function mapOutline(track) {
  if(track.outline) return track.outline;
  const p=new Path2D();
  p.moveTo(track.points[0].x,track.points[0].y);
  for(let i=1;i<track.points.length;i++) p.lineTo(track.points[i].x,track.points[i].y);
  p.closePath();track.outline=p;
  return p;
}

function drawCourseMap(canvas,track,ship=null,rival=null) {
  const rect=canvas.getBoundingClientRect();
  if(!rect.width || !rect.height) return;
  const dpr=Math.min(devicePixelRatio,2);
  const w=Math.round(rect.width*dpr),h=Math.round(rect.height*dpr);
  if(canvas.width!==w || canvas.height!==h){canvas.width=w;canvas.height=h;}
  const g=canvas.getContext('2d');
  g.setTransform(dpr,0,0,dpr,0,0);g.clearRect(0,0,rect.width,rect.height);
  const b=track.bounds;
  const scale=Math.min((rect.width-12)/(b.maxX-b.minX),(rect.height-10)/(b.maxY-b.minY));
  if(scale<=0) return;
  g.translate(rect.width/2,rect.height/2);g.scale(scale,scale);
  g.translate(-(b.minX+b.maxX)/2,-(b.minY+b.maxY)/2);
  g.lineWidth=(ship?1.8:1.6)/scale;g.lineJoin='round';g.strokeStyle=track.accent;
  g.globalAlpha=ship ? .68 : .88;g.stroke(mapOutline(track));g.globalAlpha=1;
  const start=track.points[0];
  g.beginPath();g.arc(start.x,start.y,(ship?1.8:2.1)/scale,0,TAU);
  g.fillStyle=ship?'#91a6ae':'#fff2cb';g.fill();
  if(rival) {
    g.beginPath();g.arc(rival.x,rival.y,5.5/scale,0,TAU);
    g.strokeStyle='#e5b2ff';g.lineWidth=1.8/scale;g.stroke();
  }
  if(ship) {
    g.beginPath();g.arc(ship.x,ship.y,4.2/scale,0,TAU);g.fillStyle='#fff0ae';g.fill();
    g.strokeStyle='#18292f';g.lineWidth=1.4/scale;g.stroke();
  }
}

// Old lines are inked into fixed world tiles once. Only the bright leading
// section needs a point list; revisiting a sector still shows every old pass.
class Wake {
  constructor(){this.tiles=new Map();this.recent=[];this.travel=0;}
  add(x,y) {
    const last=this.recent.at(-1);
    if(!last){this.recent.push({x,y,d:0});return;}
    const span=Math.hypot(x-last.x,y-last.y);
    if(span<5) return;
    this.travel+=span;
    const pad=3;
    for(let j=Math.floor((Math.min(y,last.y)-pad)/TILE);j<=Math.floor((Math.max(y,last.y)+pad)/TILE);j++)
      for(let i=Math.floor((Math.min(x,last.x)-pad)/TILE);i<=Math.floor((Math.max(x,last.x)+pad)/TILE);i++){
        const key=i+','+j;
        let tile=this.tiles.get(key);
        if(!tile){
          tile=canvasOf(TILE,TILE);this.tiles.set(key,tile);
          const g=tile.getContext('2d');
          g.translate(-i*TILE,-j*TILE);g.strokeStyle='#72d8e0';g.lineWidth=1.65;g.lineCap='round';
        }
        const g=tile.getContext('2d');
        g.beginPath();g.moveTo(last.x,last.y);g.lineTo(x,y);g.stroke();
      }
    this.recent.push({x,y,d:this.travel});
    while(this.recent.length>2 && this.recent[1].d<this.travel-860) this.recent.shift();
  }

  drawFresh(ctx,ship){
    if(!this.recent.length) return;
    ctx.save();ctx.lineJoin='round';ctx.lineCap='round';
    // Fade by travelled distance along the curve, including around a U-turn.
    const strength=d=>clamp(1-(this.travel-d)/860,0,1);
    const ink=d=>'rgba(178,245,255,'+strength(d)**1.6+')';
    for(let i=0;i<this.recent.length;){
      const p=this.recent[i];let end=i+1;
      while(end<this.recent.length && this.recent[end].d-p.d<54)end++;
      const q=this.recent[end]||ship;
      const blend=ctx.createLinearGradient(p.x,p.y,q.x,q.y);
      blend.addColorStop(0,ink(p.d));blend.addColorStop(1,ink(q.d??this.travel));
      ctx.beginPath();ctx.moveTo(p.x,p.y);
      for(let j=i+1;j<end;j++)ctx.lineTo(this.recent[j].x,this.recent[j].y);
      ctx.lineTo(q.x,q.y);ctx.strokeStyle=blend;ctx.lineWidth=1.2+strength(p.d)*1.3;ctx.stroke();
      i=end;
    }
    ctx.restore();
  }
}

class RaceScene {
  constructor(canvas) {
    this.canvas=canvas;this.ctx=canvas.getContext('2d',{alpha:false});this.tiles=new Map();
    this.lead={x:0,y:0};this.zoom=1;this.resize();
  }
  resize(){
    const rect=this.canvas.getBoundingClientRect(),dpr=Math.min(devicePixelRatio,2);
    this.w=rect.width;this.h=rect.height;this.dpr=dpr;
    this.canvas.width=Math.max(1,Math.round(rect.width*dpr));this.canvas.height=Math.max(1,Math.round(rect.height*dpr));
  }
  setTrack(track){
    this.track=track;this.tiles.clear();this.resetCamera();
  }
  resetCamera(){this.lead={x:0,y:0};this.zoom=1;}

  groundTile(i,j) {
    const key=i+','+j, cached=this.tiles.get(key);
    if(cached) {this.tiles.delete(key);this.tiles.set(key,cached);return cached;}
    const track=this.track, tile=canvasOf(TILE,TILE), ctx=tile.getContext('2d',{alpha:false});
    const x0=i*TILE,y0=j*TILE;
    ctx.translate(-x0,-y0);
    const base=ctx.createLinearGradient(track.bounds.minX,track.bounds.minY,track.bounds.maxX,track.bounds.maxY);
    base.addColorStop(0,'#122534');base.addColorStop(.48,'hsl('+track.hue+' 38% 13%)');base.addColorStop(1,'#182533');
    ctx.fillStyle=base;ctx.fillRect(x0,y0,TILE,TILE);
    drawContours(ctx,x0,y0);
    // Sparse survey marks give the scrolling camera a fixed scale.
    for(let x=x0;x<x0+TILE;x+=48)for(let y=y0;y<y0+TILE;y+=48){
      ctx.fillStyle='rgba(167,199,201,.22)';ctx.fillRect(x+11,y+17,1.25,1.25);
      if(x%192===0 && y%192===0){
        ctx.fillRect(x+7,y+17,9,1);ctx.fillRect(x+11,y+13,1,9);
      }
    }

    const road=mapOutline(track),width=track.half*2;
    ctx.lineJoin='round';
    const roadFill=ctx.createLinearGradient(track.bounds.minX,track.bounds.maxY,track.bounds.maxX,track.bounds.minY);
    roadFill.addColorStop(0,'#10202a');roadFill.addColorStop(.6,'#0a1a23');roadFill.addColorStop(1,'#12222c');
    for(const [extra,paint] of [[46,'rgba(0,5,12,.30)'],[31,'#293e48'],[29,'#132630'],
      [15,'hsl('+track.hue+' 32% 32%)'],[12,'#172b34'],[6,'hsl('+track.hue+' 47% 44%)'],
      [3,track.accent],[0,roadFill]]){
      ctx.lineWidth=width+extra;ctx.strokeStyle=paint;ctx.stroke(road);
    }
    // Outside kerb paint identifies the loaded side of a tight corner.
    const margin=track.half+34;
    for(let k=0;k<track.points.length;k+=3){
      const p=track.points[k];
      if(p.x<x0-margin || p.x>x0+TILE+margin || p.y<y0-margin || p.y>y0+TILE+margin) continue;
      const next=track.points[(k+3)%track.points.length];
      const turn=p.tx*next.ty-p.ty*next.tx;
      if(Math.abs(turn)>.071) {
        const side=-Math.sign(turn),nx=-p.ty*side,ny=p.tx*side;
        ctx.beginPath();ctx.moveTo(p.x+nx*(track.half+4),p.y+ny*(track.half+4));
        ctx.lineTo(p.x+nx*(track.half+12)-p.tx*3,p.y+ny*(track.half+12)-p.ty*3);
        ctx.lineWidth=4;ctx.strokeStyle='rgba(255,206,140,.77)';ctx.stroke();
      }
      if(k%42===0){
        ctx.save();ctx.translate(p.x,p.y);ctx.rotate(Math.atan2(p.ty,p.tx));
        ctx.strokeStyle='rgba(145,190,195,.27)';ctx.lineWidth=1.7;
        ctx.beginPath();ctx.moveTo(-6,-6);ctx.lineTo(0,0);ctx.lineTo(-6,6);
        ctx.moveTo(1,-6);ctx.lineTo(7,0);ctx.lineTo(1,6);ctx.stroke();ctx.restore();
      }
    }
    const start=track.points[0];
    ctx.save();ctx.translate(start.x,start.y);ctx.rotate(Math.atan2(start.ty,start.tx));
    ctx.fillStyle='#9efae24d';ctx.fillRect(-4,-track.half,8,width);
    for(let n=0;n<Math.ceil(width/8);n++){
      ctx.fillStyle='#d4fff5a8';ctx.fillRect(n%2?0:-4,-track.half+n*8,4,Math.min(8,width-n*8));
    }
    ctx.fillStyle=track.accent;ctx.font='600 12px monospace';ctx.fillText('START / FINISH',9,-track.half-22);ctx.restore();
    if(this.tiles.size>=68) this.tiles.delete(this.tiles.keys().next().value);
    this.tiles.set(key,tile);return tile;
  }

  draw(ship,wake,dt,preview=false) {
    if(this.w<1 || this.h<1)return;
    const ctx=this.ctx, w=this.w,h=this.h;
    const speed=Math.hypot(ship.vx,ship.vy);
    const ease=1-Math.exp(-dt*5.5);
    this.lead.x=mix(this.lead.x,clamp(ship.vx*.15,-76,76),ease);
    this.lead.y=mix(this.lead.y,clamp(ship.vy*.15,-76,76),ease);
    this.zoom=mix(this.zoom,1-.055*clamp((speed-FLIGHT.cruise)/(FLIGHT.max-FLIGHT.cruise),0,1),ease);
    const small=matchMedia('(max-width: 700px) and (orientation: portrait)').matches;
    const anchorX=preview&&!small?w*.70:w*.5;
    const anchorY=preview&&small?Math.max(72,(h-document.querySelector('#menu').offsetHeight)*.54):h*.50;
    const s=clamp(Math.min(w,h)/472,.70,2.5)*this.zoom;
    const ox=anchorX-(ship.x+this.lead.x)*s,oy=anchorY-(ship.y+this.lead.y)*s;
    ctx.setTransform(this.dpr*s,0,0,this.dpr*s,this.dpr*ox,this.dpr*oy);
    const left=Math.floor(-ox/s/TILE),right=Math.floor((w-ox)/s/TILE);
    const top=Math.floor(-oy/s/TILE),bottom=Math.floor((h-oy)/s/TILE);
    for(let j=top;j<=bottom;j++)for(let i=left;i<=right;i++){
      // Tiny overlap under fractional device transforms avoids tile-edge hairlines.
      ctx.drawImage(this.groundTile(i,j),i*TILE,j*TILE,TILE+.35,TILE+.35);
    }
    ctx.globalAlpha=.59;
    for(let j=top;j<=bottom;j++)for(let i=left;i<=right;i++){
      const tile=wake.tiles.get(i+','+j);if(tile) ctx.drawImage(tile,i*TILE,j*TILE);
    }
    ctx.globalAlpha=1;
    if(this.rival&&!preview)drawRival(ctx,this.rival.replay,ship.elapsed);
    wake.drawFresh(ctx,ship);
    drawImpact(ctx,ship);drawExhaust(ctx,ship);drawCraft(ctx,ship);
  }
}

function drawRival(ctx,replay,time){
  if(!replay.line){
    const line=new Path2D(),pts=replay.frames;
    line.moveTo(pts[0].x,pts[0].y);
    for(let i=1;i<pts.length;i++)line.lineTo(pts[i].x,pts[i].y);
    replay.line=line;
  }
  ctx.save();ctx.strokeStyle='#cf9cf05c';ctx.lineWidth=1.25;
  ctx.setLineDash([5,10]);ctx.stroke(replay.line);ctx.setLineDash([]);
  const car=ghostPose(replay,time);
  ctx.translate(car.x,car.y);ctx.rotate(car.angle);ctx.scale(1.12,1.12);
  polygon(ctx,HULL,'rgba(203,146,247,.47)');
  ctx.strokeStyle='rgba(242,205,255,.83)';ctx.lineWidth=1.4;ctx.stroke();
  polygon(ctx,[[6,0],[-3,2.8],[-5,0],[-3,-2.8]],'#f2ceff99');
  ctx.restore();
}

function drawExhaust(ctx,ship) {
  const {origin,rays}=exhaustAt(ship,ship.wall),phase=ship.elapsed;
  const speed=Math.hypot(ship.vx,ship.vy);
  const idle=ship.braking ? .52 : 1;
  const free=(19+.047*speed)*idle;
  ctx.save();ctx.globalCompositeOperation='lighter';
  for(let i=0;i<rays.length;i++){
    const ray=rays[i], middle=1-Math.abs(i-2)*.26;
    ctx.globalAlpha=i===2 ? 1 : Math.min(1,.38+ray.gain*1.7);
    const flicker=1+.065*Math.sin(phase*47+i*3)+.045*Math.sin(phase*89-i);
    const plain=free*middle*flicker;
    const length=Math.min(ray.range,Math.max(plain,Math.min(1,ray.gain*9)*JET_REACH*idle));
    if(length<1)continue;
    const tipX=origin.x+ray.dx*length,tipY=origin.y+ray.dy*length;
    const nx=-ray.dy,ny=ray.dx;
    const width=(i===2?3.9:2.1)*middle;
    const grad=ctx.createLinearGradient(origin.x,origin.y,tipX,tipY);
    grad.addColorStop(0,i===2?'#fffbd9':'#ffd791cd');
    grad.addColorStop(.26,'#ffb94ce0');grad.addColorStop(.7,'#ff773a9c');grad.addColorStop(1,'#ff54240b');
    ctx.beginPath();ctx.moveTo(origin.x+nx*width,origin.y+ny*width);
    ctx.quadraticCurveTo(origin.x+ray.dx*length*.5+nx*width*.6,origin.y+ray.dy*length*.5+ny*width*.6,tipX,tipY);
    ctx.quadraticCurveTo(origin.x+ray.dx*length*.46-nx*width,origin.y+ray.dy*length*.46-ny*width,origin.x-nx*width,origin.y-ny*width);
    ctx.closePath();ctx.fillStyle=grad;ctx.fill();
    if(ray.range<=length+.1 && ray.gain>.025) {
      ctx.save();ctx.translate(tipX,tipY);ctx.rotate(Math.atan2(ship.wall.nx,-ship.wall.ny));
      ctx.scale(1+ray.gain*4,.55+ray.gain*.4);
      const glow=ctx.createRadialGradient(0,0,.2,0,0,6);
      glow.addColorStop(0,'#fff2adcc');glow.addColorStop(.4,'#ffab6277');glow.addColorStop(1,'#ff743000');
      ctx.fillStyle=glow;ctx.fillRect(-6,-6,12,12);ctx.restore();
    }
  }
  ctx.restore();
}

function drawCraft(ctx,ship){
  ctx.save();ctx.translate(ship.x,ship.y);ctx.rotate(ship.angle);
  ctx.shadowColor='#81fff099';ctx.shadowBlur=6;
  polygon(ctx,HULL,'#d9fff4');ctx.shadowBlur=0;
  polygon(ctx,[[13,0],[0,1.9],[-7,-3],[1,-5.8]],'#f2fffa');
  polygon(ctx,[[13,0],[1,5.8],[-8.8,8],[-3.3,2.3]],'#4c9ba6');
  polygon(ctx,[[4.9,0],[-2.5,2.4],[-5.5,0],[-2.5,-2.4]],'#132d3b');
  polygon(ctx,[[-2,-2.7],[-8.8,-8],[-7.3,-3]],'#4ebdb6');
  ctx.fillStyle='#fff2a8';ctx.fillRect(-8,-2.7,2.2,5.4);
  ctx.restore();
}

function drawImpact(ctx,ship){
  const hit=ship.lastImpact;
  if(!hit)return;
  const age=ship.elapsed-hit.time;if(age>.34)return;
  ctx.save();ctx.translate(hit.x,hit.y);ctx.rotate(Math.atan2(hit.ny,hit.nx));
  const opacity=Math.max(0,1-age/.34);
  ctx.strokeStyle='rgba(255,198,140,'+opacity+')';ctx.lineWidth=1.4;
  const reach=7+Math.min(hit.speed,350)*.065;
  for(let i=0;i<7;i++){
    const a=(i-3)*.46,r=1+age*reach*(2.4+(i%3)*.5);
    ctx.beginPath();ctx.moveTo(Math.cos(a)*r,Math.sin(a)*r);
    ctx.lineTo(Math.cos(a)*(r+3.8*opacity),Math.sin(a)*(r+3.8*opacity));ctx.stroke();
  }
  ctx.restore();
}
