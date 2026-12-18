const threats = [
    {name: "Spikeball", phase: 0, threatId: 1},
    {name: "Crusher", phase: 0, threatId: 2},
    {name: "Laser Beams", phase: 0, threatId: 3},
];

let threatsInRound = [];

function detectHitboxes() {
    function onHit(element) {
        console.log("HIT BY THREAT");
        updLives();
    }

    // detect if the player is hit while not moving or moving slow
    const hitboxes = document.querySelectorAll(".hitbox");
    hitboxes.forEach(element => {
        element.onmouseenter = () => onHit(element);
    });

    // detect if the player is hit while moving really fast
    let lastX
    let lastY
    document.addEventListener("mousemove", (e) => {
        if (lastX && lastY) {
            let distance = Math.hypot(e.clientX - lastX, e.clientY - lastY);
            if (distance < 5) {
                return;
            }
            let steps = Math.ceil(distance / 10);

            for (let i = 0; i < steps; i++) {
                let t = i / steps;
                let x = lastX + (e.clientX - lastX) * t;
                let y = lastY + (e.clientY - lastY) * t;

                let hitboxes = document.elementsFromPoint(x, y).find(el => el.classList.contains("hitbox"));
                
                if (hitboxes) {
                   onHit(hitboxes);
                   break;
                }
            }
        }
        lastX = e.clientX;
        lastY = e.clientY;
    });
}

function activateThreats() {
    for (let i = 0; i < threatsInRound.length; i++) {
        if (gameState !== "ingame") {
            return;
        }
        let num = threatsInRound[i].threatId;

        // SPIKEBALL
        if (num === 1) {
            console.log("SPIKEBALL");
            
            let spikeball = document.createElement("div");
            spikeball.className = "hitbox";
            spikeball.id = "spikeball";
            spikeball.style.width = "0px";
            spikeball.style.height = "0px";

            let spikes = document.createElement("img");
            spikes.src = "assets/spikeball_spikes.png";
            spikes.id = "spikeballSpikes";
            spikes.style.zIndex = 0;

            let core = document.createElement("img");
            core.src = "assets/spikeball_core.png";
            core.id = "spikeballCore";
            core.style.zIndex = 1;

            spikeball.append(core);
            spikeball.append(spikes);
            gameFrame.append(spikeball);

            function changePos() {

                if (gameState !== "ingame") {
                    spikeball.remove()
                    return;
                }

                let xPos = Math.floor(Math.random() * 100);
                let yPos = Math.floor(Math.random() * 100);
                spikeball.style.left = `${xPos}%`;
                spikeball.style.top = `${yPos}%`;

                setTimeout(() => {
                spikeball.style.width = "160px";
                spikeball.style.height = "160px";
                }, 0.1 * 1000);
                setTimeout(() => {
                    spikeball.style.width = "0px";
                    spikeball.style.height = "0px";
                }, 6 * 1000);
                
                if (spikeball) {
                  setTimeout(changePos, 8 * 1000);  
                }
            }
            changePos();
        }

        // CRUSHER
        if (num === 2) {
            console.log("CRUSHER");

            let crusher = document.createElement("div");
            crusher.className = "hitbox";
            crusher.id = "crusher";
            crusher.style.width = "120px";
            crusher.style.height = "360px";
            crusher.style.visibility = "hidden";

            gameFrame.append(crusher);

            function moveDown() {

                if (gameState !== "ingame") {
                    crusher.remove();
                    return;
                }

                let xPos = Math.floor(Math.random() * 100);
                crusher.style.left = `${xPos}%`;
                crusher.style.top = "-30%";
                crusher.style.transition = "top 0s";
                crusher.style.visibility = "visible";

                setTimeout(() => {
                    crusher.style.top = "130%"
                    crusher.style.transition = "top .75s ease-in";
                }, 2000 + (Math.random() * 2000));
                
                if (crusher) {
                  setTimeout(moveDown, (4 * 1000) + (Math.random() * 2000));  
                }
            }
            setTimeout(moveDown, (Math.random() * 2000));
        }

        // LASER BEAMS
        if (num === 3) {
            console.log("LASER BEAMS");

            let beamWarning = document.createElement("div");
            beamWarning.id = "laserBeamWarning";

            let beam = document.createElement("div");
            beam.className = "hitbox";
            beam.id = "laserBeam";

            gameFrame.append(beamWarning);
            beamWarning.append(beam);

            function fireLaser() {
                let yPos = Math.floor(Math.random() * 100);

                if (gameState !== "ingame") {
                    beamWarning.remove();
                    beam.remove();
                    return;
                }

                beamWarning.style.top = `${yPos}%`;
                beamWarning.style.visibility = "visible";
                beam.style.transition = "height 0s";
                
                let randomAngle = Math.random() * 3600;
                beamWarning.style.rotate = `${randomAngle}deg`;

                setTimeout(() => {
                    beam.style.transition = "height .15s";
                    beam.style.height = "60px";
                    beam.style.visibility = "visible";
                }, 1000);
                setTimeout(() => {
                    beam.style.transition = "height .5s, visibility .5s";
                    beam.style.height = "0px";
                    beam.style.visibility = "hidden";
                    beamWarning.style.visibility = "hidden";
                }, 1500);
                
                if (beam) {
                  setTimeout(fireLaser, (5 * 1000) + (Math.random() * 3000));
                }
            }
            setTimeout(fireLaser, (Math.random() * 3000));
        }
    }

    detectHitboxes();
}

function onSelect(threat) {
    threatsInRound.push(threat);
    threat.phase++;
    console.log("THREAT:", threat);

    level++;
    targetsHit = 0;
    requiredHits = level * baseRequirement;
    gameFrame.innerHTML = "";
    startRound();
}
