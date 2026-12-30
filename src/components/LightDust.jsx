import React, { useEffect, useRef } from 'react';
import { useInView } from 'framer-motion';

// Soft, defocused discs and much smaller in-focus flecks share the two studio lights.
function sprite(warm, blurred) {
    const image = document.createElement('canvas');
    image.width = image.height = 64;
    const ctx = image.getContext('2d');
    const color = warm ? '255,195,113' : '148,232,255';
    const gradient = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    gradient.addColorStop(0, blurred ? `rgba(${color},.28)` : '#fff');
    gradient.addColorStop(.12, blurred ? `rgba(${color},.27)` : `rgba(${color},.92)`);
    gradient.addColorStop(.42, `rgba(${color},${blurred ? .21 : .13})`);
    gradient.addColorStop(.68, `rgba(${color},${blurred ? .15 : .04})`);
    gradient.addColorStop(1, `rgba(${color},0)`);
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 64, 64);
    return image;
}

export default function LightDust({ paused }) {
    const ref = useRef(null);
    const visible = useInView(ref);
    const elapsed = useRef(0);
    useEffect(() => {
        if (!visible) return;
        const canvas = ref.current;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;
        const lights = [sprite(false, false), sprite(true, false), sprite(false, true), sprite(true, true)];
        // Repeatable positions keep the light field continuous across slide changes.
        let seed = 71;
        const random = () => (seed = seed * 16807 % 2147483647) / 2147483647;
        const dust = Array.from({ length: 360 }, (_, i) => {
            const warm = i % 2;
            const blurred = random() < .12;
            const x = (warm ? .81 : .2) + (random() + random() - 1) * .36;
            return {
                x, y: random(), speed: .009 + random() * .022, phase: random() * 6.28,
                rate: 1.2 + random() * 2.4, size: blurred ? 11 + random() * 21 : 3 + random() ** 3 * 12,
                image: lights[warm + (blurred ? 2 : 0)],
            };
        });

        function draw(t) {
            const { width, height } = canvas;
            const scale = Math.max(width / 950, .56);
            ctx.clearRect(0, 0, width, height);
            ctx.globalCompositeOperation = 'lighter';
            for (const p of dust) {
                const y = 1 - (p.y + t * p.speed) % 1;
                const x = p.x + .024 * Math.sin(t * .5 + p.phase);
                const falloff = Math.max(0, 1 - ((y - .42) / .49) ** 2) * Math.min(1, y * 9);
                if (!falloff) continue;
                const glint = (.5 + .5 * Math.cos(t * p.rate + p.phase)) ** 8;
                const size = p.size * scale * (1 + glint * .4);
                ctx.globalAlpha = falloff * (.26 + .74 * glint);
                ctx.drawImage(p.image, x * width - size / 2, y * height - size / 2, size, size);
            }
        }

        const resize = new ResizeObserver(() => {
            const ratio = Math.min(2, window.devicePixelRatio, 1800 / canvas.clientWidth);
            canvas.width = Math.round(canvas.clientWidth * ratio);
            canvas.height = Math.round(canvas.clientHeight * ratio);
            draw(elapsed.current);
        });
        resize.observe(canvas);
        let frame, last = performance.now();
        function tick(now) {
            if (now - last >= 1000 / 30) {
                elapsed.current += Math.min(100, now - last) / 1000;
                last = now;
                draw(elapsed.current);
            }
            frame = requestAnimationFrame(tick);
        }
        if (!paused) frame = requestAnimationFrame(tick);
        return () => {
            resize.disconnect();
            cancelAnimationFrame(frame);
        };
    }, [visible, paused]);

    return <canvas ref={ref} className="light-dust" aria-hidden="true" />;
}
