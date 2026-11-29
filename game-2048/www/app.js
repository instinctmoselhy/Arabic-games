// ٢٠٤٨ — دمج الأرقام، سحب + أسهم + أزرار، تراجع، وفوز عند ٢٠٤٨
const SIZE=4;
let grid, score, moves, over, won2048, announced, history=[];
const $=id=>document.getElementById(id);
const AR={2:"٢",4:"٤",8:"٨",16:"١٦",32:"٣٢",64:"٦٤",128:"١٢٨",256:"٢٥٦",512:"٥١٢",1024:"١٠٢٤",2048:"٢٠٤٨",4096:"٤٠٩٦",8192:"٨١٩٢"};
const arNum=n=>AR[n]||String(n);

function emptyGrid(){ return Array.from({length:SIZE},()=>Array(SIZE).fill(0)); }
function emptyCells(){
  const cells=[];
  grid.forEach((row,r)=>row.forEach((v,c)=>{ if(v===0) cells.push([r,c]); }));
  return cells;
}
function addRandom(){
  const cells=emptyCells();
  if(!cells.length) return;
  const [r,c]=cells[Math.floor(Math.random()*cells.length)];
  grid[r][c]=Math.random()<0.9?2:4;
}
function mergeLine(line){
  const tiles=line.filter(v=>v!==0);
  const out=[]; let gained=0;
  for(let i=0;i<tiles.length;i++){
    if(i+1<tiles.length&&tiles[i]===tiles[i+1]){ out.push(tiles[i]*2); gained+=tiles[i]*2; i++; }
    else out.push(tiles[i]);
  }
  while(out.length<SIZE) out.push(0);
  return {line:out, gained};
}
function move(dir){
  if(over) return false;
  history.push({grid:grid.map(r=>[...r]), score, moves});
  if(history.length>10) history.shift();
  let moved=false, gained=0;
  const before=JSON.stringify(grid);
  for(let i=0;i<SIZE;i++){
    let line;
    if(dir==="left") line=grid[i].slice();
    else if(dir==="right") line=grid[i].slice().reverse();
    else if(dir==="up") line=grid.map(r=>r[i]);
    else line=grid.map(r=>r[i]).reverse();
    const res=mergeLine(line);
    gained+=res.gained;
    for(let j=0;j<SIZE;j++){
      if(dir==="left") grid[i][j]=res.line[j];
      else if(dir==="right") grid[i][SIZE-1-j]=res.line[j];
      else if(dir==="up") grid[j][i]=res.line[j];
      else grid[SIZE-1-j][i]=res.line[j];
    }
  }
  if(JSON.stringify(grid)===before){ history.pop(); return false; }
  moved=true;
  score+=gained; moves++;
  addRandom();
  render();
  $("score").textContent=score; $("moves").textContent=moves;
  const max=Math.max(...grid.flat());
  $("maxTile").textContent=arNum(max);
  if(max>=2048&&!announced){
    announced=true; won2048=true;
    $("winTitle").textContent="🎉 وصلت إلى ٢٠٤٨!";
    $("winText").textContent=`نقاطك: ${score} · الحركات: ${moves} — إنجاز رائع!`;
    $("winBox").classList.remove("hidden");
    $("message").textContent="🏆 مبروك! وصلت إلى ٢٠٤٨";
  }
  if(!canMove()) endGame(false);
  saveBest();
  return moved;
}
function canMove(){
  if(emptyCells().length) return true;
  for(let r=0;r<SIZE;r++) for(let c=0;c<SIZE;c++){
    if(c+1<SIZE&&grid[r][c]===grid[r][c+1]) return true;
    if(r+1<SIZE&&grid[r][c]===grid[r+1][c]) return true;
  }
  return false;
}
function saveBest(){
  const best=Number(localStorage.getItem("game2048Best")||0);
  if(score>best) localStorage.setItem("game2048Best", String(score));
  $("best").textContent=Math.max(best,score);
}
function endGame(won){
  over=true;
  $("winTitle").textContent = won ? "🎉 وصلت إلى ٢٠٤٨!" : "😢 انتهت اللعبة";
  $("winText").textContent=`نقاطك: ${score} · أكبر رقم: ${arNum(Math.max(...grid.flat()))}`;
  $("continueBtn").style.display="none";
  $("winBox").classList.remove("hidden");
  $("message").textContent="لا توجد حركات متاحة — جرّب مرة أخرى!";
}
function render(){
  const b=$("board"); b.innerHTML="";
  grid.flat().forEach(v=>{
    const d=document.createElement("div");
    d.className="tile"+(v?` t${v}`:"");
    d.textContent=v?arNum(v):"";
    b.appendChild(d);
  });
}
function newGame(){
  grid=emptyGrid(); score=0; moves=0; over=false; won2048=false; announced=false; history=[];
  addRandom(); addRandom();
  $("score").textContent=0; $("moves").textContent=0; $("maxTile").textContent="٢";
  $("best").textContent=localStorage.getItem("game2048Best")||0;
  $("winBox").classList.add("hidden"); $("continueBtn").style.display="";
  $("message").textContent="اسحب في أي اتجاه للعب";
  render();
}
document.addEventListener("keydown", e=>{
  const map={ArrowUp:"up",ArrowDown:"down",ArrowLeft:"left",ArrowRight:"right"};
  if(map[e.key]){ e.preventDefault(); move(map[e.key]); }
});
let tx=0, ty=0;
const boardEl=$("board");
boardEl.addEventListener("touchstart", e=>{ const t=e.touches[0]; tx=t.clientX; ty=t.clientY; }, {passive:true});
boardEl.addEventListener("touchend", e=>{
  const t=e.changedTouches[0], dx=t.clientX-tx, dy=t.clientY-ty;
  if(Math.max(Math.abs(dx),Math.abs(dy))<24) return;
  if(Math.abs(dx)>Math.abs(dy)) move(dx>0?"right":"left"); else move(dy>0?"down":"up");
}, {passive:true});
document.querySelectorAll(".dpad button").forEach(b=> b.onclick=()=> move(b.dataset.dir));
$("newBtn").onclick=()=> newGame();
$("winNewBtn").onclick=()=> newGame();
$("continueBtn").onclick=()=> $("winBox").classList.add("hidden");
$("undoBtn").onclick=()=>{
  const prev=history.pop();
  if(!prev) return;
  grid=prev.grid; score=prev.score; moves=prev.moves; over=false;
  $("score").textContent=score; $("moves").textContent=moves;
  $("winBox").classList.add("hidden");
  render();
};
newGame();

if(typeof window!=="undefined"){
  window.__test={ mergeLine, newGame, move, state:()=>({grid:grid.map(r=>[...r]), score, moves, over}) };
}
