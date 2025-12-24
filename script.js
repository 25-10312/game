const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

const PLAYER_SIZE = 70;
const PLAYER_SPEED = 15; // ⭐ 플레이어 이동 속도 증가
const ITEM_RESPAWN_TIME = 10000;

let playerX = canvas.width / 2;
let playerY = canvas.height / 2;
let isGameOver = false;

let startTime, currentTime;
let elapsedTime = 0;

let highScore = Number(localStorage.getItem('highScore')) || 0;

// 무적 관련
let isInvincible = false;
let invincibleEndTime = 0;

// 아이템 리스폰
let nextItemSpawnTime = Date.now() + ITEM_RESPAWN_TIME;

// 🔊 사운드
const bgm = new Audio('level-iv-339695.mp3');
bgm.loop = true;
bgm.volume = 0.5;

const itemSound = new Audio('collect-ring-15982.mp3');
itemSound.volume = 0.8;

// 이미지
const background = new Image();
background.src = '공허.webp';

const playerImg = new Image();
playerImg.src = '벨-Photoroom.png';

const enemyImg = new Image();
enemyImg.src = 'bug-Photoroom.png';

const itemImg = new Image();
itemImg.src = '다운로드 (1)-Photoroom.png';

// 적
const enemies = [];

// 아이템
const item = {
  x: 0,
  y: 0,
  width: 40,
  height: 40,
  active: false
};

// 아이템 생성
function spawnItem() {
  item.x = Math.random() * (canvas.width - item.width);
  item.y = Math.random() * (canvas.height - item.height);
  item.active = true;
}

// 적 초기화
function initializeEnemies(count) {
  enemies.length = 0;
  const playerRect = { x: playerX, y: playerY, width: PLAYER_SIZE, height: PLAYER_SIZE };

  for (let i = 0; i < count; i++) {
    let newEnemy;
    while (true) {
      newEnemy = {
        x: Math.random() * (canvas.width - 50),
        y: Math.random() * (canvas.height - 50),
        width: 50,
        height: 50,
        speedX: Math.random() * 2 + 1,
        speedY: Math.random() * 2 + 1,
      };

      const hit =
        playerRect.x < newEnemy.x + newEnemy.width &&
        playerRect.x + playerRect.width > newEnemy.x &&
        playerRect.y < newEnemy.y + newEnemy.height &&
        playerRect.y + playerRect.height > newEnemy.y;

      if (!hit) break;
    }
    enemies.push(newEnemy);
  }
}

// 시간 표시
function drawTime() {
  if (!isGameOver) currentTime = Date.now();
  elapsedTime = ((currentTime - startTime) / 1000).toFixed(2);

  ctx.font = '20px Arial';
  ctx.fillStyle = 'white';
  ctx.fillText(`Time: ${elapsedTime}s`, 10, 30);
  ctx.fillText(`High Score: ${highScore}s`, 10, 55);

  if (isInvincible) {
    const remain = ((invincibleEndTime - Date.now()) / 1000).toFixed(1);
    ctx.fillStyle = 'yellow';
    ctx.fillText(`Invincible: ${remain}s`, 10, 80);
  }
}

// 적
function drawEnemies() {
  enemies.forEach(e => {
    ctx.drawImage(enemyImg, e.x, e.y, e.width, e.height);
  });
}

function moveEnemies() {
  enemies.forEach(e => {
    e.x += e.speedX;
    e.y += e.speedY;

    if (e.x < 0 || e.x + e.width > canvas.width) e.speedX *= -1;
    if (e.y < 0 || e.y + e.height > canvas.height) e.speedY *= -1;
  });
}

// 아이템
function drawItem() {
  if (item.active) ctx.drawImage(itemImg, item.x, item.y, item.width, item.height);
}

function checkItemCollision() {
  if (!item.active) return;

  const player = { x: playerX, y: playerY, width: PLAYER_SIZE, height: PLAYER_SIZE };

  if (
    player.x < item.x + item.width &&
    player.x + player.width > item.x &&
    player.y < item.y + item.height &&
    player.y + player.height > item.y
  ) {
    item.active = false;

    itemSound.currentTime = 0;
    itemSound.play();

    isInvincible = true;
    invincibleEndTime = Date.now() + 10000;
    nextItemSpawnTime = Date.now() + ITEM_RESPAWN_TIME;
  }
}

function updateItemSpawn() {
  if (!item.active && Date.now() > nextItemSpawnTime) spawnItem();
}

function updateInvincible() {
  if (isInvincible && Date.now() > invincibleEndTime) isInvincible = false;
}

// 충돌
function checkCollisions() {
  if (isInvincible) return;

  const player = { x: playerX, y: playerY, width: PLAYER_SIZE, height: PLAYER_SIZE };

  enemies.forEach(e => {
    if (
      player.x < e.x + e.width &&
      player.x + player.width > e.x &&
      player.y < e.y + e.height &&
      player.y + player.height > e.y
    ) {
      isGameOver = true;
    }
  });
}

// 플레이어
function drawPlayer() {
  if (isInvincible && Math.floor(Date.now() / 200) % 2 === 0) return;
  ctx.drawImage(playerImg, playerX, playerY, PLAYER_SIZE, PLAYER_SIZE);
}

// 배경
function drawBackground() {
  ctx.drawImage(background, 0, 0, canvas.width, canvas.height);
}

// 게임 루프
function gameLoop() {
  if (isGameOver) {
    bgm.pause();
    bgm.currentTime = 0;

    if (elapsedTime > highScore) {
      highScore = elapsedTime;
      localStorage.setItem('highScore', highScore);
      alert(`New High Score! ${highScore}s`);
    } else {
      alert(`Game Over! Time: ${elapsedTime}s`);
    }
    return;
  }

  ctx.clearRect(0, 0, canvas.width, canvas.height);

  drawBackground();
  updateItemSpawn();
  drawItem();
  drawPlayer();
  drawEnemies();
  moveEnemies();
  checkItemCollision();
  updateInvincible();
  checkCollisions();
  drawTime();

  requestAnimationFrame(gameLoop);
}

// 키 입력 + BGM 시작
window.addEventListener('keydown', (e) => {
  if (bgm.paused) bgm.play();

  if (e.key === 'ArrowRight' && playerX < canvas.width - PLAYER_SIZE)
    playerX += PLAYER_SPEED;

  if (e.key === 'ArrowLeft' && playerX > 0)
    playerX -= PLAYER_SPEED;

  if (e.key === 'ArrowUp' && playerY > 0)
    playerY -= PLAYER_SPEED;

  if (e.key === 'ArrowDown' && playerY < canvas.height - PLAYER_SIZE)
    playerY += PLAYER_SPEED;
});

// 시작
initializeEnemies(3);
spawnItem();
startTime = Date.now();

// ⭐ 게임 시작 시 5초 무적
isInvincible = true;
invincibleEndTime = Date.now() + 5000;

gameLoop();
