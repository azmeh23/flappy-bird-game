(() => {
  const canvas = document.getElementById('gameCanvas');
  const ctx = canvas.getContext('2d');
  const scoreEl = document.getElementById('score');
  const messageEl = document.getElementById('message');

  // Load images
  const birdImg = new Image();
  birdImg.src = 'https://i.postimg.cc/4H4LjKLL/angry-birds-space-flappy-bird-basic-flappy-clip-art-angry-birds-ed26b72c30651ce01d82965618d4f033.png';

  const bgImg = new Image();
  bgImg.src = 'https://i.postimg.cc/xJ3psGRN/Flappy-bird-city-background-Makes-a-nice-wallpaper.jpg';

  const pipeImg = new Image();
  pipeImg.src = 'https://i.postimg.cc/BL0wc7xG/kindpng-2032447.png';

  function resizeCanvas() {
    const maxWidth = 600;
    const maxHeight = 800;
    let width = window.innerWidth;
    let height = window.innerHeight;

    let aspect = 3 / 4;

    if (width / height > aspect) {
      width = height * aspect;
    } else {
      height = width / aspect;
    }

    if (width > maxWidth) {
      width = maxWidth;
      height = width / aspect;
    }
    if (height > maxHeight) {
      height = maxHeight;
      width = height * aspect;
    }

    canvas.width = width;
    canvas.height = height;
  }

  resizeCanvas();
  window.addEventListener('resize', resizeCanvas);

  // Game vars
  let bird = { x: 50, y: 0, width: 40, height: 40, velocity: 0, gravity: 0.6, lift: -12 };
  let pipes = [];
  let pipeWidth = 60;
  let pipeGap = 140;
  let frameCount = 0;
  let score = 0;
  let gameRunning = false;
  let gameOver = false;

  function resetGame() {
    bird.y = canvas.height / 2;
    bird.velocity = 0;
    pipes = [];
    frameCount = 0;
    score = 0;
    gameRunning = true;
    gameOver = false;
    messageEl.textContent = '';
    scoreEl.textContent = score;
  }

  class Pipe {
    constructor(x) {
      this.x = x;
      this.top = Math.random() * (canvas.height / 2);
      this.bottom = this.top + pipeGap;
      this.width = pipeWidth;
      this.passed = false;
    }
    update() {
      this.x -= 3;
    }
    draw() {
      // Top pipe flipped vertically
      ctx.save();
      ctx.translate(this.x + this.width / 2, this.top / 2);
      ctx.scale(1, -1);
      ctx.drawImage(pipeImg, -this.width / 2, -this.top / 2, this.width, this.top);
      ctx.restore();

      // Bottom pipe normally
      ctx.drawImage(pipeImg, this.x, this.bottom, this.width, canvas.height - this.bottom);
    }
  }

  function drawBackground() {
    ctx.drawImage(bgImg, 0, 0, canvas.width, canvas.height);
  }

  function drawBird() {
    ctx.drawImage(birdImg, bird.x - bird.width / 2, bird.y - bird.height / 2, bird.width, bird.height);
  }

  function update() {
    if (!gameRunning) return;

    bird.velocity += bird.gravity;
    bird.y += bird.velocity;

    // Prevent bird from going off screen
    if (bird.y + bird.height / 2 > canvas.height) {
      bird.y = canvas.height - bird.height / 2;
      gameOver = true;
      gameRunning = false;
    }
    if (bird.y - bird.height / 2 < 0) {
      bird.y = bird.height / 2;
      bird.velocity = 0;
    }

    if (frameCount % 90 === 0) {
      pipes.push(new Pipe(canvas.width));
    }

    for (let i = pipes.length - 1; i >= 0; i--) {
      pipes[i].update();

      let pipe = pipes[i];
      let birdRect = {
        left: bird.x - bird.width / 2,
        right: bird.x + bird.width / 2,
        top: bird.y - bird.height / 2,
        bottom: bird.y + bird.height / 2
      };
      let topPipeRect = { left: pipe.x, right: pipe.x + pipe.width, top: 0, bottom: pipe.top };
      let bottomPipeRect = { left: pipe.x, right: pipe.x + pipe.width, top: pipe.bottom, bottom: canvas.height };

      function rectsOverlap(r1, r2) {
        return !(r2.left > r1.right || r2.right < r1.left || r2.top > r1.bottom || r2.bottom < r1.top);
      }

      if (rectsOverlap(birdRect, topPipeRect) || rectsOverlap(birdRect, bottomPipeRect)) {
        gameOver = true;
        gameRunning = false;
      }

      if (pipe.x + pipe.width < 0) {
        pipes.splice(i, 1);
      }

      if (!pipe.passed && pipe.x + pipe.width < bird.x - bird.width / 2) {
        score++;
        scoreEl.textContent = score;
        pipe.passed = true;
      }
    }

    frameCount++;
  }

  function draw() {
    drawBackground();
    pipes.forEach(pipe => pipe.draw());
    drawBird();

    if (!gameRunning && !gameOver) {
      // Bird visible before start with pulsing "Start the Game"
      drawBird();

      const pulse = Math.abs(Math.sin(Date.now() / 500));
      ctx.fillStyle = `rgba(255, 255, 255, ${0.5 + pulse * 0.5})`;
      ctx.font = '36px Segoe UI, Tahoma, Geneva, Verdana, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('Start the Game', canvas.width / 2, canvas.height / 2 + 100);
    }

    if (!gameRunning && gameOver) {
      ctx.fillStyle = 'rgba(0,0,0,0.5)';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = '#fff';
      ctx.font = '48px Segoe UI, Tahoma, Geneva, Verdana, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('Game Over', canvas.width / 2, canvas.height / 2 - 40);
      ctx.font = '28px Segoe UI, Tahoma, Geneva, Verdana, sans-serif';
      ctx.fillText('Final Score: ' + score, canvas.width / 2, canvas.height / 2);
      ctx.font = '24px Segoe UI, Tahoma, Geneva, Verdana, sans-serif';
      ctx.fillText('Click or Tap to Restart', canvas.width / 2, canvas.height / 2 + 40);
    }
  }

  function gameLoop() {
    update();
    draw();
    requestAnimationFrame(gameLoop);
  }

  function flap() {
    if (!gameRunning) {
      resetGame();
    }
    bird.velocity = bird.lift;
  }

  window.addEventListener('click', flap);
  window.addEventListener('touchstart', e => {
    e.preventDefault();
    flap();
  }, { passive: false });

  // Wait for images to load before starting
  let assetsLoaded = 0;
  function checkAllLoaded() {
    assetsLoaded++;
    if (assetsLoaded === 3) {
      bird.y = canvas.height / 2;
      messageEl.textContent = '';
      gameLoop();
    }
  }

  birdImg.onload = checkAllLoaded;
  bgImg.onload = checkAllLoaded;
  pipeImg.onload = checkAllLoaded;

})();
