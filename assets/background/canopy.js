(() => {
    document.querySelectorAll('.canopy').forEach(canopy => {
        canopy.querySelectorAll('canvas').forEach((canvas, index) => {
            const ctx = canvas.getContext('2d');
            if (!ctx) return;
            // Keep the same silhouette across theme changes and window resizes.
            let seed = 20987 + index * 113;
            const random = () => {
                seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
                return seed / 4294967296;
            };
            const far = canvas.classList.contains('far');
            if (canvas.classList.contains('right')) {
                ctx.translate(canvas.width, 0);
                ctx.scale(-1, 1);
            }
            ctx.fillStyle = ctx.strokeStyle = '#503d2c';
            ctx.lineCap = 'round';

            function leaf(x, y, angle) {
                const size = 23 + random() * 35;
                const width = size * (.17 + random() * .18);
                ctx.save();
                ctx.translate(x, y);
                ctx.rotate(angle);
                ctx.globalAlpha = .48 + random() * .52;
                ctx.beginPath();
                ctx.moveTo(0, 0);
                ctx.bezierCurveTo(size*.21, -width, size*.66, -width, size, -size*.07);
                ctx.bezierCurveTo(size*.7, width, size*.32, width*.85, 0, 0);
                ctx.fill();
                ctx.restore();
            }

            function branch(x, y, angle, length, depth) {
                const dx = Math.cos(angle) * length, dy = Math.sin(angle) * length;
                const bend = random() * .28 - .14;
                ctx.beginPath();
                ctx.moveTo(x, y);
                ctx.quadraticCurveTo(x + dx*.5 - dy*bend, y + dy*.5 + dx*bend, x + dx, y + dy);
                ctx.lineWidth = 1 + depth * depth * .45;
                ctx.stroke();
                if (depth <= 1 || (depth === 2 && random() < .38)) {
                    for (let i = 0; i < 4; i++) {
                        const t = .14 + i * .28;
                        leaf(x + dx*t, y + dy*t, angle + (i%2 ? 1 : -1) * (.32 + random()*.94));
                    }
                }
                if (!depth) return;
                branch(x + dx, y + dy, angle + random()*.82 - .38, length*(.68 + random()*.17), depth-1);
                branch(x + dx*.77, y + dy*.77, angle + (random() < .5 ? -1 : 1)*(.55 + random()*.72), length*.76, depth-1);
            }
            branch(-32, far ? 435 : 316, far ? -.49 : -.68, 190, 5);
            branch(110 + random()*110, -25, .58, 139, 4);
            branch(-20, 496, -.12, 110, 3);

            // Fade the artwork before the canvas boundary, even as it sways.
            ctx.resetTransform();
            ctx.globalCompositeOperation = 'destination-in';
            for (const [x, y] of [[canvas.width, 0], [0, canvas.height]]) {
                const fade = ctx.createLinearGradient(0, 0, x, y);
                fade.addColorStop(0, 'transparent');
                fade.addColorStop(.11, 'black');
                fade.addColorStop(.85, 'black');
                fade.addColorStop(1, 'transparent');
                ctx.fillStyle = fade;
                ctx.fillRect(0, 0, canvas.width, canvas.height);
            }
        });
        if ('IntersectionObserver' in window) {
            new IntersectionObserver(([entry]) => {
                for (const layer of canopy.children) {
                    layer.style.animationPlayState = entry.isIntersecting ? 'running' : 'paused';
                }
            }).observe(canopy);
        }
    });
})();
