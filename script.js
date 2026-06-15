const menu = document.getElementById("menu");
const play = document.getElementById("play");
const win = document.getElementById("win");
const lose = document.getElementById("lose");

const startBtn = document.getElementById("startBtn");
const gameArea = document.getElementById("gameArea");
const player = document.getElementById("player");

const scoreText = document.getElementById("scoreText");
const livesText = document.getElementById("livesText");
const timeText = document.getElementById("timeText");
const phaseText = document.getElementById("phaseText");
const powerText = document.getElementById("powerText");
const recordText = document.getElementById("record");
const finalScore = document.getElementById("finalScore");

const leftBtn = document.getElementById("leftBtn");
const rightBtn = document.getElementById("rightBtn");

let selectedSkin = "🐱";
let difficulty = "facil";

let score = 0;
let lives = 3;
let time = 60;
let phase = 1;
let playerX = 50;
let playerSpeed = 5;
let gameRunning = false;
let shield = false;
let invincible = false;

const record = localStorage.getItem("bestFriendRecord") || 0;
recordText.innerText = `🏆 Recorde: ${record}`;

document.querySelectorAll(".skin").forEach(btn => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".skin").forEach(b => b.classList.remove("selected"));
    btn.classList.add("selected");
    selectedSkin = btn.dataset.skin;
  });
});

document.querySelectorAll(".difficulty").forEach(btn => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".difficulty").forEach(b => b.classList.remove("selected"));
    btn.classList.add("selected");
    difficulty = btn.dataset.difficulty;
  });
});

startBtn.addEventListener("click", startGame);

function startGame() {
  menu.classList.remove("active");
  play.classList.add("active");

  player.innerText = selectedSkin;
  gameRunning = true;

  if (difficulty === "facil") {
    lives = 4;
    time = 70;
    playerSpeed = 6;
  }

  if (difficulty === "medio") {
    lives = 3;
    time = 60;
    playerSpeed = 5;
  }

  if (difficulty === "dificil") {
    lives = 2;
    time = 50;
    playerSpeed = 4;
  }

  updateUI();
  timer();
  itemSpawner();
}

function updateUI() {
  scoreText.innerText = `❤️ ${score}/45`;
  livesText.innerText = `Vidas: ${"❤️".repeat(lives)}`;
  timeText.innerText = `⏱️ ${time}`;
  phaseText.innerText = `Fase ${phase}`;
}

function moveLeft() {
  if (!gameRunning) return;
  playerX -= playerSpeed;
  if (playerX < 5) playerX = 5;
  player.style.left = playerX + "%";
}

function moveRight() {
  if (!gameRunning) return;
  playerX += playerSpeed;
  if (playerX > 95) playerX = 95;
  player.style.left = playerX + "%";
}

leftBtn.addEventListener("click", moveLeft);
rightBtn.addEventListener("click", moveRight);

document.addEventListener("keydown", e => {
  if (e.key === "ArrowLeft") moveLeft();
  if (e.key === "ArrowRight") moveRight();
});

function timer() {
  const interval = setInterval(() => {
    if (!gameRunning) {
      clearInterval(interval);
      return;
    }

    time--;
    updateUI();

    if (time <= 0) {
      loseGame();
    }
  }, 1000);
}

function itemSpawner() {
  const interval = setInterval(() => {
    if (!gameRunning) {
      clearInterval(interval);
      return;
    }

    createItem();

    if (phase >= 2 && Math.random() < 0.4) createItem();
    if (phase >= 3 && Math.random() < 0.5) createItem();
  }, getSpawnSpeed());
}

function getSpawnSpeed() {
  if (difficulty === "facil") return 800;
  if (difficulty === "medio") return 650;
  return 500;
}

function createItem() {
  const item = document.createElement("div");
  item.classList.add("item");

  const random = Math.random();

  if (random < badChance()) {
    item.innerText = "💔";
    item.dataset.type = "bad";
  } else if (random < badChance() + 0.08) {
    item.innerText = "⭐";
    item.dataset.type = "star";
  } else if (random < badChance() + 0.14) {
    item.innerText = "🛡️";
    item.dataset.type = "shield";
  } else if (random < badChance() + 0.20) {
    item.innerText = "⏰";
    item.dataset.type = "time";
  } else {
    item.innerText = "❤️";
    item.dataset.type = "heart";
  }

  item.style.left = Math.random() * 92 + "%";
  gameArea.appendChild(item);

  let y = -45;
  let fallSpeed = getFallSpeed();

  const fall = setInterval(() => {
    if (!gameRunning) {
      clearInterval(fall);
      item.remove();
      return;
    }

    y += fallSpeed;
    item.style.top = y + "px";

    if (checkCollision(item, player)) {
      handleItem(item.dataset.type);
      item.remove();
      clearInterval(fall);
    }

    if (y > gameArea.clientHeight) {
      item.remove();
      clearInterval(fall);
    }
  }, 22);
}

function badChance() {
  if (phase === 1) return 0.25;
  if (phase === 2) return 0.35;
  return 0.45;
}

function getFallSpeed() {
  let base = 3 + phase;

  if (difficulty === "medio") base += 1;
  if (difficulty === "dificil") base += 2;

  return base + score * 0.03;
}

function checkCollision(a, b) {
  const ar = a.getBoundingClientRect();
  const br = b.getBoundingClientRect();

  return (
    ar.bottom > br.top &&
    ar.top < br.bottom &&
    ar.right > br.left &&
    ar.left < br.right
  );
}

function handleItem(type) {
  if (type === "heart") {
    score++;
  }

  if (type === "bad") {
    if (invincible) return;

    if (shield) {
      shield = false;
      powerText.innerText = "Power: nenhum";
      return;
    }

    lives--;
  }

  if (type === "star") {
    invincible = true;
    powerText.innerText = "Power: invencível ⭐";

    setTimeout(() => {
      invincible = false;
      powerText.innerText = shield ? "Power: escudo 🛡️" : "Power: nenhum";
    }, 5000);
  }

  if (type === "shield") {
    shield = true;
    powerText.innerText = "Power: escudo 🛡️";
  }

  if (type === "time") {
    time += 7;
  }

  checkPhase();
  updateUI();

  if (lives <= 0) {
    loseGame();
  }

  if (score >= 45) {
    winGame();
  }
}

function checkPhase() {
  if (score >= 15 && phase === 1) {
    phase = 2;
    showPhaseMessage("Fase 2: mais rápido!");
  }

  if (score >= 30 && phase === 2) {
    phase = 3;
    showPhaseMessage("Fase 3: modo difícil!");
  }
}

function showPhaseMessage(text) {
  const msg = document.createElement("div");
  msg.className = "phase-msg";
  msg.innerText = text;

  Object.assign(msg.style, {
    position: "absolute",
    top: "40%",
    left: "50%",
    transform: "translate(-50%, -50%)",
    background: "#ff3f8b",
    color: "white",
    padding: "18px 25px",
    borderRadius: "20px",
    fontSize: "24px",
    fontWeight: "bold",
    zIndex: "20"
  });

  gameArea.appendChild(msg);

  setTimeout(() => {
    msg.remove();
  }, 1500);
}

function winGame() {
  gameRunning = false;
  saveRecord();

  play.classList.remove("active");
  win.classList.add("active");

  document.querySelector(".big").innerText = selectedSkin;
  finalScore.innerText = `Pontuação final: ${score}`;
}

function loseGame() {
  gameRunning = false;
  saveRecord();

  play.classList.remove("active");
  lose.classList.add("active");
}

function saveRecord() {
  const oldRecord = Number(localStorage.getItem("bestFriendRecord") || 0);

  if (score > oldRecord) {
    localStorage.setItem("bestFriendRecord", score);
  }
}