'use strict';

const $ = selector => document.querySelector(selector);
const app=$('#app'), world=$('#world'), scene=new RaceScene(world);
const tracks=COURSES.map(buildTrack), keys=new Set(), touches=new Map();
const reduceMotion=matchMedia('(prefers-reduced-motion: reduce)');
const LAP_COUNT=RACE_LAPS;
let courseIndex=0, track=tracks[0], ship, wake, mode='ready';
let accumulator=0, lastFrame=0, hudClock=0;
let runTape;

function readTime(key){
  try{const v=Number(localStorage.getItem(key));return Number.isFinite(v)&&v>0?v:0;}
  catch{return 0;}
}
function formatTime(seconds){
  const n=Math.floor(seconds*100+.000001);
  return String(Math.floor(n/6000)).padStart(2,'0')+':'+String(Math.floor(n/100)%60).padStart(2,'0')+'.'+String(n%100).padStart(2,'0');
}
function clearInput(){
  keys.clear();touches.clear();
  $('#left').dataset.down='false';$('#right').dataset.down='false';
}
function showMode(next){
  mode=next;app.dataset.mode=next;
  const ready=next==='ready', dialog=next==='paused'||next==='done';
  $('#menu').hidden=!ready;$('#preview-label').hidden=!ready;$('#header-mode').hidden=!ready;
  $('#race-actions').hidden=ready||next==='done';$('#hud').hidden=ready;
  $('#overlay').hidden=!dialog;$('#pause-label').textContent=next==='paused'?'继续':'暂停';
  $('#left').disabled=next!=='race';$('#right').disabled=next!=='race';
  if(next!=='race')clearInput();
}

function previewRail(s) {
  const at=atDistance(track,s);
  const outer=track.id==='tidal-loop'||track.id==='twin-tide'?-1:1;
  const gap=28+12*(1-Math.cos((s-track.preview)*TAU*4/track.length));
  const across=outer*(track.half-gap);
  return {x:at.x-at.ty*across,y:at.y+at.tx*across,at};
}
function previewStep(){
  // Steer the preview through the same physics as the player's run.
  const s=ship.at.s, here=previewRail(s), near=previewRail(s+16), far=previewRail(s+62);
  const tangent=Math.atan2(near.y-here.y,near.x-here.x);
  const ahead=Math.atan2(far.y-near.y,far.x-near.x);
  const curvature=angleDelta(ahead,tangent)*2/(distance(here,near)+distance(near,far));
  const crossTrack=(here.y-ship.y)*Math.cos(tangent)-(here.x-ship.x)*Math.sin(tangent);
  const speed=Math.hypot(ship.vx,ship.vy);
  const driftLead=clamp(curvature*speed/mix(3.35,2.65,ship.strength),-.85,.85);
  const desired=tangent+Math.atan2(crossTrack,105)+driftLead;
  advanceFlight(track,ship,clamp(angleDelta(desired,ship.angle)*5.7,-1,1),false,FLIGHT.step);
  wake.add(ship.x,ship.y);
}

function refreshCards(){
  for(let i=0;i<tracks.length;i++){
    const button=$('#choices').children[i];
    button.setAttribute('aria-pressed',String(i===courseIndex));
    drawCourseMap(button.querySelector('canvas'),tracks[i]);
  }
}

function chooseCourse(index) {
  courseIndex=index;track=tracks[index];scene.rival=null;
  const best=personalRun(track);
  document.documentElement.style.setProperty('--accent',track.accent);
  $('#course-code').textContent=String(index+1).padStart(2,'0')+' / '+track.code;
  $('#course-title').textContent=track.name;$('#course-desc').textContent=track.description;
  $('#course-length').textContent=(track.length/10000).toFixed(2)+' km / 圈';
  $('#course-best').textContent=best?'最佳 '+formatTime(best.ticks*FLIGHT.step):'';
  const old=readTime('ionApex.2.'+track.id+'.threeLaps')||(track.id==='tidal-loop'?readTime('ionApexBest'):0);
  $('#old-best').hidden=!old;
  if(old)$('#old-best').textContent='旧赛道纪录　'+formatTime(old);
  $('#racing-name').textContent=track.name;$('#dialog-course').textContent=track.name+' / '+track.code;
  scene.setTrack(track);wake=new Wake();ship=createFlight(track);
  Object.assign(ship,previewRail(track.preview-820));
  ship.angle=Math.atan2(ship.at.ty,ship.at.tx);
  ship.vx=ship.at.tx*FLIGHT.cruise;ship.vy=ship.at.ty*FLIGHT.cruise;
  ship.wall=nearestWall(track,ship,ship.at);
  for(let i=0;i<1200&&ship.progress<820;i++)previewStep();
  accumulator=0;
  showMode('ready');refreshCards();updateRankUI();refreshBoard(track);scene.draw(ship,wake,0,true);
}

function startRace(){
  clearInput();ship=createFlight(track);wake=new Wake();wake.add(ship.x,ship.y);
  runTape=new RaceTape();scene.rival=prepareGhost();
  $('#ghost-hud').hidden=!scene.rival;
  if(scene.rival)$('#ghost-hud').textContent='幽灵 · '+scene.rival.label;
  accumulator=0;hudClock=0;
  scene.resetCamera();showMode('race');updateHUD();scene.draw(ship,wake,0);
  world.focus({preventScroll:true});
}
function resumeRace(){
  if(mode!=='paused')return;
  clearInput();accumulator=0;showMode('race');world.focus({preventScroll:true});
}
function pauseRace(){
  if(mode!=='race')return;
  showMode('paused');$('#dialog-title').textContent='已暂停';
  $('#dialog-info').textContent='第 '+currentLap()+' 圈　·　'+formatTime(ship.elapsed);
  $('#continue').textContent='继续飞行';$('#again').textContent='重新开始';
  $('#select').hidden=false;$('#continue').focus({preventScroll:true});
}
function finishRace(){
  if(mode!=='race')return;
  const run=runTape.finish(track.id);
  const newBest=rememberBest(track,run),best=personalRun(track);
  updateHUD();showMode('done');
  $('#dialog-title').textContent=formatTime(ship.elapsed);
  $('#dialog-info').textContent=newBest?'三圈完赛 · 已记录个人最快幽灵':'三圈完赛 · 最佳 '+formatTime(best.ticks*FLIGHT.step);
  $('#continue').textContent=courseIndex<tracks.length-1?'进入下一关':'返回选关';
  $('#again').textContent='再跑一次';$('#select').hidden=courseIndex===tracks.length-1;
  $('#continue').focus({preventScroll:true});
}
function currentLap() {
  return clamp(Math.floor(Math.max(0,ship.progress)/track.length)+1,1,LAP_COUNT);
}
function updateHUD(){
  $('#timer').textContent=formatTime(ship.elapsed);
  $('#lap').textContent=currentLap()+' / '+LAP_COUNT;
  $('#lap-fill').style.width=(clamp(ship.progress/(LAP_COUNT*track.length),0,1)*100)+'%';
  const speed=Math.hypot(ship.vx,ship.vy);
  $('#speed').textContent=Math.round(speed*.36);
  let status='巡航';
  const justHit=ship.lastImpact && ship.elapsed-ship.lastImpact.time<.14;
  if(justHit)status='触壁';
  else if(ship.braking)status='刹车';
  else if(ship.strength>.055)status='借墙推进 · '+(speed/FLIGHT.cruise).toFixed(2)+'×';
  else if(ship.contactSide)status='沿墙滑行';
  else if(speed>FLIGHT.cruise*1.04)status='出弯余速 · '+(speed/FLIGHT.cruise).toFixed(2)+'×';
  else if(speed<FLIGHT.cruise-4)status='起速';
  $('#engine').textContent=status;$('#engine').classList.toggle('hot',ship.strength>.055||Boolean(justHit));
  const rival=scene.rival?ghostPose(scene.rival.replay,ship.elapsed):null;
  drawCourseMap($('#minimap'),track,ship,rival);
}

for(const [i,course] of tracks.entries()){
  const button=document.createElement('button');button.type='button';button.className='course-choice';
  button.setAttribute('aria-label',course.name);
  const icon=document.createElement('canvas');icon.setAttribute('aria-hidden','true');button.append(icon,document.createTextNode(course.name));
  button.addEventListener('click',()=>chooseCourse(i));$('#choices').append(button);
}
$('#start').onclick=startRace;$('#again').onclick=startRace;$('#restart').onclick=startRace;
$('#pause').onclick=()=> mode==='paused'?resumeRace():pauseRace();
$('#select').onclick=()=>{chooseCourse(courseIndex);$('#start').focus();};
$('#continue').onclick=()=>{
  if(mode==='paused'){resumeRace();return;}
  if(courseIndex<tracks.length-1){chooseCourse(courseIndex+1);startRace();}
  else{chooseCourse(courseIndex);$('#start').focus();}
};

const flightKeys=new Set(['KeyA','KeyD','ArrowLeft','ArrowRight','Space']);
addEventListener('keydown',e=>{
  if($('#rank-dialog').open)return;
  if(e.ctrlKey||e.altKey||e.metaKey)return;
  if(mode==='race'&&flightKeys.has(e.code)){e.preventDefault();keys.add(e.code);}
  if(e.repeat)return;
  if(e.code==='KeyR'){e.preventDefault();startRace();}
  if(e.code==='Escape'){
    if(mode==='race') pauseRace();else if(mode==='paused') resumeRace();
  }
  if(e.code==='Enter'&&mode==='ready' && !(document.activeElement instanceof HTMLButtonElement)){e.preventDefault();startRace();}
});
addEventListener('keyup',e=>keys.delete(e.code));
addEventListener('blur',()=>{clearInput();pauseRace();});
document.addEventListener('visibilitychange',()=>{if(document.hidden){clearInput();pauseRace();}});
function updateTouchLights(){
  let left=false,right=false;
  for(const side of touches.values()){if(side==='left')left=true;else right=true;}
  $('#left').dataset.down=String(left);$('#right').dataset.down=String(right);
}
function bindSteering(el,fixedSide){
  function side(e){
    if(fixedSide)return fixedSide;
    const rect=el.getBoundingClientRect();
    return e.clientX<rect.left+rect.width/2?'left':'right';
  }
  el.addEventListener('pointerdown',e=>{
    if(mode!=='race'||(e.pointerType==='mouse'&&e.button!==0))return;
    e.preventDefault();el.setPointerCapture(e.pointerId);
    touches.set(e.pointerId,side(e));updateTouchLights();
  });
  el.addEventListener('pointermove',e=>{
    if(!fixedSide&&touches.has(e.pointerId)){touches.set(e.pointerId,side(e));updateTouchLights();}
  });
  const release=e=>{touches.delete(e.pointerId);updateTouchLights();};
  for(const name of ['pointerup','pointercancel','lostpointercapture'])el.addEventListener(name,release);
}
bindSteering(world);bindSteering($('#left'),'left');bindSteering($('#right'),'right');
function raceStep(dt) {
  let left=keys.has('KeyA')||keys.has('ArrowLeft'), right=keys.has('KeyD')||keys.has('ArrowRight');
  for(const side of touches.values()){if(side==='left')left=true;else right=true;}
  const steer=Number(right)-Number(left),brake=keys.has('Space')||(left&&right);
  runTape.push(inputState(steer,brake));
  advanceFlight(track,ship,steer,brake,dt);
  wake.add(ship.x,ship.y);
  if(ship.progress>=track.length*LAP_COUNT)finishRace();
}
function frame(now){
  const dt=Math.min(.12,Math.max(0,(now-(lastFrame||now))/1000));lastFrame=now;
  if(mode==='ready'&&!reduceMotion.matches&&!document.hidden){
    accumulator+=dt;
    while(accumulator>=FLIGHT.step){previewStep();accumulator-=FLIGHT.step;}
    scene.draw(ship,wake,dt,true);
  } else if(mode==='race'){
    accumulator+=dt;
    while(mode==='race' && accumulator>=FLIGHT.step){
      raceStep(FLIGHT.step);accumulator-=FLIGHT.step;
    }
    scene.draw(ship,wake,dt);
    hudClock+=dt;if(hudClock>=1/24){hudClock=0;updateHUD();}
  }
  requestAnimationFrame(frame);
}
initRankUI();chooseCourse(0);
new ResizeObserver(()=>{
  scene.resize();if(mode==='ready')refreshCards();else updateHUD();
  scene.draw(ship,wake,0,mode==='ready');
}).observe(world);
requestAnimationFrame(frame);
