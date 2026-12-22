"use strict";

// ============================================================
// Konfigurasi dan state bersama
// ============================================================

const CONFIG = {
  cols: 24,
  rows: 16,
  scorePerFood: 10,
  speeds: {
    easy: 180,
    medium: 130,
    hard: 90,
  },
  startLength: 3,
  maxHistory: 100,
  eatDuration: 220,
};

const KEYS = {
  best: "gardenSnake.bestScore",
  history: "gardenSnake.matchHistory",
  settings: "gardenSnake.settings",
};

// Sprite kepala sumber menghadap ke bawah.
const DIRS = {
  up: { x: 0, y: -1, angle: 180 },
  right: { x: 1, y: 0, angle: -90 },
  down: { x: 0, y: 1, angle: 0 },
  left: { x: -1, y: 0, angle: 90 },
};

const state = {
  screen: "welcome",
  username: "",
  difficulty: "medium",
  score: 0,
  bestScore: 0,
  elapsedSeconds: 0,
  snake: [],
  direction: "right",
  directionQueue: [],
  food: null,
  isEating: false,
  soundEnabled: true,
  loopId: null,
  timerId: null,
  startedAt: 0,
  savedMatchId: null,
};

const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => [...document.querySelectorAll(selector)];
const screens = $$(".screen");
const arena = $("#game-arena");

const audio = {
  eat: new Audio("assets/sound/eat.mp3"),
  gameover: new Audio("assets/sound/gameover.mp3"),
};

Object.values(audio).forEach((item) => {
  item.preload = "auto";
});

// ============================================================
// LocalStorage dan utilitas tampilan bersama
// ============================================================

function safeNumber(key) {
  const number = Number(localStorage.getItem(key));
  return Number.isFinite(number) && number >= 0 ? number : 0;
}

function getHistory() {
  try {
    const value = JSON.parse(localStorage.getItem(KEYS.history) || "[]");
    return Array.isArray(value)
      ? value.filter((record) => record && Number.isFinite(Number(record.score)))
      : [];
  } catch {
    return [];
  }
}

function getSettings() {
  try {
    return JSON.parse(localStorage.getItem(KEYS.settings) || "{}") || {};
  } catch {
    return {};
  }
}

function showScreen(name) {
  state.screen = name;
  screens.forEach((screen) => {
    screen.classList.toggle("active", screen.id === `${name}-screen`);
  });
}

function openModal(name) {
  const modal = $(`#${name}-modal`);
  modal.classList.add("open");
  modal.setAttribute("aria-hidden", "false");

  setTimeout(() => {
    modal.querySelector("button")?.focus();
  }, 0);
}

function closeModal(name) {
  const modal = $(`#${name}-modal`);
  modal.classList.remove("open");
  modal.setAttribute("aria-hidden", "true");
}

function closeAllModals() {
  $$(".modal.open").forEach((modal) => {
    modal.classList.remove("open");
    modal.setAttribute("aria-hidden", "true");
  });
}

function formatTime(seconds) {
  const safeSeconds = Math.max(0, Math.floor(seconds));
  const minutes = String(Math.floor(safeSeconds / 60)).padStart(2, "0");
  const remainder = String(safeSeconds % 60).padStart(2, "0");
  return `${minutes}:${remainder}`;
}

function capitalize(value) {
  const text = String(value);
  return text.charAt(0).toUpperCase() + text.slice(1);
}

let toastTimer;

function toast(message) {
  const element = $("#toast");
  element.textContent = message;
  element.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => element.classList.remove("show"), 2200);
}

// ============================================================
// Alur 1: Welcome dan modal Instruction
// ============================================================

function bindWelcomeEvents() {
  const usernameInput = $("#username");

  usernameInput.addEventListener("input", () => {
    $("#play-button").disabled = !usernameInput.value.trim();
  });

  usernameInput.addEventListener("keydown", (event) => {
    if (event.key === "Enter" && !$("#play-button").disabled) {
      $("#play-button").click();
    }
  });

  $("#play-button").addEventListener("click", () => {
    state.username = usernameInput.value.trim().slice(0, 20);
    showScreen("difficulty");
  });

  $("#instruction-button").addEventListener("click", () => {
    openModal("instruction");
  });

  $$(".modal-close, .modal-close-bottom").forEach((button) => {
    button.addEventListener("click", () => closeModal("instruction"));
  });
}

function initApp() {
  state.bestScore = safeNumber(KEYS.best);

  const settings = getSettings();
  state.soundEnabled = settings.soundEnabled !== false;

  $("#welcome-best").textContent = `Best score: ${state.bestScore}`;
  $("#best-score").textContent = state.bestScore;

  updateSoundButton();
  bindWelcomeEvents();
  bindSelectLevelEvents();
  bindCountdownEvents();
  bindGameplayEvents();
  showScreen("welcome");
}
