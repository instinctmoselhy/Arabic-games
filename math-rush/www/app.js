// تحدي الرياضيات السريع — جولات 60 ثانية، 3 مستويات، سلسلة مكافآت، وأفضل نتيجة
const LEVELS={1:{max:20, ops:["+","-"]}, 2:{max:50, ops:["+","-","×"]}, 3:{max:100, ops:["+","-","×"]}};
let level=1, score=0, streak=0, bestStreak=0, correct=0, qNum=0;
let timeLeft=60, timerId=null, playing=false, answer=0;

const $=id=>document.getElementById(id);
const bestKey=()=>`mathBest_L${level}`;
function rand(n){ return Math.floor(Math.random()*n); }
function makeQuestion(){
  const cfg=LEVELS[level];
  const op=cfg.ops[rand(cfg.ops.length)];
  let a,b;
  if(op==="+"){ a=rand(cfg.max)+1; b=rand(cfg.max)+1; answer=a+b; }
  else if(op==="-"){ a=rand(cfg.max)+1; b=rand(a)+1; answer=a-b; }
  else { a=rand(12)+2; b=rand(12)+2; answer=a*b; }
  qNum++;
  $("qCount").textContent=`السؤال ${qNum}`;
  $("question").textContent=`${a} ${op} ${b} = ؟`;
  const choices=new Set([answer]);
  while(choices.size<4){
    const delta=rand(10)+1;
    const wrong=answer+(Math.random()<0.5?delta:-delta);
    if(wrong>=0) choices.add(wrong);
  }
  const arr=[...choices].sort(()=>Math.random()-0.5);
  const box=$("choices"); box.innerHTML="";
  arr.forEach(v=>{
    const btn=document.createElement("button");
    btn.className="choice"; btn.textContent=v;
    btn.onclick=()=>checkAnswer(btn, v);
    box.appendChild(btn);
  });
}
function checkAnswer(btn, v){
  if(!playing) return;
  if(v===answer){
    correct++; streak++; bestStreak=Math.max(bestStreak,streak);
    const gained=10+Math.min(streak,10)*2;
    score+=gained;
    $("score").textContent=score; $("streak").textContent=streak;
    $("feedback").textContent=`✅ صحيح! +${gained} نقطة${streak>=3?` 🔥 سلسلة ${streak}!`:""}`;
    $("feedback").className="feedback good";
    btn.classList.add("correct");
    setTimeout(()=>{ if(playing) makeQuestion(); }, 350);
  } else {
    streak=0; $("streak").textContent=0;
    $("feedback").textContent=`❌ خطأ! الإجابة الصحيحة هي ${answer}`;
    $("feedback").className="feedback bad";
    btn.classList.add("wrong");
    document.querySelectorAll(".choice").forEach(c=>{
      if(Number(c.textContent)===answer) c.classList.add("correct");
      c.disabled=true;
    });
    setTimeout(()=>{ if(playing) makeQuestion(); }, 800);
  }
}
function startGame(){
  score=0; streak=0; bestStreak=0; correct=0; qNum=0; timeLeft=60; playing=true;
  clearInterval(timerId);
  $("score").textContent=0; $("streak").textContent=0; $("timeLeft").textContent=60;
  $("timeFill").style.width="100%";
  $("best").textContent=localStorage.getItem(bestKey())||0;
  $("winBox").classList.add("hidden");
  $("feedback").textContent="بالتوفيق! أسرع!"; $("feedback").className="feedback";
  makeQuestion();
  timerId=setInterval(()=>{
    timeLeft--;
    $("timeLeft").textContent=timeLeft;
    $("timeFill").style.width=`${(timeLeft/60)*100}%`;
    if(timeLeft<=0) endGame();
  },1000);
}
function grade(){
  if(score>=300) return "🌟 مذهل! عبقري رياضيات!";
  if(score>=200) return "👏 ممتاز! سرعة ودقة رائعتان";
  if(score>=120) return "👍 جيد جداً! واصل التدريب";
  if(score>=60) return "🙂 جيد! جرّب مرة أخرى لتتحسن";
  return "💪 بداية جيدة! التدريب يصنع الأبطال";
}
function endGame(){
  playing=false; clearInterval(timerId);
  const best=Number(localStorage.getItem(bestKey())||0);
  if(score>best) localStorage.setItem(bestKey(), String(score));
  $("best").textContent=Math.max(best,score);
  $("finalScore").textContent=score;
  $("finalCorrect").textContent=correct;
  $("finalStreak").textContent=bestStreak;
  $("gradeText").textContent=grade();
  $("feedback").textContent="انتهى الوقت!";
  $("winBox").classList.remove("hidden");
}
document.querySelectorAll(".level-btn").forEach(b=> b.onclick=()=>{
  level=Number(b.dataset.level);
  document.querySelectorAll(".level-btn").forEach(x=>x.classList.toggle("active", x===b));
  $("best").textContent=localStorage.getItem(bestKey())||0;
  if(!playing){ $("question").textContent="جاهز؟"; }
});
$("startBtn").onclick=()=> startGame();
$("restartBtn").onclick=()=> startGame();
$("winReplayBtn").onclick=()=> startGame();
$("best").textContent=localStorage.getItem(bestKey())||0;

if(typeof window!=="undefined"){
  window.__test={ makeQuestion, startGame, endGame, state:()=>({level, score, streak, timeLeft, playing, answer}) };
}
