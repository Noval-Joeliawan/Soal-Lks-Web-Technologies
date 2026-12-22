"use strict";

// ============================================================
// Alur 4: Gameplay, kontrol, pause, dan audio
// ============================================================

function bindGameplayEvents() {
  $("#continue-button").addEventListener("click", resumeGame);
  $("#pause-home-button").addEventListener("click", goHome);
  $("#sound-button").addEventListener("click", toggleSound);

  document.addEventListener("keydown", handleKey);

  $$(".dpad button").forEach((button) => {
    button.addEventListener("pointerdown", (event) => {
      event.preventDefault();
      queueDirection(button.dataset.direction);
    });
  });

  let swipeStartX = 0;
  let swipeStartY = 0;

  arena.addEventListener("pointerdown", (event) => {
    swipeStartX = event.clientX;
    swipeStartY = event.clientY;
  });

  arena.addEventListener("pointerup", (event) => {
    const deltaX = event.clientX - swipeStartX;
    const deltaY = event.clientY - swipeStartY;

    if (Math.max(Math.abs(deltaX), Math.abs(deltaY)) <= 25) {
      return;
    }

    const direction = Math.abs(deltaX) > Math.abs(deltaY)
      ? (deltaX > 0 ? "right" : "left")
      : (deltaY > 0 ? "down" : "up");

    queueDirection(direction);
  });

  document.addEventListener("visibilitychange", () => {
    if (document.hidden && state.screen === "playing") {
      pauseGame();
    }
  });

  window.addEventListener("resize", render);

  // Alur 5: Game Over.
  $("#play-again-button").addEventListener("click", () => {
    closeModal("gameover");
    showScreen("difficulty");
  });
  $("#home-button").addEventListener("click", goHome);
  $("#save-score-button").addEventListener("click", () => saveScore(false));

  // Alur 6: Leaderboard.
  $("#leaderboard-button").addEventListener("click", showLeaderboard);
  $("#close-leaderboard").addEventListener("click", () => {
    closeModal("leaderboard");
    openModal("gameover");
  });
}

function startGame() {
  showScreen("game");
  state.screen = "playing";
  state.startedAt = Date.now();

  $("#player-name").textContent = state.username;
  $("#difficulty-label").textContent = capitalize(state.difficulty);

  render();
  startLoops();
}

function startLoops() {
  stopLoops();

  state.loopId = setInterval(tick, CONFIG.speeds[state.difficulty]);
  state.timerId = setInterval(() => {
    state.elapsedSeconds += 1;
    $("#elapsed-time").textContent = formatTime(state.elapsedSeconds);
  }, 1000);
}

function stopLoops() {
  clearInterval(state.loopId);
  clearInterval(state.timerId);
  state.loopId = null;
  state.timerId = null;
}

function tick() {
  if (state.screen !== "playing") {
    return;
  }

  if (state.directionQueue.length) {
    state.direction = state.directionQueue.shift();
  }

  const direction = DIRS[state.direction];
  const head = state.snake[0];
  const next = {
    x: head.x + direction.x,
    y: head.y + direction.y,
  };

  const eating = next.x === state.food.x && next.y === state.food.y;
  const bodyToCheck = eating ? state.snake : state.snake.slice(0, -1);
  const hitsWall = next.x < 0
    || next.x >= CONFIG.cols
    || next.y < 0
    || next.y >= CONFIG.rows;
  const hitsBody = bodyToCheck.some(
    (part) => part.x === next.x && part.y === next.y,
  );

  if (hitsWall || hitsBody) {
    endGame();
    return;
  }

  state.snake.unshift(next);

  if (eating) {
    state.score += CONFIG.scorePerFood;
    state.isEating = true;
    updateBest();
    playSound("eat");
    flashScore();
    spawnFood();

    setTimeout(() => {
      state.isEating = false;
      render();
    }, CONFIG.eatDuration);
  } else {
    state.snake.pop();
  }

  updateHUD();
  render();
}

function queueDirection(directionName) {
  if (
    state.screen !== "playing"
    || !DIRS[directionName]
    || state.directionQueue.length >= 2
  ) {
    return;
  }

  const baseDirection = state.directionQueue.at(-1) || state.direction;
  const reversesX = DIRS[baseDirection].x + DIRS[directionName].x === 0;
  const reversesY = DIRS[baseDirection].y + DIRS[directionName].y === 0;

  if (reversesX && reversesY) {
    return;
  }

  if (baseDirection !== directionName) {
    state.directionQueue.push(directionName);
  }
}

function handleKey(event) {
  const activeElement = document.activeElement;

  if (activeElement && ["INPUT", "TEXTAREA"].includes(activeElement.tagName)) {
    return;
  }

  const directions = {
    w: "up",
    a: "left",
    s: "down",
    d: "right",
    ArrowUp: "up",
    ArrowLeft: "left",
    ArrowDown: "down",
    ArrowRight: "right",
  };

  const directionName = directions[event.key]
    || directions[event.key.toLowerCase?.()];

  if (directionName) {
    if (state.screen === "playing") {
      event.preventDefault();
    }
    queueDirection(directionName);
    return;
  }

  if (event.key !== "Escape") {
    return;
  }

  if ($("#instruction-modal").classList.contains("open")) {
    closeModal("instruction");
  } else if (state.screen === "playing") {
    pauseGame();
  } else if (state.screen === "paused") {
    resumeGame();
  }
}

function pauseGame() {
  if (state.screen !== "playing") {
    return;
  }

  stopLoops();
  state.screen = "paused";
  openModal("pause");
}

function resumeGame() {
  if (state.screen !== "paused") {
    return;
  }

  closeModal("pause");
  state.screen = "playing";
  startLoops();
}

function spawnFood() {
  const freeCells = [];

  for (let y = 0; y < CONFIG.rows; y += 1) {
    for (let x = 0; x < CONFIG.cols; x += 1) {
      const occupied = state.snake.some((part) => part.x === x && part.y === y);
      if (!occupied) {
        freeCells.push({ x, y });
      }
    }
  }

  if (!freeCells.length) {
    endGame();
    return;
  }

  state.food = freeCells[Math.floor(Math.random() * freeCells.length)];
}

function render() {
  if (!arena || !state.food) {
    return;
  }

  const cellWidth = arena.clientWidth / CONFIG.cols;
  const cellHeight = arena.clientHeight / CONFIG.rows;
  arena.replaceChildren();

  state.snake.forEach((part, index) => {
    const segment = document.createElement("div");
    const segmentType = index === 0
      ? "head"
      : (index === state.snake.length - 1 ? "tail" : "body");

    segment.className = `segment ${segmentType}`;
    segment.style.width = `${cellWidth}px`;
    segment.style.height = `${cellHeight}px`;
    segment.style.left = `${part.x * cellWidth}px`;
    segment.style.top = `${part.y * cellHeight}px`;

    if (index === 0) {
      const sprite = state.isEating ? "snakeEat" : "snakeRun";
      segment.style.backgroundImage = `url("assets/icon/${sprite}.png")`;
      segment.style.transform = `rotate(${DIRS[state.direction].angle}deg) scale(1.28)`;
    }

    arena.append(segment);
  });

  const food = document.createElement("div");
  food.className = "food";
  food.style.width = `${cellWidth}px`;
  food.style.height = `${cellHeight}px`;
  food.style.left = `${state.food.x * cellWidth}px`;
  food.style.top = `${state.food.y * cellHeight}px`;
  arena.append(food);
}

function updateHUD() {
  $("#current-score").textContent = state.score;
  $("#best-score").textContent = state.bestScore;
  $("#snake-length").textContent = state.snake.length;
  $("#elapsed-time").textContent = formatTime(state.elapsedSeconds);
}

function updateBest() {
  if (state.score <= state.bestScore) {
    return;
  }

  state.bestScore = state.score;
  localStorage.setItem(KEYS.best, String(state.bestScore));
  $("#welcome-best").textContent = `Best score: ${state.bestScore}`;
}

function flashScore() {
  const panel = $("#score-panel");
  panel.classList.remove("score-eat");
  void panel.offsetWidth;
  panel.classList.add("score-eat");
}

function toggleSound() {
  state.soundEnabled = !state.soundEnabled;
  localStorage.setItem(
    KEYS.settings,
    JSON.stringify({ soundEnabled: state.soundEnabled }),
  );
  updateSoundButton();
}

function updateSoundButton() {
  const button = $("#sound-button");
  button.textContent = state.soundEnabled ? "🔊" : "🔇";
  button.setAttribute(
    "aria-label",
    state.soundEnabled ? "Matikan suara" : "Nyalakan suara",
  );
}

function playSound(name) {
  if (!state.soundEnabled) {
    return;
  }

  const sound = audio[name];
  sound.currentTime = 0;
  sound.play().catch(() => {});
}

// ============================================================
// Alur 5: Game Over dan penyimpanan skor otomatis satu kali
// ============================================================

function endGame() {
  if (state.screen !== "playing") {
    return;
  }

  stopLoops();
  state.screen = "gameover";
  updateBest();
  playSound("gameover");

  $("#result-player").textContent = `Kerja bagus, ${state.username}! · ${capitalize(state.difficulty)}`;
  $("#result-score").textContent = state.score;
  $("#result-best").textContent = state.bestScore;
  $("#result-time").textContent = formatTime(state.elapsedSeconds);
  $("#result-length").textContent = state.snake.length;

  saveScore(true);
  setTimeout(() => openModal("gameover"), 220);
}

function saveScore(silent = false) {
  if (state.savedMatchId) {
    if (!silent) {
      toast("Skor ini sudah tersimpan");
    }
    return;
  }

  const id = globalThis.crypto?.randomUUID?.()
    || `${Date.now()}-${Math.random().toString(16).slice(2)}`;

  const record = {
    id,
    username: state.username,
    difficulty: state.difficulty,
    score: state.score,
    snakeLength: state.snake.length,
    elapsedSeconds: state.elapsedSeconds,
    playedAt: new Date().toISOString(),
  };

  const history = [record, ...getHistory()].slice(0, CONFIG.maxHistory);
  localStorage.setItem(KEYS.history, JSON.stringify(history));
  state.savedMatchId = id;

  $("#save-score-button").disabled = true;
  $("#save-score-button").textContent = "Skor tersimpan ✓";

  if (!silent) {
    toast("Skor berhasil disimpan");
  }
}

function goHome() {
  stopLoops();
  closeAllModals();
  state.screen = "welcome";
  showScreen("welcome");

  $("#username").value = state.username;
  $("#play-button").disabled = !state.username;
  $("#welcome-best").textContent = `Best score: ${state.bestScore}`;
}

// ============================================================
// Alur 6: Leaderboard dari JSON LocalStorage
// ============================================================

function showLeaderboard() {
  closeModal("gameover");

  const list = $("#leaderboard-list");
  const rows = getHistory().sort((first, second) => (
    Number(second.score) - Number(first.score)
    || Number(second.snakeLength) - Number(first.snakeLength)
    || Number(first.elapsedSeconds) - Number(second.elapsedSeconds)
    || String(first.playedAt).localeCompare(String(second.playedAt))
  ));

  if (!rows.length) {
    list.innerHTML = `
      <div class="empty-state">
        Belum ada skor tersimpan.<br>
        Mainkan satu ronde dan jadilah yang pertama!
      </div>
    `;
  } else {
    const elements = rows.map((record, index) => {
      const row = document.createElement("div");
      const playedAt = new Date(record.playedAt);
      const rank = index < 3 ? ["🥇", "🥈", "🥉"][index] : index + 1;

      row.className = "leader-row";
      row.innerHTML = `
        <span class="leader-rank">${rank}</span>
        <span class="leader-name"></span>
        <span class="leader-score">${Number(record.score) || 0}</span>
        <span class="leader-time">${formatTime(Number(record.elapsedSeconds) || 0)}</span>
      `;

      const name = row.querySelector(".leader-name");
      name.textContent = String(record.username || "Player");

      const details = document.createElement("small");
      details.textContent = `${capitalize(record.difficulty || "medium")} · panjang ${Number(record.snakeLength) || 3} · ${Number.isNaN(playedAt.getTime()) ? "" : playedAt.toLocaleString("id-ID")}`;
      name.append(details);

      return row;
    });

    list.replaceChildren(...elements);
  }

  openModal("leaderboard");
}

initApp();
