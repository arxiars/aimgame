// elements
const gameFrame = document.getElementById("gameFrame");
const shopFrame = document.getElementById("shopFrame");
const titleText = document.getElementById("titleText");
const startText = document.getElementById("startText");
const readyText = document.getElementById("readyText")
const levelText = document.getElementById("levelText");
const livesText = document.getElementById("livesText");
const pointsText = document.getElementById("pointsText");

let debugMode = false;

let level = 1;
let lives = 399999;
let targetsHit = 0;
let baseRequirement = 5;

let points = 0;

let requiredHits = level * baseRequirement;

let mouseHitCooldown = false;
let gameState = "titleScreen";

if (debugMode) {
    lives = 99999;
    console.log("DEBUG MODE ON");
}

let lastHitTimestamp = 0;
let comboAvailable = false;
let preCombo = 0;
let combo = 0;
let comboThreshold;

function checkCombo() {
    if (gameState == "ingame") {
        let currentTime = Date.now();
        let lastHitTime = (currentTime - lastHitTimestamp) / 1000;
        console.log("HIT TIME: " + lastHitTime);

        if (lastHitTimestamp == 0 || lastHitTime < 1) {
            preCombo++;
            console.log("PRE COMBO: " + preCombo);

            if (preCombo >= 5) {
                comboAvailable = true;
                combo++;
                console.log("COMBO! x" + combo);
            }
        } else {
            preCombo = 1;
            combo = 0;
            comboAvailable = false;
        }

        lastHitTimestamp = currentTime;

        if (comboThreshold) {
            clearTimeout(comboThreshold);
        }
        comboThreshold = setTimeout(() => {
            combo = 0;
            preCombo = 0;
            lastHitTimestamp = 0;
            comboAvailable = false;
            console.log("COMBO LOST!");
        }, 1000);
    }
}

document.addEventListener("click", (event) => {
    let element = event.target;

    function hitTarget() {
        console.log("HIT");
        updPoints(checkAccuracy(element, event.clientX, event.clientY));
        checkCombo();
        element.remove();
        updScore();
        createTarget();
    }

    if (gameState == "ingame") {
        if (element.id == "gameFrame") {
            console.log("MISS");
            updLives();
        } else if (element.id == "btn") {
            hitTarget();
        };
    } else if (gameState == "ready") {
        if (element.id == "btn") {
            gameState = "ingame";
            hitTarget();
            activateThreats();
            readyText.style.visibility = "hidden";
        }
    } else if (gameState == "titleScreen") {
        startRound();
    }
})

// checking hit accuracy function
function checkAccuracy(target, xPos, yPos) {
    let rect = target.getBoundingClientRect();
    let radius = rect.width / 2;
    let centerX = rect.left + radius;
    let centerY = rect.top + radius;
    let distance = Math.hypot(xPos - centerX, yPos - centerY);

    let maxPoints = 5;
    let accuracy = Math.max(0, (1 - distance / radius) * 100);
    let pointsEarned = Math.max(0, (1 - distance / radius) * maxPoints);

    console.log(accuracy.toFixed(2) + "% ACCURACY = " + pointsEarned.toFixed(2) + " POINTS");

    function displayAccuractyText() {
        // accuracy text
        let accuracyText = document.createElement("h2");
        accuracyText.id = "accuracyText";
        accuracyText.style.left = `${xPos}px`;
        accuracyText.style.top = `${yPos}px`;
        gameFrame.append(accuracyText);

        let rankStr;
        let rankColor;
        if (accuracy < 25) {
            rankStr = "bad..";
            rankColor = "rgb(153, 44, 44)";
        } else if (accuracy < 50) {
            rankStr = "okay";
            rankColor = "rgb(175, 116, 40)";
        } else if (accuracy < 75) {
            rankStr = "good!";
            rankColor = "rgb(70, 170, 83)";
        } else if (accuracy <= 100) {
            rankStr = "swag!!";
            rankColor = "rgb(50, 207, 207)";
        }
        accuracyText.textContent = `${rankStr} +${pointsEarned.toFixed(2)}`;
        accuracyText.style.color = rankColor;

        setTimeout(() => {
            accuracyText.style.transition = "transform .5s ease-in, opacity .5s ease-in";
            accuracyText.style.transform = "translate(-50%, -50%) scale(0)";
            accuracyText.style.opacity = "0";
        }, 500);
        setTimeout(() => {
            accuracyText.remove();
        }, 1000);
    }
    displayAccuractyText();

    return pointsEarned;
}

// update points
function updPoints(amount) {
    points += amount;
    pointsText.textContent = "POINTS: " + points.toFixed(2);
}

// cosmetic function
function flash(element, flashColor, ogColor) { 
    element.style.backgroundColor = flashColor;
    element.style.transition = "background-color 0s";
    setTimeout(function() {
        element.style.transition = "background-color .5s";
        element.style.backgroundColor = ogColor;
    }, 5);
}

function endGame() {
    gameState = "gameOver";
    scoreText.textContent = "GAME OVER";
    console.log("GG");
}

function livesGracePeriod() { // a small grace period after losing a life
    mouseHitCooldown = true;
    setTimeout(() => {
        mouseHitCooldown = false;
    }, 750);
}

function updLives() {
    if (gameState == "ingame" && mouseHitCooldown === false) {
        lives--;
        livesText.textContent = "Lives: " + lives;
        livesGracePeriod();
        flash(document.body, "rgba(255, 194, 194, 0.42)", "rgb(255, 255, 255)");
        if (lives <= 0) {
            endGame();
        }
    }
}

function displaySelections() {
    shopFrame.style.visibility = "visible";

    let selectedThreats = [];
    function getRandom() {
        let randomThreat = threats[Math.floor(Math.random() * threats.length)];
        if (!selectedThreats.includes(randomThreat)) {
            selectedThreats.push(randomThreat);
        }
    }
    while (selectedThreats.length < 3) {
        getRandom();
    }

    for (let i = 0; i < selectedThreats.length; i++) {
        const optionBtn =  document.getElementById(`choice${i + 1}`);
        optionBtn.textContent = selectedThreats[i].name;
        optionBtn.onclick = () => onSelect(selectedThreats[i]); // onSelect is a function in threats.js
    }
    console.log(selectedThreats);
}

function intermission() {
    scoreText.textContent = "INTERMISSION";
    targetsHit = 0;
    gameFrame.style.visibility = "hidden";
    document.getElementById("clearText").style.visibility = "hidden";
    displaySelections();
    console.log("INTERMISSION");
}

function updScore() {
    targetsHit++;
    document.getElementById("scoreText").textContent = targetsHit + " / " + requiredHits;

    if ((targetsHit >= requiredHits) || debugMode === true) {
        console.log("REQUIRED HITS CLEARED!");
        gameState = "intermission";
        document.getElementById("clearText").style.visibility = "visible";
        setTimeout(intermission, 1000);
    }
}

function updPos(target) {
    if (gameState == "ingame") {
        let xPos = Math.floor(Math.random() * 100);
        let yPos = Math.floor(Math.random() * 100);
        target.style.left = xPos + "%";
        target.style.top = yPos + "%";
        console.log("POSITION:", target.style.left, target.style.top);
    }
}

function createTarget() {
    if (gameState == "intermission") {
        return;
    }

    let target = document.createElement("button");
    target.id = "btn";
    target.style.zIndex = 9999;
    gameFrame.append(target);
    console.log("TARGET CREATED");

    if (gameState == "ready") {
        target.style.left = "50%";
        target.style.top = "50%";
        readyText.style.visibility = "visible";
        
    } else if (gameState == "ingame") {
        updPos(target);
    }

    flash(target, "rgb(146, 228, 161)", "rgb(255, 255, 255)");
}

function clearTargets() {
    const targets = document.querySelectorAll("#btn");
    targets.forEach(element => element.remove());
}

function startRound() {
    console.log("STARTED");
    titleText.style.visibility = "hidden";
    startText.style.visibility = "hidden";
    gameFrame.style.visibility = "visible";
    shopFrame.style.visibility = "hidden";
    levelText.textContent = "LEVEL " + level;
    if (debugMode === true) {
        levelText.textContent += " | DEBUG MODE"
    }
    livesText.textContent = "LIVES: " + lives;
    pointsText.textContent = "POINTS: " + points.toFixed(2);
    scoreText.textContent = "0 / " + requiredHits;
    gameState = "ready";
    clearTargets();
    createTarget();
}

// function startTimer() {
//     if (gameActive == false) {
//         gameActive = true
//         let duration = time
//         document.getElementById("timerText").textContent = "Timer: " + duration
//         let timerThread = setInterval(() => {
//             document.getElementById("timerText").textContent = "Timer: " + duration
//             if (duration > 0 && gameActive == true) {
//                  duration -= 1
//                 document.getElementById("timerText").textContent = "Timer: " + duration
//                 console.log(duration)
//             } else if (duration <= 0 || lives <= 0) {
//                 endGame()
//                 clearInterval(timerThread)
//             }
//          }, 1000);
//     }
// }
