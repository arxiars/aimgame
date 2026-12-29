// frame elements
const gameFrame = document.getElementById("gameFrame");
const threatsFrame = document.getElementById("threatsFrame");
const upgradesFrame = document.getElementById("upgradesFrame");

// text elements
const titleText = document.getElementById("titleText");
const startText = document.getElementById("startText");
const readyText = document.getElementById("readyText");
const levelText = document.getElementById("levelText");
const livesText = document.getElementById("livesText");
const pointsText = document.getElementById("pointsText");
const comboText = document.getElementById("comboText");

const debugMode = false;

let level = 1;
let lives = 10;
let targetsHit = 0;
let baseRequirement = 5;

let points = 0;

let requiredHits = level * baseRequirement;

let mouseHitCooldown = false;
let gameState = "titleScreen";

let lastHitTimestamp = 0;
let comboAvailable = false;
let preCombo = 0;
let combo = 0;
let comboThreshold;
let comboPointsMultiplier = 1;

let hitRank;

if (debugMode) {
    lives = 99999;
    points = 99999;
    console.log("DEBUG MODE ON");
}

function hitTarget(target) {
    if (!target.hit || target.hit) {
        target.hit = true;
        console.log("HIT");
        checkAccuracy(target);
        checkCombo();

        target.className = "hitTarget"; // since removing the element is delayed for transition effects, the class will be removed first

        requestAnimationFrame(() => {
            requestAnimationFrame(() => {
                target.style.transition = "transform .15s ease-out, scale .15s ease-out, opacity .15s ease-out";
                target.style.transform = "translate(-50%, -50%) scale(1.5)";
                target.style.opacity = 0;
            });
        });

        updScore();
        createTarget();

        setTimeout(() => {
            target.remove();
        }, 150);
    }
}
document.addEventListener("click", (e) => {
    const element = e.target;

    if (gameState == "ingame") {
        if (element.id == "gameFrame" || element == document.documentElement) {
            console.log("MISS");
            clearCombo();
            updLives();
        } else if (element.className == "target") {
            if (targetLink == true) {
                if (Math.random() * 10 < 0.5) {
                    console.log("TARGET LINK HIT");
                    const targets = document.querySelectorAll(".target");
                    for (let i = 0; i < targets.length; i++) {
                        hitTarget(targets[i]);
                    }
                } else {
                    hitTarget(element);
                }
            } else {
                hitTarget(element);
            }
        }
    } else if (gameState == "ready") {
        if (element.className == "target") {
            gameState = "ingame";
            hitTarget(element);
            activateThreats();

            const loopingUpgrades = upgrades.filter((upg) => upgradesInRound.includes(upg) && upg.looping === true);
            for (const upg of loopingUpgrades) {
                activateUpgrade(upg.upgradeId);
            }

            readyText.style.visibility = "hidden";
        }
    } else if (gameState == "titleScreen") {
        startRound();
    }
});

// clear combo
function clearCombo() {
    preCombo = 0;
    combo = 0;
    comboPointsMultiplier = 1;
    comboAvailable = false;

    comboText.style.transition = "transform .5s ease-in, opacity .5s ease-in";
    comboText.style.transform = "translate(-50%, -50%) rotate(0deg) scale(0)";
    comboText.style.opacity = "0";
    comboText.style.color = "rgb(255, 0, 0)";

    console.log("COMBO LOST!");
}

// checking hit combo
function checkCombo() {
    if (gameState == "ingame") {
        const currentTime = Date.now();
        const lastHitTime = (currentTime - lastHitTimestamp) / 1000;
        console.log("HIT TIME: " + lastHitTime);

        if ((lastHitTimestamp == 0 || lastHitTime < 1) && hitRank <= 2) {
            if (preCombo < 5) {
                preCombo++;
                console.log("PRE COMBO: " + preCombo);
            } else {
                comboAvailable = true;
                combo++;

                comboText.style.visibility = "visible";
                comboText.textContent = "x" + combo + " COMBO";

                comboText.style.opacity = ".5";
                comboText.style.transition = "none";
                comboText.style.color = "rgb(0, 0, 0)";

                const randomAngle = Math.random() * 20 - 10;
                comboText.style.transform = `translate(-50%, -50%) rotate(${randomAngle}deg) scale(1.2)`;
                requestAnimationFrame(() => {
                    requestAnimationFrame(() => {
                        comboText.style.transition = "transform 1s ease-out, rotate 1s ease-out";
                        comboText.style.transform = "translate(-50%, -50%) rotate(0deg) scale(1)";
                    });
                });
                console.log("COMBO! x" + combo);
            }
        } else if (combo !== 0) clearCombo();

        lastHitTimestamp = currentTime;

        if (comboThreshold) {
            clearTimeout(comboThreshold);
        }
        comboThreshold = setTimeout(() => {
            clearCombo();
            lastHitTimestamp = 0;
        }, 1000);
    }
}

function mouseNotify(str, color, duration) {
    // accuracy text
    const notificationText = document.createElement("h2");
    notificationText.textContent = str;
    notificationText.id = "notificationText";
    notificationText.style.left = `${mousePos.x}px`;
    notificationText.style.top = `${mousePos.y}px`;
    gameFrame.append(notificationText);

    notificationText.style.color = "rgb(255, 255, 255)";
    notificationText.style.opacity = "1";
    notificationText.style.transform = "translate(-50%, -50%) scale(1.2)";

    requestAnimationFrame(() => {
        requestAnimationFrame(() => {
            notificationText.style.transition = "transform .75s ease-out, color .25s ease-out";
            notificationText.style.transform = "translate(-50%, -50%) scale(1)";
            notificationText.style.color = color;
        });
    });

    setTimeout(
        () => {
            notificationText.style.transition = "transform .5s ease-in, opacity .5s ease-in";
            notificationText.style.transform = "translate(-50%, -50%) scale(0)";
            notificationText.style.opacity = "0";
        },
        duration ? duration * 1000 : 1000,
    );
    setTimeout(
        () => {
            notificationText.remove();
        },
        duration ? duration * 1000 + 500 : 1500,
    );
}

// checking hit accuracy function
function checkAccuracy(target) {
    const rect = target.getBoundingClientRect();
    const radius = rect.width / 2;
    const centerX = rect.left + radius;
    const centerY = rect.top + radius;
    const distance = Math.hypot(mousePos.x - centerX, mousePos.y - centerY);

    const accuracy = Math.max(0, (1 - distance / radius) * 100);

    let rankStr;
    let rankColor;
    if (accuracy < 30) {
        hitRank = 4;
        rankStr = "bad..";
        rankColor = "rgb(226, 73, 73)";
    } else if (accuracy < 60) {
        hitRank = 3;
        rankStr = "okay";
        rankColor = "rgb(207, 153, 53)";
    } else if (accuracy < 85) {
        hitRank = 2;
        rankStr = "good!";
        rankColor = "rgb(53, 184, 71)";
    } else if (accuracy <= 100) {
        hitRank = 1;
        rankStr = "swag!!";
        rankColor = "rgb(40, 209, 209)";
    }

    if (preCombo >= 5) {
        if (hitRank == 2) {
            comboPointsMultiplier += 0.05;
        } else if (hitRank == 1) {
            comboPointsMultiplier += 0.1;
        }
    }

    console.log("COMBO POINTS MULTIPLIER: " + comboPointsMultiplier);

    const maxPoints = 4 * pointsYield;
    const pointsEarned = Math.max(0, (1 - distance / radius) * maxPoints) * comboPointsMultiplier;

    const multiplierStr = comboPointsMultiplier > 1 ? `(x${comboPointsMultiplier.toFixed(2)} multiplier)` : "";
    const fullStr = `${rankStr} +${pointsEarned.toFixed(2)} ${multiplierStr}`;

    updPoints(pointsEarned);
    mouseNotify(fullStr, rankColor, 1);
}

// update points
function updPoints(amount) {
    points += amount;

    const yieldStr = pointsYield !== 1 ? ` (x${pointsYield})` : "";
    pointsText.textContent = "POINTS: " + points.toFixed(2) + yieldStr;
    `POINTS: ${points.toFixed(2)} ${yieldStr}`;
}

function endGame() {
    gameState = "gameOver";
    scoreText.textContent = "GAME OVER";
    console.log("GG");
}

// a small grace period after losing a life
function livesGracePeriod() {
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
        clearCombo();

        document.body.style.transition = "none";
        document.body.style.backgroundColor = "rgba(243, 140, 140, 0.25)";
        requestAnimationFrame(() => {
            requestAnimationFrame(() => {
                document.body.style.transition = "background-color .5s ease-out";
                document.body.style.backgroundColor = "rgb(255, 255, 255)";
            });
        });

        if (lives <= 0) {
            endGame();
        }
    }
}

function intermission() {
    scoreText.textContent = "INTERMISSION";
    targetsHit = 0;
    gameFrame.style.visibility = "hidden";
    document.getElementById("clearText").style.visibility = "hidden";
    displayThreatSelection();
    console.log("INTERMISSION");
}

function updScore() {
    targetsHit++;
    document.getElementById("scoreText").textContent = targetsHit + " / " + requiredHits;

    if (targetsHit >= requiredHits || (debugMode === true && targetsHit >= 2)) {
        console.log("REQUIRED HITS CLEARED!");
        gameState = "intermission";

        clearTargets();

        updPoints(pointsClearBonus);

        document.getElementById("clearText").style.visibility = "visible";
        setTimeout(intermission, 1000);
    }
}

function updPos(target) {
    if (gameState == "ingame") {
        const xPos = Math.floor(Math.random() * 100);
        const yPos = Math.floor(Math.random() * 100);

        target.style.left = xPos + "%";
        target.style.top = yPos + "%";

        console.log("POSITION:", target.style.left, target.style.top);
    }
}

function createTarget() {
    if (gameState == "intermission") {
        return;
    }

    let currentTargets = gameFrame.querySelectorAll(".target").length;
    let availableTargets = targetAmount - currentTargets;

    if (availableTargets <= 0) return;

    function createElement() {
        const target = document.createElement("button");
        target.className = "target";
        target.style.zIndex = 9999;
        target.hit = false;

        target.style.width = `${targetSize}px`;
        target.style.height = `${targetSize}px`;

        gameFrame.append(target);

        console.log("TARGET CREATED");

        if (gameState == "ready") {
            target.style.left = "50%";
            target.style.top = "50%";
            readyText.style.visibility = "visible";
        } else if (gameState == "ingame" && debugMode === false) {
            updPos(target);
        }

        target.style.transform = "translate(-50%, -50%) scale(0)";
        target.style.backgroundColor = "rgb(146, 228, 161)";

        requestAnimationFrame(() => {
            requestAnimationFrame(() => {
                target.style.transition =
                    "transform .25s ease-out, scale .25s ease-out, background-color .25s ease-out";
                target.style.transform = "translate(-50%, -50%) scale(1)";
                target.style.backgroundColor = "rgb(255, 255, 255)";
            });
        });
    }

    if (gameState == "ready") {
        createElement();
    } else if (gameState == "ingame") {
        if (debugMode == true) {
            createElement();
        } else {
            for (let i = 0; i < availableTargets; i++) {
                createElement();
            }
        }
    }
}

function clearTargets() {
    const targets = document.querySelectorAll(".target");
    targets.forEach((element) => element.remove());
}

function startRound() {
    console.log("STARTED");
    titleText.style.visibility = "hidden";
    startText.style.visibility = "hidden";
    gameFrame.style.visibility = "visible";
    threatsFrame.style.visibility = "hidden";

    levelText.textContent = "LEVEL " + level;
    if (debugMode === true) {
        levelText.textContent += " | DEBUG MODE";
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
