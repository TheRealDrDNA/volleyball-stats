const DEFAULT_NAMES = ["Zoe", "Gracie", "Kendall", "Bella"];
const freshPlayer = name => ({name, aces:0, serveErrors:0, serveAttempts:0, kills:0, hitErrors:0, hitAttempts:0, serveHistory:[], hitHistory:[]});
const STORAGE_KEY = "volleyballStatsApp.v1";
let state = loadState();
let selected = 0;
let pendingAction = null;

function loadState(){
  try{
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if(saved && Array.isArray(saved.players) && saved.players.length === 4){
      return {players:saved.players.map((p,i)=>({...freshPlayer(p.name || DEFAULT_NAMES[i]),...p,
        serveHistory:Array.isArray(p.serveHistory)?p.serveHistory:[],
        hitHistory:Array.isArray(p.hitHistory)?p.hitHistory:[]})),
        opponent:saved.opponent || "Opponent Team A", setNumber:String(saved.setNumber || "1"),
        ourScore:Math.max(0,Number(saved.ourScore)||0), oppScore:Math.max(0,Number(saved.oppScore)||0)};
    }
  }catch(e){}
  return {players:DEFAULT_NAMES.map(freshPlayer),opponent:"Opponent Team A",setNumber:"1",ourScore:0,oppScore:0};
}
function save(){localStorage.setItem(STORAGE_KEY,JSON.stringify(state));}
const $ = id => document.getElementById(id);
function render(){
  $("playerTabs").innerHTML = state.players.map((p,i)=>`<button class="player-tab ${i===selected?"active":""}" data-player="${i}" aria-pressed="${i===selected}">${escapeHtml(p.name)}</button>`).join("");
  const p=state.players[selected];
  $("aces").textContent=p.aces;$("serveErrors").textContent=p.serveErrors;$("serveAttempts").textContent=p.serveAttempts;
  $("kills").textContent=p.kills;$("hitErrors").textContent=p.hitErrors;$("hitAttempts").textContent=p.hitAttempts;
  $("killPct").textContent=p.hitAttempts ? ((p.kills-p.hitErrors)/p.hitAttempts).toFixed(3).replace(/^0/,"") : ".000";
  $("undoServe").disabled=!p.serveHistory.length;
  $("undoHit").disabled=!p.hitHistory.length;
  $("ourScore").textContent=state.ourScore;$("oppScore").textContent=state.oppScore;
  $("opponent").value=state.opponent;$("setNumber").value=state.setNumber;
  $("opponentScoreLabel").textContent=(state.opponent||"OPPONENT").toUpperCase();
}
function escapeHtml(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
$("playerTabs").addEventListener("click",e=>{const b=e.target.closest("[data-player]");if(b){selected=Number(b.dataset.player);render();}});
document.querySelectorAll("[data-action]").forEach(b=>b.addEventListener("click",()=>{
  const p=state.players[selected],a=b.dataset.action;
  if(a==="ace"){p.aces++;p.serveAttempts++;p.serveHistory.push("ace")}
  if(a==="serveError"){p.serveErrors++;p.serveAttempts++;p.serveHistory.push("serveError")}
  if(a==="serveIn"){p.serveAttempts++;p.serveHistory.push("serveIn")}
  if(a==="kill"){p.kills++;p.hitAttempts++;p.hitHistory.push("kill")}
  if(a==="hitError"){p.hitErrors++;p.hitAttempts++;p.hitHistory.push("hitError")}
  if(a==="hitIn"){p.hitAttempts++;p.hitHistory.push("hitIn")}
  save();render();
}));
function undoStat(kind){
  const p=state.players[selected];
  const history=kind==="serve"?p.serveHistory:p.hitHistory;
  const last=history.pop();
  if(!last)return;
  if(last==="ace"){p.aces=Math.max(0,p.aces-1);p.serveAttempts=Math.max(0,p.serveAttempts-1);}
  if(last==="serveError"){p.serveErrors=Math.max(0,p.serveErrors-1);p.serveAttempts=Math.max(0,p.serveAttempts-1);}
  if(last==="serveIn")p.serveAttempts=Math.max(0,p.serveAttempts-1);
  if(last==="kill"){p.kills=Math.max(0,p.kills-1);p.hitAttempts=Math.max(0,p.hitAttempts-1);}
  if(last==="hitError"){p.hitErrors=Math.max(0,p.hitErrors-1);p.hitAttempts=Math.max(0,p.hitAttempts-1);}
  if(last==="hitIn")p.hitAttempts=Math.max(0,p.hitAttempts-1);
  save();render();
}
$("undoServe").addEventListener("click",()=>undoStat("serve"));
$("undoHit").addEventListener("click",()=>undoStat("hit"));
document.querySelectorAll("[data-score]").forEach(b=>b.addEventListener("click",()=>{
  const key=b.dataset.score==="our"?"ourScore":"oppScore";
  state[key]=Math.max(0,state[key]+Number(b.dataset.delta));save();render();
}));
$("opponent").addEventListener("change",e=>{state.opponent=e.target.value.trim()||"Opponent Team A";save();render();});
$("setNumber").addEventListener("change",e=>{state.setNumber=e.target.value;save();});
function ask(title,message,confirmLabel,callback){
  pendingAction=callback;$("dialogTitle").textContent=title;$("dialogMessage").textContent=message;$("dialogConfirm").textContent=confirmLabel;
  $("confirmDialog").showModal();
}
$("confirmDialog").addEventListener("close",()=>{
  if($("confirmDialog").returnValue==="confirm" && pendingAction)pendingAction();
  pendingAction=null;
});
$("resetScore").addEventListener("click",()=>ask("Reset the score?","This will set both team scores to zero. Player statistics will not be changed.","Reset score",()=>{state.ourScore=0;state.oppScore=0;save();render();}));
$("resetStats").addEventListener("click",()=>ask("Reset all player statistics?","This will permanently clear the accumulated serving and hitting statistics for all four players. The current score will not change.","Reset all stats",()=>{state.players=state.players.map(p=>freshPlayer(p.name));save();render();}));
$("exportCsv").addEventListener("click",()=>ask("Export all player statistics?","A single CSV file will be created with one row for each of the four players. Exporting will not change or reset any statistics.","Create CSV",exportCsv));
function csvCell(value){return '"'+String(value).replace(/"/g,'""')+'"';}
function exportCsv(){
  const headers=["Player","Aces","Serve Errors","Serve Attempts","Kills","Attack Errors","Attack Attempts","Kill %"];
  const rows=state.players.map(p=>[p.name,p.aces,p.serveErrors,p.serveAttempts,p.kills,p.hitErrors,p.hitAttempts,p.hitAttempts?((p.kills-p.hitErrors)/p.hitAttempts).toFixed(3):"0.000"]);
  const csv=[headers,...rows].map(row=>row.map(csvCell).join(",")).join("\r\n");
  const blob=new Blob(["\uFEFF"+csv],{type:"text/csv;charset=utf-8"});
  const url=URL.createObjectURL(blob),a=document.createElement("a");
  a.href=url;a.download=`Volleyball_Stats_${new Date().toISOString().slice(0,10)}.csv`;
  document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
}
$("editPlayers").addEventListener("click",()=>{
  $("nameInputs").innerHTML=state.players.map((p,i)=>`<label class="name-field">PLAYER ${i+1}<input name="player${i}" maxlength="24" required value="${escapeHtml(p.name)}"></label>`).join("");
  $("namesDialog").showModal();
});
$("namesForm").addEventListener("submit",e=>{
  if(e.submitter?.value==="save"){
    e.preventDefault();const data=new FormData(e.currentTarget);
    state.players.forEach((p,i)=>p.name=String(data.get(`player${i}`)||DEFAULT_NAMES[i]).trim()||DEFAULT_NAMES[i]);
    save();$("namesDialog").close();render();
  }
});
if("serviceWorker" in navigator && location.protocol!=="file:"){window.addEventListener("load",()=>navigator.serviceWorker.register("./sw.js").catch(()=>{}));}
render();save();
