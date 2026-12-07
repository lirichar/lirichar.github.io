'use strict';
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const dir=path.resolve(__dirname,'../../ion-apex');
const game=vm.runInNewContext(
  ['flight.js','replay.js','pacers.js'].map(file=>fs.readFileSync(path.join(dir,file),'utf8')).join('\n')+
  '\n({COURSES,buildTrack,replayRace,REPLAY_VERSION,PACERS})',{atob,btoa});
const tracks=new Map(game.COURSES.map(spec=>[spec.id,game.buildTrack(spec)]));
const branch='ion-apex-records';

function verify(raw){
  if(!raw||!tracks.has(raw.course)||raw.version!==game.REPLAY_VERSION)throw Error('Unknown layout');
  const run={version:raw.version,course:raw.course,ticks:raw.ticks,tape:raw.tape};
  const {ticks}=game.replayRace(tracks.get(run.course),run,false);
  if(ticks!==run.ticks)throw Error('Invalid finish');
  return run;
}
function addResult(board,run,player,issue){
  const old=board.entries.find(row=>row.id===player.id);
  if(old&&(old.ticks<run.ticks||(old.ticks===run.ticks&&old.issue<=issue)))return board;
  const result={id:player.id,player:player.login,issue,ticks:run.ticks};
  const entries=board.entries.filter(row=>row.id!==player.id);
  entries.push(result);entries.sort((a,b)=>a.ticks-b.ticks||a.issue-b.issue);
  if(entries.indexOf(result)>=50)return board;
  return {...board,entries:entries.slice(0,50),leader:entries[0]===result?run:board.leader};
}
async function api(endpoint,options={}){
  return fetch('https://api.github.com/repos/'+process.env.GITHUB_REPOSITORY+endpoint,{
    ...options,headers:{Accept:'application/vnd.github+json',Authorization:'Bearer '+process.env.GITHUB_TOKEN,
      'Content-Type':'application/json','User-Agent':'ion-apex-scorekeeper'}
  });
}
async function updateBoard(run,merge){
  const endpoint='/contents/'+game.REPLAY_VERSION+'/'+run.course+'.json';
  for(let attempt=0;attempt<8;attempt++){
    const response=await api(endpoint+'?ref='+branch);
    if(!response.ok)throw Error('Score storage read HTTP '+response.status);
    const file=await response.json(),board=JSON.parse(Buffer.from(file.content,'base64').toString('utf8'));
    if(board.version!==run.version||board.course!==run.course||!Array.isArray(board.entries))throw Error('Invalid board');
    const next=merge(board);
    if(next===board)return;
    const write=await api(endpoint,{method:'PUT',body:JSON.stringify({branch,sha:file.sha,
      message:'Update Ion Apex standings for '+run.course,
      content:Buffer.from(JSON.stringify(next,null,2)+'\n').toString('base64')})});
    if(write.ok)return;
    if(write.status!==409&&write.status!==422)throw Error('Score storage write HTTP '+write.status);
    await new Promise(resolve=>setTimeout(resolve,250*(attempt+1)+Math.random()*400));
  }
  throw Error('Concurrent scoreboard updates; retry this job');
}
async function closeIssue(number,title,valid){
  const response=await api('/issues/'+number,{method:'PATCH',body:JSON.stringify({
    title:'[ION APEX] '+title,state:'closed',state_reason:valid?'completed':'not_planned'
  })});
  if(!response.ok)throw Error('Score receipt HTTP '+response.status);
}
async function main(){
  if(process.env.GITHUB_EVENT_NAME==='workflow_dispatch'){
    // Publish verified computer pacers separately. They never take a player rank.
    for(const candidate of Object.values(game.PACERS)){
      const run=verify(candidate);
      await updateBoard(run,board=>board.reference?.tape===run.tape?board:{...board,reference:run});
    }
    console.log('All four official reference runs verified and published.');return;
  }
  const {issue}=JSON.parse(fs.readFileSync(process.env.GITHUB_EVENT_PATH,'utf8'));
  if(!issue||!issue.title.startsWith('[ION APEX]')||!issue.body?.startsWith('ION APEX REPLAY'))return;
  let run;
  try{
    const body=issue.body.replaceAll('\r\n','\n').trim();
    if(!body.startsWith('ION APEX REPLAY\n')||body.length>65000)throw Error('Invalid envelope');
    run=verify(JSON.parse(body.slice('ION APEX REPLAY\n'.length)));
  }catch{
    await closeIssue(issue.number,'回放无效或赛道版本已更新',false);return;
  }
  await updateBoard(run,board=>addResult(board,run,issue.user,issue.number));
  await closeIssue(issue.number,'已验证 · '+tracks.get(run.course).name+' · '+(run.ticks/120).toFixed(3)+' s',true);
}
if(require.main===module)main().catch(error=>{console.error(error.message);process.exitCode=1;});
module.exports={verify,addResult};
