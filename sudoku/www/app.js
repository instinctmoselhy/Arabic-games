// سودوكو عربي — توليد ألغاز بحل واحد، 3 مستويات، تلميحات، مؤقت، وأفضل وقت
const DIFF = { easy: { remove: 36, label: "سهل" }, medium: { remove: 46, label: "متوسط" }, hard: { remove: 52, label: "صعب" } };
const ORDER = ["easy", "medium", "hard"];
let level = "easy", solution = [], puzzle = [], board = [], fixed = [];
let sel = null, mistakes = 0, hints = 3, seconds = 0, timerId = null, won = false;

const $ = id => document.getElementById(id);
const bestKey = () => `sudokuBest_${level}`;

function shuffle(a){ const x=[...a]; for(let i=x.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); [x[i],x[j]]=[x[j],x[i]]; } return x; }
function idx(r,c){ return r*9+c; }
function valid(b,r,c,n){
  for(let k=0;k<9;k++) if(b[idx(r,k)]===n || b[idx(k,c)]===n) return false;
  const br=Math.floor(r/3)*3, bc=Math.floor(c/3)*3;
  for(let r2=br;r2<br+3;r2++) for(let c2=bc;c2<bc+3;c2++) if(b[idx(r2,c2)]===n) return false;
  return true;
}
function fill(b, pos){
  if(pos===81) return true;
  const r=Math.floor(pos/9), c=pos%9;
  if(b[idx(r,c)]!==0) return fill(b, pos+1);
  for(const n of shuffle([1,2,3,4,5,6,7,8,9])){
    if(valid(b,r,c,n)){ b[idx(r,c)]=n; if(fill(b,pos+1)) return true; b[idx(r,c)]=0; }
  }
  return false;
}
function countSolutions(b, limit){
  let count = 0;
  (function solve(pos){
    if(count>=limit) return;
    if(pos===81){ count++; return; }
    const r=Math.floor(pos/9), c=pos%9;
    if(b[idx(r,c)]!==0){ solve(pos+1); return; }
    for(let n=1;n<=9;n++){
      if(valid(b,r,c,n)){ b[idx(r,c)]=n; solve(pos+1); b[idx(r,c)]=0; if(count>=limit) return; }
    }
  })(0);
  return count;
}
function generatePuzzle(diff){
  solution = new Array(81).fill(0);
  fill(solution, 0);
  puzzle = [...solution];
  const cells = shuffle([...Array(81).keys()]);
  let removed = 0;
  for(const i of cells){
    if(removed>=DIFF[diff].remove) break;
    const backup = puzzle[i]; puzzle[i]=0;
    const test=[...puzzle];
    if(countSolutions(test,2)!==1){ puzzle[i]=backup; }
    else removed++;
  }
  return puzzle;
}
function fmt(s){ return `${Math.floor(s/60)}:${String(s%60).padStart(2,"0")}`; }

function startGame(lv){
  level = lv; mistakes=0; hints=3; seconds=0; won=false; sel=null;
  clearInterval(timerId);
  generatePuzzle(lv);
  board=[...puzzle]; fixed=puzzle.map(v=>v!==0);
  document.querySelectorAll(".level-btn").forEach(b=>b.classList.toggle("active", b.dataset.level===lv));
  $("mistakes").textContent="0/3"; $("hintsLeft").textContent="3";
  $("timer").textContent="0:00";
  $("best").textContent = localStorage.getItem(bestKey()) ? fmt(Number(localStorage.getItem(bestKey()))) : "—";
  $("winBox").classList.add("hidden"); $("loseBox").classList.add("hidden");
  $("message").textContent="اختر خلية ثم اختر رقماً من اللوحة";
  timerId=setInterval(()=>{ seconds++; $("timer").textContent=fmt(seconds); },1000);
  render(); updatePad();
}
function render(){
  const b=$("board"); b.innerHTML="";
  let rem=0;
  board.forEach((v,i)=>{
    if(v===0) rem++;
    const btn=document.createElement("button");
    btn.className="cell"+(fixed[i]?" given":"")+(sel===i?" selected":"");
    if(sel!==null && !fixed[i]){
      const r=Math.floor(i/9), c=i%9, sr=Math.floor(sel/9), sc=sel%9;
      if((r===sr||c===sc||(Math.floor(r/3)===Math.floor(sr/3)&&Math.floor(c/3)===Math.floor(sc/3))) && board[i]!==0 && board[i]===board[sel]) btn.classList.add("same");
    }
    btn.textContent = v===0 ? "" : v;
    btn.onclick=()=>{ if(!fixed[i]){ sel=i; render(); } };
    b.appendChild(btn);
  });
  $("remaining").textContent=rem;
}
function updatePad(){
  const pad=$("pad"); pad.innerHTML="";
  for(let n=1;n<=9;n++){
    const used=board.filter(v=>v===n).length;
    const btn=document.createElement("button");
    btn.textContent=n; if(used>=9) btn.classList.add("used");
    btn.onclick=()=>enterNumber(n);
    pad.appendChild(btn);
  }
}
function enterNumber(n){
  if(won||sel===null) return;
  if(fixed[sel]) return;
  if(board[sel]===n){ board[sel]=0; render(); updatePad(); return; }
  if(n===solution[sel]){
    board[sel]=n; sel=null; render(); updatePad();
    $("message").textContent="👏 صحيح! أكمل...";
    if(board.every(v=>v!==0)) winGame();
  } else {
    mistakes++; $("mistakes").textContent=`${mistakes}/3`;
    const cells=$("board").children;
    if(cells[sel]) cells[sel].classList.add("error");
    $("message").textContent = mistakes>=3 ? "😢 3 أخطاء — انتهت اللعبة" : `❌ رقم خاطئ! بقي لك ${3-mistakes} محاولة`;
    if(mistakes>=3){ clearInterval(timerId); setTimeout(()=>$("loseBox").classList.remove("hidden"), 600); }
  }
}
function winGame(){
  won=true; clearInterval(timerId);
  const best=Number(localStorage.getItem(bestKey())||0);
  if(!best||seconds<best) localStorage.setItem(bestKey(), String(seconds));
  $("best").textContent=fmt(Math.min(best||seconds, seconds));
  $("finalTime").textContent=fmt(seconds);
  $("finalMistakes").textContent=mistakes;
  $("message").textContent="🎉 حللت اللغز كاملاً!";
  $("winBox").classList.remove("hidden");
}
document.querySelectorAll(".level-btn").forEach(b=> b.onclick=()=> startGame(b.dataset.level));
$("eraseBtn").onclick=()=>{ if(sel!==null && !fixed[sel] && !won){ board[sel]=0; render(); updatePad(); } };
$("hintBtn").onclick=()=>{
  if(won||hints<=0) return;
  const empties=board.map((v,i)=>v===0?i:-1).filter(i=>i>=0);
  if(!empties.length) return;
  hints--; $("hintsLeft").textContent=hints;
  const i=empties[Math.floor(Math.random()*empties.length)];
  board[i]=solution[i]; sel=i; render(); updatePad();
  const cells=$("board").children;
  if(cells[i]) cells[i].classList.add("hint-flash");
  $("message").textContent="💡 تلميح: هذه الخلية حلّها صحيح";
  if(board.every(v=>v!==0)) winGame();
};
$("newBtn").onclick=()=> startGame(level);
$("winReplayBtn").onclick=()=> startGame(level);
$("winNextBtn").onclick=()=> startGame(ORDER[Math.min(2, ORDER.indexOf(level)+1)]);
$("loseRetryBtn").onclick=()=> startGame(level);

startGame("easy");

// للاختبار الآلي: منطق التوليد والتحقق
if(typeof window!=="undefined"){
  window.__test={ generatePuzzle, countSolutions, valid, solution:()=>solution, puzzle:()=>puzzle };
}
