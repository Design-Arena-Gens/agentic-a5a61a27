// Game configuration
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

// Set canvas size
function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
}
resizeCanvas();
window.addEventListener('resize', resizeCanvas);

// Game state
let gameState = 'start'; // start, playing, gameOver
let score = 0;
let lives = 3;
let highScore = localStorage.getItem('highScore') || 0;

// Player
const player = {
    x: canvas.width / 2,
    y: canvas.height - 80,
    width: 40,
    height: 40,
    speed: 8,
    color: '#00ff88'
};

// Bullets
let bullets = [];
const bulletSpeed = 10;
const bulletWidth = 4;
const bulletHeight = 15;

// Enemies
let enemies = [];
let enemySpeed = 2;
let enemySpawnRate = 0.02;

// Stars background
let stars = [];
for (let i = 0; i < 100; i++) {
    stars.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        radius: Math.random() * 1.5,
        speed: Math.random() * 0.5 + 0.2
    });
}

// Touch controls
let touchStartX = 0;
let isShooting = false;
let shootingInterval = null;

canvas.addEventListener('touchstart', (e) => {
    e.preventDefault();
    const touch = e.touches[0];
    touchStartX = touch.clientX;

    // Shoot if touching upper half of screen
    if (touch.clientY < canvas.height / 2) {
        startShooting();
    }
});

canvas.addEventListener('touchmove', (e) => {
    e.preventDefault();
    if (gameState !== 'playing') return;

    const touch = e.touches[0];
    const deltaX = touch.clientX - touchStartX;

    player.x += deltaX * 0.5;
    player.x = Math.max(player.width / 2, Math.min(canvas.width - player.width / 2, player.x));

    touchStartX = touch.clientX;
});

canvas.addEventListener('touchend', (e) => {
    e.preventDefault();
    stopShooting();
});

// Mouse controls for desktop testing
let mouseDown = false;
canvas.addEventListener('mousedown', (e) => {
    mouseDown = true;
    if (e.clientY < canvas.height / 2) {
        startShooting();
    }
});

canvas.addEventListener('mousemove', (e) => {
    if (gameState !== 'playing') return;
    if (mouseDown) {
        player.x = e.clientX;
        player.x = Math.max(player.width / 2, Math.min(canvas.width - player.width / 2, player.x));
    }
});

canvas.addEventListener('mouseup', () => {
    mouseDown = false;
    stopShooting();
});

function startShooting() {
    if (gameState !== 'playing') return;
    if (!shootingInterval) {
        shoot();
        shootingInterval = setInterval(shoot, 200);
    }
}

function stopShooting() {
    if (shootingInterval) {
        clearInterval(shootingInterval);
        shootingInterval = null;
    }
}

function shoot() {
    if (gameState !== 'playing') return;
    bullets.push({
        x: player.x,
        y: player.y - player.height / 2,
        width: bulletWidth,
        height: bulletHeight
    });
}

// Start button
document.getElementById('start-btn').addEventListener('click', startGame);
document.getElementById('restart-btn').addEventListener('click', restartGame);

function startGame() {
    document.getElementById('start-screen').classList.add('hidden');
    gameState = 'playing';
    gameLoop();
}

function restartGame() {
    document.getElementById('game-over').classList.add('hidden');
    score = 0;
    lives = 3;
    bullets = [];
    enemies = [];
    enemySpeed = 2;
    player.x = canvas.width / 2;
    gameState = 'playing';
    updateUI();
}

function spawnEnemy() {
    const size = Math.random() * 20 + 30;
    enemies.push({
        x: Math.random() * (canvas.width - size),
        y: -size,
        width: size,
        height: size,
        speed: enemySpeed + Math.random() * 2,
        color: `hsl(${Math.random() * 60 + 300}, 80%, 60%)`
    });
}

function updateUI() {
    document.getElementById('score').textContent = `Score: ${score}`;
    document.getElementById('lives').textContent = 'Lives: ' + '❤️'.repeat(lives);
    document.getElementById('highscore').textContent = `High Score: ${highScore}`;
}

function checkCollision(rect1, rect2) {
    return rect1.x < rect2.x + rect2.width &&
           rect1.x + rect1.width > rect2.x &&
           rect1.y < rect2.y + rect2.height &&
           rect1.y + rect1.height > rect2.y;
}

function gameOver() {
    gameState = 'gameOver';
    stopShooting();

    if (score > highScore) {
        highScore = score;
        localStorage.setItem('highScore', highScore);
    }

    document.getElementById('final-score').textContent = `Final Score: ${score}`;
    document.getElementById('game-over').classList.remove('hidden');
}

function drawPlayer() {
    // Draw spaceship
    ctx.fillStyle = player.color;
    ctx.beginPath();
    ctx.moveTo(player.x, player.y - player.height / 2);
    ctx.lineTo(player.x - player.width / 2, player.y + player.height / 2);
    ctx.lineTo(player.x, player.y + player.height / 3);
    ctx.lineTo(player.x + player.width / 2, player.y + player.height / 2);
    ctx.closePath();
    ctx.fill();

    // Add glow
    ctx.shadowBlur = 15;
    ctx.shadowColor = player.color;
    ctx.fill();
    ctx.shadowBlur = 0;
}

function drawBullets() {
    ctx.fillStyle = '#ffff00';
    bullets.forEach(bullet => {
        ctx.fillRect(bullet.x - bullet.width / 2, bullet.y, bullet.width, bullet.height);
    });
}

function drawEnemies() {
    enemies.forEach(enemy => {
        ctx.fillStyle = enemy.color;
        ctx.beginPath();
        ctx.arc(enemy.x + enemy.width / 2, enemy.y + enemy.height / 2, enemy.width / 2, 0, Math.PI * 2);
        ctx.fill();

        // Add glow
        ctx.shadowBlur = 10;
        ctx.shadowColor = enemy.color;
        ctx.fill();
        ctx.shadowBlur = 0;
    });
}

function drawStars() {
    ctx.fillStyle = 'white';
    stars.forEach(star => {
        ctx.beginPath();
        ctx.arc(star.x, star.y, star.radius, 0, Math.PI * 2);
        ctx.fill();
    });
}

function update() {
    if (gameState !== 'playing') return;

    // Update stars
    stars.forEach(star => {
        star.y += star.speed;
        if (star.y > canvas.height) {
            star.y = 0;
            star.x = Math.random() * canvas.width;
        }
    });

    // Update bullets
    bullets = bullets.filter(bullet => {
        bullet.y -= bulletSpeed;
        return bullet.y > -bullet.height;
    });

    // Spawn enemies
    if (Math.random() < enemySpawnRate) {
        spawnEnemy();
    }

    // Update enemies
    enemies = enemies.filter(enemy => {
        enemy.y += enemy.speed;

        // Check collision with bullets
        for (let i = bullets.length - 1; i >= 0; i--) {
            if (checkCollision(bullets[i], enemy)) {
                bullets.splice(i, 1);
                score += 10;
                updateUI();

                // Increase difficulty
                if (score % 100 === 0) {
                    enemySpeed += 0.3;
                    enemySpawnRate += 0.002;
                }

                return false;
            }
        }

        // Check collision with player
        if (checkCollision(player, enemy)) {
            lives--;
            updateUI();

            if (lives <= 0) {
                gameOver();
            }
            return false;
        }

        return enemy.y < canvas.height + enemy.height;
    });
}

function draw() {
    // Clear canvas
    ctx.fillStyle = 'rgba(0, 4, 40, 0.3)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    drawStars();
    drawPlayer();
    drawBullets();
    drawEnemies();
}

function gameLoop() {
    update();
    draw();

    if (gameState === 'playing') {
        requestAnimationFrame(gameLoop);
    }
}

// Initialize
updateUI();
