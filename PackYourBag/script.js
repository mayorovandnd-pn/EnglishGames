"use strict";

const rounds = [
  { answer: "English", accepted: ["english"], clue: "You learn words like hello and goodbye here.", icon: "english", description: "A book marked with three alphabet letters" },
  { answer: "Russian", accepted: ["russian"], clue: "You learn Cyrillic letters in this lesson.", icon: "russian", description: "A traditional doll with a Cyrillic letter" },
  { answer: "Art", accepted: ["art"], clue: "You paint, draw, and make creative things here.", icon: "art", description: "A painter's palette" },
  { answer: "Music", accepted: ["music"], clue: "You can sing and play instruments here.", icon: "music", description: "A musical note" },
  { answer: "P.E.", accepted: ["pe"], clue: "You run, jump, and play sports in this lesson.", icon: "pe", description: "A sports ball" },
  { answer: "I.T.", accepted: ["it"], clue: "You learn to use computers in this lesson.", icon: "it", description: "A computer monitor" },
  { answer: "History", accepted: ["history"], clue: "You discover people and events from long ago.", icon: "history", description: "An ancient building" },
  { answer: "Maths", accepted: ["maths"], clue: "You work with numbers, shapes, and sums here.", icon: "maths", description: "Mathematical symbols" },
  { answer: "Literature", accepted: ["literature"], clue: "You read and talk about stories and poems here.", icon: "literature", description: "An open book" },
  { answer: "Geography", accepted: ["geography"], clue: "You explore countries, maps, and our planet here.", icon: "geography", description: "A globe" },
  { answer: "Science", accepted: ["science"], clue: "You do experiments and learn how nature works.", icon: "science", description: "A laboratory flask" },
  { answer: "lunch", accepted: ["lunch"], clue: "It is time to eat your midday meal.", icon: "lunch", description: "A lunch box" },
  { answer: "break", accepted: ["break"], clue: "This is free time between your lessons.", icon: "break", description: "A school bell" }
];

const badgeColors = ["#f6c94c", "#f39b61", "#8bd3c7", "#f4a6b5", "#a9c8ef", "#d1b3ef"];
const screens = [...document.querySelectorAll(".screen")];
const startButton = document.querySelector("#startButton");
const answerForm = document.querySelector("#answerForm");
const answerInput = document.querySelector("#answerInput");
const checkButton = document.querySelector("#checkButton");
const nextButton = document.querySelector("#nextButton");
const feedback = document.querySelector("#feedback");
const extraHint = document.querySelector("#extraHint");
const clueText = document.querySelector("#clueText");
const clueIcon = document.querySelector("#clueIcon");
const progressText = document.querySelector("#progressText");
const badgeCount = document.querySelector("#badgeCount");
const progressBar = document.querySelector("[role='progressbar']");
const progressFill = document.querySelector("#progressFill");
const badgeBoard = document.querySelector("#badgeBoard");
const finishBadgeBoard = document.querySelector("#finishBadgeBoard");
const gameBackpack = document.querySelector("#gameBackpack");
const soundButton = document.querySelector("#soundButton");
const soundIcon = document.querySelector("#soundIcon");

let selectedColor = "";
let shuffledRounds = [];
let currentIndex = 0;
let wrongAttempts = 0;
let roundSolved = false;
let soundEnabled = true;
let audioContext = null;

function showScreen(id) {
  screens.forEach((screen) => screen.classList.toggle("is-active", screen.id === id));
}

function makeIcon(iconName) {
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("viewBox", "0 0 64 64");
  svg.setAttribute("aria-hidden", "true");
  const use = document.createElementNS("http://www.w3.org/2000/svg", "use");
  use.setAttribute("href", `#icon-${iconName}`);
  svg.append(use);
  return svg;
}

function shuffled(items) {
  const copy = [...items];
  for (let index = copy.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(Math.random() * (index + 1));
    [copy[index], copy[swapIndex]] = [copy[swapIndex], copy[index]];
  }
  return copy;
}

function normalize(value, compact = false) {
  const normalized = value.trim().toLowerCase();
  return compact ? normalized.replace(/[.\s]/g, "") : normalized;
}

function setBagColor(color) {
  document.querySelectorAll(".backpack").forEach((bag) => bag.style.setProperty("--bag-color", color));
}

document.querySelector("#colorSwatches").addEventListener("click", (event) => {
  const swatch = event.target.closest(".swatch");
  if (!swatch) return;
  selectedColor = swatch.dataset.color;
  document.querySelectorAll(".swatch").forEach((item) => item.setAttribute("aria-pressed", String(item === swatch)));
  setBagColor(selectedColor);
  startButton.disabled = false;
  playTone("select");
});

function startGame() {
  shuffledRounds = shuffled(rounds);
  currentIndex = 0;
  wrongAttempts = 0;
  roundSolved = false;
  badgeBoard.replaceChildren();
  finishBadgeBoard.replaceChildren();
  setBagColor(selectedColor);
  showScreen("gameScreen");
  renderRound();
}

function renderRound() {
  const round = shuffledRounds[currentIndex];
  wrongAttempts = 0;
  roundSolved = false;
  answerInput.value = "";
  answerInput.disabled = false;
  answerInput.classList.remove("is-wrong", "shake");
  checkButton.disabled = false;
  nextButton.hidden = true;
  feedback.textContent = "";
  feedback.className = "feedback";
  extraHint.textContent = "";
  clueText.textContent = round.clue;
  clueIcon.replaceChildren(makeIcon(round.icon));
  clueIcon.setAttribute("aria-label", round.description);
  progressText.textContent = `Word ${currentIndex + 1} of ${rounds.length}`;
  updateProgress(currentIndex);
  window.setTimeout(() => answerInput.focus(), 50);
}

function updateProgress(completed) {
  const percent = (completed / rounds.length) * 100;
  progressFill.style.width = `${percent}%`;
  progressBar.setAttribute("aria-valuenow", String(completed));
  badgeCount.textContent = `${completed} ${completed === 1 ? "badge" : "badges"}`;
  gameBackpack.setAttribute("aria-label", `Your backpack with ${completed} ${completed === 1 ? "badge" : "badges"}`);
}

function addBadge(round, board, animate = true) {
  const badge = document.createElement("span");
  badge.className = animate ? "badge is-new" : "badge";
  badge.style.setProperty("--badge-color", badgeColors[board.children.length % badgeColors.length]);
  badge.setAttribute("title", round.answer);
  badge.setAttribute("aria-label", `${round.answer} badge`);
  badge.append(makeIcon(round.icon));
  board.append(badge);
}

function hintFor(round) {
  if (round.answer === "P.E." || round.answer === "I.T.") return `Hint: ${round.answer}`;
  return `Hint: ${round.answer.length} letters, starts with “${round.answer[0]}”.`;
}

answerForm.addEventListener("submit", (event) => {
  event.preventDefault();
  if (roundSolved) return;
  const round = shuffledRounds[currentIndex];
  const usesInitials = round.answer === "P.E." || round.answer === "I.T.";
  const isCorrect = round.accepted.includes(normalize(answerInput.value, usesInitials));
  if (isCorrect) {
    roundSolved = true;
    answerInput.disabled = true;
    checkButton.disabled = true;
    answerInput.classList.remove("is-wrong");
    feedback.textContent = "Great job!";
    feedback.className = "feedback success";
    extraHint.textContent = "";
    addBadge(round, badgeBoard);
    updateProgress(currentIndex + 1);
    playTone("success");
    nextButton.textContent = currentIndex === rounds.length - 1 ? "See my bag" : "Next";
    nextButton.hidden = false;
    nextButton.focus();
  } else {
    wrongAttempts += 1;
    playTone("error");
    answerInput.classList.add("is-wrong", "shake");
    window.setTimeout(() => answerInput.classList.remove("shake"), 350);
    feedback.textContent = "Try again!";
    feedback.className = "feedback error";
    extraHint.textContent = wrongAttempts >= 2 ? hintFor(round) : "";
    answerInput.select();
  }
});

nextButton.addEventListener("click", () => {
  if (!roundSolved) return;
  if (currentIndex === rounds.length - 1) {
    finishGame();
    return;
  }
  currentIndex += 1;
  renderRound();
});

function finishGame() {
  finishBadgeBoard.replaceChildren();
  shuffledRounds.forEach((round) => addBadge(round, finishBadgeBoard, false));
  showScreen("finishScreen");
  createConfetti();
  playTone("finish");
  document.querySelector("#finishTitle").focus?.();
}

function createConfetti() {
  const container = document.querySelector("#confetti");
  container.replaceChildren();
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const colors = ["#ee6656", "#147d83", "#f4c84a", "#3478c9", "#8b5cc7"];
  for (let index = 0; index < 45; index += 1) {
    const piece = document.createElement("span");
    piece.className = "confetti-piece";
    piece.style.left = `${Math.random() * 100}%`;
    piece.style.setProperty("--color", colors[index % colors.length]);
    piece.style.setProperty("--duration", `${2.2 + Math.random() * 1.8}s`);
    piece.style.setProperty("--delay", `${Math.random() * .8}s`);
    container.append(piece);
  }
  window.setTimeout(() => container.replaceChildren(), 5000);
}

function playTone(kind) {
  if (!soundEnabled) return;
  try {
    audioContext ||= new (window.AudioContext || window.webkitAudioContext)();
    if (audioContext.state === "suspended") audioContext.resume();
    const notes = kind === "finish" ? [523, 659, 784] : kind === "success" ? [523, 659] : kind === "error" ? [220, 175] : [440];
    notes.forEach((frequency, index) => {
      const oscillator = audioContext.createOscillator();
      const gain = audioContext.createGain();
      const start = audioContext.currentTime + index * .11;
      oscillator.type = "sine";
      oscillator.frequency.value = frequency;
      gain.gain.setValueAtTime(.0001, start);
      gain.gain.exponentialRampToValueAtTime(.08, start + .015);
      gain.gain.exponentialRampToValueAtTime(.0001, start + .14);
      oscillator.connect(gain).connect(audioContext.destination);
      oscillator.start(start);
      oscillator.stop(start + .15);
    });
  } catch (_) {
    soundEnabled = false;
    updateSoundButton();
  }
}

function updateSoundButton() {
  soundButton.setAttribute("aria-label", soundEnabled ? "Turn sound off" : "Turn sound on");
  soundIcon.setAttribute("href", soundEnabled ? "#icon-volume" : "#icon-muted");
}

soundButton.addEventListener("click", () => {
  soundEnabled = !soundEnabled;
  updateSoundButton();
  if (soundEnabled) playTone("select");
});

const helpDialog = document.querySelector("#helpDialog");
document.querySelector("#helpButton").addEventListener("click", () => helpDialog.showModal());
document.querySelector("#closeHelpButton").addEventListener("click", () => helpDialog.close());
helpDialog.addEventListener("click", (event) => { if (event.target === helpDialog) helpDialog.close(); });

startButton.addEventListener("click", startGame);
document.querySelector("#playAgainButton").addEventListener("click", () => {
  selectedColor = "";
  startButton.disabled = true;
  document.querySelectorAll(".swatch").forEach((swatch) => swatch.setAttribute("aria-pressed", "false"));
  setBagColor("#3478c9");
  showScreen("startScreen");
  document.querySelector(".swatch").focus();
});
