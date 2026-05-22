/* ════════════════════════════════════════
   SOFTCREST — Cinematic JS
   ════════════════════════════════════════ */

const lerp = (a, b, t) => a + (b - a) * t;
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const prefersReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ════════════════════
   1. INTRO SCREEN
   ════════════════════ */
function initIntro() {
    const intro = document.getElementById('intro');
    if (!intro) return;
    document.body.style.overflow = 'hidden';

    setTimeout(() => {
        intro.classList.add('intro--out');
        document.body.style.overflow = '';

        // Kick off hero sequence after intro fades
        setTimeout(() => {
            intro.remove();
            revealHero();
        }, 950);
    }, 1550);
}

/* ════════════════════
   2. HERO ENTRANCE
   ════════════════════ */
function revealHero() {
    const badge    = document.getElementById('heroBadge');
    const words    = document.querySelectorAll('.tword');
    const subtitle = document.getElementById('heroSubtitle');
    const actions  = document.getElementById('heroActions');
    const scroll   = document.getElementById('heroScroll');
    const stats    = document.getElementById('heroStats');

    // Badge
    setTimeout(() => badge?.classList.add('in'), 0);

    // Title: words staggered
    words.forEach((w, i) => {
        setTimeout(() => w.classList.add('in'), 180 + i * 130);
    });

    // Subtitle, actions, scroll, stats
    setTimeout(() => subtitle?.classList.add('in'), 700);
    setTimeout(() => actions?.classList.add('in'),  900);
    setTimeout(() => stats?.classList.add('in'),   1050);
    setTimeout(() => scroll?.classList.add('in'),  1200);
}

/* ════════════════════
   3. PARTICLE CANVAS
   ════════════════════ */
(function initCanvas() {
    const canvas = document.getElementById('heroCanvas');
    if (!canvas || prefersReducedMotion()) return;
    const ctx = canvas.getContext('2d');

    const C_CYAN   = [0, 212, 255];
    const C_PURPLE = [124, 58, 237];
    const CONNECT  = 128;
    const REPEL_D  = 110;
    const REPEL_F  = 1.4;

    let W, H, particles;
    const mouse = { x: -9999, y: -9999 };

    window.addEventListener('mousemove', e => {
        const r = canvas.getBoundingClientRect();
        mouse.x = e.clientX - r.left;
        mouse.y = e.clientY - r.top;
    }, { passive: true });

    function resize() {
        W = canvas.width  = canvas.offsetWidth;
        H = canvas.height = canvas.offsetHeight;
    }

    class Particle {
        constructor() { this.init(true); }
        init(randomY) {
            this.x  = Math.random() * W;
            this.y  = randomY ? Math.random() * H : (Math.random() > 0.5 ? -8 : H + 8);
            this.vx = (Math.random() - 0.5) * 0.32;
            this.vy = (Math.random() - 0.5) * 0.32;
            this.r  = Math.random() * 1.3 + 0.4;
            this.a  = Math.random() * 0.45 + 0.15;
            const t = Math.random();
            this.col = C_CYAN.map((c, i) => Math.round(c + (C_PURPLE[i] - c) * t));
        }
        update() {
            // Mouse repulsion
            const dx = this.x - mouse.x;
            const dy = this.y - mouse.y;
            const d  = Math.sqrt(dx * dx + dy * dy);
            if (d < REPEL_D && d > 0) {
                const f = (1 - d / REPEL_D) * REPEL_F;
                this.vx += (dx / d) * f * 0.06;
                this.vy += (dy / d) * f * 0.06;
            }
            // Speed cap + drag
            const spd = Math.sqrt(this.vx * this.vx + this.vy * this.vy);
            if (spd > 1.5) { this.vx *= 1.5 / spd; this.vy *= 1.5 / spd; }
            this.vx *= 0.99;
            this.vy *= 0.99;
            this.x += this.vx;
            this.y += this.vy;
            if (this.x < -12 || this.x > W + 12 || this.y < -12 || this.y > H + 12) this.init(false);
        }
        draw() {
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.r, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(${this.col},${this.a})`;
            ctx.fill();
        }
    }

    function build() {
        const n = clamp(Math.floor((W * H) / 13000), 30, 100);
        particles = Array.from({ length: n }, () => new Particle());
    }

    function connect() {
        for (let i = 0; i < particles.length; i++) {
            for (let j = i + 1; j < particles.length; j++) {
                const dx = particles[i].x - particles[j].x;
                const dy = particles[i].y - particles[j].y;
                const d2 = dx * dx + dy * dy;
                if (d2 >= CONNECT * CONNECT) continue;
                const a = (1 - Math.sqrt(d2) / CONNECT) * 0.13;
                ctx.beginPath();
                ctx.moveTo(particles[i].x, particles[i].y);
                ctx.lineTo(particles[j].x, particles[j].y);
                ctx.strokeStyle = `rgba(0,212,255,${a})`;
                ctx.lineWidth = 0.55;
                ctx.stroke();
            }
        }
    }

    let active = true;
    function tick() {
        if (!active) return;
        ctx.clearRect(0, 0, W, H);
        particles.forEach(p => { p.update(); p.draw(); });
        connect();
        requestAnimationFrame(tick);
    }

    const visObs = new IntersectionObserver(([entry]) => {
        const wasActive = active;
        active = entry.isIntersecting;
        if (!wasActive && active) requestAnimationFrame(tick);
    }, { threshold: 0 });
    visObs.observe(canvas);

    const ro = new ResizeObserver(() => { resize(); build(); });
    ro.observe(canvas.parentElement);
    resize();
    build();
    tick();
})();

/* ════════════════════
   4. CURSOR GLOW
   ════════════════════ */
(function initCursor() {
    const el = document.getElementById('cursorGlow');
    if (!el || window.matchMedia('(pointer:coarse)').matches || prefersReducedMotion()) {
        el?.remove();
        return;
    }
    let tx = -9999, ty = -9999;
    let cx = -9999, cy = -9999;
    window.addEventListener('mousemove', e => { tx = e.clientX; ty = e.clientY; }, { passive: true });
    (function frame() {
        cx = lerp(cx, tx, 0.085);
        cy = lerp(cy, ty, 0.085);
        el.style.left = cx + 'px';
        el.style.top  = cy + 'px';
        requestAnimationFrame(frame);
    })();
})();

/* ════════════════════
   5. HERO PARALLAX
   ════════════════════ */
(function initParallax() {
    const content = document.querySelector('.hero__content');
    if (!content || window.matchMedia('(pointer:coarse)').matches || prefersReducedMotion()) return;

    let tx = 0, ty = 0, cx = 0, cy = 0;
    const STRENGTH = 18;

    window.addEventListener('mousemove', e => {
        const hw = window.innerWidth  / 2;
        const hh = window.innerHeight / 2;
        tx = ((e.clientX - hw) / hw) * STRENGTH;
        ty = ((e.clientY - hh) / hh) * STRENGTH;
    }, { passive: true });

    (function frame() {
        cx = lerp(cx, tx, 0.06);
        cy = lerp(cy, ty, 0.06);
        content.style.transform = `translate(${cx * 0.4}px, ${cy * 0.3}px)`;
        requestAnimationFrame(frame);
    })();
})();

/* ════════════════════
   6. SCROLL PROGRESS
   ════════════════════ */
(function initProgress() {
    const bar = document.getElementById('progressBar');
    if (!bar) return;
    window.addEventListener('scroll', () => {
        const pct = window.scrollY / (document.body.scrollHeight - window.innerHeight) * 100;
        bar.style.width = pct + '%';
    }, { passive: true });
})();

/* ════════════════════
   7. NAV
   ════════════════════ */
(function initNav() {
    const nav    = document.getElementById('nav');
    const toggle = document.getElementById('navToggle');
    const links  = document.getElementById('navLinks');

    window.addEventListener('scroll', () => {
        nav.classList.toggle('scrolled', window.scrollY > 40);
    }, { passive: true });

    toggle?.addEventListener('click', () => {
        links.classList.toggle('open');
    });

    links?.querySelectorAll('a').forEach(a => {
        a.addEventListener('click', () => links.classList.remove('open'));
    });

    document.addEventListener('click', e => {
        if (links?.classList.contains('open') && !nav.contains(e.target)) {
            links.classList.remove('open');
        }
    });
})();

/* ════════════════════
   8. ACTIVE NAV LINK
   ════════════════════ */
(function initActiveLinks() {
    const sections = document.querySelectorAll('section[id]');
    const navLinks = document.querySelectorAll('.nav__link');

    const io = new IntersectionObserver(entries => {
        entries.forEach(e => {
            if (!e.isIntersecting) return;
            navLinks.forEach(a => {
                a.classList.toggle('active', a.getAttribute('href') === '#' + e.target.id);
            });
        });
    }, { rootMargin: '-40% 0px -55% 0px' });

    sections.forEach(s => io.observe(s));
})();

/* ════════════════════
   9. SCROLL REVEAL (with stagger for grids)
   ════════════════════ */
(function initReveal() {
    // Add stagger delays to grid items
    document.querySelectorAll('.services__grid .service-card').forEach((el, i) => {
        el.dataset.delay = (i % 3) * 100;
    });
    document.querySelectorAll('.process__step').forEach((el, i) => {
        el.dataset.delay = i * 110;
    });

    const io = new IntersectionObserver(entries => {
        entries.forEach(entry => {
            if (!entry.isIntersecting) return;
            const delay = parseInt(entry.target.dataset.delay || 0);
            setTimeout(() => entry.target.classList.add('revealed'), delay);
            io.unobserve(entry.target);
        });
    }, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });

    document.querySelectorAll('[data-reveal]').forEach(el => io.observe(el));
})();

/* ════════════════════
   10. COUNTER SCRAMBLE
   ════════════════════ */
(function initCounters() {
    function easeOutQuart(t) { return 1 - Math.pow(1 - t, 4); }

    function scramble(el) {
        const target   = parseInt(el.dataset.count);
        const duration = 1800;
        const start    = performance.now();

        function step(now) {
            const p     = clamp((now - start) / duration, 0, 1);
            const eased = easeOutQuart(p);

            if (p < 0.65) {
                el.textContent = Math.floor(Math.random() * (target * 0.8 + 1));
            } else {
                el.textContent = Math.round(eased * target);
            }

            if (p < 1) requestAnimationFrame(step);
            else el.textContent = target;
        }
        requestAnimationFrame(step);
    }

    const container = document.querySelector('.about__stats');
    if (!container) return;

    const io = new IntersectionObserver(entries => {
        if (!entries[0].isIntersecting) return;
        container.querySelectorAll('[data-count]').forEach(scramble);
        io.disconnect();
    }, { threshold: 0.6 });

    io.observe(container);
})();

/* ════════════════════
   11. 3D CARD TILT
   ════════════════════ */
(function initTilt() {
    if (window.matchMedia('(pointer:coarse)').matches || prefersReducedMotion()) return;

    document.querySelectorAll('.service-card').forEach(card => {
        let tx = 0, ty = 0, cx = 0, cy = 0;
        let raf;

        function frame() {
            cx = lerp(cx, tx, 0.1);
            cy = lerp(cy, ty, 0.1);
            card.style.transform = `perspective(700px) rotateX(${cy}deg) rotateY(${cx}deg) translateZ(4px)`;
            raf = requestAnimationFrame(frame);
        }

        card.addEventListener('mouseenter', () => { raf = requestAnimationFrame(frame); });

        card.addEventListener('mousemove', e => {
            const r  = card.getBoundingClientRect();
            const xn = (e.clientX - r.left) / r.width  - 0.5; // -0.5 … 0.5
            const yn = (e.clientY - r.top)  / r.height - 0.5;
            tx =  xn * 10;
            ty = -yn * 10;
        });

        card.addEventListener('mouseleave', () => {
            tx = 0; ty = 0;
            setTimeout(() => {
                cancelAnimationFrame(raf);
                card.style.transform = '';
            }, 500);
        });
    });
})();

/* ════════════════════
   12. MAGNETIC BUTTONS
   ════════════════════ */
(function initMagnetic() {
    if (window.matchMedia('(pointer:coarse)').matches || prefersReducedMotion()) return;

    document.querySelectorAll('.btn--primary, .btn--outline').forEach(btn => {
        btn.addEventListener('mousemove', e => {
            const r   = btn.getBoundingClientRect();
            const cx  = r.left + r.width  / 2;
            const cy  = r.top  + r.height / 2;
            const dx  = (e.clientX - cx) * 0.22;
            const dy  = (e.clientY - cy) * 0.22;
            btn.style.transform = `translate(${dx}px, ${dy}px)`;
        });
        btn.addEventListener('mouseleave', () => {
            btn.style.transform = '';
        });
    });
})();

/* ════════════════════
   13. CONTACT FORM
   ════════════════════ */
(function initForm() {
    const form = document.getElementById('contactForm');
    const btn  = document.getElementById('submitBtn');
    if (!form || !btn) return;

    form.addEventListener('submit', e => {
        e.preventDefault();
        btn.disabled = true;

        const original = btn.innerHTML;
        btn.innerHTML  = '<span>Sending…</span>';
        btn.style.opacity = '0.7';

        setTimeout(() => {
            btn.innerHTML = `
                <span>Message Sent</span>
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                    <path d="M3 8l4 4 6-7" stroke="currentColor" stroke-width="2"
                          stroke-linecap="round" stroke-linejoin="round"/>
                </svg>`;
            btn.style.opacity     = '1';
            btn.style.background  = 'linear-gradient(135deg,#00d4ff,#7c3aed)';
            form.reset();

            setTimeout(() => {
                btn.innerHTML        = original;
                btn.style.background = '';
                btn.disabled         = false;
            }, 3500);
        }, 1100);
    });
})();

/* ── Boot ── */
initIntro();
