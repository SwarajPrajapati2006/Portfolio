import React, { useEffect, useRef } from 'react';
// Sample a thin core and a broader cloud around each strand. Keeping this
// geometry stable makes the points travel along the ring without flickering.
function particles(count) {
    let seed = 47;
    const random = () => (seed = seed * 16807 % 2147483647) / 2147483647;
    return Array.from({ length: count }, (_, i) => {
        const angle = random() * Math.PI * 2;
        const spread = .005 + .19 * random() ** 4;
        return {
            angle, band: Math.floor(5 * i / count),
            radius: 1 + spread * (random() - .5),
            height: spread * (random() - .5),
            size: .45 + random() ** 5 * 1.9,
            light: .14 + .76 * random(),
        };
    });
}

export default function Orbit({ paused, project }) {
    const canvas = useRef(null);
    const clock = useRef(0);
    const pointer = useRef({ x: 0, y: 0 });
    const transition = useRef(0);
    useEffect(() => {
        transition.current = clock.current;
    }, [project]);

    useEffect(() => {
        const element = canvas.current;
        const ctx = element.getContext('2d');
        if (!ctx) return;
        const host = element.closest('section');
        const points = particles(window.innerWidth < 741 ? 6800 : 14500);
        const aim = pointer.current;
        const flare = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
        flare.addColorStop(0, '#ffffed');
        flare.addColorStop(.14, '#ffdb98bf');
        flare.addColorStop(.4, '#ffbf6e3a');
        flare.addColorStop(1, '#ff9c4300');
        let tx = 0, ty = 0, w, h, frame, last, visible = false;

        function draw() {
            const t = clock.current;
            // Loosen the strands as the next device turns into view.
            const pulse = !paused ? Math.sin(Math.PI * Math.min(1, t - transition.current)) : 0;
            const scale = Math.min(w * .43, h * .44);
            const tilt = .32 + aim.x * .14 + .05 * Math.sin(t * .42);
            const pitch = .46 + aim.y * .13 + .07 * Math.cos(t * .37);
            const cos = Math.cos(tilt), sin = Math.sin(tilt);
            const cp = Math.cos(pitch), sp = Math.sin(pitch);
            ctx.clearRect(0, 0, w, h);
            ctx.globalCompositeOperation = 'lighter';
            ctx.save();
            ctx.translate(w / 2, h / 2);
            ctx.rotate(tilt);
            let previousBand = -1;
            for (let i = 0; i < points.length; i++) {
                const p = points[i];
                const { band } = p;
                if (band !== previousBand) {
                    ctx.fillStyle = band === 0 ? '#a3fff5' : band < 3 ? '#ffbe76' : '#ffe4b7';
                    previousBand = band;
                }
                const a = p.angle + t * (.1 + band * .017);
                const radius = p.radius + .045 * band + .045 * Math.sin(a * 3 + t * .36 + band)
                    + pulse * (p.light - .5) * .64;
                const x = Math.cos(a) * radius;
                const z = Math.sin(a) * radius;
                const y = p.height + .085 * Math.sin(2 * a + band * .78 - t * .47);
                const depth = z * cp - y * sp;
                const perspective = 1 / (1 - depth * .18);
                const u = x * perspective;
                const v = (z * sp + y * cp) * perspective;
                // The far side passes behind the device.
                const mask = depth > 0 ? 1 : Math.min(1, Math.max(0,
                    (Math.abs(u * cos - v * sin) - .55) * 6));
                if (!mask) continue;
                const size = p.size * perspective * Math.min(1.45, .65 + scale / 660);
                const glow = .6 + .4 * Math.sin(a * 5 - t + band * .4);
                ctx.globalAlpha = p.light * mask * (.22 + glow * .74);
                ctx.fillRect(u * scale, v * scale, size, size);
                if (size > 1.4 && i % 61 === 0 && mask > 0) {
                    ctx.save();
                    ctx.translate(u * scale, v * scale);
                    ctx.scale(size * 6, size * 6);
                    ctx.fillStyle = flare;
                    ctx.fillRect(-1, -1, 2, 2);
                    ctx.restore();
                }
            }
            ctx.rotate(-tilt);
            ctx.fillStyle = '#ffe1b0';
            for (let i = 0; i < 650; i++) {
                const p = points[i];
                const x = Math.cos(p.angle + t * .018) * p.light * w;
                const y = Math.sin(p.angle + t * .018) * p.light * h;
                ctx.globalAlpha = (.2 + .17 * Math.cos(t + i)) * Math.min(1, Math.abs(x / scale));
                ctx.fillRect(x, y, p.size, p.size);
            }
            ctx.restore();
        }

        function tick(now) {
            if (now - last >= 1000 / 35 && w && h) {
                clock.current += Math.min(64, now - last) / 1000;
                last = now;
                aim.x += (tx - aim.x) * .085;
                aim.y += (ty - aim.y) * .085;
                draw();
            }
            frame = requestAnimationFrame(tick);
        }
        function schedule() {
            cancelAnimationFrame(frame);
            if (!visible || document.hidden || paused) return;
            last = performance.now();
            frame = requestAnimationFrame(tick);
        }
        function track(event) {
            const bounds = host.getBoundingClientRect();
            tx = 2 * (event.clientX - bounds.left) / bounds.width - 1;
            ty = 2 * (event.clientY - bounds.top) / bounds.height - 1;
        }
        function reset() { tx = ty = 0; }
        const resize = new ResizeObserver(([entry]) => {
            ({ width: w, height: h } = entry.contentRect);
            const ratio = Math.min(2, window.devicePixelRatio);
            element.width = w * ratio;
            element.height = h * ratio;
            ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
            draw();
        });
        const observer = new IntersectionObserver(([entry]) => {
            visible = entry.isIntersecting;
            schedule();
        });
        resize.observe(element);
        observer.observe(element);
        document.addEventListener('visibilitychange', schedule);
        host.addEventListener('pointermove', track);
        host.addEventListener('pointerleave', reset);
        return () => {
            cancelAnimationFrame(frame);
            observer.disconnect();
            resize.disconnect();
            document.removeEventListener('visibilitychange', schedule);
            host.removeEventListener('pointermove', track);
            host.removeEventListener('pointerleave', reset);
        };
    }, [paused]);

    return <canvas ref={canvas} className="orbit" aria-hidden="true" />;
}
