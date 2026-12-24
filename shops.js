const upgradeShopIncrement = 5;

function displayUpgrades() {
    upgradesFrame.style.visibility = "visible";

    let selectedUpgrades = [];

    function getRandom() {
        const availableUpgrades = upgrades.filter(
            (upg) =>
                !selectedUpgrades.includes(upg) &&
                !upgradesInRound.includes(upg) &&
                upg.stackable !== false &&
                upg.minLevel <= level,
        );

        return availableUpgrades.length === 0
            ? null
            : availableUpgrades[Math.floor(Math.random() * availableUpgrades.length)];
    }

    while (selectedUpgrades.length < 3) {
        const nextUpg = getRandom();
        if (!nextUpg) break;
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

function displaySelections() {
    shopFrame.style.visibility = "visible";

    let selectedThreats = [];

    function getRandom() {
        const randomThreat = threats[Math.floor(Math.random() * threats.length)];
        if (
            !selectedThreats.includes(randomThreat) &&
            (!threatsInRound.includes(randomThreat) || randomThreat.stackable !== false)
        ) {
            selectedThreats.push(randomThreat);
        }
    }
    while (selectedThreats.length < 3) {
        getRandom();
    }

    for (let i = 0; i < selectedThreats.length; i++) {
        const optionBtn = document.getElementById(`choice${i + 1}`);
        optionBtn.textContent = selectedThreats[i].name;
        optionBtn.onclick = () => onThreatSelect(selectedThreats[i]);
    }
    console.log(selectedThreats);
}

function onThreatSelect(threat) {
    threatsInRound.push(threat);
    threat.phase++;
    console.log("THREAT:", threat);

    level++;
    targetsHit = 0;
    requiredHits = level * baseRequirement;
    gameFrame.innerHTML = "";

    shopFrame.style.visibility = "hidden";

    level % upgradeShopIncrement === 0 ? displayUpgrades() : startRound();
}
