// كلمات وألغاز — لعبة ترتيب الحروف العربية
// 30 كلمة مرتبة حسب الصعوبة: 10 سهلة، 10 متوسطة، 10 صعبة
const WORDS = [
  // سهلة (3-4 حروف)
  {word:"قمر", hint:"يضيء السماء في الليل", category:"طبيعة"},
  {word:"شمس", hint:"تشرق في الصباح وتعطينا الدفء", category:"طبيعة"},
  {word:"بحر", hint:"ماء مالح كبير تسبح فيه الأسماك", category:"طبيعة"},
  {word:"كتاب", hint:"نقرأ فيه القصص والمعلومات", category:"مدرسة"},
  {word:"أسد", hint:"ملك الغابة وصوته زئير", category:"حيوانات"},
  {word:"تفاح", hint:"فاكهة حمراء أو خضراء لذيذة", category:"فواكه"},
  {word:"وردة", hint:"زهرة جميلة لها رائحة طيبة", category:"طبيعة"},
  {word:"قطة", hint:"حيوان أليف يقول مواء", category:"حيوانات"},
  {word:"بيت", hint:"نسكن فيه مع عائلتنا", category:"حياة"},
  {word:"نهر", hint:"ماء عذب يجري بين الأراضي", category:"طبيعة"},
  // متوسطة (5 حروف)
  {word:"مدرسة", hint:"مكان نتعلم فيه الدروس", category:"مدرسة"},
  {word:"سيارة", hint:"وسيلة مواصلات لها أربع عجلات", category:"مواصلات"},
  {word:"حديقة", hint:"مكان أخضر فيه أشجار وأزهار", category:"طبيعة"},
  {word:"مكتبة", hint:"مكان فيه كتب كثيرة للقراءة", category:"مدرسة"},
  {word:"طائرة", hint:"تطير في السماء وتنقل المسافرين", category:"مواصلات"},
  {word:"تلفاز", hint:"نشاهد عليه الأفلام والبرامج", category:"بيت"},
  {word:"فراولة", hint:"فاكهة حمراء صغيرة حلوة المذاق", category:"فواكه"},
  {word:"مستشفى", hint:"مكان يعالج فيه المرضى", category:"حياة"},
  {word:"كمبيوتر", hint:"جهاز نستخدمه للعمل والألعاب", category:"تكنولوجيا"},
  {word:"سفينة", hint:"وسيلة نقل كبيرة تسير في البحر", category:"مواصلات"},
  // صعبة (6 حروف فأكثر)
  {word:"فراشة", hint:"حشرة جميلة لها أجنحة ملونة", category:"حيوانات"},
  {word:"تمساح", hint:"حيوان كبير يعيش في النهر وله أسنان حادة", category:"حيوانات"},
  {word:"برتقال", hint:"فاكهة غنية بفيتامين سي", category:"فواكه"},
  {word:"مغناطيس", hint:"يجذب الحديد والمعادن", category:"علوم"},
  {word:"قوس قزح", hint:"ألوان جميلة تظهر في السماء بعد المطر", category:"طبيعة"},
  {word:"سلحفاة", hint:"حيوان بطيء يحمل بيته على ظهره", category:"حيوانات"},
  {word:"فانوس", hint:"نضيء به في رمضان", category:"حياة"},
  {word:"مظلة", hint:"تحمينا من المطر والشمس", category:"حياة"},
  {word:"زرافة", hint:"أطول حيوان في العالم ورقبتها طويلة", category:"حيوانات"},
  {word:"بطيخ", hint:"فاكهة كبيرة حمراء من الداخل في الصيف", category:"فواكه"}
];

const BEST_KEY = "wordPuzzleBest";
let order = [...WORDS.keys()];
let current = 0, score = 0, streak = 0, seconds = 0, timerId = null;
let selected = []; // indices into shuffled letters
let shuffled = [];
let hintUsed = false;

const $ = id => document.getElementById(id);

function shuffle(arr){
  const a = [...arr];
  for(let i=a.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); [a[i],a[j]]=[a[j],a[i]]; }
  return a;
}
function todayIndex(){
  const now = new Date();
  const day = Math.floor(now.getTime()/86400000);
  return Math.abs(day) % WORDS.length;
}
function levelFor(i){ return Math.min(5, Math.floor(i/6)+1); }

function startWord(){
  const item = WORDS[order[current]];
  shuffled = shuffle(item.word.replace(/ /g,"").split(""));
  // Keep the space in "قوس قزح": treat it as a fixed separator slot
  selected = []; hintUsed = false; seconds = 0;
  $("category").textContent = item.category;
  $("hintText").textContent = item.hint;
  $("message").textContent = "";
  $("message").className = "message";
  $("nextBtn").classList.add("hidden");
  $("level").textContent = levelFor(current);
  $("progressText").textContent = `الكلمة ${current+1} من ${WORDS.length}`;
  $("progressFill").style.width = `${(current/WORDS.length)*100}%`;
  renderSlots(); renderLetters();
  clearInterval(timerId);
  timerId = setInterval(()=>{ seconds++; $("timer").textContent = `⏱ ${seconds} ث`; }, 1000);
}
function renderSlots(){
  const item = WORDS[order[current]];
  const box = $("answerSlots"); box.innerHTML = "";
  item.word.split("").forEach((ch,i)=>{
    const s = document.createElement("button");
    s.className = "slot" + (selected[i]!==undefined ? " filled" : "");
    s.textContent = selected[i]!==undefined ? shuffled[selected[i]] : (ch===" " ? " " : "");
    if(ch===" "){ s.style.border="none"; s.style.background="transparent"; s.style.width="16px"; }
    s.onclick = ()=>{ if(selected[i]!==undefined){ const idx=selected[i]; selected[i]=undefined; renderSlots(); renderLetters(); } };
    box.appendChild(s);
  });
  // Space in the word is auto-filled
  const chars = item.word.split("");
  chars.forEach((ch,i)=>{ if(ch===" " && selected[i]===undefined) selected[i]=-1; });
}
function renderLetters(){
  const box = $("letterBank"); box.innerHTML = "";
  shuffled.forEach((ch,i)=>{
    const b = document.createElement("button");
    b.className = "letter" + (selected.includes(i) ? " used" : "");
    b.textContent = ch;
    b.onclick = ()=>{
      const empty = selected.findIndex((v,idx)=>v===undefined && WORDS[order[current]].word[idx]!==" ");
      if(empty===-1) return;
      selected[empty]=i; renderSlots(); renderLetters();
    };
    box.appendChild(b);
  });
}
function currentGuess(){
  const item = WORDS[order[current]];
  return item.word.split("").map((ch,i)=> selected[i]===-1 ? " " : (selected[i]!==undefined ? shuffled[selected[i]] : "")).join("");
}
$("checkBtn").onclick = ()=>{
  const item = WORDS[order[current]];
  if(currentGuess().length !== item.word.length || selected.some(v=>v===undefined)){
    $("message").textContent = "أكمل كل الحروف أولاً"; $("message").className="message bad"; return;
  }
  if(currentGuess()===item.word){
    const timeBonus = Math.max(0, 30-seconds)*2;
    const pts = 100 + timeBonus + (hintUsed?0:20) + streak*10;
    score += pts; streak++;
    $("score").textContent = score; $("streak").textContent = streak;
    $("message").textContent = `🎉 صحيح! +${pts} نقطة`; $("message").className="message good";
    $("progressFill").style.width = `${((current+1)/WORDS.length)*100}%`;
    clearInterval(timerId);
    $("nextBtn").classList.remove("hidden");
    $("nextBtn").textContent = current+1>=WORDS.length ? "🏆 عرض النتيجة" : "الكلمة التالية ➜";
    saveBest();
  } else {
    streak = 0; $("streak").textContent = 0;
    $("message").textContent = "❌ ليست صحيحة، حاول مرة أخرى"; $("message").className="message bad";
  }
};
$("hintBtn").onclick = ()=>{
  const item = WORDS[order[current]];
  const empty = selected.findIndex((v,idx)=>v===undefined && item.word[idx]!==" ");
  if(empty===-1) return;
  const correctChar = item.word[empty];
  const idx = shuffled.findIndex((ch,i)=>ch===correctChar && !selected.includes(i));
  if(idx===-1) return;
  selected[empty]=idx; hintUsed=true; score=Math.max(0,score-20); $("score").textContent=score;
  renderSlots(); renderLetters();
};
$("clearBtn").onclick = ()=>{ selected = WORDS[order[current]].word.split("").map(ch=>ch===" "?-1:undefined); renderSlots(); renderLetters(); };
$("nextBtn").onclick = ()=>{
  current++;
  if(current>=WORDS.length){ showWin(); return; }
  startWord();
};
$("dailyBtn").onclick = ()=>{
  order = [todayIndex(), ...shuffle([...WORDS.keys()].filter(i=>i!==todayIndex()))];
  current = 0; score = 0; streak = 0; $("score").textContent=0; $("streak").textContent=0;
  $("winBox").classList.add("hidden"); startWord();
};
$("restartBtn").onclick = ()=>{
  order = shuffle([...WORDS.keys()]); current=0; score=0; streak=0;
  $("score").textContent=0; $("streak").textContent=0;
  $("winBox").classList.add("hidden"); startWord();
};
function saveBest(){
  const best = Number(localStorage.getItem(BEST_KEY)||0);
  if(score>best) localStorage.setItem(BEST_KEY, String(score));
  $("best").textContent = Math.max(best, score);
}
function showWin(){
  clearInterval(timerId);
  $("winBox").classList.remove("hidden");
  $("finalScore").textContent = score;
  $("finalBest").textContent = localStorage.getItem(BEST_KEY)||score;
  $("progressFill").style.width = "100%";
}
// Init
$("dailyDate").textContent = new Date().toLocaleDateString("ar-EG",{day:"numeric",month:"long",year:"numeric"});
$("best").textContent = localStorage.getItem(BEST_KEY)||0;
order = shuffle(order);
startWord();
