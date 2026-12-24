const upgrades = [
    { name: "Double Targets", upgradeId: 1, price: 200, minLevel: 5 },
    { name: "Bigger Targets", upgradeId: 2, price: 120, minLevel: 5 },
    { name: "Gold Targets", upgradeId: 3, price: 10, minLevel: 5 },
    { name: "upgrade 4", upgradeId: 4, price: 10, minLevel: 5 },
    { name: "upgrade 5", upgradeId: 5, price: 10, minLevel: 5 },
];

let targetSize = 100;
let targetAmount = 1;

let upgradesInRound = [];

function activateUpgrade(num) {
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
