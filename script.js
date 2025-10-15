/* ========== Data: Questions (grouped for pages) ========== */
/* We use the exact questions and the chosen correct answers from your inputs */
const quizPages = [
  // Page 1 (Q1-Q3)
  [
    {
      q: "1) What’s her favourite color?",
      choices: ["Emerald Green", "Dark Brown", "Both together", "Purple"],
      // user's answer: Emerald Green & Dark Brown => we mark "Both together" as correct (index 2)
      correct: 2
    },
    {
      q: "2) What’s her comfort song?",
      choices: ["I Bet on Losing Dogs", "Wildflower", "Until I Found You", "Other"],
      correct: 0 // "I Bet on Losing Dogs"
    },
    {
      q: "3) What does she do when she’s upset?",
      choices: ["Go quiet and overthink", "Talk it out immediately", "Listen to music and zone out", "Show it openly"],
      correct: 0
    }
  ],

  // Page 2 (Q4-Q6)
  [
    {
      q: "4) When is her birthday month?",
      choices: ["February", "March", "April", "July"],
      correct: 1 // March
    },
    {
      q: "5) My dream trip destination would be:",
      choices: ["Paris", "Bali", "Tokyo", "New York"],
      correct: 2 // Tokyo
    },
    {
      q: "6) What’s one thing she always does when she’s happy?",
      choices: ["Laugh uncontrollably", "Talk a lot", "Start singing randomly", "Dance suddenly"],
      correct: 2 // Start singing randomly
    }
  ],

  // Page 3 (Q7-Q10)
  [
    {
      q: "7) What food/snack does she never eat?",
      choices: ["Mango", "Pineapple", "Watermelon", "Apple"],
      correct: 0 // Mango
    },
    {
      q: "8) What does she enjoy doing most?",
      choices: ["Sketching", "Making beaded bags", "Watching anime", "Reading"],
      correct: 0 // Sketching
    },
    {
      q: "9) What’s her study field?",
      choices: ["Accounting", "Actuarial Science", "Business Administration", "Other"],
      correct: 1 // Actuarial Science (index 1 since choices array)
    },
    {
      q: "10) What’s her love language?",
      choices: ["Acts of service", "Touch", "Words", "Gifts"],
      correct: 0 // Acts of Service
    }
  ]
];

/* ========== State ========== */
let currentPageIndex = 0; // 0..2 (three pages), results are separate
const answers = {}; // store selections by unique question id (pageIndex_questionIndex)
let cuteName = "";
let scored = false; // becomes true after result shown

/* ---------- DOM ---------- */
const introPage = document.getElementById("introPage");
const quizPage = document.getElementById("quizPage");
const resultPage = document.getElementById("resultPage");

const startBtn = document.getElementById("startBtn");
const cuteNameInput = document.getElementById("cuteName");

const questionText = document.getElementById("questionText");
const choicesWrap = document.getElementById("choices");
const prevBtn = document.getElementById("prevBtn");
const nextBtn = document.getElementById("nextBtn");
const progressText = document.getElementById("progressText");

const resultTitle = document.getElementById("resultTitle");
const resultMessage = document.getElementById("resultMessage");
const sparkleLayer = document.getElementById("sparkleLayer");
const restartBtn = document.getElementById("restartBtn");

/* ---------- Helpers ---------- */
function showIntro() {
  introPage.classList.remove("hidden");
  quizPage.classList.add("hidden");
  resultPage.classList.add("hidden");
  scored = false;
}

function showQuiz() {
  introPage.classList.add("hidden");
  quizPage.classList.remove("hidden");
  resultPage.classList.add("hidden");
  renderPage(currentPageIndex);
}

function showResult() {
  introPage.classList.add("hidden");
  quizPage.classList.add("hidden");
  resultPage.classList.remove("hidden");
  renderResult();
}

/* ---------- Render current page (3 pages in total) ---------- */
function renderPage(pageIndex) {
  // update progress (pages are 1..3)
  progressText.textContent = `${pageIndex + 1} / ${quizPages.length}`;

  // We'll display one question at a time within the card, but each page contains multiple questions.
  // For this design we show all questions in the page stacked (as requested 3 pages).
  // We'll render each question block within the page.
  choicesWrap.innerHTML = ""; // will be used to show questions for the page
  questionText.textContent = `Page ${pageIndex + 1}: Answer these questions`;

  // For each question in page create a sub-block
  quizPages[pageIndex].forEach((qObj, qIndex) => {
    const outer = document.createElement("div");
    outer.className = "question-block fade";
    // question label
    const qH = document.createElement("h3");
    // Insert cuteName if present into question where helpful (we'll casually use it in the header)
    qH.textContent = qObj.q.replace("her", cuteName || "her");
    outer.appendChild(qH);

    // choices grid
    const grid = document.createElement("div");
    grid.className = "choices";

    qObj.choices.forEach((choiceText, choiceIndex) => {
      const c = document.createElement("div");
      c.className = "choice";
      c.tabIndex = 0;
      c.textContent = choiceText;

      // unique id for this question
      const qKey = `${pageIndex}_${qIndex}`;

      // mark selected if exists
      if (answers[qKey] === choiceIndex) c.classList.add("selected");

      // click handler
      c.addEventListener("click", () => {
        if (scored) return; // no changes after scoring
        // unselect siblings
        const siblings = grid.querySelectorAll(".choice");
        siblings.forEach(s=>s.classList.remove("selected"));
        c.classList.add("selected");
        answers[qKey] = choiceIndex;
      });

      c.addEventListener("keydown", (ev) => {
        if (ev.key === "Enter" || ev.key === " ") { c.click(); }
      });

      grid.appendChild(c);
    });

    outer.appendChild(grid);
    choicesWrap.appendChild(outer);
  });

  // show/hide prev/next appropriately
  prevBtn.style.visibility = pageIndex === 0 ? "hidden" : "visible";
  nextBtn.textContent = pageIndex === quizPages.length - 1 ? "Submit" : "Next";

  // small focus behavior
  setTimeout(()=> {
    const firstChoice = choicesWrap.querySelector(".choice");
    if (firstChoice) firstChoice.focus();
  }, 60);
}

/* ---------- Navigation ---------- */
startBtn.addEventListener("click", () => {
  const nameVal = cuteNameInput.value.trim();
  if (!nameVal) {
    // gentle shake and placeholder
    cuteNameInput.focus();
    cuteNameInput.placeholder = "Please enter a name (e.g. Folu 💞)";
    return;
  }
  cuteName = nameVal;
  currentPageIndex = 0;
  showQuiz();
});

prevBtn.addEventListener("click", () => {
  if (scored) return;
  if (currentPageIndex > 0) {
    currentPageIndex--;
    renderPage(currentPageIndex);
  }
});

nextBtn.addEventListener("click", () => {
  if (scored) return;
  // ensure all questions on this page have answers before allowing next/submit
  const pageQs = quizPages[currentPageIndex];
  const missing = pageQs.some((_, qi) => {
    const k = `${currentPageIndex}_${qi}`;
    return !(k in answers);
  });
  if (missing) {
    // inform user to answer all
    alert("Please answer all questions on this page before continuing.");
    return;
  }

  if (currentPageIndex < quizPages.length - 1) {
    currentPageIndex++;
    renderPage(currentPageIndex);
  } else {
    // submit -> show result
    scored = true;
    showResult();
  }
});

/* ---------- Calculate & Render Result ---------- */
function calculateScore() {
  let score = 0;
  quizPages.forEach((page, pIndex) => {
    page.forEach((qObj, qIndex) => {
      const k = `${pIndex}_${qIndex}`;
      if (answers[k] === qObj.correct) score++;
    });
  });
  return score;
}

function renderResult() {
  const score = calculateScore();
  resultTitle.textContent = `Your Score • ${score}/10`;
  // personalize messages with the cute name he provided
  const name = cuteName || "Babe";

  let reaction = "";
  if (score <= 3) {
    reaction = `😭 you don’t know ${name} at all… we need to talk 😤`;
  } else if (score <= 6) {
    reaction = `hmm 😒 not bad, but I expected better — you’ve been distracted, ${name} 😏`;
  } else if (score <= 9) {
    reaction = `aww 💕 you actually pay attention — ${name} is proud of you 🥹`;
  } else {
    reaction = `10/10?! 😭💖 okay fine, ${name} officially deserves a kiss and bragging rights 😚💋`;
  }

  resultMessage.textContent = reaction;

  // lock navigation (can't go back after scoring)
  scored = true;
  prevBtn.disabled = true;
  nextBtn.disabled = true;
  prevBtn.style.visibility = "hidden";
  nextBtn.style.visibility = "hidden";

  // show gentle sparkles only if perfect score
  if (score === 10) {
    startSparkles();
  } else {
    stopSparkles();
  }
}

/* ---------- Sparkles functions (gentle) ---------- */
let sparkleTimer = null;
function startSparkles() {
  sparkleLayer.innerHTML = "";
  const count = 14; // gentle amount
  for (let i=0;i<count;i++){
    const s = document.createElement("div");
    s.className = "sparkle";
    // place randomly across width
    const left = Math.random() * 100;
    s.style.left = `${left}%`;
    // random delay to make gentle and drifting effect
    s.style.animationDelay = `${Math.random()*3}s`;
    s.style.width = `${6 + Math.random()*8}px`;
    s.style.height = s.style.width;
    sparkleLayer.appendChild(s);
  }
  // remove after some time (gentle loop)
  sparkleTimer = setTimeout(()=> {
    // keep them for a while, then slowly fade by removing
    sparkleLayer.innerHTML = "";
  }, 9000);
}

function stopSparkles() {
  sparkleLayer.innerHTML = "";
  if (sparkleTimer) {
    clearTimeout(sparkleTimer);
    sparkleTimer = null;
  }
}

/* ---------- Restart ---------- */
restartBtn.addEventListener("click", () => {
  // reset state
  currentPageIndex = 0;
  for (const k in answers) delete answers[k];
  cuteName = "";
  scored = false;
  // reset DOM
  cuteNameInput.value = "";
  prevBtn.disabled = false;
  nextBtn.disabled = false;
  prevBtn.style.visibility = "hidden";
  nextBtn.style.visibility = "visible";
  stopSparkles();
  showIntro();
});

/* ---------- Start at intro ---------- */
showIntro();
