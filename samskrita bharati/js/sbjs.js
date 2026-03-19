/*
  Samskrita Bharati Gameshow Prototype
  Uses class-based state modeling, DOM updates for view rendering, and localStorage for score history.
*/

class VocabularyItem {
  constructor(english, sanskrit, audioFile = "", pronunciation = "") {
    this.english = english.trim();
    this.sanskrit = sanskrit.trim();
    this.audioFile = audioFile.trim();
    this.pronunciation = pronunciation.trim() || this.sanskrit;
  }
}

class GameConfig {
  constructor() {
    this.showTitle = "Beginner Sanskrit Round";
    this.questionCount = 6;
    this.pointsCorrect = 10;
    this.vocabulary = [];
  }
}

class PlayerProgress {
  constructor() {
    this.score = 0;
    this.streak = 0;
    this.currentQuestionIndex = 0;
    this.answers = [];
  }
}

class AppSessionState {
  constructor() {
    this.playerName = "Guest";
  }
}

class SanskritGameshow {
  constructor(config) {
    this.config = config;
    this.player = new PlayerProgress();
    this.quizQuestions = [];
    this.isActive = false;
  }

  startRound() {
    this.player = new PlayerProgress();
    this.quizQuestions = this.buildQuestions();
    this.isActive = true;
  }

  buildQuestions() {
    const shuffled = [...this.config.vocabulary].sort(() => Math.random() - 0.5);
    const picked = shuffled.slice(0, this.config.questionCount);

    return picked.map((item) => {
      const wrong = this.config.vocabulary
        .filter((entry) => entry.sanskrit !== item.sanskrit)
        .sort(() => Math.random() - 0.5)
        .slice(0, 3)
        .map((entry) => ({
          sanskrit: entry.sanskrit,
          pronunciation: entry.pronunciation
        }));

      const options = [
        ...wrong,
        {
          sanskrit: item.sanskrit,
          pronunciation: item.pronunciation
        }
      ].sort(() => Math.random() - 0.5);
      return {
        prompt: item.english,
        correctAnswer: item.sanskrit,
        options
      };
    });
  }

  submitAnswer(selectedAnswer, meta = {}) {
    const question = this.quizQuestions[this.player.currentQuestionIndex];
    const isCorrect = selectedAnswer === question.correctAnswer;
    let pointsEarned = 0;
    let bonusPoints = 0;

    if (isCorrect) {
      pointsEarned = this.config.pointsCorrect;
      this.player.streak += 1;

      if (this.player.streak > 0 && this.player.streak % 3 === 0) {
        bonusPoints = Math.max(2, Math.floor(this.config.pointsCorrect / 2));
      }

      this.player.score += pointsEarned + bonusPoints;
    } else {
      this.player.streak = 0;
    }

    this.player.answers.push({
      prompt: question.prompt,
      selectedAnswer,
      correctAnswer: question.correctAnswer,
      isCorrect,
      pointsEarned: pointsEarned + bonusPoints,
      bonusPoints,
      responseMs: Number.isFinite(meta.responseMs) ? Math.max(0, Math.floor(meta.responseMs)) : null,
      timedOut: Boolean(meta.timedOut)
    });

    this.player.currentQuestionIndex += 1;

    if (this.player.currentQuestionIndex >= this.quizQuestions.length) {
      this.isActive = false;
    }

    return {
      isCorrect,
      pointsEarned: pointsEarned + bonusPoints,
      bonusPoints,
      currentStreak: this.player.streak,
      correctAnswer: question.correctAnswer
    };
  }
}

window.addEventListener("load", () => {
  const DEFAULT_VOCAB = [
    new VocabularyItem("Hello", "नमस्ते", "namaste.mp3", "namaste"),
    new VocabularyItem("Water", "जलम्", "water.mp3", "jalam"),
    new VocabularyItem("Book", "पुस्तकम्", "book.mp3", "pustakam"),
    new VocabularyItem("Sun", "सूर्यः", "sun.mp3", "suryah"),
    new VocabularyItem("Moon", "चन्द्रः", "moon.mp3", "chandrah"),
    new VocabularyItem("Teacher", "अध्यापकः", "teacher.mp3", "adhyapakah"),
    new VocabularyItem("Friend", "मित्रम्", "friend.mp3", "mitram"),
    new VocabularyItem("House", "गृहम्", "house.mp3", "grham"),
    new VocabularyItem("Food", "आहारः", "food.mp3", "aharah"),
    new VocabularyItem("School", "विद्यालयः", "school.mp3", "vidyalayah")
  ];

  const EXPANDED_VOCAB = [
    new VocabularyItem("Hello", "नमस्ते", "namaste.mp3", "namaste"),
    new VocabularyItem("Water", "जलम्", "water.mp3", "jalam"),
    new VocabularyItem("Book", "पुस्तकम्", "book.mp3", "pustakam"),
    new VocabularyItem("Sun", "सूर्यः", "sun.mp3", "suryah"),
    new VocabularyItem("Moon", "चन्द्रः", "moon.mp3", "chandrah"),
    new VocabularyItem("Teacher", "अध्यापकः", "teacher.mp3", "adhyapakah"),
    new VocabularyItem("Friend", "मित्रम्", "friend.mp3", "mitram"),
    new VocabularyItem("House", "गृहम्", "house.mp3", "grham"),
    new VocabularyItem("Food", "आहारः", "food.mp3", "aharah"),
    new VocabularyItem("School", "विद्यालयः", "school.mp3", "vidyalayah"),
    new VocabularyItem("Love", "प्रेमः", "", "premah"),
    new VocabularyItem("Joy", "आनन्दः", "", "anandah"),
    new VocabularyItem("Peace", "शान्तिः", "", "shantih"),
    new VocabularyItem("Fire", "अग्निः", "", "agnih"),
    new VocabularyItem("Wind", "वायुः", "", "vayuh"),
    new VocabularyItem("Sky", "नभः", "", "nabhah"),
    new VocabularyItem("Earth", "पृथ्वी", "", "prithvi"),
    new VocabularyItem("Tree", "वृक्षः", "", "vriksah"),
    new VocabularyItem("Flower", "पुष्पम्", "", "pushpam"),
    new VocabularyItem("Bird", "पक्षी", "", "pakshi"),
    new VocabularyItem("Lion", "सिंहः", "", "simhah"),
    new VocabularyItem("Mountain", "पर्वतः", "", "parvatah"),
    new VocabularyItem("River", "नदी", "", "nadi"),
    new VocabularyItem("Ocean", "महासागरः", "", "mahasagarah"),
    new VocabularyItem("Star", "तारा", "", "tara"),
    new VocabularyItem("Heart", "हृदयम्", "", "hridayam"),
    new VocabularyItem("Mind", "मनः", "", "manah"),
    new VocabularyItem("Wisdom", "ज्ञानम्", "", "jnanam"),
    new VocabularyItem("Truth", "सत्यम्", "", "satyam"),
    new VocabularyItem("Power", "शक्तिः", "", "shaktih"),
    new VocabularyItem("Beauty", "सुन्दरता", "", "sundarata"),
    new VocabularyItem("Light", "प्रकाशः", "", "prakashah")
  ];

  const SPIRITUAL_AUDIO_LIBRARY = [
    { term: "Atma", audioFile: "atma.wav", meaning: "Soul or inner self" },
    { term: "Bhakti", audioFile: "Bhakti.wav", meaning: "Devotion to the divine" },
    { term: "Chakra", audioFile: "chakra.wav", meaning: "Energy center in the body" },
    { term: "Dharma", audioFile: "Dharma.wav", meaning: "Righteous duty or life path" },
    { term: "Karma", audioFile: "karma.wav", meaning: "Action and its consequences" },
    { term: "Maya", audioFile: "maya.wav", meaning: "Illusion of worldly appearance" },
    { term: "Mukti", audioFile: "mukti.wav", meaning: "Liberation from the cycle" },
    { term: "Prana", audioFile: "Prana.wav", meaning: "Life force or vital breath" }
  ];

  /* Adapter: converts spiritual library into listen-game-compatible items.
     Hearing: the Sanskrit word audio.  Choosing: its English meaning. */
  const LISTEN_AUDIO_POOL = SPIRITUAL_AUDIO_LIBRARY.map((entry) => ({
    english:       entry.meaning,
    audioFile:     entry.audioFile,
    sanskrit:      entry.term,
    pronunciation: entry.term,
  }));

  const STORAGE_KEY = "sanskrit_gameshow_history";
  const HIGH_SCORE_KEY = "sanskrit_gameshow_high_score";
  const PLAYER_NAME_KEY = "sanskrit_player_name";
  const PENDING_ROUND_KEY = "sanskrit_pending_round";
  const FAVORITES_KEY = "sanskrit_favorites";
  const WORD_STUDY_KEY = "sanskrit_word_study_counts";
  const STANDARD_TIME_LIMIT_SECONDS = 16;
  const AUDIO_TIME_LIMIT_SECONDS = 20;
  const AUDIO_GAIN_BOOST = 2.2;
  const TIMER_STAGE_WIDTH = 140;
  const TIMER_WHEEL_ASPECT_RATIO = 612 / 408;
  const TIMER_WHEEL_BASE_FILTER = "drop-shadow(0 6px 16px rgba(74, 38, 10, 0.2))";
  const TIMER_FRAMES = [
    "images/timer1.png",
    "images/timer2.png",
    "images/timer3.png",
    "images/timer4.png",
    "images/timer5.png",
    "images/timer6.png",
    "images/timer7.png"
  ];
  const isGamePage = window.location.pathname.toLowerCase().endsWith("gameshow.html");

  const configForm = document.getElementById("config-form");
  const playerNameDisplay = document.getElementById("player-name-display");

  const showTitleInput = document.getElementById("show-title");
  const questionCountInput = document.getElementById("question-count");
  const pointsCorrectInput = document.getElementById("points-correct");
  const applyConfigBtn = document.getElementById("apply-config-btn");
  const startBtn = document.getElementById("start-btn");
  const startAudioBtn = document.getElementById("start-audio-btn");

  const configMessage = document.getElementById("config-message");
  const vocabList = document.getElementById("vocab-list");
  const helpBtn = document.getElementById("help-btn");
  const practiceTitle = document.getElementById("practice-title");
  const helpPanel = document.getElementById("help-panel");
  const quizArea = document.getElementById("quiz-area");

  const roundName = document.getElementById("round-name");
  const scoreEl = document.getElementById("score");
  const progressEl = document.getElementById("progress");
  const streakEl = document.getElementById("streak");

  const finalMessage = document.getElementById("final-message");
  const historyList = document.getElementById("history-list");
  const highScoreEl = document.getElementById("high-score");

  const config = new GameConfig();
  const session = new AppSessionState();
  config.vocabulary = [...EXPANDED_VOCAB];
  let game = new SanskritGameshow(config);
  let currentMode = "standard";
  let questionTimerId = null;
  let questionStartedAt = 0;
  let favorites = new Set();
  let currentSortMode = "alphabetical";
  let searchFilterText = "";
  let sharedAudioContext = null;

  function loadFavorites() {
    try {
      const raw = localStorage.getItem(FAVORITES_KEY) || "[]";
      favorites = new Set(JSON.parse(raw));
    } catch (_e) {
      favorites = new Set();
    }
  }

  function saveFavorites() {
    localStorage.setItem(FAVORITES_KEY, JSON.stringify(Array.from(favorites)));
  }

  function isFavoritedWord(sanskrit) {
    return favorites.has(sanskrit);
  }

  function toggleFavorite(sanskrit) {
    if (favorites.has(sanskrit)) {
      favorites.delete(sanskrit);
    } else {
      favorites.add(sanskrit);
    }
    saveFavorites();
  }

  function getWordStudyCount(sanskrit) {
    try {
      const counts = JSON.parse(localStorage.getItem(WORD_STUDY_KEY) || "{}");
      return counts[sanskrit] || 0;
    } catch (_e) {
      return 0;
    }
  }

  function incrementWordStudyCount(sanskrit) {
    try {
      const counts = JSON.parse(localStorage.getItem(WORD_STUDY_KEY) || "{}");
      counts[sanskrit] = (counts[sanskrit] || 0) + 1;
      localStorage.setItem(WORD_STUDY_KEY, JSON.stringify(counts));
    } catch (_e) {
      // silent fail
    }
  }

  loadFavorites();

  const storedPlayerName = (localStorage.getItem(PLAYER_NAME_KEY) || "").trim();
  if (!storedPlayerName) {
    window.location.href = "index.html";
    return;
  }

  session.playerName = storedPlayerName;
  if (playerNameDisplay) {
    playerNameDisplay.textContent = session.playerName;
  }

  if (vocabList) {
    renderPracticeDeck(config.vocabulary);
  }
  renderHistory();
  updateScoreboard();

  if (configMessage) {
    configMessage.textContent = `${session.playerName}, configure your round and start when ready.`;
  }

  if (configForm) {
    configForm.addEventListener("submit", (event) => {
      event.preventDefault();
      applyConfiguration();
    });
  }

  if (applyConfigBtn) {
    applyConfigBtn.addEventListener("click", () => {
      applyConfiguration();
    });
  }

  if (startBtn) {
    startBtn.addEventListener("click", () => {
      applyConfiguration();
      if (config.vocabulary.length < 4) {
        if (configMessage) {
          configMessage.textContent = "Need at least 4 vocabulary items to start the quiz.";
        }
        return;
      }

      savePendingRound("standard");
      window.location.href = "gameshow.html";
    });
  }

  if (startAudioBtn) {
    startAudioBtn.addEventListener("click", () => {
      applyConfiguration();
      if (SPIRITUAL_AUDIO_LIBRARY.length < 4) {
        if (configMessage) {
          configMessage.textContent = "Need at least 4 audio words to start the audio round.";
        }
        return;
      }

      savePendingRound("audio");
      window.location.href = "gameshow.html";
    });
  }

  document.addEventListener("keydown", (event) => {
    if (!game.isActive) {
      return;
    }

    const target = event.target;
    if (target instanceof HTMLElement) {
      const tag = target.tagName.toLowerCase();
      if (tag === "input" || tag === "textarea" || tag === "select") {
        return;
      }
    }

    const form = document.getElementById("question-form");
    if (!(form instanceof HTMLFormElement)) {
      return;
    }

    if (/^[1-4]$/.test(event.key)) {
      const optionIndex = Number.parseInt(event.key, 10) - 1;
      const options = form.querySelectorAll('input[name="answer"]');
      const targetOption = options[optionIndex];
      if (targetOption instanceof HTMLInputElement) {
        targetOption.checked = true;
        targetOption.focus();
        event.preventDefault();
      }
      return;
    }

    if (event.key === "Enter") {
      form.requestSubmit();
      event.preventDefault();
    }
  });

  if (helpBtn) {
    helpBtn.addEventListener("click", () => {
      if (helpPanel) {
        helpPanel.hidden = !helpPanel.hidden;
      }
    });
  }

  startPendingRoundIfNeeded();

  function startPendingRoundIfNeeded() {
    if (!isGamePage) {
      return;
    }

    const pending = readPendingRound();
    if (!pending) {
      if (quizArea) {
        quizArea.innerHTML = "<p>No prepared round found. Go to setup page and press a Start button.</p>";
      }
      return;
    }

    config.showTitle = typeof pending.config.showTitle === "string" ? pending.config.showTitle : config.showTitle;
    config.questionCount = Number.isFinite(pending.config.questionCount)
      ? Math.max(3, Math.min(12, Number(pending.config.questionCount)))
      : config.questionCount;
    config.pointsCorrect = Number.isFinite(pending.config.pointsCorrect)
      ? Math.max(1, Math.min(50, Number(pending.config.pointsCorrect)))
      : config.pointsCorrect;
    config.vocabulary = hydrateVocabulary(pending.config.vocabulary);

    clearQuestionTimer();
    if (pending.mode === "audio") {
      startSpiritualAudioRound();
    } else {
      game = new SanskritGameshow(config);
      currentMode = "standard";
      game.startRound();
      if (helpBtn) {
        helpBtn.hidden = false;
      }
      if (helpPanel) {
        helpPanel.hidden = true;
      }
      updateScoreboard();
      renderCurrentQuestion();
    }

    localStorage.removeItem(PENDING_ROUND_KEY);
  }

  function savePendingRound(mode) {
    const payload = {
      mode,
      config: {
        showTitle: config.showTitle,
        questionCount: config.questionCount,
        pointsCorrect: config.pointsCorrect,
        vocabulary: config.vocabulary
      },
      createdAt: Date.now()
    };
    localStorage.setItem(PENDING_ROUND_KEY, JSON.stringify(payload));
  }

  function readPendingRound() {
    try {
      const parsed = JSON.parse(localStorage.getItem(PENDING_ROUND_KEY) || "null");
      if (!parsed || typeof parsed !== "object" || typeof parsed.mode !== "string" || !parsed.config) {
        return null;
      }
      return parsed;
    } catch (_error) {
      return null;
    }
  }

  function hydrateVocabulary(rawVocabulary) {
    if (!Array.isArray(rawVocabulary) || rawVocabulary.length === 0) {
      return [...EXPANDED_VOCAB];
    }

    return rawVocabulary
      .filter((item) => item && typeof item.english === "string" && typeof item.sanskrit === "string")
      .map((item) => new VocabularyItem(item.english, item.sanskrit, item.audioFile || "", item.pronunciation || item.sanskrit));
  }

  function applyConfiguration() {
    if (!showTitleInput || !questionCountInput || !pointsCorrectInput) {
      return;
    }

    const configuredTitle = showTitleInput.value.trim() || "Beginner Sanskrit Round";
    const configuredQuestionCount = Number.parseInt(questionCountInput.value, 10);
    const configuredPoints = Number.parseInt(pointsCorrectInput.value, 10);

    config.showTitle = configuredTitle;
    config.questionCount = Number.isNaN(configuredQuestionCount) ? 6 : Math.max(3, Math.min(12, configuredQuestionCount));
    config.pointsCorrect = Number.isNaN(configuredPoints) ? 10 : Math.max(1, Math.min(50, configuredPoints));

    config.vocabulary = [...EXPANDED_VOCAB];
    config.questionCount = Math.min(config.questionCount, config.vocabulary.length);

    renderPracticeDeck(config.vocabulary);
    if (roundName) {
      roundName.textContent = config.showTitle;
    }
    if (configMessage) {
      configMessage.textContent = `Ready! ${config.vocabulary.length} words loaded.`;
    }
  }

  function renderPracticeDeck(vocabulary) {
    if (!vocabList) {
      return;
    }

    const parentDiv = vocabList.parentElement;
    const existingControls = parentDiv.querySelector(".practice-controls");
    if (existingControls) {
      existingControls.remove();
    }

    const controlsDiv = document.createElement("div");
    controlsDiv.className = "practice-controls";

    const searchInput = document.createElement("input");
    searchInput.type = "text";
    searchInput.placeholder = "Search words...";
    searchInput.className = "practice-search";
    searchInput.addEventListener("input", (event) => {
      searchFilterText = event.target.value.toLowerCase();
      renderPracticeDeck(vocabulary);
    });

    const sortSelect = document.createElement("select");
    sortSelect.className = "practice-sort";
    sortSelect.addEventListener("change", (event) => {
      currentSortMode = event.target.value;
      renderPracticeDeck(vocabulary);
    });

    const optAlpha = document.createElement("option");
    optAlpha.value = "alphabetical";
    optAlpha.textContent = "Sort: A-Z";
    optAlpha.selected = currentSortMode === "alphabetical";
    sortSelect.appendChild(optAlpha);

    const optStudy = document.createElement("option");
    optStudy.value = "study";
    optStudy.textContent = "Sort: Most Studied";
    optStudy.selected = currentSortMode === "study";
    sortSelect.appendChild(optStudy);

    const optFav = document.createElement("option");
    optFav.value = "favorites";
    optFav.textContent = "Sort: Favorites";
    optFav.selected = currentSortMode === "favorites";
    sortSelect.appendChild(optFav);

    const optShuffle = document.createElement("option");
    optShuffle.value = "random";
    optShuffle.textContent = "🔀 Shuffle";
    optShuffle.selected = currentSortMode === "random";
    sortSelect.appendChild(optShuffle);

    const favButton = document.createElement("button");
    favButton.type = "button";
    favButton.className = "small-button";
    favButton.textContent = `❤ ${favorites.size} Favorites`;
    favButton.addEventListener("click", () => {
      if (currentSortMode === "favorites") {
        currentSortMode = "alphabetical";
      } else {
        currentSortMode = "favorites";
      }
      sortSelect.value = currentSortMode;
      renderPracticeDeck(vocabulary);
    });

    controlsDiv.appendChild(searchInput);
    controlsDiv.appendChild(sortSelect);
    controlsDiv.appendChild(favButton);
    parentDiv.insertBefore(controlsDiv, vocabList);

    vocabList.innerHTML = "";

    let filtered = vocabulary.filter((item) => {
      if (!searchFilterText) return true;
      return item.english.toLowerCase().includes(searchFilterText) || item.sanskrit.toLowerCase().includes(searchFilterText);
    });

    filtered.sort((a, b) => {
      if (currentSortMode === "alphabetical") {
        return a.english.localeCompare(b.english);
      } else if (currentSortMode === "study") {
        const countA = getWordStudyCount(a.sanskrit);
        const countB = getWordStudyCount(b.sanskrit);
        return countB - countA;
      } else if (currentSortMode === "favorites") {
        const favA = isFavoritedWord(a.sanskrit) ? 1 : 0;
        const favB = isFavoritedWord(b.sanskrit) ? 1 : 0;
        return favB - favA || a.english.localeCompare(b.english);
      } else if (currentSortMode === "random") {
        return Math.random() - 0.5;
      }
      return 0;
    });

    filtered.forEach((item) => {
      const isFav = isFavoritedWord(item.sanskrit);

      const flipCard = document.createElement("div");
      flipCard.className = "flip-card";
      flipCard.setAttribute("role", "button");
      flipCard.setAttribute("tabindex", "0");
      flipCard.setAttribute("aria-label", `Flashcard: ${item.english}. Press to reveal Sanskrit.`);

      const inner = document.createElement("div");
      inner.className = "flip-card-inner";

      // --- FRONT ---
      const front = document.createElement("div");
      front.className = "flip-card-front";

      const frontEmoji = document.createElement("p");
      frontEmoji.className = "flip-card-emoji";
      frontEmoji.textContent = "🪷";

      const frontWord = document.createElement("p");
      frontWord.className = "flip-card-english";
      frontWord.textContent = item.english;

      const frontHint = document.createElement("p");
      frontHint.className = "flip-card-hint";
      frontHint.textContent = "Tap to reveal ✨";

      front.appendChild(frontEmoji);
      front.appendChild(frontWord);
      front.appendChild(frontHint);

      // --- BACK ---
      const back = document.createElement("div");
      back.className = "flip-card-back";

      const backSanskrit = document.createElement("p");
      backSanskrit.className = "flip-card-sanskrit";
      backSanskrit.textContent = item.sanskrit;

      const backPron = document.createElement("p");
      backPron.className = "flip-card-pronunciation";
      backPron.textContent = item.pronunciation;

      const backFooter = document.createElement("div");
      backFooter.className = "flip-card-footer";

      const favBtn = document.createElement("button");
      favBtn.type = "button";
      favBtn.className = "secondary small-button";
      favBtn.textContent = isFav ? "❤" : "🤍";
      favBtn.setAttribute("aria-label", isFav ? "Remove from favorites" : "Add to favorites");
      favBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        toggleFavorite(item.sanskrit);
        renderPracticeDeck(vocabulary);
      });

      backFooter.appendChild(favBtn);

      back.appendChild(backSanskrit);
      back.appendChild(backPron);
      back.appendChild(backFooter);

      inner.appendChild(front);
      inner.appendChild(back);
      flipCard.appendChild(inner);

      flipCard.addEventListener("click", () => {
        flipCard.classList.toggle("flipped");
        const isFlipped = flipCard.classList.contains("flipped");
        if (isFlipped) {
          incrementWordStudyCount(item.sanskrit);
        }
        flipCard.setAttribute("aria-label", isFlipped
          ? `${item.english} = ${item.sanskrit}. Press to flip back.`
          : `Flashcard: ${item.english}. Press to reveal Sanskrit.`);
      });

      flipCard.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          flipCard.click();
        }
      });

      vocabList.appendChild(flipCard);
    });
  }

  function startListenGame(vocabulary) {
    const section = document.getElementById("listen-game-section");
    const area = document.getElementById("listen-game-area");
    if (!section || !area) {
      return;
    }

    section.hidden = false;
    setTimeout(() => section.scrollIntoView({ behavior: "smooth", block: "start" }), 80);

    const pool = [...vocabulary].sort(() => Math.random() - 0.5).slice(0, Math.min(8, vocabulary.length));
    let qi = 0;
    let score = 0;
    let canAnswer = false;

    function showListenQuestion() {
      if (qi >= pool.length) {
        showListenResult();
        return;
      }

      const item = pool[qi];
      area.innerHTML = "";

      const prog = document.createElement("div");
      prog.className = "listen-progress";
      prog.innerHTML = `<span>Word ${qi + 1} / ${pool.length}</span><span class="listen-score-badge">⭐ ${score}</span>`;
      area.appendChild(prog);

      const playBtn = document.createElement("button");
      playBtn.type = "button";
      playBtn.className = "listen-play-btn";
      playBtn.setAttribute("aria-label", "Play audio for this Sanskrit term");
      playBtn.innerHTML = `<span class="listen-play-ring"></span><span class="listen-play-icon">🔊</span>`;
      area.appendChild(playBtn);

      const hintEl = document.createElement("p");
      hintEl.className = "listen-hint";
      hintEl.textContent = "Listen to the Sanskrit term — tap 🔊 to replay!";
      area.appendChild(hintEl);

      const optGrid = document.createElement("div");
      optGrid.className = "listen-options";
      area.appendChild(optGrid);

      let optionsShown = false;

      function revealOptions() {
        if (optionsShown) {
          return;
        }
        optionsShown = true;
        canAnswer = true;
        hintEl.textContent = "What does this word mean?";

        const wrong = vocabulary
          .filter((v) => v.english !== item.english)
          .sort(() => Math.random() - 0.5)
          .slice(0, 3);
        const choices = [...wrong, item].sort(() => Math.random() - 0.5);

        choices.forEach((choice) => {
          const tile = document.createElement("button");
          tile.type = "button";
          tile.className = "listen-tile";
          tile.textContent = choice.english;
          tile.addEventListener("click", () => {
            if (!canAnswer) {
              return;
            }
            canAnswer = false;
            const correct = choice.english === item.english;
            if (correct) {
              score += 1;
              tile.classList.add("listen-tile--correct");
              fireStar(area);
            } else {
              tile.classList.add("listen-tile--wrong");
              optGrid.querySelectorAll(".listen-tile").forEach((t) => {
                if (t.textContent === item.english) {
                  t.classList.add("listen-tile--correct");
                }
              });
            }
            optGrid.querySelectorAll(".listen-tile").forEach((t) => {
              t.disabled = true;
            });
            qi += 1;
            setTimeout(showListenQuestion, 1350);
          });
          optGrid.appendChild(tile);
        });
      }

      playBtn.addEventListener("click", () => {
        playBtn.classList.remove("is-playing");
        void playBtn.offsetWidth;
        playBtn.classList.add("is-playing");
        playPronunciation(item, null);
        setTimeout(revealOptions, 900);
      });

      setTimeout(() => playBtn.click(), 380);
    }

    function showListenResult() {
      area.innerHTML = "";
      const pct = Math.round((score / pool.length) * 100);
      const trophyEmoji = pct >= 80 ? "🏆" : pct >= 50 ? "🌟" : "🌱";
      const msg = pct >= 80 ? "Amazing ear — you're a Sanskrit listener!" : pct >= 50 ? "Great effort — keep listening!" : "Keep practising — you'll get there!";

      const resultBox = document.createElement("div");
      resultBox.className = "listen-result";

      const emojiEl = document.createElement("p");
      emojiEl.className = "listen-result-emoji";
      emojiEl.textContent = trophyEmoji;

      const scoreEl2 = document.createElement("p");
      scoreEl2.className = "listen-result-score";
      scoreEl2.textContent = `${score} / ${pool.length}`;

      const pctEl = document.createElement("p");
      pctEl.className = "listen-result-pct";
      pctEl.textContent = `${pct}% accuracy — ${msg}`;

      const againBtn = document.createElement("button");
      againBtn.type = "button";
      againBtn.className = "listen-again-btn";
      againBtn.textContent = "🔄 Play Again";
      againBtn.addEventListener("click", () => startListenGame(vocabulary));

      resultBox.appendChild(emojiEl);
      resultBox.appendChild(scoreEl2);
      resultBox.appendChild(pctEl);
      resultBox.appendChild(againBtn);
      area.appendChild(resultBox);

      fireStar(area);
      fireStar(area);
    }

    function fireStar(container) {
      for (let i = 0; i < 6; i += 1) {
        const star = document.createElement("span");
        star.className = "listen-star";
        star.textContent = ["⭐", "🌟", "✨"][i % 3];
        star.style.setProperty("--dx", `${Math.random() * 160 - 80}px`);
        star.style.setProperty("--dy", `${-(Math.random() * 80 + 40)}px`);
        star.style.left = `${Math.random() * 80 + 10}%`;
        container.appendChild(star);
        setTimeout(() => star.remove(), 950);
      }
    }

    showListenQuestion();
  }

  function playPronunciation(item, waveElement = null) {
    startWaveAnimation(waveElement);

    if (item.audioFile) {
      const audioPath = `Audio/${item.audioFile}`;
      const audio = new Audio(audioPath);
      const onEnded = () => {
        stopWaveAnimation(waveElement);
      };
      /* Skip first 30 seconds of Bhakti.wav */
      if (item.audioFile.toLowerCase().includes("bhakti")) {
        audio.addEventListener("loadedmetadata", () => {
          audio.currentTime = 30;
        }, { once: true });
      }
      playWithBoost(audio, onEnded, () => {
        speakFallback(item.sanskrit, () => {
          stopWaveAnimation(waveElement);
        });
      });
    } else {
      speakFallback(item.sanskrit, () => {
        stopWaveAnimation(waveElement);
      });
    }
  }

  function speakFallback(text, onDone = null) {
    if (!window.speechSynthesis) {
      if (configMessage) {
        configMessage.textContent = "Audio not available on this browser. Add files to Audio/ for playback.";
      }
      if (typeof onDone === "function") {
        onDone();
      }
      return;
    }
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 0.85;
    utterance.addEventListener("end", () => {
      if (typeof onDone === "function") {
        onDone();
      }
    });
    window.speechSynthesis.speak(utterance);
  }

  function getAudioContext() {
    if (sharedAudioContext) {
      return sharedAudioContext;
    }

    const AudioContextCtor = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextCtor) {
      return null;
    }

    try {
      sharedAudioContext = new AudioContextCtor();
      return sharedAudioContext;
    } catch (_err) {
      return null;
    }
  }

  function playWithBoost(audioElement, onEnded, onPlayFail) {
    audioElement.volume = Math.min(1, AUDIO_GAIN_BOOST / 2.2);
    audioElement.addEventListener("ended", onEnded, { once: true });
    audioElement.play().catch(onPlayFail);
  }

  function renderCurrentQuestion() {
    if (!quizArea) {
      return;
    }

    if (!game.isActive) {
      renderFinalResult();
      return;
    }

    clearQuestionTimer();
    questionStartedAt = Date.now();

    const index = game.player.currentQuestionIndex;
    const question = game.quizQuestions[index];

    quizArea.innerHTML = "";

    const title = document.createElement("h3");
    title.textContent = currentMode === "audio"
      ? `Question ${index + 1}: Listen and choose the correct meaning.`
      : `Question ${index + 1}: What is the Sanskrit word for \"${question.prompt}\"?`;

    quizArea.appendChild(title);

    const timer = document.createElement("p");
    timer.id = "question-timer";
    timer.className = "status";
    quizArea.appendChild(timer);

    const timerStage = document.createElement("div");
    timerStage.className = "timer-stage";
    applyTimerStageStyles(timerStage);

    const timerWheel = document.createElement("img");
    timerWheel.className = "timer-wheel";
    timerWheel.src = TIMER_FRAMES[0];
    timerWheel.alt = "Countdown timer wheel";
    applyTimerWheelStyles(timerWheel);

    timerStage.appendChild(timerWheel);
    quizArea.appendChild(timerStage);

    const shortcuts = document.createElement("p");
    shortcuts.className = "small-text";
    shortcuts.textContent = "Shortcut keys: 1-4 to select, Enter to submit.";
    quizArea.appendChild(shortcuts);

    if (currentMode === "audio") {
      const playAudioBtn = document.createElement("button");
      playAudioBtn.type = "button";
      playAudioBtn.className = "secondary";
      playAudioBtn.textContent = "Play Audio";
      playAudioBtn.setAttribute("aria-label", `Play audio for question ${index + 1}`);
      playAudioBtn.addEventListener("click", () => {
        playAudioClip(question.audioFile, question.term);
      });
      quizArea.appendChild(playAudioBtn);
      quizArea.appendChild(createWaveVisualizer());

      // Auto-play once on load to make the audio round feel distinct.
      setTimeout(() => {
        playAudioClip(question.audioFile, question.term);
      }, 120);
    }

    const form = document.createElement("form");
    form.id = "question-form";

    const optionGroup = document.createElement("div");
    optionGroup.className = "option-group";

    question.options.forEach((option, optionIndex) => {
      const wrapper = document.createElement("label");
      wrapper.className = "option";

      const radio = document.createElement("input");
      radio.type = "radio";
      radio.name = "answer";
      radio.value = option.sanskrit;
      radio.id = `option-${optionIndex}`;

      const text = document.createElement("span");
      if (currentMode === "audio") {
        radio.value = option.meaning;
        text.textContent = option.meaning;
      } else {
        const devanagari = document.createElement("span");
        devanagari.className = "devanagari-reveal";
        devanagari.textContent = option.sanskrit;
        text.appendChild(devanagari);
        text.appendChild(document.createTextNode(" "));
        const pronunciation = document.createElement("span");
        pronunciation.className = "romanized";
        pronunciation.textContent = `(${option.pronunciation})`;
        text.appendChild(pronunciation);
      }

      wrapper.appendChild(radio);
      wrapper.appendChild(text);
      optionGroup.appendChild(wrapper);
    });

    const submitBtn = document.createElement("button");
    submitBtn.type = "submit";
    submitBtn.textContent = "Submit Answer";

    const feedback = document.createElement("p");
    feedback.id = "question-feedback";
    feedback.className = "status";

    form.appendChild(optionGroup);
    form.appendChild(submitBtn);

    quizArea.appendChild(form);
    quizArea.appendChild(feedback);

    let isAnswered = false;
    const limitSeconds = currentMode === "audio" ? AUDIO_TIME_LIMIT_SECONDS : STANDARD_TIME_LIMIT_SECONDS;
    let secondsLeft = limitSeconds;
    let currentTimerFrame = 0;
    timer.textContent = `Time left: ${secondsLeft}s`;
    timerWheel.dataset.frame = "1";

    questionTimerId = window.setInterval(() => {
      secondsLeft -= 1;
      timer.textContent = `Time left: ${Math.max(0, secondsLeft)}s`;
      const nextFrame = getTimerFrameIndex(limitSeconds - secondsLeft, limitSeconds);
      if (nextFrame !== currentTimerFrame) {
        currentTimerFrame = nextFrame;
        timerWheel.src = TIMER_FRAMES[currentTimerFrame];
        timerWheel.dataset.frame = String(currentTimerFrame + 1);
        animateTimerWheel(timerWheel);
      }
      if (secondsLeft <= 0) {
        const selected = new FormData(form).get("answer");
        processAnswer(selected ? String(selected) : "", !selected);
      }
    }, 1000);

    function processAnswer(selectedAnswer, timedOut) {
      if (isAnswered) {
        return;
      }

      if (!selectedAnswer && !timedOut) {
        feedback.textContent = "Please choose an option before submitting.";
        return;
      }

      isAnswered = true;
      clearQuestionTimer();

      const answerValue = selectedAnswer || "[No answer]";
      const elapsedMs = Date.now() - questionStartedAt;
      const answerResult = game.submitAnswer(String(answerValue), {
        responseMs: elapsedMs,
        timedOut
      });

      if (timedOut) {
        feedback.textContent = `Time is up. Correct answer: ${answerResult.correctAnswer}.`;
      } else if (answerResult.isCorrect) {
        feedback.textContent = `Correct. +${answerResult.pointsEarned} points. Streak ${answerResult.currentStreak}.`;
        triggerLotusBloom();
        if (answerResult.bonusPoints > 0) {
          feedback.textContent += ` Combo bonus +${answerResult.bonusPoints}!`;
        }
      } else {
        feedback.textContent = currentMode === "audio"
          ? `Not quite. Correct meaning: ${answerResult.correctAnswer}.`
          : `Not quite. Correct answer: ${answerResult.correctAnswer}.`;
      }

      const allOptions = form.querySelectorAll('input[name="answer"]');
      allOptions.forEach((option) => {
        if (option instanceof HTMLInputElement) {
          option.disabled = true;
        }
      });

      updateScoreboard();

      setTimeout(() => {
        renderCurrentQuestion();
      }, 700);
    }

    form.addEventListener("submit", (event) => {
      event.preventDefault();
      const formData = new FormData(form);
      const selectedAnswer = formData.get("answer");
      processAnswer(selectedAnswer ? String(selectedAnswer) : "", false);
    });
  }

  function updateScoreboard() {
    const totalQuestions = game.quizQuestions.length > 0 ? game.quizQuestions.length : game.config.questionCount;
    if (roundName) {
      roundName.textContent = game.config.showTitle;
    }
    if (scoreEl) {
      scoreEl.textContent = String(game.player.score);
    }
    if (progressEl) {
      progressEl.textContent = `${game.player.currentQuestionIndex}/${totalQuestions}`;
    }
    if (streakEl) {
      streakEl.textContent = String(game.player.streak);
    }
  }

  function renderFinalResult() {
    clearQuestionTimer();

    if (!finalMessage) {
      return;
    }

    const total = game.quizQuestions.length;
    const correct = game.player.answers.filter((answer) => answer.isCorrect).length;
    const accuracy = total > 0 ? Math.round((correct / total) * 100) : 0;
    const responseSamples = game.player.answers
      .map((answer) => answer.responseMs)
      .filter((value) => Number.isFinite(value));
    const avgResponseMs = responseSamples.length > 0
      ? Math.round(responseSamples.reduce((sum, value) => sum + Number(value), 0) / responseSamples.length)
      : 0;
    const timedOutCount = game.player.answers.filter((answer) => answer.timedOut).length;

    finalMessage.innerHTML = "";

    const summary = document.createElement("p");
    summary.textContent = `${session.playerName}, round complete. You scored ${game.player.score} points with ${correct}/${total} correct answers.`;

    const analytics = document.createElement("p");
    analytics.textContent = `Accuracy: ${accuracy}% | Average response: ${formatResponseMs(avgResponseMs)} | Timeouts: ${timedOutCount}`;

    const badge = document.createElement("p");
    badge.textContent = `Performance badge: ${getPerformanceBadge(accuracy, avgResponseMs)} | Speed badge: ${getSpeedBadge(avgResponseMs)}`;

    const breakdown = document.createElement("ul");
    game.player.answers.forEach((answer) => {
      const row = document.createElement("li");
      row.textContent = currentMode === "audio"
        ? `${answer.prompt}: you chose \"${answer.selectedAnswer}\", correct meaning is \"${answer.correctAnswer}\".`
        : `${answer.prompt}: you chose ${answer.selectedAnswer}, correct answer is ${answer.correctAnswer}.`;
      if (answer.timedOut) {
        row.textContent += " (Timed out)";
      }
      breakdown.appendChild(row);
    });

    finalMessage.appendChild(summary);
    finalMessage.appendChild(analytics);
    finalMessage.appendChild(badge);
    finalMessage.appendChild(breakdown);

    saveAttempt({
      date: new Date().toLocaleString(),
      playerName: session.playerName,
      score: game.player.score,
      correct,
      total,
      title: game.config.showTitle
    });

    renderHistory();
    if (quizArea) {
      quizArea.innerHTML = "<p>Round finished. Return to setup page to start another gameshow round.</p>";
    }
  }

  function saveAttempt(attempt) {
    const history = getHistory();
    history.unshift(attempt);
    const trimmed = history.slice(0, 5);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(trimmed));

    const currentHigh = Number.parseInt(localStorage.getItem(HIGH_SCORE_KEY) || "0", 10);
    if (attempt.score > currentHigh) {
      localStorage.setItem(HIGH_SCORE_KEY, String(attempt.score));
    }
  }

  function getHistory() {
    try {
      const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
      return Array.isArray(parsed) ? parsed : [];
    } catch (_error) {
      return [];
    }
  }

  function renderHistory() {
    if (!historyList || !highScoreEl) {
      return;
    }

    const history = getHistory();
    historyList.innerHTML = "";

    if (history.length === 0) {
      const item = document.createElement("li");
      item.textContent = "No previous attempts stored yet.";
      historyList.appendChild(item);
    } else {
      history.forEach((attempt) => {
        const item = document.createElement("li");
        item.textContent = `${attempt.date} | ${attempt.playerName || "Guest"} | ${attempt.title} | Score ${attempt.score} | Correct ${attempt.correct}/${attempt.total}`;
        historyList.appendChild(item);
      });
    }

    const highScore = Number.parseInt(localStorage.getItem(HIGH_SCORE_KEY) || "0", 10);
    highScoreEl.textContent = String(highScore);
  }

  function startSpiritualAudioRound() {
    const audioQuestions = buildSpiritualAudioQuestions();
    if (audioQuestions.length < 4) {
      if (configMessage) {
        configMessage.textContent = "Need at least 4 spiritual audio entries to start this round.";
      }
      return;
    }

    currentMode = "audio";
    config.showTitle = "Spiritual Audio Round";
    game = new SanskritGameshow(config);
    game.player = new PlayerProgress();
    game.quizQuestions = audioQuestions;
    game.isActive = true;

    if (helpBtn) {
      helpBtn.hidden = false;
    }
    if (helpPanel) {
      helpPanel.hidden = true;
    }
    if (configMessage) {
      configMessage.textContent = "Spiritual Audio Round started. Listen carefully and choose the meaning.";
    }
    updateScoreboard();
    renderCurrentQuestion();
  }

  function buildSpiritualAudioQuestions() {
    const shuffled = [...SPIRITUAL_AUDIO_LIBRARY].sort(() => Math.random() - 0.5);

    return shuffled.map((entry) => {
      const wrong = SPIRITUAL_AUDIO_LIBRARY
        .filter((item) => item.audioFile !== entry.audioFile)
        .sort(() => Math.random() - 0.5)
        .slice(0, 3)
        .map((item) => ({ meaning: item.meaning }));

      const options = [
        ...wrong,
        { meaning: entry.meaning }
      ].sort(() => Math.random() - 0.5);

      return {
        prompt: `${entry.term} audio`,
        term: entry.term,
        audioFile: entry.audioFile,
        correctAnswer: entry.meaning,
        options
      };
    });
  }

  function playAudioClip(audioFile, fallbackTerm) {
    const audio = new Audio(`Audio/${audioFile}`);
    const waveInQuiz = quizArea.querySelector(".audio-wave");
    startWaveAnimation(waveInQuiz instanceof HTMLElement ? waveInQuiz : null);
    const onEnded = () => {
      stopWaveAnimation(waveInQuiz instanceof HTMLElement ? waveInQuiz : null);
    };
    /* Skip first 30 seconds of Bhakti.wav */
    if (audioFile.toLowerCase().includes("bhakti")) {
      audio.addEventListener("loadedmetadata", () => {
        audio.currentTime = 30;
      }, { once: true });
    }
    playWithBoost(audio, onEnded, () => {
      speakFallback(fallbackTerm, () => {
        stopWaveAnimation(waveInQuiz instanceof HTMLElement ? waveInQuiz : null);
      });
    });
  }

  function createWaveVisualizer() {
    const wave = document.createElement("div");
    wave.className = "audio-wave";
    wave.setAttribute("aria-hidden", "true");

    for (let i = 0; i < 10; i += 1) {
      const bar = document.createElement("span");
      bar.className = "audio-wave__bar";
      wave.appendChild(bar);
    }

    return wave;
  }

  function startWaveAnimation(waveElement) {
    if (!(waveElement instanceof HTMLElement)) {
      return;
    }
    waveElement.classList.add("is-active");
  }

  function stopWaveAnimation(waveElement) {
    if (!(waveElement instanceof HTMLElement)) {
      return;
    }
    waveElement.classList.remove("is-active");
  }

  function triggerLotusBloom() {
    const bloom = document.createElement("div");
    bloom.className = "lotus-bloom";
    bloom.setAttribute("aria-hidden", "true");

    for (let i = 0; i < 8; i += 1) {
      const petal = document.createElement("span");
      petal.className = "lotus-petal";
      petal.style.setProperty("--petal-index", String(i));
      bloom.appendChild(petal);
    }

    quizArea.appendChild(bloom);
    setTimeout(() => {
      bloom.remove();
    }, 1100);
  }

  function clearQuestionTimer() {
    if (questionTimerId !== null) {
      window.clearInterval(questionTimerId);
      questionTimerId = null;
    }
  }

  function getTimerFrameIndex(elapsedSeconds, totalSeconds) {
    if (!Number.isFinite(elapsedSeconds) || !Number.isFinite(totalSeconds) || totalSeconds <= 0) {
      return 0;
    }

    const clampedElapsed = Math.max(0, Math.min(totalSeconds, elapsedSeconds));
    const progress = clampedElapsed / totalSeconds;
    return Math.min(TIMER_FRAMES.length - 1, Math.floor(progress * TIMER_FRAMES.length));
  }

  function applyTimerStageStyles(timerStage) {
    timerStage.style.width = `min(${TIMER_STAGE_WIDTH}px, 100%)`;
    timerStage.style.margin = "0 auto 0.8rem";
    timerStage.style.display = "flex";
    timerStage.style.justifyContent = "center";
    timerStage.style.alignItems = "center";
  }

  function applyTimerWheelStyles(timerWheel) {
    timerWheel.style.display = "block";
    timerWheel.style.width = "100%";
    timerWheel.style.maxWidth = `${TIMER_STAGE_WIDTH}px`;
    timerWheel.style.height = "auto";
    timerWheel.style.aspectRatio = String(TIMER_WHEEL_ASPECT_RATIO);
    timerWheel.style.objectFit = "contain";
    timerWheel.style.imageRendering = "auto";
    timerWheel.style.filter = TIMER_WHEEL_BASE_FILTER;
    timerWheel.style.transformOrigin = "50% 50%";
    timerWheel.style.willChange = "transform, filter";
    timerWheel.style.transition = "transform 140ms ease-out, filter 140ms ease-out";
  }

  function animateTimerWheel(timerWheel) {
    const existingTimeouts = Array.isArray(timerWheel._timerSpinTimeouts)
      ? timerWheel._timerSpinTimeouts
      : [];

    existingTimeouts.forEach((timeoutId) => {
      window.clearTimeout(timeoutId);
    });

    /* Scale spin intensity by how late in the countdown we are.
       Frame 0-1 = gentle, frame 5-6 = frantic. */
    const frame = parseInt(timerWheel.dataset.frame || "1", 10) - 1; // 0-based
    const urgency = frame / (TIMER_FRAMES.length - 1);               // 0 → 1
    const peakBlur   = 3  + urgency * 11;   // 3px (early) → 14px (last frame)
    const peakRot    = 18 + urgency * 22;   // 18deg → 40deg
    const peakScale  = 1.03 + urgency * 0.04;

    timerWheel._timerSpinTimeouts = [];
    timerWheel.style.transform = "rotate(0deg) scale(1)";
    timerWheel.style.filter = TIMER_WHEEL_BASE_FILTER;

    /* Step 1 — big spin burst with heavy blur */
    const s1 = window.setTimeout(() => {
      timerWheel.style.transition = "transform 130ms ease-out, filter 130ms ease-out";
      timerWheel.style.transform = `rotate(${peakRot}deg) scale(${peakScale})`;
      timerWheel.style.filter = `blur(${peakBlur.toFixed(1)}px) drop-shadow(0 8px 22px rgba(74,38,10,0.35))`;
    }, 0);

    /* Step 2 — overshoot the other way, blur halved */
    const s2 = window.setTimeout(() => {
      timerWheel.style.transition = "transform 130ms ease-in-out, filter 130ms ease-in-out";
      timerWheel.style.transform = `rotate(${-(peakRot * 0.45).toFixed(1)}deg) scale(1.01)`;
      timerWheel.style.filter = `blur(${(peakBlur * 0.45).toFixed(1)}px) drop-shadow(0 7px 18px rgba(74,38,10,0.26))`;
    }, 155);

    /* Step 3 — small correction bounce */
    const s3 = window.setTimeout(() => {
      timerWheel.style.transition = "transform 110ms ease-out, filter 110ms ease-out";
      timerWheel.style.transform = `rotate(${(peakRot * 0.12).toFixed(1)}deg) scale(1.005)`;
      timerWheel.style.filter = `blur(${(peakBlur * 0.18).toFixed(1)}px) drop-shadow(0 6px 16px rgba(74,38,10,0.22))`;
    }, 300);

    /* Step 4 — settle to rest */
    const s4 = window.setTimeout(() => {
      timerWheel.style.transition = "transform 120ms ease-in-out, filter 120ms ease-in-out";
      timerWheel.style.transform = "rotate(0deg) scale(1)";
      timerWheel.style.filter = TIMER_WHEEL_BASE_FILTER;
      timerWheel._timerSpinTimeouts = [];
    }, 420);

    timerWheel._timerSpinTimeouts.push(s1, s2, s3, s4);
  }

  function formatResponseMs(value) {
    if (!Number.isFinite(value) || value <= 0) {
      return "n/a";
    }
    return `${(value / 1000).toFixed(1)}s`;
  }

  function getPerformanceBadge(accuracy, avgResponseMs) {
    if (accuracy >= 90 && avgResponseMs > 0 && avgResponseMs <= 5000) {
      return "Master of Mantras";
    }
    if (accuracy >= 75) {
      return "Steady Scholar";
    }
    if (accuracy >= 50) {
      return "Rising Seeker";
    }
    return "Beginner Explorer";
  }

  function getSpeedBadge(avgResponseMs) {
    if (!Number.isFinite(avgResponseMs) || avgResponseMs <= 0) {
      return "No speed data";
    }
    if (avgResponseMs <= 3500) {
      return "Lightning Reflex";
    }
    if (avgResponseMs <= 6500) {
      return "Focused Listener";
    }
    return "Patient Thinker";
  }
});
