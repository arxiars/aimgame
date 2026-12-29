let mousePos = { x: 0, y: 0 };

document.addEventListener("mousemove", (e) => {
    if (gameState == "ingame" || gameState == "ready") {
        mousePos.x = e.clientX;
        mousePos.y = e.clientY;
        // console.log(mousePos.x, mousePos.y);

        detectHitboxes(e.clientX, e.clientY);
    }
});

function loop() {
    requestAnimationFrame(() => {
        requestAnimationFrame(loop);
    });
}
requestAnimationFrame(() => {
    requestAnimationFrame(loop);
});
