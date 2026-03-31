// Variables to control game state
let gameRunning = false; // Keeps track of whether game is active or not
let dropMaker; // Will store our timer that creates drops regularly

// Added Variables for score, timer, and three different message variables to display different messages based on the player's performance
let score = 0;
let timeLeft = 30;
let timerInterval;
let reachedMilestones = [];



// Added SFX
let collectSound = new Audio("sounds/freesound_community-water-drip-45622.mp3");
let missSound = new Audio("sounds/lesiakower-error-mistake-sound-effect-incorrect-answer-437420.mp3");
let winSound = new Audio("sounds/phatphrogstudio-phatphrogstudiocom-victory-fanfare-2-474663.mp3");

// Added difcuilty settings for easy, medium, and hard modes that changes the time limit, score goal, and drop frequency and speed.
const difficultySettings = {
  easy: { time: 45, goal: 10, dropInterval: 1200, evilDropChance: 0.2, fallSpeed: 5},
  medium: { time: 35, goal: 12, dropInterval: 900, evilDropChance: 0.3, fallSpeed: 3.5},
  hard: { time: 20, goal: 15, dropInterval: 600, evilDropChance: 0.5, fallSpeed: 2},
};

let currentDifficulty = "medium"; // Let this be the defaut mode
let settings = difficultySettings[currentDifficulty];

// Added message arrays based on win or lose conditions
const winMessages = [
  "Great job! You're a water-catching pro!",
  "Awesome! You caught all the drops!",
  "Fantastic! You're a water drop master!"
];

const loseMessages = [
  "Oh no! The drops got away! Wanna Try Again?",
  "Better luck next time! Try to catch more drops!",
  "Don't give up! Keep practicing to catch those drops!"
];

const milestones = [
  { score: 3, message: "Nice start!" },
  { score: 6, message: "You're helping provide clean water!" },
  { score: 9, message: "Keep going!" },
  { score: 15, message: "Amazing, see that's why you are #1!" }
];

// Wait for button click to start the game
document.getElementById("start-btn").addEventListener("click", startGame);

// Wait for button click to reset the game
document.getElementById("reset-btn").addEventListener("click", resetGame);

function startGame() {
  winSound.pause();
  winSound.currentTime = 0;
  reachedMilestones = [];
  // Prevent multiple games from running at once
  if (gameRunning) return;

  gameRunning = true;

  // Added Reset score and timer
  score = 0;
  timeLeft = settings.time; // Updated time based on difficulty settings
  document.getElementById("score").textContent = score;
  document.getElementById("timer").textContent = timeLeft;
  document.getElementById("endMessage").textContent = ``;

  // Create new drops every second (1000 milliseconds)
  dropMaker = setInterval(createDrop, settings.dropInterval); // Updated drop interval based on difficulty settings

  // Added Timer countdown every second
  timerInterval = setInterval(() => {
    timeLeft--;
    document.getElementById("timer").textContent = timeLeft;

    // When time runs out, end the game
    if (timeLeft <= 0) {
      endGame();
    }
  }, 1000);
}

// Added end game function to stop the game and display win/lose messages based on score
function endGame() {
  gameRunning = false;
  clearInterval(dropMaker); // Stop creating new drops
  clearInterval(timerInterval); // Stop the timer
  showEndMessage(); // Show win/lose message based on score
}

// Added function to show random messages based on player's performance
function showEndMessage() {
  const endMessage = document.getElementById("endMessage");
  if (score >= settings.goal) { // Updated user score based on difficulty settings
    endMessage.textContent = winMessages[Math.floor(Math.random() * winMessages.length)];
    confetti({
      particleCount: 100,
      spread: 70,
      origin: { y: 0.6 },
      colors: ['#4FCB53', '#F5402C', '#FFD700', '#00BFFF', '#FF69B4']
    });
    winSound.currentTime = 0;
    winSound.play();
  } else {
    endMessage.textContent = loseMessages[Math.floor(Math.random() * loseMessages.length)];
  }
}

// Added Reset function
function resetGame() {
  gameRunning = false;

  winSound.pause();
  winSound.currentTime = 0;

  reachedMilestones = [];
  clearInterval(dropMaker);
  clearInterval(timerInterval);
  
  document.querySelectorAll(".water-drop").forEach(drop => drop.remove());

  score = 0;
  timeLeft = settings.time; // Updated timer
  document.getElementById("score").textContent = score;
  document.getElementById("timer").textContent = timeLeft;
  document.getElementById("endMessage").textContent = ``;

}


function createDrop() {
  // Create a new div element that will be our water drop
  const drop = document.createElement("div");
  const evilDrop = Math.random() < settings.evilDropChance; // Updated evil drop chance based on difficulty settings
  drop.className = evilDrop ? "water-drop evil-drop" : "water-drop";

  // Make drops different sizes for visual variety
  const initialSize = 60;
  const sizeMultiplier = Math.random() * 0.8 + 0.5;
  const size = initialSize * sizeMultiplier;
  drop.style.width = drop.style.height = `${size}px`;

  // Position the drop randomly across the game width
  // Subtract 60 pixels to keep drops fully inside the container
  const gameWidth = document.getElementById("game-container").offsetWidth;
  const xPosition = Math.random() * (gameWidth - 60);
  drop.style.left = xPosition + "px";

  // Make drops fall for 4 seconds
  drop.style.animationDuration = `${settings.fallSpeed}s`; // updated speed

  //Added click listener to increase score and remove drop when clicked
  drop.addEventListener("click", () => {
    if (!gameRunning) return; // Ignore clicks if game isn't running
    const scoreFlash = document.getElementById("score");

    if (evilDrop) {
      score--;
      scoreFlash.style.color = "#F5402C";
      missSound.currentTime = 0;
      missSound.play();
    } else {
      score++;
      scoreFlash.style.color = "#4FCB53";
      collectSound.currentTime = 0;
      collectSound.play();
    }

    setTimeout(() => scoreFlash.style.color = "", 300);
    document.getElementById("score").textContent = score;
    checkMilestones();
    drop.remove(); // Remove the drop when clicked
  });


  // Add the new drop to the game screen
  document.getElementById("game-container").appendChild(drop);

  // Remove drops that reach the bottom (weren't clicked)
  drop.addEventListener("animationend", () => {
    drop.remove(); // Clean up drops that weren't caught
  });
}

// Added function to handle difficulty button clicks and update the game settings
function setDifficulty(level) {
  if (gameRunning) return; // Don't allow changing difficulty while game is running

  currentDifficulty = level;
  settings = difficultySettings[level]; // Update settings to match selected difficulty

  // Update which button looks active
  document.querySelectorAll(".diff-btn").forEach(b => b.classList.remove("active"));
  document.getElementById("btn-" + level).classList.add("active");

  // Update the timer shown on screen to match new difficulty
  timeLeft = settings.time;
  document.getElementById("timer").textContent = timeLeft;
}

// Added Call setDifficulty on page load so the default difficulty is set correctly
setDifficulty(currentDifficulty);

// Added Milestones
function checkMilestones() {
  const endMessage = document.getElementById("endMessage");

  milestones.forEach(milestone => {
    if (score >= milestone.score && !reachedMilestones.includes(milestone.score)) {

      reachedMilestones.push(milestone.score);

      if (gameRunning) {
        endMessage.textContent = milestone.message;
        endMessage.style.opacity = 1;
      }

      setTimeout(() => {
        endMessage.textContent = "";
      }, 2000);
    }
  });
}
