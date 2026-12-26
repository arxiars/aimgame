const upgrades = [
    { name: "Additional Target", upgradeId: 1, price: 200, minLevel: 5 },
    { name: "Bigger Targets", upgradeId: 2, price: 120, minLevel: 5 },
    { name: "Gold Targets", upgradeId: 3, price: 10, minLevel: 5, looping: true },
    { name: "upgrade 4", upgradeId: 4, price: 10, minLevel: 5 },
    { name: "upgrade 5", upgradeId: 5, price: 10, minLevel: 5 },
    { name: "Target Link", upgradeId: 5, price: 10, minLevel: 10 },
];

let targetSize = 100;
let targetAmount = 1;

let upgradesInRound = [];

function activateUpgrade(num) {
    // ADDITIONAL TARGETS
    if (num === 1) {
        console.log("ADDITIONAL TARGETS");
        targetAmount++;
    }
    // BIGGER TARGETS
    if (num === 2) {
        console.log("BIGGER TARGETS");
        targetSize += 20;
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

        gameFrame.append(goldTarget);

        document.addEventListener("click", (e) => {
            const element = e.target;

            if (element === goldTarget) {
                console.log("GOLD HIT");

                updPoints(20);
                mouseNotify("+20 points!", "rgb(255, 214, 31)", 1);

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
                    setTimeout(changePos, 2000);
                }
            }, 6000);
        }

        setTimeout(changePos, 3000);
    }
}
