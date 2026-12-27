const upgradeShopIncrement = 5;

function displayUpgradeSelection() {
    upgradesFrame.style.visibility = "visible";

    let selectedUpgrades = [];
    let inShop = new Set();

    function getRandom() {
        const availableUpgrades = upgrades.filter((upg) => {
            if (inShop.has(upg.upgradeId)) return false;
            if (upg.minLevel > level) return false;

            const currentStack = upgradesInRound.filter((u) => u.upgradeId === upg.upgradeId).length;
            return currentStack < upg.maxStack;
        });

        if (availableUpgrades.length === 0) return null;

        const chosenUpg = availableUpgrades[Math.floor(Math.random() * availableUpgrades.length)];
        inShop.add(chosenUpg.upgradeId);
        return chosenUpg;
    }

    while (selectedUpgrades.length < 3) {
        const nextUpg = getRandom();
        if (nextUpg == null) break;

        selectedUpgrades.push(nextUpg);
    }

    function assignSlot(btn, index, upg) {
        if (upg == null) {
            btn.style.visibility = "hidden";
            return;
        }

        selectedUpgrades[index] = upg;
        btn.style.visibility = "visible";

        console.log(btn.querySelector("#upgTitleText"));

        btn.querySelector("#upgTitleText").textContent = upg.name;
        btn.querySelector("#upgPriceText").textContent = `${upg.price} points`;

        btn.onclick = () => {
            if (points >= upg.price) {
                onUpgradeSelect(upg);
                updPoints(-upg.price);

                activateUpgrade(upg.upgradeId);

                const replacementUpg = getRandom();
                assignSlot(btn, index, replacementUpg);
            }
        };
    }

    for (let i = 0; i < 3; i++) {
        const optionBtn = document.getElementById(`upgChoice${i + 1}`);
        assignSlot(optionBtn, i, selectedUpgrades[i]);
    }

    document.getElementById("continueBtn").onclick = () => {
        level++;
        targetsHit = 0;
        requiredHits = level * baseRequirement;
        gameFrame.innerHTML = "";

        upgradesFrame.style.visibility = "hidden";
        document.getElementById("upgChoice1").style.visibility = "hidden";
        document.getElementById("upgChoice2").style.visibility = "hidden";
        document.getElementById("upgChoice3").style.visibility = "hidden";

        startRound();
    };
    console.log(selectedUpgrades);
}

function onUpgradeSelect(upgrade) {
    upgradesInRound.push(upgrade);
    console.log("UPGRADE:", upgrade);
}

let lastSelectedThreat = null;

function displayThreatSelection() {
    threatsFrame.style.visibility = "visible";

    let selectedThreats = [];

    function getRandom() {
        const randomThreat = threats[Math.floor(Math.random() * threats.length)];
        if (
            !selectedThreats.includes(randomThreat) &&
            (!threatsInRound.includes(randomThreat) || randomThreat.stackable !== false) &&
            randomThreat.minLevel <= level &&
            randomThreat.threatId !== lastSelectedThreat?.threatId
        ) {
            selectedThreats.push(randomThreat);
        }
    }
    while (selectedThreats.length < 3) {
        getRandom();
    }

    for (let i = 0; i < selectedThreats.length; i++) {
        const optionBtn = document.getElementById(`threatChoice${i + 1}`);
        optionBtn.textContent = selectedThreats[i].name;
        optionBtn.onclick = () => onThreatSelect(selectedThreats[i]);
    }
    console.log(selectedThreats);
}

function onThreatSelect(threat) {
    threatsInRound.push(threat);
    threat.phase++;
    console.log("THREAT:", threat);

    lastSelectedThreat = threat;

    level++;
    targetsHit = 0;
    requiredHits = level * baseRequirement;
    gameFrame.innerHTML = "";

    threatsFrame.style.visibility = "hidden";

    level % upgradeShopIncrement === 0 ? displayUpgradeSelection() : startRound();
}
