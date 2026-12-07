'use strict';

// Layout and physics version must match on the game, verifier and leaderboard.
const REPLAY_VERSION='compact-1', POSE_INTERVAL=6, RACE_LAPS=3;
const MAX_RANKED_TICKS=120*60*30;
function inputState(steer,brake){return (steer<0?1:steer>0?2:0)+(brake?3:0);}

class RaceTape {
  constructor(){this.spans=[];this.ticks=0;}
  push(state){
    const last=this.spans.at(-1);
    if(last&&last.state===state)last.count++;
    else this.spans.push({state,count:1});
    this.ticks++;
  }
  finish(course){
    const bytes=[];
    for(const {state,count} of this.spans){
      let n=(count-1)*8+state;
      while(n>=128){bytes.push(n%128+128);n=Math.floor(n/128);}
      bytes.push(n);
    }
    const tape=btoa(Array.from(bytes,b=>String.fromCharCode(b)).join(''))
      .replaceAll('+','-').replaceAll('/','_').replace(/=+$/,'');
    return {version:REPLAY_VERSION,course,ticks:this.ticks,tape};
  }
}
function readSpans(run,track,ranked=true){
  if(!run||run.version!==REPLAY_VERSION||run.course!==track.id||
     !Number.isSafeInteger(run.ticks)||run.ticks<1||(ranked&&run.ticks>MAX_RANKED_TICKS)||
     typeof run.tape!=='string'||(ranked&&run.tape.length>300000)||!/^[A-Za-z0-9_-]+$/.test(run.tape))throw Error('无效或过期的回放');
  const bytes=atob(run.tape.replaceAll('-','+').replaceAll('_','/'));
  const spans=[];let total=0,n=0,shift=0;
  for(let i=0;i<bytes.length;i++){
    const byte=bytes.charCodeAt(i);
    n+=(byte&127)*2**shift;
    if(byte&128){shift+=7;if(shift>21)throw Error('回放段过长');continue;}
    const state=n%8,count=Math.floor(n/8)+1;total+=count;
    if(state>5||total>run.ticks)throw Error('无效输入');
    spans.push({state,count});n=0;shift=0;
  }
  if(shift||total!==run.ticks)throw Error('回放不完整');
  return spans;
}
function replayRace(track,run,withFrames=true,ranked=true){
  const spans=readSpans(run,track,ranked),car=createFlight(track),frames=[];
  const capture=()=>frames.push({x:car.x,y:car.y,angle:car.angle});
  if(withFrames)capture();
  let tick=0;
  for(const {state,count} of spans){
    const steer=[0,-1,1][state%3],brake=state>=3;
    for(let i=0;i<count;i++){
      advanceFlight(track,car,steer,brake,FLIGHT.step);tick++;
      if(withFrames&&(tick%POSE_INTERVAL===0||tick===run.ticks))capture();
      if(car.progress>=track.length*RACE_LAPS){
        if(tick!==run.ticks)throw Error('冲线时间与输入不符');
        return {ticks:tick,frames};
      }
    }
  }
  throw Error('回放未完成三圈');
}
function ghostPose(replay,time){
  const tick=clamp(time/FLIGHT.step,0,replay.ticks);
  const i=Math.min(Math.floor(tick/POSE_INTERVAL),replay.frames.length-2);
  const a=replay.frames[i],b=replay.frames[i+1];
  const u=(tick-i*POSE_INTERVAL)/Math.min(POSE_INTERVAL,replay.ticks-i*POSE_INTERVAL);
  return {x:mix(a.x,b.x,u),y:mix(a.y,b.y,u),angle:a.angle+angleDelta(b.angle,a.angle)*u};
}
