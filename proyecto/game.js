const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

let isGameOver = false;
let isPaused = false;
let score = 0;
let maxScore = localStorage.getItem('maxScore') || 0;
let level = 1;
let gameSpeed = 5;

const scoreText = document.getElementById('score');
const maxScoreText = document.getElementById('max-score');
const levelText = document.getElementById('level');
const gameOverDiv = document.getElementById('game-over');
const restartBtn = document.getElementById('restartBtn');
const pauseBtn = document.getElementById('pauseBtn');

const saveScoreDiv = document.getElementById('save-score');
const playerNameInput = document.getElementById('playerName');
const saveScoreBtn = document.getElementById('saveScoreBtn');
const saveMessage = document.getElementById('saveMessage');

// Fondo
const bgImage = new Image();
bgImage.src = './assets/background.png';
let bgX = 0;
const bgSpeed = 2;

function drawBackground() {
  if (bgImage.complete) {
    ctx.drawImage(bgImage, bgX, 0, canvas.width, canvas.height);
    ctx.drawImage(bgImage, bgX + canvas.width, 0, canvas.width, canvas.height);
    bgX -= bgSpeed;
    if (bgX <= -canvas.width) bgX = 0;
  }
}

// Panda
const pandaSprite = new Image();
pandaSprite.src = './assets/panda_spritesheet.png';

const FRAME_COLUMNS = 2;
const FRAME_ROWS = 2;
const TOTAL_FRAMES = 2;
const ANIMATION_SPEED = 5;

let FRAME_WIDTH, FRAME_HEIGHT;

const player = {
  x: 70,
  y: 0,
  width: 48,
  height: 60,
  dy: 0,
  jumping: false,
  jumpForce: -10,
  grounded: false,
  currentFrame: 0,
  frameCount: 0,
  frameRow: 0,
  draw() {
    if (!pandaSprite.complete || !FRAME_WIDTH || !FRAME_HEIGHT) return;
    this.frameCount++;
    if (this.frameCount >= ANIMATION_SPEED) {
      this.currentFrame = (this.currentFrame + 1) % TOTAL_FRAMES;
      this.frameCount = 0;
    }
    ctx.drawImage(
      pandaSprite,
      this.currentFrame * FRAME_WIDTH,
      this.frameRow * FRAME_HEIGHT,
      FRAME_WIDTH,
      FRAME_HEIGHT,
      this.x,
      this.y,
      this.width,
      this.height
    );
  },
  jump() {
    if (!this.jumping && this.grounded) {
      this.dy = this.jumpForce;
      this.jumping = true;
      this.grounded = false;
      this.frameRow = 1;
    }
  },
  update() {
    const gravity = 0.6;
    this.dy += gravity;
    this.y += this.dy;
    if (this.y + this.height >= canvas.height - 12) {
      this.y = canvas.height - 12 - this.height;
      this.dy = 0;
      this.jumping = false;
      this.grounded = true;
      this.frameRow = 0;
    }
  }
};

// Obstáculos
const obstacleImgs = [];
for (let i = 1; i <= 2; i++) {
  const img = new Image();
  img.src = `./assets/obstacles/obstacle${i}.png`;
  obstacleImgs.push(img);
}

class Obstacle {
  constructor() {
    this.width = 32;
    this.height = 48;
    this.x = canvas.width;
    this.y = canvas.height - 12 - this.height;
    this.img = obstacleImgs[Math.floor(Math.random() * obstacleImgs.length)];
  }
  draw() {
    if (this.img.complete) {
      ctx.drawImage(this.img, this.x, this.y, this.width, this.height);
    }
  }
  update() {
    this.x -= gameSpeed;
  }
}

const obstacles = [];
let spawnTimer = 0;
const spawnInterval = 90;

function detectCollision(a, b) {
  return !(
    a.x + a.width - 10 < b.x + 10 ||
    a.x + 10 > b.x + b.width - 10 ||
    a.y + a.height - 10 < b.y + 10 ||
    a.y + 10 > b.y + b.height
  );
}

function update() {
  if (isGameOver || isPaused) return;

  ctx.clearRect(0, 0, canvas.width, canvas.height);

  drawBackground();

  for (let i = obstacles.length - 1; i >= 0; i--) {
    obstacles[i].update();
    obstacles[i].draw();
  }

  player.update();
  player.draw();

  spawnTimer++;
  if (spawnTimer > spawnInterval) {
    obstacles.push(new Obstacle());
    spawnTimer = 0;
  }

  for (let i = obstacles.length - 1; i >= 0; i--) {
    if (detectCollision(player, obstacles[i])) {
      endGame();
    }

    if (obstacles[i].x + obstacles[i].width < 0) {
      obstacles.splice(i, 1);
      score += 10;
    }
  }

  scoreText.textContent = `Puntaje: ${score}`;
  maxScoreText.textContent = `Máximo Puntaje: ${maxScore}`;
  levelText.textContent = `Nivel: ${level}`;

  if (score > 0 && score % 100 === 0) {
    let newLevel = Math.min(10, Math.floor(score / 100) + 1);
    if (newLevel !== level) {
      level = newLevel;
      gameSpeed = 5 + level;
    }
  }

  requestAnimationFrame(update);
}

function endGame() {
  isGameOver = true;
  gameOverDiv.style.display = 'block';
  saveScoreDiv.style.display = 'block';

  if (score > maxScore) {
    maxScore = score;
    localStorage.setItem('maxScore', maxScore);
  }
}

function resetGame() {
  isGameOver = false;
  isPaused = false;
  score = 0;
  level = 1;
  gameSpeed = 5;
  obstacles.length = 0;
  player.y = canvas.height - player.height - 12;
  player.dy = 0;
  player.jumping = false;
  player.grounded = true;
  gameOverDiv.style.display = 'none';
  saveScoreDiv.style.display = 'none';
  saveMessage.style.display = 'none';
  playerNameInput.value = '';
  pauseBtn.textContent = 'Pausar';
  update();
}

window.addEventListener('keydown', (e) => {
  if (
    (e.code === 'Space' || e.code === 'ArrowUp') &&
    !isGameOver &&
    !isPaused
  ) {
    e.preventDefault();
    player.jump();
  }
});

function togglePause() {
  if (isGameOver) return;
  isPaused = !isPaused;
  pauseBtn.textContent = isPaused ? 'Reanudar' : 'Pausar';
  if (!isPaused) update();
}

pauseBtn.addEventListener('click', togglePause);
restartBtn.addEventListener('click', resetGame);

saveScoreBtn.addEventListener('click', async () => {
  const name = playerNameInput.value.trim();
  if (!name) {
    alert('Por favor, ingresa un nombre válido.');
    return;
  }
  try {
    await saveScore(name, score, level);
    saveMessage.textContent = '¡Puntaje guardado en servidor!';
    saveMessage.style.color = 'green';
    saveMessage.style.display = 'block';
  } catch (error) {
    saveScoreLocal(name, score, level);
    saveMessage.textContent =
      'Puntaje guardado localmente (sin servidor).';
    saveMessage.style.color = 'orange';
    saveMessage.style.display = 'block';
  }
});

pandaSprite.onload = () => {
  FRAME_WIDTH = pandaSprite.width / FRAME_COLUMNS;
  FRAME_HEIGHT = pandaSprite.height / FRAME_ROWS;
  resetGame();
};

maxScoreText.textContent = `Máximo Puntaje: ${maxScore}`;
