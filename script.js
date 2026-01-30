
(function () {
  const questionBank = [
    { id: 1, category: "General", difficulty: "Easy", question: "What is the capital of France?", options: ["Paris", "Madrid", "Rome", "Berlin"], answer: 0 },
    { id: 2, category: "General", difficulty: "Easy", question: "Which shape has 4 equal sides?", options: ["Triangle", "Square", "Circle", "Pentagon"], answer: 1 },

    { id: 3, category: "Science", difficulty: "Medium", question: "What gas do plants take in for photosynthesis?", options: ["Oxygen", "Nitrogen", "Carbon Dioxide", "Hydrogen"], answer: 2 },
    { id: 4, category: "Science", difficulty: "Hard", question: "What is the chemical symbol for gold?", options: ["Ag", "Au", "Gd", "Go"], answer: 1 },

    { id: 5, category: "History", difficulty: "Medium", question: "Who was the first President of the United States?", options: ["John Adams", "George Washington", "Thomas Jefferson", "Abraham Lincoln"], answer: 1 },
    { id: 6, category: "History", difficulty: "Hard", question: "In which year did World War II end?", options: ["1942", "1945", "1939", "1950"], answer: 1 },

    { id: 7, category: "Science", difficulty: "Easy", question: "Water freezes at what temperature (°C)?", options: ["0", "100", "-10", "32"], answer: 0 },
    { id: 8, category: "General", difficulty: "Hard", question: "Which language is primarily spoken in Brazil?", options: ["Spanish", "Portuguese", "French", "English"], answer: 1 }
  ];

  const difficultyTimers = {
    Easy: 20,
    Medium: 30,
    Hard: 45,
    All: 25
  };

  let filteredQuestions = [];
  let currentQuestionIndex = 0;
  let numQuestions = 5;
  let timerDuration = 20;
  let timerInterval = null;
  let questionStartTime = 0;

  const userAnswers = [];
  const timePerQuestion = [];

  const setupEl = document.getElementById("setup");
  const quizEl = document.getElementById("quiz");
  const resultsEl = document.getElementById("results");

  const categorySelect = document.getElementById("categorySelect");
  const difficultySelect = document.getElementById("difficultySelect");
  const numQuestionsInput = document.getElementById("numQuestions");
  const startBtn = document.getElementById("startBtn");

  const currentEl = document.getElementById("current");
  const totalEl = document.getElementById("total");
  const timerEl = document.getElementById("timer");
  const questionText = document.getElementById("questionText");
  const optionsList = document.getElementById("optionsList");
  const prevBtn = document.getElementById("prevBtn");
  const submitBtn = document.getElementById("submitBtn");

  const scoreEl = document.getElementById("score");
  const correctCountEl = document.getElementById("correctCount");
  const incorrectCountEl = document.getElementById("incorrectCount");
  const totalTimeEl = document.getElementById("totalTime");
  const breakdownTableBody = document.querySelector("#breakdownTable tbody");

  const retryBtn = document.getElementById("retryBtn");
  const backBtn = document.getElementById("backBtn");

  window._questionBank = questionBank;

  function shuffle(array) {
    const arr = array.slice();
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }

  startBtn.addEventListener("click", () => {
    const category = categorySelect.value;
    const difficulty = difficultySelect.value;
    numQuestions = Math.max(1, Math.min(20, parseInt(numQuestionsInput.value || "5", 10)));
    filteredQuestions = questionBank.filter(q => {
      const catOK = (category === "All") || q.category === category;
      const diffOK = (difficulty === "All") || q.difficulty === difficulty;
      return catOK && diffOK;
    });
    if (filteredQuestions.length === 0) {
      alert("No questions match the selected category/difficulty. Please choose different filters.");
      return;
    }
    filteredQuestions = shuffle(filteredQuestions).slice(0, numQuestions);

    currentQuestionIndex = 0;
    userAnswers.length = 0;
    timePerQuestion.length = 0;
    userAnswers.length = filteredQuestions.length;
    timePerQuestion.length = filteredQuestions.length;
    for (let i = 0; i < filteredQuestions.length; i++) {
      userAnswers[i] = null;
      timePerQuestion[i] = 0;
    }

    timerDuration = (difficulty === "All") ? difficultyTimers.All : difficultyTimers[difficulty];

    window.filteredQuestions = filteredQuestions;
    window.currentQuestionIndex = currentQuestionIndex;
    window.userAnswers = userAnswers;
    window.timePerQuestion = timePerQuestion;

    totalEl.textContent = filteredQuestions.length;
    showSection("quiz");
    renderQuestion();
  });

  function renderQuestion() {
    clearInterval(timerInterval);
    const q = filteredQuestions[currentQuestionIndex];
    questionText.textContent = q.question;
    optionsList.innerHTML = "";
    q.options.forEach((opt, idx) => {
      const li = document.createElement("li");
      li.textContent = opt;
      li.setAttribute("data-index", idx);
      li.addEventListener("click", () => {
        [...optionsList.children].forEach(c => c.classList.remove("selected"));
        li.classList.add("selected");
        userAnswers[currentQuestionIndex] = idx;
        window.userAnswers = userAnswers;
      });
      optionsList.appendChild(li);
    });

    const prevSel = userAnswers[currentQuestionIndex];
    if (prevSel !== null && prevSel !== undefined) {
      const children = optionsList.children;
      if (children[prevSel]) children[prevSel].classList.add("selected");
    }

    currentEl.textContent = currentQuestionIndex + 1;
    startTimer(timerDuration);
    window.currentQuestionIndex = currentQuestionIndex;
  }

  function startTimer(seconds) {
    let remaining = seconds;
    updateTimerDisplay(remaining);
    questionStartTime = Date.now();
    timerInterval = setInterval(() => {
      remaining--;
      updateTimerDisplay(remaining);
      if (remaining <= 0) {
        clearInterval(timerInterval);
        const spent = Math.round((Date.now() - questionStartTime) / 1000);
        timePerQuestion[currentQuestionIndex] = spent;
        window.timePerQuestion = timePerQuestion;
        autoSubmit();
      }
    }, 1000);
  }

  function updateTimerDisplay(seconds) {
    const mm = Math.floor(seconds / 60).toString().padStart(2, "0");
    const ss = (seconds % 60).toString().padStart(2, "0");
    timerEl.textContent = `${mm}:${ss}`;
  }

  function autoSubmit() {
    goToNextQuestion();
  }

  function goToNextQuestion() {
    clearInterval(timerInterval);
    if (!timePerQuestion[currentQuestionIndex]) {
      const spent = Math.round((Date.now() - questionStartTime) / 1000);
      timePerQuestion[currentQuestionIndex] = spent;
      window.timePerQuestion = timePerQuestion;
    }

    if (currentQuestionIndex < filteredQuestions.length - 1) {
      currentQuestionIndex++;
      window.currentQuestionIndex = currentQuestionIndex;
      renderQuestion();
    } else {
      showResults();
    }
  }

  prevBtn.addEventListener("click", () => {
    if (currentQuestionIndex > 0) {
      clearInterval(timerInterval);
      currentQuestionIndex--;
      window.currentQuestionIndex = currentQuestionIndex;
      renderQuestion();
    }
  });

  submitBtn.addEventListener("click", () => {
    const spent = Math.round((Date.now() - questionStartTime) / 1000);
    timePerQuestion[currentQuestionIndex] = spent;
    window.timePerQuestion = timePerQuestion;
    goToNextQuestion();
  });

  function showResults() {
    clearInterval(timerInterval);
    let correct = 0;
    let incorrect = 0;
    for (let i = 0; i < filteredQuestions.length; i++) {
      const ans = userAnswers[i];
      const correctIdx = filteredQuestions[i].answer;
      if (ans === correctIdx) correct++;
      else incorrect++;
    }
    const totalTime = timePerQuestion.reduce((a, b) => a + (b || 0), 0);

    scoreEl.textContent = `${correct} / ${filteredQuestions.length}`;
    correctCountEl.textContent = correct;
    incorrectCountEl.textContent = incorrect;
    totalTimeEl.textContent = `${totalTime}s`;

    breakdownTableBody.innerHTML = "";
    filteredQuestions.forEach((q, idx) => {
      const tr = document.createElement("tr");
      const yourIdx = userAnswers[idx];
      const yourText = yourIdx === null || yourIdx === undefined ? "(No answer)" : q.options[yourIdx];
      const correctText = q.options[q.answer];
      const timeSpent = timePerQuestion[idx] || 0;
      const resText = yourIdx === q.answer ? "Correct" : "Incorrect";
      tr.innerHTML = `
        <td>${idx + 1}</td>
        <td>${q.question}</td>
        <td>${escapeHtml(yourText)}</td>
        <td>${escapeHtml(correctText)}</td>
        <td>${timeSpent}</td>
        <td>${resText}</td>
      `;
      breakdownTableBody.appendChild(tr);
    });

    renderCharts(correct, incorrect, timePerQuestion);

    showSection("results");
  }

  function escapeHtml(str) {
    if (!str) return "";
    return str.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  }

  function renderCharts(correct, incorrect, times) {
    const pieCtx = document.getElementById("pieChart").getContext("2d");
    if (window._pieChart) window._pieChart.destroy();
    window._pieChart = new Chart(pieCtx, {
      type: "pie",
      data: {
        labels: ["Correct", "Incorrect"],
        datasets: [{
          data: [correct, incorrect],
          backgroundColor: ["#10b981", "#ef4444"]
        }]
      },
      options: {
        responsive: true,
        plugins: {
          legend: { position: "bottom" }
        }
      }
    });

    const barCtx = document.getElementById("barChart").getContext("2d");
    if (window._barChart) window._barChart.destroy();
    window._barChart = new Chart(barCtx, {
      type: "bar",
      data: {
        labels: filteredQuestions.map((_, i) => `Q${i + 1}`),
        datasets: [{
          label: "Seconds",
          data: times.map(t => t || 0),
          backgroundColor: "#60a5fa"
        }]
      },
      options: {
        responsive: true,
        scales: {
          y: { beginAtZero: true, ticks: { precision:0 } }
        },
        plugins: {
          legend: { display: false }
        }
      }
    });
  }

  retryBtn.addEventListener("click", () => {
    userAnswers.length = 0;
    timePerQuestion.length = 0;
    startBtn.click();
  });

  backBtn.addEventListener("click", () => {
    showSection("setup");
  });

  function showSection(name) {
    if (name === "setup") {
      setupEl.classList.remove("hidden");
      quizEl.classList.add("hidden");
      resultsEl.classList.add("hidden");
    } else if (name === "quiz") {
      setupEl.classList.add("hidden");
      quizEl.classList.remove("hidden");
      resultsEl.classList.add("hidden");
    } else if (name === "results") {
      setupEl.classList.add("hidden");
      quizEl.classList.add("hidden");
      resultsEl.classList.remove("hidden");
    }
  }

  showSection("setup");

  numQuestionsInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter") startBtn.click();
  });

})();