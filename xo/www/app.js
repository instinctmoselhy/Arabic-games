// إكس أو ضد الكمبيوتر — 3 صعوبات (عشوائي / دفاعي / Minimax)، تتبّع النتيجة
const LINES=[[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
let board, level="easy", turn="X", gameOver=false, stats={wins:0,losses:0,draws:0,rounds:0};
const $=id=>document.getElementById(id);

function loadStats(){
  try{ const s=JSON.parse(localStorage.getItem("xoStats")||"null"); if(s) stats=s; }catch(e){}
  renderStats();
}
function saveStats(){ localStorage.setItem("xoStats", JSON.stringify(stats)); }
function renderStats(){
  $("wins").textContent=stats.wins; $("losses").textContent=stats.losses;
  $("draws").textContent=stats.draws; $("rounds").textContent=stats.rounds;
}
function winner(b){
  for(const [a,c,d] of LINES) if(b[a]&&b[a]===b[c]&&b[a]===b[d]) return {player:b[a], line:[a,c,d]};
  return null;
}
function emptyCells(b){ return b.map((v,i)=>v? -1:i).filter(i=>i>=0); }
function minimax(b, isMax){
  const w=winner(b);
  if(w) return w.player==="O" ? 10 : -10;
  if(!emptyCells(b).length) return 0;
  let best=isMax?-Infinity:Infinity;
  for(const i of emptyCells(b)){
    b[i]=isMax?"O":"X";
    const s=minimax(b,!isMax);
    b[i]=null;
    best=isMax?Math.max(best,s):Math.min(best,s);
  }
  return best;
}
function bestMove(b){
  let bestScore=-Infinity, best=-1;
  for(const i of emptyCells(b)){
    b[i]="O";
    const s=minimax(b,false);
    b[i]=null;
    if(s>bestScore){ bestScore=s; best=i; }
  }
  return best;
}
function computerMove(){
  const cells=emptyCells(board);
  if(!cells.length) return;
  let pick;
  if(level==="easy"){
    pick=cells[Math.floor(Math.random()*cells.length)];
  } else if(level==="medium"){
    // فوز فوري، ثم منع فوز اللاعب، ثم عشوائي
    pick=null;
    for(const i of cells){ board[i]="O"; if(winner(board)&&winner(board).player==="O"){ pick=i; } board[i]=null; if(pick!==null) break; }
    if(pick===null) for(const i of cells){ board[i]="X"; if(winner(board)&&winner(board).player==="X"){ pick=i; } board[i]=null; if(pick!==null) break; }
    if(pick===null) pick=cells[Math.floor(Math.random()*cells.length)];
  } else {
    pick=bestMove(board);
  }
  board[pick]="O";
  render();
  const w=winner(board);
  if(w) endRound("O", w.line);
  else if(!emptyCells(board).length) endRound(null);
  else { turn="X"; $("turnText").textContent="دورك! اختر خلية"; }
}
function endRound(w, line){
  gameOver=true; stats.rounds++;
  if(line) line.forEach(i=>{ const el=$("board").children[i]; if(el) el.classList.add("win-cell"); });
  if(w==="X"){ stats.wins++; $("winTitle").textContent="🎉 مبروك! فزت!"; $("winText").textContent="أحسنت! تغلبت على الكمبيوتر في هذه الجولة."; $("message").textContent="🏆 فوز مستحق!"; }
  else if(w==="O"){ stats.losses++; $("winTitle").textContent="🤖 فاز الكمبيوتر"; $("winText").textContent="لا تحزن! جرّب مرة أخرى، وغيّر تكتيكك."; $("message").textContent="الكمبيوتر فاز هذه الجولة"; }
  else { stats.draws++; $("winTitle").textContent="🤝 تعادل!"; $("winText").textContent="لا غالب ولا مغلوب — جولة متوازنة."; $("message").textContent="تعادل!"; }
  saveStats(); renderStats();
  $("turnText").textContent="انتهت الجولة";
  setTimeout(()=> $("winBox").classList.remove("hidden"), 500);
}
function render(){
  const b=$("board"); b.innerHTML="";
  board.forEach((v,i)=>{
    const btn=document.createElement("button");
    btn.className="cell"+(v==="X"?" x":v==="O"?" o":"");
    btn.textContent=v||"";
    btn.onclick=()=>{
      if(gameOver||turn!=="X"||board[i]) return;
      board[i]="X"; render();
      const w=winner(board);
      if(w){ endRound("X", w.line); return; }
      if(!emptyCells(board).length){ endRound(null); return; }
      turn="O"; $("turnText").textContent="🤖 دور الكمبيوتر...";
      setTimeout(computerMove, 450);
    };
    b.appendChild(btn);
  });
}
function newRound(){
  board=Array(9).fill(null); gameOver=false; turn="X";
  $("winBox").classList.add("hidden");
  $("message").textContent="";
  $("turnText").textContent="دورك! اختر خلية";
  render();
}
document.querySelectorAll(".level-btn").forEach(b=> b.onclick=()=>{
  level=b.dataset.level;
  document.querySelectorAll(".level-btn").forEach(x=>x.classList.toggle("active", x===b));
  newRound();
});
$("newBtn").onclick=()=> newRound();
$("winNextBtn").onclick=()=> newRound();
$("resetScoreBtn").onclick=()=>{ stats={wins:0,losses:0,draws:0,rounds:0}; saveStats(); renderStats(); };
loadStats();
newRound();

if(typeof window!=="undefined"){
  window.__test={ winner, minimax, bestMove, emptyCells, newRound, state:()=>({board:[...board], turn, gameOver}) };
}
