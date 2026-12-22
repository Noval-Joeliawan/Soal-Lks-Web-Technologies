"use strict";

// ============================================================
// Alur 2: Pemilihan level Easy, Medium, atau Hard
// ============================================================

function bindSelectLevelEvents() {
  $$(".difficulty-option").forEach((button) => {
    button.addEventListener("click", () => {
      $$(".difficulty-option").forEach((option) => {
        option.classList.remove("selected");
      });

      button.classList.add("selected");
      state.difficulty = button.dataset.difficulty;
    });
  });

  $$(".back-home").forEach((button) => {
    button.addEventListener("click", goHome);
  });
}
