// لعبة الثعبان — لوحة 20×20، سرعة متزايدة، تفاح ذهبي، وأفضل نتيجة
const COLS=20, ROWS=20, CELL=18;
const canvas=document.getElementById("game");
const ctx=canvas.getContext("2d");
const $=id=>document.getElementById(id);

let snake, dir, nextDir, food, golden, score, speed, tickId, running, paused, foodsEaten;

function randCell(){ return {x:Math.floor(Math.random()*COLS), y:Math.floor(Math.random()*ROWS)}; }
function placeFood(){
  let f;
  do { f=randCell(); } while(snake.some(s=>s.x===f.x&&s.y===f.y));
  food=f;
  golden = Math.random()<0.18;
}
function reset(){
  snake=[{x:10,y:10},{x:9,y:10},{x:8,y:10}];
  dir={x:1,y:0}; nextDir={x:1,y:0};
  score=0; speed=1; foodsEaten=0; running=false; paused=false;
  placeFood();
  $("score").textContent=0; $("length").textContent=3; $("speed").textContent=1;
  $("best").textContent=localStorage.getItem("snakeBest")||0;
  draw();
}
function step(){
  dir=nextDir;
  const head={x:snake[0].x+dir.x, y:snake[0].y+dir.y};
  // اصطدام بالجدران أو الذيل
  if(head.x<0||head.x>=COLS||head.y<0||head.y>=ROWS||snake.some(s=>s.x===head.x&&s.y===head.y)){
    return gameOver();
  }
  snake.unshift(head);
  if(head.x===food.x&&head.y===food.y){
    foodsEaten++;
    score += golden ? 50 : 10;
    if(foodsEaten%5===0 && speed<10){ speed++; }
    $("score").textContent=score; $("length").textContent=snake.length; $("speed").textContent=speed;
    placeFood();
  } else {
    snake.pop();
  }
  draw();
}
function draw(){
  ctx.fillStyle="#052e16"; ctx.fillRect(0,0,canvas.width,canvas.height);
  // شبكة خفيفة
  ctx.strokeStyle="rgba(255,255,255,.05)";
  for(let i=1;i<COLS;i++){ ctx.beginPath(); ctx.moveTo(i*CELL,0); ctx.lineTo(i*CELL,canvas.height); ctx.stroke(); }
  // الطعام
  ctx.font="16px serif"; ctx.textAlign="center"; ctx.textBaseline="middle";
  ctx.fillText(golden?"⭐":"🍎", food.x*CELL+CELL/2, food.y*CELL+CELL/2);
  // الثعبان
  snake.forEach((s,i)=>{
    ctx.fillStyle = i===0 ? "#facc15" : (i%2 ? "#22c55e" : "#16a34a");
    ctx.beginPath();
    ctx.roundRect(s.x*CELL+1, s.y*CELL+1, CELL-2, CELL-2, 5);
    ctx.fill();
  });
  if(snake[0]){
    ctx.fillStyle="#000";
    const hx=snake[0].x*CELL+CELL/2, hy=snake[0].y*CELL+CELL/2;
    ctx.fillRect(hx-4,hy-4,3,3); ctx.fillRect(hx+2,hy-4,3,3);
  }
}
function schedule(){
  clearTimeout(tickId);
  if(!running||paused) return;
  tickId=setTimeout(()=>{ if(running&&!paused){ step(); schedule(); } }, Math.max(60, 160-(speed-1)*12));
}
function tick(){
  if(!running||paused) return;
  step();
}
function start(){
  reset(); running=true;
  $("overlay").classList.add("hidden");
  schedule();
}
function gameOver(){
  running=false; clearTimeout(tickId);
  const best=Number(localStorage.getItem("snakeBest")||0);
  if(score>best) localStorage.setItem("snakeBest", String(score));
  $("best").textContent=Math.max(best,score);
  $("overlayTitle").textContent="💥 انتهت اللعبة!";
  $("overlayText").textContent=`نقاطك: ${score} · الطول: ${snake.length} · ${score>best?"🏆 رقم قياسي جديد!":"أفضل نتيجة: "+Math.max(best,score)}`;
  $("startBtn").textContent="🔄 العب من جديد";
  $("overlay").classList.remove("hidden");
}
function setDir(x,y){
  if(dir.x===-x&&dir.y===-y) return; // لا ترجع للخلف مباشرة
  nextDir={x,y};
}
document.addEventListener("keydown", e=>{
  if(e.key==="ArrowUp") setDir(0,-1);
  else if(e.key==="ArrowDown") setDir(0,1);
  else if(e.key==="ArrowLeft") setDir(-1,0);
  else if(e.key==="ArrowRight") setDir(1,0);
  else if(e.key===" "){ e.preventDefault(); if(!running) start(); }
});
let touchX=0, touchY=0;
canvas.addEventListener("touchstart", e=>{ const t=e.touches[0]; touchX=t.clientX; touchY=t.clientY; }, {passive:true});
canvas.addEventListener("touchend", e=>{
  const t=e.changedTouches[0], dx=t.clientX-touchX, dy=t.clientY-touchY;
  if(Math.abs(dx)>Math.abs(dy)) setDir(dx>0?1:-1, 0); else if(Math.abs(dy)>10) setDir(0, dy>0?1:-1);
}, {passive:true});
document.querySelectorAll("#dpad button").forEach(b=>{
  b.onclick=()=>{
    const d=b.dataset.dir;
    if(d==="up") setDir(0,-1); else if(d==="down") setDir(0,1);
    else if(d==="left") setDir(-1,0); else if(d==="right") setDir(1,0);
    if(!running) start();
  };
});
$("startBtn").onclick=()=> start();
$("playBtn").onclick=()=> start();
$("pauseBtn").onclick=()=>{
  if(!running) return;
  paused=!paused;
  $("pauseBtn").textContent = paused ? "▶ استئناف" : "⏸ إيقاف مؤقت";
  if(!paused) schedule();
};
reset();
$("overlayTitle").textContent="🐍 جاهز؟";
$("overlayText").textContent="اسحب بإصبعك أو استخدم الأسهم للتحكم";
$("overlay").classList.remove("hidden");

if(typeof window!=="undefined"){
  window.__test={ reset, step, setDir, state:()=>({snake:[...snake], food, score, speed, running}) };
}
