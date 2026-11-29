// سوق مصر — تاجر شاطر: اشترِ رخيصاً، بِع غالياً، فاصل مع الزباين، وكبّر دكانك
const START_MONEY = 200, TARGET = 1000, TOTAL_DAYS = 7;

const GOODS = [
  { id: "tomato",  name: "طماطم",  emoji: "🍅", base: 8,  perish: true,  unit: "كيلو" },
  { id: "onion",   name: "بصل",    emoji: "🧅", base: 10, perish: true,  unit: "كيلو" },
  { id: "mango",   name: "مانجو",  emoji: "🥭", base: 35, perish: true,  unit: "كيلو" },
  { id: "fish",    name: "سمك",    emoji: "🐟", base: 45, perish: true,  unit: "كيلو" },
  { id: "spices",  name: "توابل",  emoji: "🌶️", base: 60, perish: false, unit: "كيس" },
  { id: "cloth",   name: "قماش",   emoji: "🧵", base: 80, perish: false, unit: "متر" },
  { id: "beans",   name: "فول",    emoji: "🫘", base: 12, perish: false, unit: "كيلو" },
  { id: "orange",  name: "برتقال", emoji: "🍊", base: 15, perish: true,  unit: "كيلو" },
];

const EVENTS = [
  { id: "none",      name: "يوم عادي",        text: "السوق هادي والأسعار مستقرة.",            priceMul: {},                          customers: 0 },
  { id: "mango",     name: "🥭 موسم المانجو!", text: "المانجو رخيصة في الجملة والزباين عايزينها.", priceMul: { mango: 0.6 },           customers: 1, demand: "mango" },
  { id: "ramadan",   name: "🌙 زحمة رمضان",    text: "زحمة كبيرة! زباين كتير والأسعار طالعة.",    priceMul: {},                          customers: 3, sellMul: 1.15 },
  { id: "inflation", name: "📈 غلاء",          text: "الأسعار كلها غليت 30% في الجملة.",          priceMul: { all: 1.3 },                customers: 0 },
  { id: "rain",      name: "🌧️ مطر",          text: "المطر قلّل الزباين النهاردة.",               priceMul: {},                          customers: -2 },
  { id: "eid",       name: "🎉 العيد قرّب",    text: "الطلب على القماش والتوابل زاد.",            priceMul: { cloth: 1.2, spices: 1.2 }, customers: 2, demand: "cloth" },
  { id: "fishday",   name: "🎣 يوم السمك",     text: "الصيادين جابوا سمك كتير، سعره نزل.",        priceMul: { fish: 0.65 },              customers: 1, demand: "fish" },
];

const NAMES = [
  ["🧕", "أم أحمد"], ["👨‍🌾", "عم سيد"], ["👵", "ست فاطمة"], ["👨", "أبو علي"],
  ["🧕", "خالة نعيمة"], ["👴", "عم حسن"], ["👩", "مدام سارة"], ["👨‍💼", "أستاذ محمود"],
  ["🧕", "أم كريم"], ["👨‍🦳", "عم رمضان"],
];

const UPGRADES = [
  { key: "stall",  name: "🏪 دكان أكبر",  desc: "زباين أكتر كل يوم (+2 زبون)", cost: lvl => (lvl === 0 ? 150 : 300), max: 2 },
  { key: "fridge", name: "🧊 تلاجة",     desc: "البضاعة الطازة بتبوظ أقل (التلف من 30% لـ 10%)", cost: () => 120, max: 1 },
  { key: "ads",    name: "📢 إعلان",     desc: "+2 زبون كل يوم و +10 سمعة", cost: () => 100, max: 1 },
];

let S = null;
let soundOn = true;
let audioCtx = null;

const $ = id => document.getElementById(id);
const rand = n => Math.floor(Math.random() * n);
const goodById = id => GOODS.find(g => g.id === id);
const bestKey = "souqBestMoney";
const getBest = () => Number((typeof localStorage !== "undefined" && localStorage.getItem(bestKey)) || 0);

// ---------- الصوت (Web Audio — بدون ملفات خارجية) ----------
function tone(freq, dur, type, delay) {
  if (!soundOn) return;
  try {
    if (typeof AudioContext === "undefined" && typeof webkitAudioContext === "undefined") return;
    audioCtx = audioCtx || new (AudioContext || webkitAudioContext)();
    const t = audioCtx.currentTime + (delay || 0);
    const o = audioCtx.createOscillator(), g = audioCtx.createGain();
    o.type = type || "sine"; o.frequency.setValueAtTime(freq, t);
    g.gain.setValueAtTime(0.08, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.connect(g); g.connect(audioCtx.destination);
    o.start(t); o.stop(t + dur);
  } catch (e) { /* الصوت اختياري — تجاهل أي خطأ */ }
}
const sndCoin = () => { tone(880, 0.08); tone(1318, 0.14, "sine", 0.08); };
const sndFail = () => tone(160, 0.25, "sawtooth");
const sndClick = () => tone(600, 0.05);

// ---------- حالة اللعبة ----------
function newGame() {
  S = {
    money: START_MONEY, day: 1, rep: 50,
    inv: {}, qtySel: {}, prices: {}, prevPrices: {},
    event: EVENTS[0], customers: [], custIdx: 0, customer: null,
    soldToday: 0, profitToday: 0, spoiled: {},
    upgrades: { stall: 0, fridge: false, ads: false },
    over: false, won: false,
  };
  GOODS.forEach(g => { S.inv[g.id] = 0; S.qtySel[g.id] = 1; });
  rollPrices();
  return S;
}

function rollPrices() {
  S.prevPrices = Object.assign({}, S.prices);
  GOODS.forEach(g => {
    let mul = 0.7 + Math.random() * 0.7;
    if (S.event.priceMul.all) mul *= S.event.priceMul.all;
    if (S.event.priceMul[g.id]) mul *= S.event.priceMul[g.id];
    S.prices[g.id] = Math.max(1, Math.round(g.base * mul));
  });
}

function rollEvent() {
  S.event = S.day === 1 ? EVENTS[0] : EVENTS[1 + rand(EVENTS.length - 1)];
}

function totalQty() { return GOODS.reduce((s, g) => s + (S.inv[g.id] || 0), 0); }

function calcCustomers() {
  let n = 3 + Math.floor(S.rep / 25) + S.upgrades.stall * 2 + (S.upgrades.ads ? 2 : 0) + (S.event.customers || 0);
  return Math.max(1, Math.min(9, n));
}

// ---------- الشاشات ----------
function showScreen(id) {
  ["startScreen", "marketScreen", "sellScreen", "summaryScreen", "endScreen"].forEach(s => {
    const el = $(s); if (el) el.classList.add("hidden");
  });
  const el = $(id); if (el) el.classList.remove("hidden");
}

function renderStats() {
  $("money").textContent = S.money;
  $("dayLabel").textContent = `اليوم ${S.day} / ${TOTAL_DAYS}`;
  $("repLabel").textContent = S.rep;
  $("targetLabel").textContent = TARGET;
  $("best").textContent = Math.max(getBest(), S.money);
}

// ---------- سوق الجملة ----------
function priceChangeHtml(g) {
  const prev = S.prevPrices[g.id];
  if (!prev || prev === S.prices[g.id]) return `<span>—</span>`;
  const pct = Math.round(((S.prices[g.id] - prev) / prev) * 100);
  return S.prices[g.id] < prev
    ? `<span class="up">▼ ${-pct}% فرصة!</span>`
    : `<span class="down">▲ +${pct}%</span>`;
}

function renderMarket() {
  $("marketDay").textContent = `اليوم ${S.day}`;
  $("eventBanner").textContent = `${S.event.name} — ${S.event.text}`;
  const list = $("marketList");
  list.innerHTML = GOODS.map(g => {
    const price = S.prices[g.id], qty = S.qtySel[g.id] || 1, cost = price * qty;
    return `<div class="good-row">
      <div class="good-ico">${g.emoji}</div>
      <div class="good-info"><b>${g.name}</b>
        <small>${price} جنيه / ${g.unit} · ${priceChangeHtml(g)}<br>عندك: ${S.inv[g.id]} ${g.unit}${g.perish ? " · ⚠️ بيبوظ" : ""}</small></div>
      <div class="qty">
        <button data-dec="${g.id}" aria-label="قلل">−</button><span>${qty}</span><button data-inc="${g.id}" aria-label="زوّد">+</button>
      </div>
      <button class="buy-btn" data-buy="${g.id}" ${S.money < cost ? "disabled" : ""}>اشترِ ${cost} 💰</button>
    </div>`;
  }).join("");
  list.querySelectorAll("[data-inc]").forEach(b => b.onclick = () => { S.qtySel[b.dataset.inc] = Math.min(10, (S.qtySel[b.dataset.inc] || 1) + 1); sndClick(); renderMarket(); });
  list.querySelectorAll("[data-dec]").forEach(b => b.onclick = () => { S.qtySel[b.dataset.dec] = Math.max(1, (S.qtySel[b.dataset.dec] || 1) - 1); sndClick(); renderMarket(); });
  list.querySelectorAll("[data-buy]").forEach(b => b.onclick = () => buyGood(b.dataset.buy, S.qtySel[b.dataset.buy] || 1));

  const up = $("upgradesList");
  up.innerHTML = UPGRADES.map(u => {
    const lvl = u.key === "stall" ? S.upgrades.stall : (S.upgrades[u.key] ? 1 : 0);
    const maxed = lvl >= u.max;
    const cost = maxed ? 0 : u.cost(lvl);
    const owned = u.key === "stall" ? `المستوى الحالي: ${lvl} / ${u.max}` : (lvl ? "✅ اشتريتها" : "لسه مش عندك");
    return `<div class="upg">
      <div class="upg-ico">${u.name.split(" ")[0]}</div>
      <div class="upg-info"><b>${u.name}</b><small>${u.desc}<br>${owned}</small></div>
      <button class="buy-btn" data-upg="${u.key}" ${maxed || S.money < cost ? "disabled" : ""}>${maxed ? "تم ✅" : "اشترِ " + cost + " 💰"}</button>
    </div>`;
  }).join("");
  up.querySelectorAll("[data-upg]").forEach(b => b.onclick = () => buyUpgrade(b.dataset.upg));
  renderStats();
}

function buyGood(id, qty) {
  const g = goodById(id), cost = S.prices[id] * qty;
  if (S.money < cost) { $("marketMsg").textContent = "😅 فلوسك مش كفاية!"; return false; }
  S.money -= cost; S.inv[id] += qty; S.qtySel[id] = 1;
  $("marketMsg").textContent = `✅ اشتريت ${qty} ${g.unit} ${g.name} بـ ${cost} جنيه`;
  sndCoin(); renderMarket();
  return true;
}

function buyUpgrade(key) {
  const u = UPGRADES.find(x => x.key === key);
  const lvl = key === "stall" ? S.upgrades.stall : (S.upgrades[key] ? 1 : 0);
  if (lvl >= u.max) return false;
  const cost = u.cost(lvl);
  if (S.money < cost) { $("marketMsg").textContent = "😅 فلوسك مش كفاية للترقية دي!"; return false; }
  S.money -= cost;
  if (key === "stall") S.upgrades.stall++;
  else if (key === "fridge") S.upgrades.fridge = true;
  else if (key === "ads") { S.upgrades.ads = true; S.rep = Math.min(100, S.rep + 10); }
  $("marketMsg").textContent = `🎉 اشتريت: ${u.name}!`;
  sndCoin(); renderMarket();
  return true;
}

// ---------- البيع للزباين ----------
function makeCustomer() {
  const stocked = GOODS.filter(g => S.inv[g.id] > 0);
  let g;
  if (stocked.length && Math.random() < 0.8) g = stocked[rand(stocked.length)];
  else g = GOODS[rand(GOODS.length)];
  if (S.event.demand && Math.random() < 0.4) g = goodById(S.event.demand);
  const qty = 1 + rand(3);
  const sellMul = S.event.sellMul || 1;
  const offer = Math.max(1, Math.round(S.prices[g.id] * (1.15 + Math.random() * 0.6) * sellMul));
  const nm = NAMES[rand(NAMES.length)];
  return { good: g, qty, offer, emoji: nm[0], name: nm[1] };
}

function startSelling() {
  if (totalQty() === 0) { $("marketMsg").textContent = "🛒 لازم تشتري بضاعة الأول عشان تبيعها!"; return false; }
  const n = calcCustomers();
  S.customers = Array.from({ length: n }, () => makeCustomer());
  S.custIdx = 0; S.soldToday = 0; S.profitToday = 0; S.spoiled = {};
  $("sellLog").innerHTML = "";
  $("sellMsg").textContent = "";
  $("endSellBtn").classList.add("hidden");
  showScreen("sellScreen");
  renderCustomer();
  return true;
}

function renderCustomer() {
  const c = S.customers[S.custIdx];
  S.customer = c;
  $("custCount").textContent = `الزبون ${S.custIdx + 1} من ${S.customers.length}`;
  $("custEmoji").textContent = c.emoji;
  $("custName").textContent = c.name;
  $("custWant").textContent = `عايز ${c.qty} ${c.good.unit} ${c.good.name} ${c.good.emoji}`;
  $("custOffer").textContent = c.offer * c.qty;
  $("custHint").textContent = `سعر الجملة النهاردة: ${S.prices[c.good.id]} جنيه / ${c.good.unit} · عندك ${S.inv[c.good.id]} ${c.good.unit}`;
  ["acceptBtn", "haggleBtn", "rejectBtn"].forEach(id => { $(id).disabled = false; });
  renderStats();
}

function logSell(text) {
  const d = document.createElement("div");
  d.textContent = text;
  $("sellLog").appendChild(d);
}

function doSale(unitPrice, label) {
  const c = S.customer;
  const revenue = unitPrice * c.qty;
  const profit = revenue - S.prices[c.good.id] * c.qty;
  S.money += revenue; S.inv[c.good.id] -= c.qty;
  S.soldToday += c.qty; S.profitToday += profit;
  S.rep = Math.min(100, S.rep + 1);
  sndCoin();
  logSell(`✅ بعت ${c.qty} ${c.good.unit} ${c.good.name} لـ ${c.name} بـ ${revenue} جنيه (${label})`);
}

function acceptOffer() {
  const c = S.customer;
  if (S.inv[c.good.id] < c.qty) {
    $("sellMsg").textContent = `😅 معندكش كفاية ${c.good.name}! ${c.name} مشي زعلان.`;
    S.rep = Math.max(0, S.rep - 2); sndFail();
    logSell(`❌ ${c.name} مشي — معندكش ${c.good.name} كفاية`);
    nextCustomer(); return false;
  }
  doSale(c.offer, "بيع عادي");
  $("sellMsg").textContent = `💰 بعت بـ ${c.offer * c.qty} جنيه!`;
  nextCustomer(); return true;
}

function haggle() {
  const c = S.customer;
  if (S.inv[c.good.id] < c.qty) {
    $("sellMsg").textContent = `😅 معندكش كفاية ${c.good.name}! مفيش حاجة تفاصل عليها.`;
    nextCustomer(); return false;
  }
  const counter = Math.round(c.offer * 1.15);
  const chance = Math.min(0.85, 0.45 + S.rep / 200);
  if (Math.random() < chance) {
    doSale(counter, "فصال ناجح 🎉");
    S.rep = Math.min(100, S.rep + 1);
    $("sellMsg").textContent = `🎉 الفصال نجح! ${c.name} وافق على ${counter * c.qty} جنيه.`;
    nextCustomer(); return true;
  }
  S.rep = Math.max(0, S.rep - 2); sndFail();
  $("sellMsg").textContent = `😤 ${c.name} زعل ومشي: «غالي أوي! مش هشتري!»`;
  logSell(`😤 ${c.name} رفض الفصال ومشي`);
  nextCustomer(); return false;
}

function rejectCustomer() {
  const c = S.customer;
  $("sellMsg").textContent = `🚶 رفضت عرض ${c.name} (${c.offer * c.qty} جنيه).`;
  logSell(`🚶 رفضت عرض ${c.name}`);
  nextCustomer();
}

function nextCustomer() {
  S.custIdx++;
  renderStats();
  if (S.custIdx >= S.customers.length) {
    $("sellMsg").textContent = "🌙 خلص زباين النهاردة! اقفل الدكان.";
    ["acceptBtn", "haggleBtn", "rejectBtn"].forEach(id => { $(id).disabled = true; });
    $("endSellBtn").classList.remove("hidden");
  } else {
    renderCustomer();
  }
}

// ---------- نهاية اليوم ----------
function applySpoilage() {
  S.spoiled = {};
  GOODS.forEach(g => {
    if (!g.perish || !S.inv[g.id]) return;
    const rate = g.id === "fish" ? (S.upgrades.fridge ? 0.15 : 0.5) : (S.upgrades.fridge ? 0.1 : 0.3);
    const lost = Math.floor(S.inv[g.id] * rate);
    if (lost > 0) { S.inv[g.id] -= lost; S.spoiled[g.id] = lost; }
  });
  return S.spoiled;
}

function endDay() {
  applySpoilage();
  if (S.money <= 0 && totalQty() === 0) { endGame(false, "فلّست!"); return; }
  if (S.day >= TOTAL_DAYS) {
    if (S.money >= TARGET) endGame(true, "");
    else endGame(false, "خلصت الـ 7 أيام");
    return;
  }
  const spoiledText = Object.keys(S.spoiled).length
    ? "<br>🥀 بضاعة باظت: " + Object.keys(S.spoiled).map(id => `${S.spoiled[id]} ${goodById(id).name}`).join("، ")
    : "<br>✅ مفيش بضاعة باظت النهاردة!";
  $("sumDay").textContent = S.day;
  $("sumText").innerHTML = `بعت النهاردة: <strong>${S.soldToday}</strong> قطعة<br>` +
    `💰 مكسب اليوم: <strong>${S.profitToday}</strong> جنيه<br>` +
    `💵 فلوسك دلوقتي: <strong>${S.money}</strong> جنيه (الهدف ${TARGET})<br>` +
    `⭐ سمعتك: <strong>${S.rep}</strong>${spoiledText}`;
  showScreen("summaryScreen");
  renderStats();
}

function nextDay() {
  S.day++;
  rollEvent();
  rollPrices();
  $("marketMsg").textContent = "";
  showScreen("marketScreen");
  renderMarket();
}

function endGame(won, reason) {
  S.over = true; S.won = won;
  const best = Math.max(getBest(), S.money);
  try { localStorage.setItem(bestKey, String(best)); } catch (e) {}
  $("endTitle").textContent = won ? "🎉 مبروك يا تاجر شاطر!" : "😢 خلصت اللعبة!";
  $("endText").textContent = won
    ? `وصلت لـ ${S.money} جنيه في ${TOTAL_DAYS} أيام — دكانك بقى أشهر دكان في السوق!`
    : `${reason} — وصلت لـ ${S.money} جنيه، والهدف كان ${TARGET} جنيه. جرّب تاني، الأسعار والزباين بيتغيروا كل مرة!`;
  $("finalMoney").textContent = S.money;
  $("finalBest").textContent = best;
  showScreen("endScreen");
  renderStats();
}

function startGame() {
  newGame();
  renderStats();
  showScreen("marketScreen");
  renderMarket();
}

// ---------- ربط الأزرار ----------
$("startBtn").onclick = () => { sndClick(); startGame(); };
$("toSellBtn").onclick = () => { sndClick(); startSelling(); };
$("acceptBtn").onclick = () => acceptOffer();
$("haggleBtn").onclick = () => haggle();
$("rejectBtn").onclick = () => rejectCustomer();
$("endSellBtn").onclick = () => { sndClick(); endDay(); };
$("nextDayBtn").onclick = () => { sndClick(); nextDay(); };
$("replayBtn").onclick = () => { sndClick(); startGame(); };
$("soundBtn").onclick = () => {
  soundOn = !soundOn;
  $("soundBtn").textContent = soundOn ? "🔊 الصوت: شغال" : "🔇 الصوت: مقفول";
};
try { $("best").textContent = getBest(); } catch (e) {}
newGame();
renderStats();
showScreen("startScreen");

if (typeof window !== "undefined") {
  window.__test = {
    GOODS, EVENTS, newGame, startGame, buyGood, buyUpgrade, startSelling,
    makeCustomer, acceptOffer, haggle, rejectCustomer, endDay, nextDay,
    calcCustomers, applySpoilage,
    setMoney: m => { S.money = m; },
    wholesalePrice: id => S.prices[id],
    state: () => JSON.parse(JSON.stringify({
      money: S.money, day: S.day, rep: S.rep, inv: S.inv, prices: S.prices,
      event: S.event.id, customers: S.customers.length, custIdx: S.custIdx,
      soldToday: S.soldToday, profitToday: S.profitToday, spoiled: S.spoiled,
      upgrades: S.upgrades, over: S.over, won: S.won,
    })),
  };
}
