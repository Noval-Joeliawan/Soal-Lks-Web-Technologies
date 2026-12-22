"use strict";

// ============================================================
// Alur 3: Reset ronde dan countdown tiga detik
// ============================================================

function bindCountdownEvents() {
  $("#start-button").addEventListener("click", startCountdown);
}

function startCountdown() {
  stopLoops();
  resetRound();
  showScreen("countdown");

  let count = 3;
  const countdownValue = $("#countdown-value");
  countdownValue.textContent = count;

  const countdownId = setInterval(() => {
    count -= 1;

    if (count > 0) {
      countdownValue.textContent = count;
      countdownValue.style.animation = "none";
      void countdownValue.offsetWidth;
      countdownValue.style.animation = "";
      return;
    }

    clearInterval(countdownId);
    startGame();
  }, 1000);
}

function resetRound() {
  state.score = 0;
  state.elapsedSeconds = 0;
  state.direction = "right";
  state.directionQueue = [];
  state.isEating = false;
  state.savedMatchId = null;

  const centerX = Math.floor(CONFIG.cols / 2);
  const centerY = Math.floor(CONFIG.rows / 2);

  state.snake = Array.from(
    { length: CONFIG.startLength },
    (_, index) => ({ x: centerX - index, y: centerY }),
  );

  spawnFood();
  updateHUD();

  $("#save-score-button").disabled = false;
  $("#save-score-button").textContent = "Simpan skor";
}
