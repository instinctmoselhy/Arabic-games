// لعبة الذاكرة والتركيز — مطابقة البطاقات
const PAIRS = [
  {emoji:"🦁", name:"أسد"}, {emoji:"🐘", name:"فيل"}, {emoji:"🦊", name:"ثعلب"},
  {emoji:"🐼", name:"باندا"}, {emoji:"🦒", name:"زرافة"}, {emoji:"🐬", name:"دولفين"},
  {emoji:"🍎", name:"تفاح"}, {emoji:"🍇", name:"عنب"}, {emoji:"🍓", name:"فراولة"},
  {emoji:"🍉", name:"بطيخ"}, {emoji:"⚽", name:"كرة"}, {emoji:"🚗", name:"سيارة"},
  {emoji:"✈️", name:"طائرة"}, {emoji:"🚲", name:"دراجة"}, {emoji:"🌙", name:"قمر"},
  {emoji:"⭐", name:"نجمة"}, {emoji:"🌹", name:"وردة"}, {emoji:"🐠", name:"سمكة"},
  {emoji:"🦋", name:"فراشة"}, {emoji:"🐢", name:"سلحفاة"}
];
const LEVELS = {1:{pairs:6, cols:3}, 2:{pairs:8, cols:4}, 3:{pairs:10, cols:4}};
let level = 1, deck = [], flipped = [], matched = 0, moves = 0, score = 0;
let seconds = 0, timerId = null, lock = false, started = false;

const $ = id => document.getElementById(id);
const bestKey = () => `memoryBest_L${level}`;

function shuffle(a){ const x=[...a]; for(let i=x.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); [x[i],x[j]]=[x[j],x[i]]; } return x; }

function startLevel(lv){
  level = lv; matched = 0; moves = 0; score = 0; seconds = 0; flipped = []; lock = false; started = false;
  clearInterval(timerId);
  $("score").textContent = 0; $("moves").textContent = 0; $("timer").textContent = "0 ث";
  $("winBox").classList.add("hidden"); $("nextBtn").disabled = true;
  $("best").textContent = localStorage.getItem(bestKey()) || 0;
  document.querySelectorAll(".level-btn").forEach(b=>b.classList.toggle("active", Number(b.dataset.level)===lv));
  const cfg = LEVELS[lv];
  const chosen = shuffle(PAIRS).slice(0, cfg.pairs);
  deck = shuffle([...chosen, ...chosen]);
  $("pairs").textContent = `0/${cfg.pairs}`;
  const board = $("board");
  board.className = "board" + (cfg.cols===4 ? " cols-4" : "");
  board.innerHTML = "";
  deck.forEach((item,i)=>{
    const btn = document.createElement("button");
    btn.className = "card"; btn.dataset.index = i; btn.setAttribute("aria-label","بطاقة");
    btn.innerHTML = `<span class="card-inner">
      <span class="card-face card-front">؟</span>
      <span class="card-face card-back">${item.emoji}<small>${item.name}</small></span>
    </span>`;
    btn.onclick = ()=>flip(btn, i);
    board.appendChild(btn);
  });
}
function startTimer(){
  if(started) return; started = true;
  timerId = setInterval(()=>{ seconds++; $("timer").textContent = `${seconds} ث`; }, 1000);
}
function flip(btn, i){
  if(lock || btn.classList.contains("flipped") || btn.classList.contains("matched")) return;
  startTimer();
  btn.classList.add("flipped");
  flipped.push({btn, item: deck[i]});
  if(flipped.length===2){
    moves++; $("moves").textContent = moves;
    const [a,b] = flipped;
    if(a.item.emoji===b.item.emoji){
      setTimeout(()=>{
        a.btn.classList.add("matched"); b.btn.classList.add("matched");
        matched++; score += 100;
        $("score").textContent = score;
        $("pairs").textContent = `${matched}/${LEVELS[level].pairs}`;
        flipped = [];
        if(matched===LEVELS[level].pairs) win();
      }, 350);
    } else {
      lock = true;
      setTimeout(()=>{
        a.btn.classList.remove("flipped"); b.btn.classList.remove("flipped");
        flipped = []; lock = false;
      }, 800);
    }
  }
}
function win(){
  clearInterval(timerId);
  const timeBonus = Math.max(0, 300 - seconds*2);
  const moveBonus = Math.max(0, 100 - Math.max(0, moves - LEVELS[level].pairs)*5);
  score += timeBonus + moveBonus;
  $("score").textContent = score;
  const best = Number(localStorage.getItem(bestKey())||0);
  if(score>best) localStorage.setItem(bestKey(), String(score));
  $("best").textContent = Math.max(best, score);
  $("finalScore").textContent = score;
  $("finalMoves").textContent = moves;
  $("finalTime").textContent = `${seconds} ث`;
  $("winBox").classList.remove("hidden");
  $("nextBtn").disabled = level>=3;
  $("winNextBtn").style.display = level>=3 ? "none" : "";
}
document.querySelectorAll(".level-btn").forEach(b=> b.onclick = ()=> startLevel(Number(b.dataset.level)));
$("restartBtn").onclick = ()=> startLevel(level);
$("nextBtn").onclick = ()=> startLevel(Math.min(3, level+1));
$("winNextBtn").onclick = ()=> startLevel(Math.min(3, level+1));
$("winReplayBtn").onclick = ()=> startLevel(level);

startLevel(1);
