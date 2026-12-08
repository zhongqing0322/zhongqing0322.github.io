(() => {
    const canvas = document.getElementById("sakura-canvas");
    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (!canvas || motionQuery.matches) return;

    const context = canvas.getContext("2d", { alpha: true });
    if (!context) return;

    let width = 0;
    let height = 0;
    let petals = [];
    let frame = 0;
    let lastTime = 0;

    const random = (min, max) => min + Math.random() * (max - min);
    const makePetal = (fromTop = false) => ({
        x: random(0, width),
        y: fromTop ? random(-height, 0) : random(0, height),
        size: random(5, 11),
        speed: random(20, 42),
        drift: random(-11, 11),
        sway: random(10, 26),
        phase: random(0, Math.PI * 2),
        angle: random(0, Math.PI * 2),
        spin: random(-0.8, 0.8),
        opacity: random(0.45, 0.8),
        color: Math.random() < 0.22 ? "#fff1f5" : "#f5a9c4",
    });

    function resize() {
        width = window.innerWidth;
        height = window.innerHeight;
        const ratio = Math.min(window.devicePixelRatio || 1, 2);
        canvas.width = Math.round(width * ratio);
        canvas.height = Math.round(height * ratio);
        context.setTransform(ratio, 0, 0, ratio, 0, 0);
        const count = Math.min(32, Math.max(10, Math.round(width / 65)));
        petals = Array.from({ length: count }, () => makePetal());
    }

    function drawPetal(petal) {
        context.save();
        context.translate(petal.x + Math.sin(petal.phase) * petal.sway, petal.y);
        context.rotate(petal.angle);
        context.globalAlpha = petal.opacity;
        context.fillStyle = petal.color;
        context.beginPath();
        context.moveTo(0, 0);
        context.bezierCurveTo(-petal.size, -petal.size * 0.35, -petal.size * 0.85, -petal.size * 1.2, -petal.size * 0.12, -petal.size * 1.55);
        context.lineTo(0, -petal.size * 1.38);
        context.lineTo(petal.size * 0.12, -petal.size * 1.55);
        context.bezierCurveTo(petal.size * 0.85, -petal.size * 1.2, petal.size, -petal.size * 0.35, 0, 0);
        context.fill();
        context.restore();
    }

    function animate(time) {
        const delta = Math.min((time - (lastTime || time)) / 1000, 0.05);
        lastTime = time;
        context.clearRect(0, 0, width, height);
        for (let index = 0; index < petals.length; index++) {
            const petal = petals[index];
            petal.y += petal.speed * delta;
            petal.x += petal.drift * delta;
            petal.phase += delta * 1.3;
            petal.angle += petal.spin * delta;
            if (petal.y > height + 25 || petal.x < -50 || petal.x > width + 50) {
                petals[index] = makePetal(true);
                petals[index].y = -25;
            } else {
                drawPetal(petal);
            }
        }
        frame = requestAnimationFrame(animate);
    }

    function onVisibilityChange() {
        if (document.hidden) {
            cancelAnimationFrame(frame);
        } else {
            lastTime = 0;
            frame = requestAnimationFrame(animate);
        }
    }

    resize();
    window.addEventListener("resize", resize, { passive: true });
    document.addEventListener("visibilitychange", onVisibilityChange);
    frame = requestAnimationFrame(animate);
})();
