const threats = [
    { name: "Spikeball", phase: 0, threatId: 1, minLevel: 1 },
    { name: "Crusher", phase: 0, threatId: 2, minLevel: 1 },
    { name: "Laser Beams", phase: 0, threatId: 3, minLevel: 5 },
    { name: "Timebomb", phase: 0, threatId: 4, minLevel: 1 },
    { name: "Tracker", phase: 0, threatId: 5, minLevel: 1, stackable: false },
    { name: "Dasher", phase: 0, threatId: 6, minLevel: 1 },
    { name: "Missile", phase: 0, threatId: 7, minLevel: 5 },
];

let threatsInRound = [];

function detectHitboxes() {
    function onHit() {
        console.log("HIT BY THREAT");
        updLives();
    }

    // detect if the player is hit while not moving or moving slow
    const hitboxes = document.querySelectorAll(".hitbox");
    hitboxes.forEach((element) => {
        element.onmouseenter = () => onHit();
    });

    // detect if the player is hit while moving really fast
    let lastX;
    let lastY;
    if (lastX && lastY && gameState == "ingame") {
        const distance = Math.hypot(mousePos.x - lastX, mousePos.y - lastY);
        if (distance < 5) {
            return;
        }
        const steps = Math.ceil(distance / 10);

        for (let i = 0; i < steps; i++) {
            const t = i / steps;
            const x = lastX + (mousePos.x - lastX) * t;
            const y = lastY + (mousePos.y - lastY) * t;

            const hitboxes = document.elementsFromPoint(x, y).find((el) => el.classList.contains("hitbox"));

            if (hitboxes) {
                onHit();
                break;
            }
        }
    }
    lastX = mousePos.x;
    lastY = mousePos.y;
}

function activateThreats() {
    for (let i = 0; i < threatsInRound.length; i++) {
        if (gameState !== "ingame") {
            return;
        }
        const num = threatsInRound[i].threatId;

        // SPIKEBALL
        if (num === 1) {
            console.log("SPIKEBALL");

            const spikeball = document.createElement("div");
            spikeball.className = "hitbox";
            spikeball.id = "spikeball";
            spikeball.style.width = "0px";
            spikeball.style.height = "0px";

            const spikes = document.createElement("img");
            spikes.src = "assets/spikeball_spikes.png";
            spikes.id = "spikeballSpikes";
            spikes.style.zIndex = 0;

            const core = document.createElement("img");
            core.src = "assets/spikeball_core.png";
            core.id = "spikeballCore";
            core.style.zIndex = 1;

            spikeball.append(core);
            spikeball.append(spikes);
            gameFrame.append(spikeball);

            function changePos() {
                if (gameState !== "ingame") {
                    spikeball.remove();
                    return;
                }

                const xPos = Math.floor(Math.random() * 100);
                const yPos = Math.floor(Math.random() * 100);
                spikeball.style.left = `${xPos}%`;
                spikeball.style.top = `${yPos}%`;

                setTimeout(() => {
                    spikeball.style.width = "120px";
                    spikeball.style.height = "120px";
                }, 100);
                setTimeout(() => {
                    spikeball.style.width = "0px";
                    spikeball.style.height = "0px";

                    if (spikeball.isConnected) {
                        setTimeout(changePos, 2000);
                    }
                }, 6000);
            }
            changePos();
        }

        // CRUSHER
        if (num === 2) {
            console.log("CRUSHER");

            const crusher = document.createElement("div");
            crusher.className = "hitbox";
            crusher.id = "crusher";
            crusher.style.width = "100px";
            crusher.style.height = "360px";
            crusher.style.visibility = "hidden";

            gameFrame.append(crusher);

            const randomDelay = () => 3000 + Math.random() * 3000;

            function moveDown() {
                if (gameState !== "ingame") {
                    crusher.remove();
                    return;
                }

                const xPos = Math.floor(Math.random() * 100);
                crusher.style.left = `${xPos}%`;
                crusher.style.top = "-30%";
                crusher.style.transition = "top 0s";
                crusher.style.visibility = "visible";

                setTimeout(() => {
                    crusher.style.top = "130%";
                    crusher.style.transition = "top 1s ease-in";

                    if (crusher.isConnected) {
                        setTimeout(moveDown, randomDelay());
                    }
                }, 2000);
            }
            setTimeout(moveDown, randomDelay());
        }

        // LASER BEAMS
        if (num === 3) {
            console.log("LASER BEAMS");

            const beamWarning = document.createElement("div");
            beamWarning.id = "laserBeamWarning";

            const beam = document.createElement("div");
            beam.className = "hitbox";
            beam.id = "laserBeam";

            gameFrame.append(beamWarning);
            beamWarning.append(beam);

            const randomDelay = () => 2000 + Math.random() * 4000;

            function fireLaser() {
                const yPos = Math.floor(Math.random() * 100);

                if (gameState !== "ingame") {
                    beamWarning.remove();
                    beam.remove();
                    return;
                }

                beamWarning.style.top = `${yPos}%`;
                beamWarning.style.visibility = "visible";
                beam.style.transition = "height 0s";

                const randomAngle = Math.random() * 3600;
                beamWarning.style.rotate = `${randomAngle}deg`;

                setTimeout(() => {
                    beam.style.transition = "height .1s";
                    beam.style.height = "50px";
                    beam.style.visibility = "visible";
                }, 1000);
                setTimeout(() => {
                    beam.style.transition = "height .4s, visibility .4s";
                    beam.style.height = "0px";
                    beam.style.visibility = "hidden";
                    beamWarning.style.visibility = "hidden";

                    if (beam.isConnected) {
                        setTimeout(fireLaser, randomDelay());
                    }
                }, 1100);
            }
            setTimeout(fireLaser, randomDelay());
        }

        // TIMEBOMB
        if (num === 4) {
            console.log("TIMEBOMB");

            const range = 140;

            const timebomb = document.createElement("div");
            timebomb.id = "timebomb";
            timebomb.style.width = "40px";
            timebomb.style.height = "40px";
            timebomb.style.visibility = "hidden";

            const hitRangePrev = document.createElement("div");
            hitRangePrev.id = "timebombRangePrev";
            hitRangePrev.style.width = `${range}px`;
            hitRangePrev.style.height = `${range}px`;
            hitRangePrev.style.visibility = "hidden";

            const hitRange = document.createElement("div");
            hitRange.className = "hitbox";
            hitRange.id = "timebombRange";
            hitRange.style.visibility = "hidden";
            hitRange.style.width = "0px";
            hitRange.style.height = "0px";

            timebomb.append(hitRangePrev);
            timebomb.append(hitRange);
            gameFrame.append(timebomb);

            const ogColor = getComputedStyle(timebomb).backgroundColor;
            const flashTimes = [
                500, 1000, 1500, 2000, 2500, 3000, 3500, 4000, 4200, 4400, 4600, 4800, 5000, 5200, 5400, 5600,
            ];

            const randomDelay = () => 2000 + Math.random() * 2000;

            function changePos() {
                if (gameState !== "ingame") {
                    timebomb.remove();
                    return;
                }

                const xPos = Math.floor(Math.random() * 100);
                const yPos = Math.floor(Math.random() * 100);
                timebomb.style.left = `${xPos}%`;
                timebomb.style.top = `${yPos}%`;

                timebomb.style.visibility = "visible";
                hitRangePrev.style.visibility = "visible";
                hitRange.style.visibility = "hidden";

                flashTimes.forEach((time, i) => {
                    const flashColor = i % 2 === 0;
                    setTimeout(() => {
                        timebomb.style.backgroundColor = flashColor ? "rgb(255, 0, 0)" : ogColor;
                    }, time);
                });

                setTimeout(() => {
                    timebomb.style.visibility = "hidden";
                    hitRangePrev.style.visibility = "hidden";
                    hitRange.style.visibility = "visible";
                    hitRange.style.transition = "width .15s ease-out, height .15s ease-out";
                    hitRange.style.width = `${range}px`;
                    hitRange.style.height = `${range}px`;
                }, 5800);

                setTimeout(() => {
                    hitRange.style.transition = "width .5s ease-in, height .5s ease-in, visibility .5s";
                    hitRange.style.width = "0px";
                    hitRange.style.height = "0px";
                    hitRange.style.visibility = "hidden";

                    if (timebomb.isConnected) {
                        setTimeout(changePos, randomDelay());
                    }
                }, 6000);
            }
            setTimeout(changePos, randomDelay());
        }

        // TRACKER
        if (num === 5) {
            console.log("TRACKER");

            const prev = document.createElement("div");
            prev.id = "trackerPrev";
            prev.style.width = "40px";
            prev.style.height = "40px";
            prev.style.border = "4px dotted rgb(35, 189, 228)";

            const tracker = document.createElement("div");
            tracker.className = "hitbox";
            tracker.id = "tracker";
            tracker.style.width = "40px";
            tracker.style.height = "40px";

            const rect = gameFrame.getBoundingClientRect();
            const pos = {
                x: rect.left + Math.random() * rect.width,
                y: rect.top + Math.random() * rect.height,
            };
            prev.style.left = `${pos.x - rect.left}px`;
            prev.style.top = `${pos.y - rect.top}px`;

            prev.style.visibility = "visible";

            gameFrame.append(prev);

            let lastTime = performance.now();
            const speed = 4;

            function spawnTracker() {
                tracker.style.left = `${pos.x - rect.left}px`;
                tracker.style.top = `${pos.y - rect.top}px`;
                gameFrame.append(tracker);

                prev.remove();
                move();
            }

            function move(now) {
                if (gameState !== "ingame" || !tracker.isConnected) {
                    tracker.remove();
                    return;
                }

                const dt = Math.min((now - lastTime) / 1000, 0.1);
                lastTime = now;

                const realSpeed = speed * dt;
                const dx = mousePos.x - pos.x;
                const dy = mousePos.y - pos.y;
                const distance = Math.hypot(dx, dy);

                if (distance <= realSpeed) {
                    pos.x = mousePos.x;
                    pos.y = mousePos.y;
                } else {
                    pos.x += (dx / distance) * speed;
                    pos.y += (dy / distance) * speed;
                }

                tracker.style.left = `${pos.x - rect.left}px`;
                tracker.style.top = `${pos.y - rect.top}px`;
                requestAnimationFrame(() => {
                    requestAnimationFrame(move);
                });
            }

            setTimeout(spawnTracker, 2000);
        }

        // DASHER
        if (num === 6) {
            console.log("DASHER");

            const dasher = document.createElement("div");
            dasher.className = "hitbox";
            dasher.id = "dasher";
            dasher.style.width = "60px";
            dasher.style.height = "60px";

            const xPos = Math.floor(Math.random() * 100);
            const yPos = Math.floor(Math.random() * 100);
            dasher.style.left = `${xPos}%`;
            dasher.style.top = `${yPos}%`;

            const rect = gameFrame.getBoundingClientRect();

            gameFrame.append(dasher);

            const randomDelay = () => 1000 + Math.random() * 3000;

            function dash() {
                if (gameState !== "ingame") {
                    dasher.remove();
                    return;
                }

                dasher.style.transition = "background-color 1.8s ease-in";
                dasher.style.backgroundColor = "rgb(255, 111, 111)";

                setTimeout(() => {
                    dasher.style.transition = "left 1s ease-out, top 1s ease-out, background-color .25s ease-out";
                    dasher.style.left = `${mousePos.x - rect.left}px`;
                    dasher.style.top = `${mousePos.y - rect.top}px`;
                    dasher.style.backgroundColor = "blueviolet";
                    if (dasher.isConnected) {
                        setTimeout(dash, 2000);
                    }
                }, 2000);
            }
            setTimeout(dash, randomDelay());
        }

        // MISSILE
        if (num === 7) {
            console.log("MISSILE");

            const range = 200;

            const missileWarning = document.createElement("div");
            missileWarning.id = "missileWarning";
            missileWarning.style.width = `${range}px`;
            missileWarning.style.height = `${range}px`;
            missileWarning.style.visibility = "hidden";

            const missile = document.createElement("div");
            missile.id = "missile";
            missile.style.width = "20px";
            missile.style.height = "120px";
            missile.style.visibility = "hidden";

            const hitRange = document.createElement("div");
            hitRange.className = "hitbox";
            hitRange.id = "missileRange";
            hitRange.style.visibility = "hidden";
            hitRange.style.width = "0px";
            hitRange.style.height = "0px";

            gameFrame.append(missileWarning);
            gameFrame.append(missile);
            missileWarning.append(hitRange);

            let xPos;
            let yPos;

            const randomDelay = () => 2000 + Math.random() * 2000;

            function spawnMissile() {
                xPos = Math.floor(Math.random() * 100);
                yPos = Math.floor(Math.random() * 100);
                missileWarning.style.left = `${xPos}%`;
                missileWarning.style.top = `${yPos}%`;

                missile.style.left = missileWarning.style.left;
                missile.style.top = `calc(${yPos}% - 500px)`;

                missileWarning.style.visibility = "visible";
                setTimeout(launchMissile, 2000);
            }

            function launchMissile() {
                missile.getBoundingClientRect();
                missile.style.visibility = "visible";

                missile.style.transition = "top .5s ease-in";
                missile.style.top = `calc(${yPos}% - 80px)`;

                setTimeout(() => {
                    missileWarning.style.visibility = "hidden";
                    missile.style.visibility = "hidden";
                    hitRange.style.visibility = "visible";
                    hitRange.style.transition = "width .15s ease-out, height .15s ease-out";
                    hitRange.style.width = `${range}px`;
                    hitRange.style.height = `${range}px`;
                }, 500);

                setTimeout(() => {
                    hitRange.style.transition = "width .5s ease-in, height .5s ease-in, visibility .5s";
                    hitRange.style.width = "0px";
                    hitRange.style.height = "0px";
                    hitRange.style.visibility = "hidden";

                    if (missile.isConnected) {
                        setTimeout(spawnMissile, randomDelay());
                    }
                }, 1000);
            }
            setTimeout(spawnMissile, randomDelay());
        }
    }

    detectHitboxes();
}
