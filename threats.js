const threats = [
    { name: "Spikeball", phase: 0, threatId: 1 },
    { name: "Crusher", phase: 0, threatId: 2 },
    { name: "Laser Beams", phase: 0, threatId: 3 },
    { name: "Timebomb", phase: 0, threatId: 4 },
    { name: "Tracker", phase: 0, threatId: 5, stackable: false },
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
    document.addEventListener("mousemove", (e) => {
        if (lastX && lastY && gameState == "ingame") {
            const distance = Math.hypot(e.clientX - lastX, e.clientY - lastY);
            if (distance < 5) {
                return;
            }
            const steps = Math.ceil(distance / 10);

            for (let i = 0; i < steps; i++) {
                const t = i / steps;
                const x = lastX + (e.clientX - lastX) * t;
                const y = lastY + (e.clientY - lastY) * t;

                const hitboxes = document.elementsFromPoint(x, y).find((el) => el.classList.contains("hitbox"));

                if (hitboxes) {
                    onHit();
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
                    beam.style.height = "60px";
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

            const timebomb = document.createElement("div");
            timebomb.id = "timebomb";
            timebomb.style.width = "60px";
            timebomb.style.height = "60px";
            timebomb.style.visibility = "hidden";

            const hitRange = document.createElement("div");
            hitRange.className = "hitbox";
            hitRange.id = "timebombRange";
            hitRange.style.visibility = "hidden";

            timebomb.append(hitRange);
            gameFrame.append(timebomb);

            const ogColor = getComputedStyle(timebomb).backgroundColor;
            const flashTimes = [
                500, 1000, 1500, 2000, 2500, 3000, 3500, 4000, 4250, 4500, 4750, 5000, 5250, 5500, 5750, 6000,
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
                hitRange.style.visibility = "hidden";

                flashTimes.forEach((time, i) => {
                    const flashColor = i % 2 === 0;
                    setTimeout(() => {
                        timebomb.style.backgroundColor = flashColor ? "rgb(255, 0, 0)" : ogColor;
                    }, time);
                });

                setTimeout(() => {
                    timebomb.style.visibility = "hidden";
                    hitRange.style.visibility = "visible";
                    hitRange.style.transition = "width .2s ease-out, height .2s ease-out";
                    hitRange.style.width = "160px";
                    hitRange.style.height = "160px";
                }, 6250);

                setTimeout(() => {
                    hitRange.style.transition = "width .75s ease-in, height .75s ease-in, visibility .75s";
                    hitRange.style.width = "0px";
                    hitRange.style.height = "0px";
                    hitRange.style.visibility = "hidden";

                    if (timebomb.isConnected) {
                        setTimeout(changePos, randomDelay());
                    }
                }, 6500);
            }
            setTimeout(changePos, randomDelay());
        }

        // TRACKER
        if (num === 5) {
            console.log("TRACKER");

            const tracker = document.createElement("div");
            tracker.className = "hitbox";
            tracker.id = "tracker";
            tracker.style.width = "60px";
            tracker.style.height = "60px";

            gameFrame.append(tracker);

            const rect = gameFrame.getBoundingClientRect();
            const mouse = { x: 0, y: 0 };
            const pos = {
                x: Math.random() * rect.width,
                y: Math.random() * rect.height,
            };
            const speed = 3;

            tracker.style.left = `${pos.x}%`;
            tracker.style.top = `${pos.y}%`;

            window.addEventListener("mousemove", (e) => {
                if (gameState !== "ingame" || !tracker.isConnected) {
                    tracker.remove();
                    return;
                }
                mouse.x = e.clientX - rect.left;
                mouse.y = e.clientY - rect.top;
            });

            let lastTime = performance.now();

            function move(now) {
                if (gameState !== "ingame" || !tracker.isConnected) {
                    tracker.remove();
                    return;
                }

                const dt = Math.min((now - lastTime) / 1000, 0.1);
                lastTime = now;

                const realSpeed = speed * dt;
                const dx = mouse.x - pos.x;
                const dy = mouse.y - pos.y;
                const distance = Math.hypot(dx, dy);

                if (distance <= realSpeed) {
                    pos.x = mouse.x;
                    pos.y = mouse.y;
                } else {
                    pos.x += (dx / distance) * speed;
                    pos.y += (dy / distance) * speed;
                }

                tracker.style.left = `${pos.x}px`;
                tracker.style.top = `${pos.y}px`;
                requestAnimationFrame(move);
            }

            requestAnimationFrame(move);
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
