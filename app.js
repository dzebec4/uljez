"use strict";

/**
 * 7 kategorija, svaka ima >= 50 pojmova.
 * Sve su originalno složeni pojmovi (ne kopija iz tuđe igre).
 */
const WORDS = {
  "Ljudi & uloge": [
    "učitelj","profesor","doktor","medicinska sestra","policajac","vatrogasac","kuhar","konobar","vozač","pilot",
    "stjuardesa","sportaš","glumac","pjevač","DJ","fotograf","novinar","odvjetnik","sudac","frizer",
    "kozmetičarka","automehaničar","električar","programer","dizajner","arhitekt","građevinar","farmer","ribar","poštar",
    "prodavač","blagajnica","menadžer","direktor","tajnica","računovođa","bankar","student","učenik","roditelj",
    "baka","djed","susjed","turist","vodič","trener","fizioterapeut","psiholog","svećenik","vojnik"
  ],

  "Mjesta & lokacije": [
    "škola","bolnica","policijska postaja","vatrogasna postaja","restoran","kafić","bar","noćni klub","kino","kazalište",
    "stadion","teretana","bazen","plaža","more","otok","planina","šuma","park","igralište",
    "trg","muzej","knjižnica","trgovina","supermarket","tržnica","benzinska postaja","autobusni kolodvor","željeznički kolodvor","zračna luka",
    "avion","autobus","vlak","tramvaj","brod","luka","hotel","apartman","kamp","ured",
    "tvornica","gradilište","garaža","stan","kuća","balkon","podrum","tavan","WC","sauna"
  ],

  "Apstraktni pojmovi & stanja": [
    "sreća","tuga","bijes","strah","ljubav","mržnja","stres","opuštanje","dosada","uzbuđenje",
    "iznenađenje","sram","ponos","zavist","nada","očaj","mir","kaos","sloboda","odgovornost",
    "pravda","nepravda","vjera","sumnja","hrabrost","kukavičluk","znatiželja","inspiracija","motivacija","lijenost",
    "disciplina","fokus","kreativnost","mašta","tajna","laž","istina","povjerenje","izdaja","tradicija",
    "promjena","uspjeh","neuspjeh","rizik","sigurnost","nostalgija","empatija","agresija","strpljenje","pohlepa"
  ],

  "Hrana & piće": [
    "pizza","burek","ćevapi","pljeskavica","sarma","pašticada","rižoto","tjestenina","hamburger","sendvič",
    "juha","salata","kruh","sir","kajmak","pršut","kulen","riba","lignje","škampi",
    "piletina","teletina","janjetina","krumpir","paprika","rajčica","krastavac","luk","češnjak","jabuka",
    "banana","naranča","jagode","lubenica","kolač","torta","palačinke","krafna","čokolada","sladoled",
    "kava","čaj","sok","voda","mineralna voda","pivo","vino","rakija","smoothie","jogurt"
  ],

  "Predmeti & stvari": [
    "mobitel","laptop","tablet","televizor","daljinski upravljač","punjač","powerbank","slušalice","zvučnik","pametni sat",
    "novčanik","ključevi","torba","ruksak","jakna","majica","hlače","tenisice","kapa","naočale",
    "kišobran","boca","šalica","čaša","tanjur","vilica","nož","žlica","lonac","tava",
    "hladnjak","pećnica","mikrovalna","toster","usisavač","metla","krpa","sapun","šampon","četkica za zube",
    "pasta za zube","ručnik","jastuk","deka","krevet","stol","stolica","sofa","lampa","ogledalo"
  ],

  "Aktivnosti & radnje": [
    "trčanje","hodanje","planinarenje","plivanje","bicikliranje","vožnja auta","putovanje","kampiranje","kuhanje","pečenje",
    "čišćenje","pranje suđa","pranje rublja","učenje","čitanje","pisanje","crtanje","slikanje","fotografiranje","igranje nogometa",
    "igranje košarke","tenis","odbojka","yoga","trening u teretani","meditacija","spavanje","drijemanje","gledanje filma","slušanje glazbe",
    "sviranje gitare","plesanje","pjevanje","kupovina","šoping","druženje","izlazak","razgovor","flert","poljubac",
    "rođendan","slavlje","pijuckanje","kušanje vina","ribolov","vrtlarenje","roštiljanje","pričanje viceva","tračanje","surfanje internetom"
  ],

  "Zabava & pop kultura": [
    "film","serija","dokumentarac","animirani film","crtić","kazališna predstava","mjuzikl","opera","koncert","festival",
    "stand-up","skeč","komedija","drama","horor","akcija","romansa","znanstvena fantastika","reality show","kviz",
    "talk show","radio emisija","podcast","audioknjiga","roman","strip","manga","videoigra","društvena igra","kartaška igra",
    "puzzle","šah","kvizanje","karaoke","DJ set","plesni klub","bingeanje serije","streamanje uživo","e-sport","cosplay",
    "fanfiction","memovi","viralni video","influencer","vlog","društvene mreže","selfie","playlist","top lista","glazbeni spot"
  ],
};

const $ = (sel) => document.querySelector(sel);

const screens = {
  setup: $("#screen-setup"),
  reveal: $("#screen-reveal"),
  discuss: $("#screen-discuss"),
  end: $("#screen-end"),
};

function showScreen(name) {
  Object.values(screens).forEach((s) => s.classList.remove("active"));
  screens[name].classList.add("active");
}

function randomInt(min, maxInclusive) {
  return Math.floor(Math.random() * (maxInclusive - min + 1)) + min;
}

function randomItem(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

function formatMMSS(totalSeconds) {
  const m = Math.floor(totalSeconds / 60);
  const s = totalSeconds % 60;
  return String(m).padStart(2, "0") + ":" + String(s).padStart(2, "0");
}

const state = {
  players: 5,
  category: null,
  word: null,
  impostor: null,          // 1..players
  currentPlayer: 1,        // 1..players
  revealShown: false,
  revealLocked: false,     // nakon “Sakrij” zabranjujemo ponovno “Prikaži” tom igraču
  discussionSeconds: 300,
  timerInterval: null,
  timerRunning: false,
  timerRemaining: 300,
};

// UI elementi
const playerCountEl = $("#playerCount");
const categorySelectEl = $("#categorySelect");
const chooseWrapEl = $("#chooseWrap");
const discussionMinutesEl = $("#discussionMinutes");

const startBtn = $("#startBtn");

const revealPlayerLabel = $("#revealPlayerLabel");
const revealCategoryLabel = $("#revealCategoryLabel");
const revealCard = $("#revealCard");
const revealMain = $("#revealMain");
const revealSub = $("#revealSub");
const revealBtn = $("#revealBtn");
const nextPlayerBtn = $("#nextPlayerBtn");
const allSeenBtn = $("#allSeenBtn");
const backToSetupBtn = $("#backToSetupBtn");

const discussCategory = $("#discussCategory");
const timerDisplay = $("#timerDisplay");
const timerStartPause = $("#timerStartPause");
const timerReset = $("#timerReset");
const showSolutionBtn = $("#showSolutionBtn");

const endImpostor = $("#endImpostor");
const endWord = $("#endWord");
const endCategory = $("#endCategory");
const newGameBtn = $("#newGameBtn");

// 1) Napuni dropdown kategorijama
function initCategorySelect() {
  const cats = Object.keys(WORDS);
  categorySelectEl.innerHTML = "";
  for (const c of cats) {
    const opt = document.createElement("option");
    opt.value = c;
    opt.textContent = c;
    categorySelectEl.appendChild(opt);
  }
}

initCategorySelect();

// 2) Prikaži/ sakrij dropdown ovisno o izboru
function updateCategoryModeUI() {
  const mode = document.querySelector('input[name="catMode"]:checked').value;
  chooseWrapEl.classList.toggle("hidden", mode !== "choose");
}

document.querySelectorAll('input[name="catMode"]').forEach((r) => {
  r.addEventListener("change", updateCategoryModeUI);
});
updateCategoryModeUI();

// 3) Start igre
function startGame() {
  const players = Number(playerCountEl.value);
  if (!Number.isInteger(players) || players < 3 || players > 20) {
    alert("Upiši broj igrača od 3 do 20.");
    return;
  }

  const minutes = Number(discussionMinutesEl.value);
  if (!Number.isFinite(minutes) || minutes < 1 || minutes > 20) {
    alert("Vrijeme rasprave mora biti 1–20 minuta.");
    return;
  }

  const mode = document.querySelector('input[name="catMode"]:checked').value;

  const categories = Object.keys(WORDS);
  let category = null;

  if (mode === "choose") {
    category = categorySelectEl.value;
  } else {
    category = randomItem(categories);
  }

  const word = randomItem(WORDS[category]);
  const impostor = randomInt(1, players);

  state.players = players;
  state.category = category;
  state.word = word;
  state.impostor = impostor;
  state.currentPlayer = 1;

  state.revealShown = false;
  state.revealLocked = false;

  state.discussionSeconds = Math.round(minutes * 60);
  state.timerRemaining = state.discussionSeconds;
  stopTimerUI();

  updateRevealScreen();
  showScreen("reveal");
}

startBtn.addEventListener("click", startGame);

// 4) Reveal ekran
function updateRevealScreen() {
  revealPlayerLabel.textContent = `Igrač ${state.currentPlayer} / ${state.players}`;
  revealCategoryLabel.textContent = `Kategorija: ${state.category}`;

  // sakrij karticu na početku svakog igrača
  revealCard.classList.add("hidden");
  revealBtn.textContent = "Prikaži moj pojam";
  nextPlayerBtn.disabled = true;
  allSeenBtn.classList.add("hidden");

  // Ako smo prošli sve igrače
  if (state.currentPlayer > state.players) {
    allSeenBtn.classList.remove("hidden");
    revealBtn.classList.add("hidden");
    nextPlayerBtn.classList.add("hidden");
    revealCard.classList.add("hidden");
    revealPlayerLabel.textContent = "Svi su vidjeli!";
    revealCategoryLabel.textContent = `Kategorija: ${state.category}`;
    return;
  } else {
    revealBtn.classList.remove("hidden");
    nextPlayerBtn.classList.remove("hidden");
  }
}

function showRevealCard() {
  revealCard.classList.remove("hidden");

  const isImpostor = state.currentPlayer === state.impostor;

  if (isImpostor) {
    revealMain.textContent = "TI SI IMPOSTOR";
    revealSub.textContent = "Znaš samo kategoriju. Blefiraj pametno 😄";
  } else {
    revealMain.textContent = state.word;
    revealSub.textContent = "Ne govori pojam naglas. Opisuj ga indirektno.";
  }
}

function hideRevealCard() {
  revealCard.classList.add("hidden");
}

revealBtn.addEventListener("click", () => {
  if (state.currentPlayer > state.players) return;

  if (!state.revealShown && !state.revealLocked) {
    // Prikaži
    state.revealShown = true;
    showRevealCard();
    revealBtn.textContent = "Sakrij";
    nextPlayerBtn.disabled = true;
    return;
  }

  if (state.revealShown) {
    // Sakrij i zaključaj
    state.revealShown = false;
    state.revealLocked = true;
    hideRevealCard();
    revealBtn.textContent = "Prikaži moj pojam";
    nextPlayerBtn.disabled = false;
  }
});

nextPlayerBtn.addEventListener("click", () => {
  if (state.currentPlayer > state.players) return;

  // pređi na sljedećeg igrača
  state.currentPlayer += 1;
  state.revealShown = false;
  state.revealLocked = false;
  updateRevealScreen();

  // ako smo prešli sve, pokaži “Svi su vidjeli”
  if (state.currentPlayer > state.players) {
    updateRevealScreen();
  }
});

allSeenBtn.addEventListener("click", () => {
  discussCategory.textContent = state.category;
  timerDisplay.textContent = formatMMSS(state.timerRemaining);
  showScreen("discuss");
});

backToSetupBtn.addEventListener("click", () => {
  stopTimerUI();
  showScreen("setup");
});

// 5) Timer
function startTimer() {
  if (state.timerRunning) return;
  state.timerRunning = true;
  timerStartPause.textContent = "Pauza";

  state.timerInterval = setInterval(() => {
    state.timerRemaining -= 1;
    if (state.timerRemaining <= 0) {
      state.timerRemaining = 0;
      timerDisplay.textContent = formatMMSS(state.timerRemaining);
      stopTimerUI();
      // lagani feedback na mobu ako postoji:
      if ("vibrate" in navigator) navigator.vibrate(250);
      return;
    }
    timerDisplay.textContent = formatMMSS(state.timerRemaining);
  }, 1000);
}

function pauseTimer() {
  state.timerRunning = false;
  timerStartPause.textContent = "Nastavi";
  clearInterval(state.timerInterval);
  state.timerInterval = null;
}

function stopTimerUI() {
  state.timerRunning = false;
  timerStartPause.textContent = "Start";
  clearInterval(state.timerInterval);
  state.timerInterval = null;
}

timerStartPause.addEventListener("click", () => {
  if (!state.timerRunning) startTimer();
  else pauseTimer();
});

timerReset.addEventListener("click", () => {
  pauseTimer();
  state.timerRemaining = state.discussionSeconds;
  timerDisplay.textContent = formatMMSS(state.timerRemaining);
});

showSolutionBtn.addEventListener("click", () => {
  stopTimerUI();
  endImpostor.textContent = `Igrač ${state.impostor}`;
  endWord.textContent = state.word;
  endCategory.textContent = state.category;
  showScreen("end");
});

newGameBtn.addEventListener("click", () => {
  stopTimerUI();
  showScreen("setup");
});

// 6) Service worker registracija (za PWA)
if ("serviceWorker" in navigator) {
  window.addEventListener("load", async () => {
    try {
      await navigator.serviceWorker.register("./service-worker.js");
    } catch (e) {
      // Ako ne radi, app i dalje radi kao obična web stranica.
      console.warn("Service worker nije registriran:", e);
    }
  });
}
