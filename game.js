// Game constants
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const scoreElement = document.getElementById('score');
const highScoreElement = document.getElementById('highScore');
const gameOverElement = document.getElementById('gameOver');

const GRAVITY = 0.35;
const JUMP_STRENGTH = -7.5;
const OBSTACLE_SPEED = 3;
const OBSTACLE_GAP = 150;
const OBSTACLE_WIDTH = 60;
const OBSTACLE_FREQUENCY = 90; // frames between obstacles

// Game state
let gameState = {
    playing: false,
    score: 0,
    highScore: 0,
    frameCount: 0
};

// Dinosaur object
const dino = {
    x: 80,
    y: canvas.height / 2,
    width: 40,
    height: 40,
    velocity: 0,

    jump() {
        if (gameState.playing) {
            this.velocity = JUMP_STRENGTH;
        }
    },

    update() {
        this.velocity += GRAVITY;
        this.y += this.velocity;

        // Keep dino in bounds
        if (this.y < 0) {
            this.y = 0;
            this.velocity = 0;
        }
        if (this.y + this.height > canvas.height) {
            this.y = canvas.height - this.height;
            this.velocity = 0;
            if (gameState.playing) {
                endGame();
            }
        }
    },

    draw() {
        // Draw dinosaur as a simple shape
        ctx.fillStyle = '#4CAF50';
        ctx.fillRect(this.x, this.y, this.width, this.height);

        // Add some detail - head
        ctx.fillStyle = '#45a049';
        ctx.fillRect(this.x + 25, this.y + 5, 10, 15);

        // Eye
        ctx.fillStyle = '#000';
        ctx.fillRect(this.x + 30, this.y + 8, 3, 3);

        // Tail
        ctx.fillStyle = '#4CAF50';
        ctx.fillRect(this.x - 8, this.y + 15, 10, 8);
    },

    reset() {
        this.y = canvas.height / 2;
        this.velocity = 0;
    }
};

// Obstacles array
let obstacles = [];

class Obstacle {
    constructor() {
        this.x = canvas.width;
        this.width = OBSTACLE_WIDTH;
        this.gapY = Math.random() * (canvas.height - OBSTACLE_GAP - 100) + 50;
        this.scored = false;
    }

    update() {
        this.x -= OBSTACLE_SPEED;
    }

    draw() {
        // Top obstacle
        ctx.fillStyle = '#FF5722';
        ctx.fillRect(this.x, 0, this.width, this.gapY);

        // Bottom obstacle
        ctx.fillRect(this.x, this.gapY + OBSTACLE_GAP, this.width, canvas.height - this.gapY - OBSTACLE_GAP);

        // Add some detail - caps
        ctx.fillStyle = '#E64A19';
        ctx.fillRect(this.x - 5, this.gapY - 20, this.width + 10, 20);
        ctx.fillRect(this.x - 5, this.gapY + OBSTACLE_GAP, this.width + 10, 20);
    }

    collidesWith(dino) {
        // Check if dino is within x bounds of obstacle
        if (dino.x + dino.width > this.x && dino.x < this.x + this.width) {
            // Check if dino hits top or bottom obstacle
            if (dino.y < this.gapY || dino.y + dino.height > this.gapY + OBSTACLE_GAP) {
                return true;
            }
        }
        return false;
    }

    isPassed(dino) {
        return !this.scored && this.x + this.width < dino.x;
    }
}

// Game functions
function startGame() {
    gameState.playing = true;
    gameState.score = 0;
    gameState.frameCount = 0;
    obstacles = [];
    dino.reset();
    gameOverElement.classList.add('hidden');
    scoreElement.textContent = '0';
}

function endGame() {
    gameState.playing = false;
    gameOverElement.classList.remove('hidden');

    // Update high score
    if (gameState.score > gameState.highScore) {
        gameState.highScore = gameState.score;
        localStorage.setItem('dinoHighScore', gameState.highScore);
        highScoreElement.textContent = gameState.highScore;
    }
}

function updateScore() {
    gameState.score++;
    scoreElement.textContent = gameState.score;
}

function update() {
    if (!gameState.playing) return;

    gameState.frameCount++;

    // Update dinosaur
    dino.update();

    // Create new obstacles
    if (gameState.frameCount % OBSTACLE_FREQUENCY === 0) {
        obstacles.push(new Obstacle());
    }

    // Update obstacles and check collisions
    for (let i = obstacles.length - 1; i >= 0; i--) {
        obstacles[i].update();

        // Check collision
        if (obstacles[i].collidesWith(dino)) {
            endGame();
        }

        // Check if passed for scoring
        if (obstacles[i].isPassed(dino)) {
            obstacles[i].scored = true;
            updateScore();
        }

        // Remove off-screen obstacles
        if (obstacles[i].x + obstacles[i].width < 0) {
            obstacles.splice(i, 1);
        }
    }
}

function draw() {
    // Clear canvas
    ctx.fillStyle = '#87CEEB';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Draw ground indicator
    ctx.fillStyle = '#8B4513';
    ctx.fillRect(0, canvas.height - 10, canvas.width, 10);

    // Draw obstacles
    obstacles.forEach(obstacle => obstacle.draw());

    // Draw dinosaur
    dino.draw();

    // Draw start message
    if (!gameState.playing && gameState.score === 0) {
        ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
        ctx.fillRect(0, canvas.height / 2 - 30, canvas.width, 60);
        ctx.fillStyle = '#FFF';
        ctx.font = '20px Arial';
        ctx.textAlign = 'center';
        ctx.fillText('Press SPACE or Click to Start', canvas.width / 2, canvas.height / 2);
    }
}

function gameLoop() {
    update();
    draw();
    requestAnimationFrame(gameLoop);
}

// Event handlers
function handleJump() {
    if (!gameState.playing && gameState.score === 0) {
        startGame();
    } else if (!gameState.playing) {
        startGame();
    } else {
        dino.jump();
    }
}

document.addEventListener('keydown', (e) => {
    if (e.code === 'Space') {
        e.preventDefault();
        handleJump();
    }
});

canvas.addEventListener('click', handleJump);

// Load high score from localStorage
function loadHighScore() {
    const savedHighScore = localStorage.getItem('dinoHighScore');
    if (savedHighScore) {
        gameState.highScore = parseInt(savedHighScore);
        highScoreElement.textContent = gameState.highScore;
    }
}

// Initialize and start
loadHighScore();
gameLoop();
