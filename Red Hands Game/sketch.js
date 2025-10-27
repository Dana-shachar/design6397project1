
/// <reference types="p5" />

//game logic variables
let gameOver = false;

// Display dimensions
let interfaceHeight = window.innerHeight * 0.1;
let interfaceWidth = window.innerWidth * 0.8;
let margin = interfaceWidth * 0.1;
let gameAreaX, gameAreaY;

// Game objects
let slapper, defender, animation;
let maxFlashFrames = 120;

//======================Classes========================

// ------------------ Slapper Class -------------------
class Slapper {
  constructor(x, y, height, slapSpeed) {
    this.x = x;
    this.y = y;
    this.height = height;
    this.originalWidth = 200;
    this.width = this.originalWidth;
    this.slapSpeed = slapSpeed;
    this.isSlapping = false;
    this.slapStartFrame = 0;
    this.score = 0;
  }

  setMaxWidth(defender) {
    const escapeBuffer = defender.minWidth + 0.05 * defender.originalWidth;
    this.maxWidth = defender.x + defender.originalWidth - escapeBuffer - this.x;
  }

  startSlap() {
    this.isSlapping = true;
    this.slapStartFrame = frameCount;
  }

  update() {
    if (this.isSlapping) {
      let targetWidth = this.width + this.slapSpeed;
      this.width = lerp(this.width, targetWidth, 0.3);
      if (this.width >= this.maxWidth) {
        this.endSlap();
      }
    }
  }

  endSlap() {
    this.isSlapping = false;
    this.checkHit();
    this.width = this.originalWidth;
  }

  checkHit() {
    let slapperRight = this.x + this.width;
    let defenderLeft = defender.x + (defender.originalWidth - defender.width);
    let defenderRight = defender.x + defender.originalWidth;
  
    // Calculate overlap between slapper and defender
    let overlap = Math.max(0, slapperRight - defenderLeft);
    let requiredOverlap = 0.1 * defender.width; // 10% of current defender width
  
    if (overlap >= requiredOverlap && !defender.escaped) {
      animation.trigger("hit");
      this.score++;
    } else {
      animation.trigger("escape");
      defender.score++;
    }
  
    if (this.score >= 3 || defender.score >= 3) {
      gameOver = true;
    } else {
      resetRound();
    }
    console.log("Slapper right:", slapperRight);
    console.log("Defender left:", defenderLeft);
    console.log("Defender width:", defender.width);
    console.log("Defender escaped:", defender.escaped);

  }

  draw() {
    fill(255, 20, 120);
    rect(this.x, this.y, this.width, this.height);
  }
}

// ------------------ Defender Class ------------------
class Defender {
  constructor(x, y, height, speed) {
    this.x = x;
    this.y = y;
    this.originalWidth = 200;
    this.width = this.originalWidth;
    this.height = height;
    this.speed = speed;
    this.contracting = false;
    this.escaped = false;
    this.score = 0;
    this.minWidth = 0.1 * this.originalWidth;
  }

  update() {
    if (this.contracting && this.width > this.minWidth) {
      let targetWidth = this.width - this.speed;
      this.width = lerp(this.width, targetWidth, 0.3);
  
      // Only check for escape while contracting
      let slapperRight = slapper.x + slapper.width;
      let defenderEdge = this.x + (this.originalWidth - this.width);
      this.escaped = this.contracting && defenderEdge > slapperRight;
    } else {
      this.escaped = false; // Reset escape status when not contracting
    }
  }

  draw() {
    fill(20, 120, 255);
    rect(this.x + (this.originalWidth - this.width), this.y, this.width, this.height);
  }
}

// ------------------ Animation Class ------------------
class Animation {
  constructor() {
    this.type = null;
    this.timer = 0;
    this.maxFrames = maxFlashFrames;
  }

  trigger(type) {
    this.type = type;
    this.timer = 0;
  }

  update() {
    if (this.type && this.timer < this.maxFrames) {
      this.timer++;
      if (this.type === "hit") {
        background(255, 20, 120);
      } else if (this.type === "escape") {
        background(20, 120, 255);
      }
    } else {
      this.type = null;
      this.timer = 0;
      background(255);
    }
  }
}

//======================End Of Classes========================

// ------------------ p5.js Setup and Draw ------------------  
let slapperX, defenderX;
let slapperWidth = 100;
let defenderWidth = 100;

function setup() {
    createCanvas(windowWidth, windowHeight);
    noStroke();

    // Center the game interface
    gameAreaX = (windowWidth - interfaceWidth) / 2;
    gameAreaY = (windowHeight - interfaceHeight) / 2;
    
    //position players
    slapperX = gameAreaX + margin;
    defenderX = gameAreaX + interfaceWidth - margin - defenderWidth;

    // Initialize game objects
    slapper = new Slapper(slapperX, gameAreaY, interfaceHeight, 80);
    defender = new Defender(defenderX, gameAreaY, interfaceHeight, 120);
    slapper.setMaxWidth(defender);
    animation = new Animation();

    }

function draw() {

    // Draw game interface boundary
    stroke(0);
    noFill();
    rect(gameAreaX, gameAreaY, interfaceWidth, interfaceHeight);
    noStroke();

    animation.update();
    slapper.draw();
    defender.draw();

    // Slapper's current right edge
    stroke(255, 0, 0);
    line(slapper.x + slapper.width, gameAreaY, slapper.x + slapper.width, gameAreaY + interfaceHeight);

    // Defender's left edge
    stroke(0, 0, 255);
    line(defender.x + (defender.originalWidth - defender.width), gameAreaY, defender.x + (defender.originalWidth - defender.width), gameAreaY + interfaceHeight);

    noStroke();

    drawScore();

    //Game Over Logic
    if (!gameOver) {
        defender.update();
        slapper.update();
        }

    if (gameOver) {
        drawGameOver();
    }
}

//------------------keyboard controls------------------
function keyPressed() {
    if (key === 's' || key === 'S') {
      slapper.startSlap();
    }
  
    if (keyCode === RIGHT_ARROW) {
      defender.contracting = true;
    }
  
    if (key === 'r' || key === 'R') {
      restartGame();
    }
  }

function keyReleased() {
  if (keyCode === RIGHT_ARROW) {
    defender.contracting = false;
  }
}

//------------------Reset functions------------------

function drawScore() {
  // Slapper score on left side
  for (let i = 0; i < slapper.score; i++) {
    fill(255, 20, 120);
    rect(margin + i * 15, 10, 10, 10);
  }
  // Defender score on right side
  for (let i = 0; i < defender.score; i++) {
    fill(20, 120, 255);
    rect(interfaceWidth - margin - i * 15, 10, 10, 10);
  }
}

function drawGameOver() {
    fill(0);
    textSize(24);
    textAlign(CENTER, CENTER);
    let winner = slapper.score >= 3 ? "Slapper" : "Defender";
    text(`${winner} wins! Press 'R' to restart.`, width / 2, height / 2);
  }

  function resetRound() {
    slapper.width = slapper.originalWidth;
    defender.width = defender.originalWidth;
    defender.contracting = false;
    defender.escaped = false;
    slapper.isSlapping = false;
  }
  
  function restartGame() {
    slapper.score = 0;
    defender.score = 0;
    gameOver = false;
    resetRound();
  }
  
  
