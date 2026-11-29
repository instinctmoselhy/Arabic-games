// أسئلة معلومات عامة — 42 سؤالاً عربياً في 6 فئات
const QUESTIONS = [
  // عامة
  {c:"عامة", q:"ما هو أكبر محيط في العالم؟", o:["المحيط الأطلسي","المحيط الهادئ","المحيط الهندي","المحيط المتجمد"], a:1},
  {c:"عامة", q:"كم عدد أيام السنة الكبيسة؟", o:["365 يوماً","366 يوماً","364 يوماً","367 يوماً"], a:1},
  {c:"عامة", q:"ما هي أصغر دولة في العالم؟", o:["موناكو","الفاتيكان","سان مارينو","مالطا"], a:1},
  {c:"عامة", q:"ما هو أطول نهر في العالم؟", o:["نهر الأمازون","نهر النيل","نهر الفرات","نهر الدانوب"], a:1},
  {c:"عامة", q:"كم عدد ألوان قوس قزح؟", o:["5","6","7","8"], a:2},
  {c:"عامة", q:"ما هي اللغة الأكثر تحدثاً في العالم؟", o:["الإنجليزية","الإسبانية","الصينية (الماندرين)","العربية"], a:2},
  {c:"عامة", q:"ما هو أسرع حيوان بري؟", o:["الأسد","الفهد","الغزال","الحصان"], a:1},
  // علوم
  {c:"علوم", q:"ما هو الغاز الذي نتنفسه لنعيش؟", o:["ثاني أكسيد الكربون","النيتروجين","الأكسجين","الهيدروجين"], a:2},
  {c:"علوم", q:"كم عدد كواكب المجموعة الشمسية؟", o:["7","8","9","10"], a:1},
  {c:"علوم", q:"ما هو أقرب كوكب إلى الشمس؟", o:["الزهرة","الأرض","عطارد","المريخ"], a:2},
  {c:"علوم", q:"ما هو العنصر الكيميائي الذي يرمز له بـ H2O؟", o:["الملح","الأكسجين","الماء","الهيدروجين"], a:2},
  {c:"علوم", q:"ما هي وحدة قياس شدة التيار الكهربائي؟", o:["الفولت","الأمبير","الواط","الأوم"], a:1},
  {c:"علوم", q:"كم عدد عظام جسم الإنسان البالغ؟", o:["106","206","306","196"], a:1},
  {c:"علوم", q:"ما هو أكبر عضو في جسم الإنسان؟", o:["القلب","الكبد","الجلد","الرئة"], a:2},
  // تاريخ
  {c:"تاريخ", q:"في أي سنة قامت ثورة 1919 في مصر بقيادة سعد زغلول؟", o:["1919","1922","1882","1952"], a:0},
  {c:"تاريخ", q:"من هو أول رئيس للولايات المتحدة الأمريكية؟", o:["أبراهام لينكولن","توماس جيفرسون","جورج واشنطن","جون آدامز"], a:2},
  {c:"تاريخ", q:"أين بنيت الأهرامات؟", o:["العراق","مصر","اليونان","إيطاليا"], a:1},
  {c:"تاريخ", q:"من هو القائد الذي فتح الأندلس؟", o:["صلاح الدين","طارق بن زياد","خالد بن الوليد","عمرو بن العاص"], a:1},
  {c:"تاريخ", q:"متى انتهت الحرب العالمية الثانية؟", o:["1943","1944","1945","1946"], a:2},
  {c:"تاريخ", q:"من كتب مسرحية روميو وجولييت؟", o:["تشارلز ديكنز","وليم شكسبير","فيكتور هوغو","موليير"], a:1},
  {c:"تاريخ", q:"ما هي أقدم حضارة في التاريخ؟", o:["الحضارة الرومانية","الحضارة السومرية","الحضارة اليونانية","الحضارة الفرعونية"], a:1},
  // جغرافيا
  {c:"جغرافيا", q:"ما هي عاصمة اليابان؟", o:["سيول","بكين","طوكيو","بانكوك"], a:2},
  {c:"جغرافيا", q:"ما هي أكبر صحراء حارة في العالم؟", o:["صحراء الربع الخالي","الصحراء الكبرى","صحراء غوبي","صحراء أتاكاما"], a:1},
  {c:"جغرافيا", q:"ما هي عاصمة أستراليا؟", o:["سيدني","ملبورن","كانبرا","بيرث"], a:2},
  {c:"جغرافيا", q:"في أي قارة تقع دولة كينيا؟", o:["آسيا","أفريقيا","أوروبا","أمريكا الجنوبية"], a:1},
  {c:"جغرافيا", q:"ما هو أطول جبل في العالم؟", o:["جبل كليمنجارو","جبل إفرست","جبل مون بلان","جبل أكونكاغوا"], a:1},
  {c:"جغرافيا", q:"ما هي عاصمة كندا؟", o:["تورونتو","فانكوفر","أوتاوا","مونتريال"], a:2},
  {c:"جغرافيا", q:"ما هو البحر الذي يفصل بين أوروبا وأفريقيا؟", o:["البحر الأحمر","البحر المتوسط","بحر قزوين","البحر الأسود"], a:1},
  // رياضة
  {c:"رياضة", q:"كم عدد لاعبي فريق كرة القدم في الملعب؟", o:["9","10","11","12"], a:2},
  {c:"رياضة", q:"في أي رياضة تستخدم مضرباً وكرة صغيرة على طاولة؟", o:["التنس","كرة الريشة","تنس الطاولة","الاسكواش"], a:2},
  {c:"رياضة", q:"كم دقيقة تستغرق مباراة كرة القدم؟", o:["80 دقيقة","90 دقيقة","100 دقيقة","60 دقيقة"], a:1},
  {c:"رياضة", q:"أين أقيمت أول دورة ألعاب أولمبية حديثة؟", o:["روما","باريس","لندن","أثينا"], a:3},
  {c:"رياضة", q:"ما هي الرياضة التي يلعب فيها اللاعبون بكرة وعصا على الجليد؟", o:["كرة السلة","هوكي الجليد","الكريكيت","البيسبول"], a:1},
  {c:"رياضة", q:"كم عدد الحلقات في الشعار الأولمبي؟", o:["4","5","6","7"], a:1},
  {c:"رياضة", q:"في أي دولة نشأت رياضة الجودو؟", o:["الصين","كوريا","اليابان","تايلاند"], a:2},
  // فن
  {c:"فن", q:"من رسم لوحة الموناليزا؟", o:["فان جوخ","بيكاسو","ليوناردو دافنشي","مايكل أنجلو"], a:2},
  {c:"فن", q:"من هو مؤلف رواية «ألف ليلة وليلة»؟", o:["مؤلف واحد معروف","قصص شعبية من مصادر متعددة","نجيب محفوظ","طه حسين"], a:1},
  {c:"فن", q:"ما هي آلة موسيقية لها 88 مفتاحاً؟", o:["العود","الكمان","البيانو","الجيتار"], a:2},
  {c:"فن", q:"من كتب رواية «البؤساء»؟", o:["فيكتور هوغو","ألبير كامو","غوستاف فلوبير","إميل زولا"], a:0},
  {c:"فن", q:"ما هو اسم أم كلثوم الحقيقي؟", o:["فاطمة إبراهيم السيد البلتاجي","زينب محمد","أمينة أحمد","سعاد حسني"], a:0},
  {c:"فن", q:"كم عدد أوتار العود؟", o:["4","5","6","7"], a:1},
  {c:"فن", q:"من رسم لوحة «ليلة النجوم»؟", o:["فان جوخ","مونيه","رينوار","سيزان"], a:0}
];

const ROUND = 10, TIME_PER_Q = 20, BEST_KEY = "triviaBest";
let category = "all", round = [], idx = 0, score = 0, correct = 0, streak = 0;
let timeLeft = TIME_PER_Q, timerId = null, answered = false;

const $ = id => document.getElementById(id);
function shuffle(a){ const x=[...a]; for(let i=x.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); [x[i],x[j]]=[x[j],x[i]]; } return x; }

function startGame(){
  const pool = category==="all" ? QUESTIONS : QUESTIONS.filter(q=>q.c===category);
  round = shuffle(pool).slice(0, Math.min(ROUND, pool.length));
  idx = 0; score = 0; correct = 0; streak = 0;
  $("score").textContent = 0; $("streak").textContent = 0;
  $("winBox").classList.add("hidden"); $("startBtn").classList.add("hidden");
  showQuestion();
}
function showQuestion(){
  answered = false;
  const q = round[idx];
  $("qNum").textContent = `${idx+1}/${round.length}`;
  $("qCategory").textContent = q.c;
  $("questionText").textContent = q.q;
  $("message").textContent = ""; $("message").className = "message";
  $("nextBtn").classList.add("hidden");
  const box = $("options"); box.innerHTML = "";
  q.o.forEach((text,i)=>{
    const b = document.createElement("button");
    b.className = "opt"; b.textContent = text;
    b.onclick = ()=>answer(i, b);
    box.appendChild(b);
  });
  timeLeft = TIME_PER_Q; updateTimer();
  clearInterval(timerId);
  timerId = setInterval(()=>{
    timeLeft--; updateTimer();
    if(timeLeft<=0){ clearInterval(timerId); timeout(); }
  }, 1000);
}
function updateTimer(){
  $("timerFill").style.width = `${(timeLeft/TIME_PER_Q)*100}%`;
  $("timerFill").style.background = timeLeft<=5 ? "#ef4444" : "#22c55e";
  $("timerText").textContent = `${timeLeft} ث`;
}
function answer(i, btn){
  if(answered) return; answered = true; clearInterval(timerId);
  const q = round[idx];
  document.querySelectorAll(".opt").forEach(b=>b.disabled = true);
  if(i===q.a){
    correct++; streak++;
    const pts = 100 + timeLeft*5 + Math.min(streak-1,5)*10;
    score += pts;
    btn.classList.add("correct");
    $("message").textContent = `🎉 إجابة صحيحة! +${pts} نقطة`; $("message").className = "message good";
  } else {
    streak = 0;
    btn.classList.add("wrong");
    document.querySelectorAll(".opt")[q.a].classList.add("correct");
    $("message").textContent = `❌ الإجابة الصحيحة: ${q.o[q.a]}`; $("message").className = "message bad";
  }
  $("score").textContent = score; $("streak").textContent = streak;
  $("nextBtn").classList.remove("hidden");
  $("nextBtn").textContent = idx+1>=round.length ? "🏆 عرض النتيجة" : "السؤال التالي ➜";
}
function timeout(){
  if(answered) return; answered = true;
  streak = 0; $("streak").textContent = 0;
  const q = round[idx];
  document.querySelectorAll(".opt").forEach(b=>b.disabled = true);
  document.querySelectorAll(".opt")[q.a].classList.add("correct");
  $("message").textContent = `⏰ انتهى الوقت! الإجابة الصحيحة: ${q.o[q.a]}`; $("message").className = "message bad";
  $("nextBtn").classList.remove("hidden");
  $("nextBtn").textContent = idx+1>=round.length ? "🏆 عرض النتيجة" : "السؤال التالي ➜";
}
$("nextBtn").onclick = ()=>{ idx++; if(idx>=round.length) showResult(); else showQuestion(); };
$("startBtn").onclick = startGame;
$("againBtn").onclick = ()=>{ $("winBox").classList.add("hidden"); $("startBtn").classList.remove("hidden"); startGame(); };
document.querySelectorAll(".cat-btn").forEach(b=> b.onclick = ()=>{
  category = b.dataset.cat;
  document.querySelectorAll(".cat-btn").forEach(x=>x.classList.toggle("active", x===b));
});
function showResult(){
  clearInterval(timerId);
  const best = Number(localStorage.getItem(BEST_KEY)||0);
  if(score>best) localStorage.setItem(BEST_KEY, String(score));
  $("best").textContent = Math.max(best, score);
  $("finalScore").textContent = score;
  $("finalCorrect").textContent = correct;
  $("finalBest").textContent = Math.max(best, score);
  const grade = correct>=9 ? ["🏆 ممتاز!", "معلوماتك قوية جداً، أنت عبقري!"]
    : correct>=7 ? ["👏 جيد جداً!", "نتيجة رائعة، جرّب مرة أخرى للوصول للعلامة الكاملة."]
    : correct>=5 ? ["🙂 جيد!", "نتيجة لا بأس بها، تدرّب أكثر وستتحسن."]
    : ["💪 لا تستسلم!", "العب مرة أخرى وستتحسن نتيجتك بالتأكيد."];
  $("gradeTitle").textContent = grade[0]; $("gradeText").textContent = grade[1];
  $("winBox").classList.remove("hidden");
}
$("best").textContent = localStorage.getItem(BEST_KEY)||0;
