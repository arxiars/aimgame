const upgrades = [
    { name: "Extra Target", upgradeId: 1, price: 180, minLevel: 10, maxStack: 2 },
    { name: "Bigger Targets", upgradeId: 2, price: 80, minLevel: 5, maxStack: 3 },
    { name: "Gold Targets", upgradeId: 3, price: 200, minLevel: 10, maxStack: 1, looping: true },
    { name: "Target Link", upgradeId: 4, price: 300, minLevel: 10, maxStack: 1 },
    { name: "clear bonus", upgradeId: 5, price: 60, minLevel: 5, maxStack: 4 },
    { name: "economy yield", upgradeId: 6, price: 40, minLevel: 5, maxStack: 4 },
];

let targetSize = 100;
let targetAmount = 1;

let targetLink = false;

let pointsClearBonus = 0;
let pointsYield = 1;

let upgradesInRound = [];

function activateUpgrade(num) {
    // EXTRA TARGET
    if (num === 1) {
        console.log("EXTRA TARGET");
        targetAmount++;
    }
    // BIGGER TARGETS
    if (num === 2) {
        console.log("BIGGER TARGETS");
        targetSize += 10;
    }
    // GOLD TARGETS
    if (num === 3) {
        console.log("GOLD TARGETS");

        const goldTarget = document.createElement("div");
        goldTarget.className = "goldTarget";
        goldTarget.style.zIndex = 9999;
        goldTarget.style.width = "0px";
        goldTarget.style.height = "0px";
        goldTarget.style.opacity = "1";
        goldTarget.style.visibility = "hidden";

        const rect = goldTarget.getBoundingClientRect();
        const radius = rect.width / 2;
        const centerX = rect.left + radius;
        const centerY = rect.top + radius;

        gameFrame.append(goldTarget);

        const randomDelay = () => 3000 + Math.random() * 6000;

        document.addEventListener("click", (e) => {
            const element = e.target;

            if (element === goldTarget) {
                console.log("GOLD HIT");

                updPoints(20);
                mouseNotify("+20 points!", "rgb(255, 214, 31)", 1, centerX, centerY);

                element.style.visibility = "hidden";
            }
        });

        function changePos() {
            if (gameState !== "ingame") {
                goldTarget.remove();
                return;
            }

            const xPos = Math.floor(Math.random() * 100);
            const yPos = Math.floor(Math.random() * 100);
            goldTarget.style.left = `${xPos}%`;
            goldTarget.style.top = `${yPos}%`;

            goldTarget.style.backgroundColor = "rgb(228, 202, 146)";
            goldTarget.style.visibility = "visible";
            goldTarget.style.opacity = "0";

            goldTarget.style.transition =
                "width 0.5s ease-out, height 0.5s ease-out, background-color 0.5s ease-out, opacity 0.5s ease-out";

            setTimeout(() => {
                goldTarget.style.width = "60px";
                goldTarget.style.height = "60px";
                goldTarget.style.backgroundColor = "gold";
                goldTarget.style.opacity = "1";
            }, 100);

            setTimeout(() => {
                goldTarget.style.transition =
                    "width 0.5s ease-in, height 0.5s ease-in, background-color 0.5s ease-in, opacity 0.5s ease-in";
                goldTarget.style.width = "0px";
                goldTarget.style.height = "0px";
                goldTarget.style.opacity = "0";

                if (goldTarget.isConnected) {
                    setTimeout(changePos, randomDelay());
                }
            }, 6000);
        }

        setTimeout(changePos, randomDelay());
    }
    // TARGET LINK
    if (num === 4) {
        console.log("TARGET LINK");
        targetLink = true;
    }
    if (num === 5) {
        console.log("CLEAR BONUS");
        pointsClearBonus += 30;
    }
    if (num === 6) {
        console.log("ECONOMY YIELD");
        pointsYield += 0.05;
    }
}
