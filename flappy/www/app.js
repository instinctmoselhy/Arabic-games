// لعبة الطائر — رفرفة بالنقر، أنابيب متحركة، سرعة متزايدة، وأفضل نتيجة
const canvas=document.getElementById("game");
const ctx=canvas.getContext("2d");
const W=canvas.width, H=canvas.height;
const $=id=>document.getElementById(id);

const GRAVITY=0.45, FLAP=-7.5, PIPE_W=64, GAP=150;
let bird, pipes, score, speed, frame, running, rafId, dead;

function reset(){
  bird={x:80, y:H/2, vy:0, r:16};
  pipes=[]; score=0; speed=1; frame=0; running=false; dead=false;
  $("score").textContent=0; $("pipes").textContent=0; $("speed").textContent=1;
  $("best").textContent=localStorage.getItem("flappyBest")||0;
  draw();
}
function flap(){
  if(!running){ start(); return; }
  if(dead) return;
  bird.vy=FLAP;
}
function start(){
  reset(); running=true;
  $("overlay").classList.add("hidden");
  cancelAnimationFrame(rafId);
  loop();
}
function loop(){
  if(!running) return;
  frame++;
  bird.vy+=GRAVITY; bird.y+=bird.vy;
  if(frame%110===0){
    const topH=40+Math.random()*(H-GAP-120);
    pipes.push({x:W, top:topH, passed:false});
  }
  const px=2+Math.floor(score/5)*0.4;
  speed=1+Math.floor(score/5);
  pipes.forEach(p=> p.x-=px);
  pipes=pipes.filter(p=>p.x>-PIPE_W);
  pipes.forEach(p=>{
    if(!p.passed && p.x+PIPE_W<bird.x-bird.r){
      p.passed=true; score++;
      $("score").textContent=score; $("pipes").textContent=score; $("speed").textContent=speed;
    }
  });
  if(bird.y+bird.r>=H-40||bird.y-bird.r<=0) return gameOver();
  for(const p of pipes){
    if(bird.x+bird.r>p.x&&bird.x-bird.r<p.x+PIPE_W){
      if(bird.y-bird.r<p.top||bird.y+bird.r>p.top+GAP) return gameOver();
    }
  }
  draw();
  rafId=requestAnimationFrame(loop);
}
function draw(){
  // سماء
  const sky=ctx.createLinearGradient(0,0,0,H);
  sky.addColorStop(0,"#7dd3fc"); sky.addColorStop(1,"#e0f2fe");
  ctx.fillStyle=sky; ctx.fillRect(0,0,W,H);
  // سحب منجرفة
  ctx.fillStyle="rgba(255,255,255,.85)";
  [[60,70],[220,50],[300,120]].forEach(([x,y],i)=>{
    const cx=((x + frame*0.3 + i*120) % (W+80)) - 40;
    ctx.beginPath(); ctx.ellipse(cx, y, 26, 14, 0, 0, Math.PI*2); ctx.fill();
  });
  // أنابيب
  pipes.forEach(p=>{
    ctx.fillStyle="#16a34a";
    ctx.fillRect(p.x,0,PIPE_W,p.top);
    ctx.fillRect(p.x,p.top+GAP,PIPE_W,H-p.top-GAP);
    ctx.fillStyle="#15803d";
    ctx.fillRect(p.x-3,p.top-18,PIPE_W+6,18);
    ctx.fillRect(p.x-3,p.top+GAP,PIPE_W+6,18);
  });
  // أرض
  ctx.fillStyle="#65a30d"; ctx.fillRect(0,H-40,W,40);
  ctx.fillStyle="#84cc16"; ctx.fillRect(0,H-40,W,8);
  // الطائر
  ctx.save();
  ctx.translate(bird.x,bird.y);
  ctx.rotate(Math.max(-0.4, Math.min(0.6, bird.vy*0.05)));
  ctx.fillStyle="#facc15";
  ctx.beginPath(); ctx.ellipse(0,0,bird.r+4,bird.r,0,0,Math.PI*2); ctx.fill();
  ctx.fillStyle="#fff";
  ctx.beginPath(); ctx.arc(7,-5,5,0,Math.PI*2); ctx.fill();
  ctx.fillStyle="#000";
  ctx.beginPath(); ctx.arc(8,-5,2.5,0,Math.PI*2); ctx.fill();
  ctx.fillStyle="#f97316";
  ctx.beginPath(); ctx.moveTo(bird.r+2,0); ctx.lineTo(bird.r+12,-4); ctx.lineTo(bird.r+12,4); ctx.closePath(); ctx.fill();
  ctx.fillStyle="#fde68a";
  ctx.beginPath(); ctx.ellipse(-4,2,10,6,Math.sin(frame*0.6)*0.5,0,Math.PI*2); ctx.fill();
  ctx.restore();
  // النقاط في المنتصف
  ctx.fillStyle="rgba(255,255,255,.9)"; ctx.font="bold 44px sans-serif";
  ctx.textAlign="center"; ctx.fillText(score, W/2, 70);
}
function gameOver(){
  running=false; dead=true; cancelAnimationFrame(rafId);
  const best=Number(localStorage.getItem("flappyBest")||0);
  if(score>best) localStorage.setItem("flappyBest", String(score));
  $("best").textContent=Math.max(best,score);
  $("overlayTitle").textContent="💥 اصطدم الطائر!";
  $("overlayText").textContent=`نقاطك: ${score} · ${score>best?"🏆 رقم قياسي جديد!":"أفضل نتيجة: "+Math.max(best,score)}`;
  $("startBtn").textContent="🔄 العب من جديد";
  $("overlay").classList.remove("hidden");
}
canvas.addEventListener("pointerdown", ()=> flap());
$("flapBtn").addEventListener("pointerdown", ()=> flap());
$("startBtn").onclick=()=> start();
document.addEventListener("keydown", e=>{
  if(e.code==="Space"){ e.preventDefault(); flap(); }
});
reset();

if(typeof window!=="undefined"){
  window.__test={ reset, flap, start, state:()=>({bird:{...bird}, pipes:pipes.length, score, running}) };
}
