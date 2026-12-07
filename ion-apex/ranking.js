'use strict';

const SCORE_REPO='lirichar/lirichar.github.io', SCORE_BRANCH='ion-apex-records';
const boards=new Map(), personalRuns=new Map(), verifiedGhosts=new WeakMap();
let ghostPreference='auto';
try{ghostPreference=localStorage.getItem('ionApex.ghostChoice')||'auto';}catch{}

function recordKey(id){return 'ionApex.'+REPLAY_VERSION+'.'+id;}
function personalRun(course){
  let best=personalRuns.get(course.id);
  try{
    const stored=JSON.parse(localStorage.getItem(recordKey(course.id)));
    if(stored&&(!best||stored.ticks<best.ticks)){
      readSpans(stored,course,false);personalRuns.set(course.id,stored);best=stored;
    }
  }catch{}
  return best;
}
function rememberBest(course,run){
  const current=personalRun(course);
  if(current&&current.ticks<=run.ticks)return false;
  personalRuns.set(course.id,run);
  const save=()=>{
    const faster=personalRun(course);
    try{localStorage.setItem(recordKey(course.id),JSON.stringify(faster));}
    catch{if(mode==='done'&&track===course)$('#dialog-info').textContent+=' · 本次打开有效';}
  };
  if(navigator.locks)navigator.locks.request(recordKey(course.id),save).catch(save);
  else save();
  return true;
}
function usableBoard(data,course){
  if(data?.version!==REPLAY_VERSION || data.course!==course.id || !Array.isArray(data.entries)||data.entries.length>50)throw Error('榜单格式错误');
  for(const row of data.entries)if(typeof row.player!=='string'||!Number.isSafeInteger(row.ticks)||row.ticks<1)throw Error('成绩格式错误');
  if(data.entries.length){readSpans(data.leader,course);if(data.leader.ticks!==data.entries[0].ticks)throw Error('榜首回放不匹配');}
  if(data.reference)readSpans(data.reference,course);
  return data;
}
async function getBoardFile(course){
  const path=REPLAY_VERSION+'/'+course.id+'.json', bucket=Math.floor(Date.now()/15000);
  const urls=['https://raw.githubusercontent.com/'+SCORE_REPO+'/'+SCORE_BRANCH+'/'+path+'?r='+bucket,
    'https://api.github.com/repos/'+SCORE_REPO+'/contents/'+path+'?ref='+SCORE_BRANCH];
  for(const url of urls){
    const abort=new AbortController(),timer=setTimeout(()=>abort.abort(),5500);
    try{
      const response=await fetch(url,{cache:'no-store',signal:abort.signal,headers:{Accept:'application/vnd.github.raw+json'}});
      if(response.ok)return usableBoard(await response.json(),course);
    }catch{}finally{clearTimeout(timer);}
  }
  throw Error('排行榜暂时无法连接');
}
function boardFor(course){
  let state=boards.get(course.id);
  if(!state){
    state={data:null,busy:false,error:false,updated:0};
    try{state.data=usableBoard(JSON.parse(localStorage.getItem(recordKey(course.id)+'.board')),course);}catch{}
    boards.set(course.id,state);
  }
  return state;
}
function refreshBoard(course,force=false){
  const state=boardFor(course);
  if(state.busy||(!force&&Date.now()-state.updated<20000))return;
  state.busy=true;state.error=false;
  if(track===course)updateRankUI();
  getBoardFile(course).then(data=>{
    state.data=data;state.updated=Date.now();
    try{localStorage.setItem(recordKey(course.id)+'.board',JSON.stringify(data));}catch{}
  }).catch(()=>{state.error=true;}).finally(()=>{
    state.busy=false;if(track===course)updateRankUI();
  });
}
function ghostTarget(){
  const own=personalRun(track),state=boardFor(track),board=state.data;
  const leader=board?.entries[0];
  const available={
    own:own&&{run:own,label:'个人最快',personal:true},
    leader:leader&&{run:board.leader,label:(state.error?'缓存榜首':'榜首')+' · '+leader.player},
    pace:{run:board?.reference||PACERS[track.id],label:'基准车 · 电脑'}
  };
  if(ghostPreference==='off')return null;
  return available[ghostPreference]||available.own||available.leader||available.pace;
}
function prepareGhost(){
  const target=ghostTarget();if(!target)return null;
  try{
    let replay=verifiedGhosts.get(target.run);
    if(!replay){replay=replayRace(track,target.run,true,!target.personal);verifiedGhosts.set(target.run,replay);}
    return {replay,label:target.label};
  }catch{return null;}
}
function updateRankUI(){
  const state=boardFor(track),own=personalRun(track),sel=$('#ghost-select');
  const first=state.data?.entries[0];
  sel.querySelector('[value=own]').disabled=!own;
  sel.querySelector('[value=leader]').disabled=!first;
  const auto=sel.querySelector('[value=auto]');
  auto.textContent='自动 · '+(own?'个人最快':first?'排行榜第一':'基准车');
  sel.value=ghostPreference;
  if(!sel.value||sel.selectedOptions[0]?.disabled)sel.value='auto';
  if(!$('#rank-dialog').open)return;
  $('#rank-title').textContent=track.name+' · 排行榜';
  $('#rank-status').textContent=state.busy?'正在更新…':state.error?(state.data?'离线 · 显示上次榜单':'无法连接，点刷新重试'):
    first?'按每位玩家的三圈最快成绩排名':'还没有玩家上榜。完成三圈后可以提交成绩。';
  $('#rank-refresh').disabled=state.busy;
  const list=$('#rank-list');list.replaceChildren();
  for(const [i,row] of (state.data?.entries||[]).entries()){
    const li=document.createElement('li');
    for(const text of [String(i+1).padStart(2,'0'),row.player,formatTime(row.ticks*FLIGHT.step)]){
      const span=document.createElement('span');span.textContent=text;li.append(span);
    }
    list.append(li);
  }
  $('#personal-time').textContent=own?formatTime(own.ticks*FLIGHT.step):'尚未完赛';
  $('#pace-time').textContent=formatTime((state.data?.reference||PACERS[track.id]).ticks*FLIGHT.step);
  $('#challenge-leader').hidden=!first;
  $('#challenge-leader').disabled=state.busy;
  $('#share-score').hidden=!own;
  if(own)configureSubmission(own);
}
function configureSubmission(run){
  const issue=new URL('https://github.com/'+SCORE_REPO+'/issues/new');
  issue.searchParams.set('title','[ION APEX] '+run.course+' / '+formatTime(run.ticks*FLIGHT.step));
  const body='ION APEX REPLAY\n'+JSON.stringify(run);
  const eligible=run.ticks<=MAX_RANKED_TICKS && body.length<=65000;
  $('#submit-run').hidden=!eligible;
  if(!eligible){
    $('#copy-run').hidden=true;$('#run-code').hidden=true;
    $('#share-hint').textContent='已保留个人幽灵。本次回放超过在线验证的时长或数据上限。';return;
  }
  issue.searchParams.set('body',body);
  const manual=issue.href.length>6500;
  if(manual)issue.searchParams.delete('body');
  $('#submit-run').href=issue.href;$('#copy-run').hidden=!manual;
  $('#run-code').hidden=!manual;
  if(manual)$('#run-code').value=body;
  $('#share-hint').textContent=manual?'复制回放，粘贴到 GitHub Issue 正文并提交。':'登录 GitHub 后确认创建 Issue。回放验证通过后，成绩和用户名会公开上榜。';
}
function openRank(){
  $('#rank-dialog').showModal();updateRankUI();refreshBoard(track,true);
}
function initRankUI(){
  for(const el of document.querySelectorAll('[data-rank]'))el.onclick=openRank;
  $('#rank-close').onclick=()=>$('#rank-dialog').close();
  $('#rank-refresh').onclick=()=>refreshBoard(track,true);
  $('#ghost-select').onchange=e=>{
    ghostPreference=e.target.value;try{localStorage.setItem('ionApex.ghostChoice',ghostPreference);}catch{}
    if(ghostPreference==='leader')refreshBoard(track,true);
  };
  $('#challenge-leader').onclick=()=>{
    ghostPreference='leader';try{localStorage.setItem('ionApex.ghostChoice','leader');}catch{}
    $('#rank-dialog').close();updateRankUI();startRace();
  };
  $('#copy-run').onclick=async()=>{
    const box=$('#run-code');box.select();
    try{await navigator.clipboard.writeText(box.value);$('#share-hint').textContent='回放已复制，打开 GitHub 后粘贴到正文即可。';}
    catch{$('#share-hint').textContent='回放已选中，可手动复制。';}
  };
}
