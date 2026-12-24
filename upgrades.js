const upgrades = [
    { name: "Double Targets", upgradeId: 1, price: 10, minLevel: 5 },
    { name: "Bigger Targets", upgradeId: 2, price: 10, minLevel: 5 },
    { name: "Gold Targets", upgradeId: 3, price: 10, minLevel: 5 },
    { name: "upgrade 4", upgradeId: 4, price: 10, minLevel: 5 },
    { name: "upgrade 5", upgradeId: 5, price: 10, minLevel: 5 },
];

let targetSize = 100;
let targetAmount = 1;

let upgradesInRound = [];

function activateUpgrades() {
    for (let i = 0; i < upgradesInRound.length; i++) {
        if (gameState !== "ingame") {
            return;
        }
        const num = upgradesInRound[i].upgradeId;

        // DOUBLE TARGETS
        if (num === 1) {
            console.log("DOUBLE TARGETS");
            targetAmount++;
        }

        // BIGGER TARGETS
        if (num === 2) {
            console.log("BIGGER TARGETS");
            targetSize += 20;
        }
    }
}
