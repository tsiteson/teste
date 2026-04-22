/* ============================================================
   BELEZA FEMININA — app.js
   GSAP + ScrollTrigger + Lenis scroll suave
   ============================================================ */

(function () {
  'use strict';

  // ── Constantes de scroll ──────────────────────────────────
  const TOTAL_SCROLL_VH = 900;

  // ─── Loader ───────────────────────────────────────────────
  const loader    = document.getElementById('loader');
  const loaderBar = document.getElementById('loader-bar');

  function simulateLoad(onComplete) {
    let progress = 0;
    const interval = setInterval(() => {
      progress += Math.random() * 18 + 4;
      if (progress >= 100) {
        progress = 100;
        clearInterval(interval);
        loaderBar.style.width = '100%';
        setTimeout(onComplete, 500);
      } else {
        loaderBar.style.width = progress + '%';
      }
    }, 80);
  }

  function hideLoader() {
    loader.classList.add('hidden');
  }

  // ─── Lenis smooth scroll ───────────────────────────────────
  let lenis;

  function initLenis() {
    lenis = new Lenis({
      duration: 1.6,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smooth: true,
    });

    // Sync com GSAP ScrollTrigger
    lenis.on('scroll', ScrollTrigger.update);

    gsap.ticker.add((time) => {
      lenis.raf(time * 1000);
    });

    gsap.ticker.lagSmoothing(0);
  }

  // ─── Header scroll state ───────────────────────────────────
  function initHeader() {
    const header = document.getElementById('main-header');
    window.addEventListener('scroll', () => {
      if (window.scrollY > 60) {
        header.classList.add('scrolled');
      } else {
        header.classList.remove('scrolled');
      }
    }, { passive: true });
  }

  // ─── Dark overlay ─────────────────────────────────────────
  const darkOverlay = document.getElementById('dark-overlay');

  function showOverlay(opacity) {
    darkOverlay.style.opacity = opacity;
  }
  function hideOverlay() {
    darkOverlay.style.opacity = 0;
  }

  // ─── Scroll sections helper ───────────────────────────────
  // Maps data-enter / data-leave (0–1 fractions of scroll-container height)
  // to actual scroll positions

  function getScrollHeight() {
    const sc = document.getElementById('scroll-container');
    return sc.getBoundingClientRect().height - window.innerHeight;
  }

  // Animation presets (GSAP from → to)
  const ANIMATIONS = {
    'fade-up': {
      from: { y: 60, opacity: 0 },
      to:   { y: 0,  opacity: 1, duration: 1.1, ease: 'power3.out' },
    },
    'slide-left': {
      from: { x: -80, opacity: 0 },
      to:   { x: 0,   opacity: 1, duration: 1.1, ease: 'power3.out' },
    },
    'slide-right': {
      from: { x: 80, opacity: 0 },
      to:   { x: 0,  opacity: 1, duration: 1.1, ease: 'power3.out' },
    },
    'scale-up': {
      from: { scale: 0.88, opacity: 0 },
      to:   { scale: 1,    opacity: 1, duration: 1.2, ease: 'power3.out' },
    },
    'rotate-in': {
      from: { y: 50, rotation: 4, opacity: 0 },
      to:   { y: 0,  rotation: 0, opacity: 1, duration: 1.1, ease: 'power3.out' },
    },
    'stagger-up': {
      from: { y: 70, opacity: 0 },
      to:   { y: 0,  opacity: 1, duration: 1.0, ease: 'power3.out', stagger: 0.15 },
      children: true,
    },
    'clip-reveal': {
      from: { clipPath: 'inset(0 100% 0 0)', opacity: 0 },
      to:   { clipPath: 'inset(0 0% 0 0)',   opacity: 1, duration: 1.3, ease: 'power3.out' },
    },
  };

  // ─── Marquee ──────────────────────────────────────────────
  function initMarquees() {
    // Marquee 1 – slides left with scroll
    const wrap1  = document.getElementById('marquee-1');
    const track1 = document.getElementById('marquee-track-1');

    if (wrap1 && track1) {
      const scrollContainer = document.getElementById('scroll-container');
      const totalH = scrollContainer.offsetHeight;

      ScrollTrigger.create({
        trigger: scrollContainer,
        start: 'top top',
        end: `+=${totalH * 0.36}`,
        scrub: 2,
        onUpdate: (self) => {
          const x = self.progress * -80;
          gsap.set(track1, { x: `${x}vw` });
          gsap.set(wrap1, { opacity: Math.min(self.progress * 5, 1) * Math.max(1 - (self.progress - 0.8) * 5, 0) });
        },
      });
    }

    // Marquee 2 – slides right with scroll  
    const wrap2  = document.getElementById('marquee-2');
    const track2 = document.getElementById('marquee-track-2');

    if (wrap2 && track2) {
      const scrollContainer = document.getElementById('scroll-container');
      const totalH = scrollContainer.offsetHeight;

      ScrollTrigger.create({
        trigger: scrollContainer,
        start: `+=${totalH * 0.36}`,
        end: `+=${totalH * 0.72}`,
        scrub: 2,
        onUpdate: (self) => {
          const x = self.progress * 80;
          gsap.set(track2, { x: `${x}vw` });
          gsap.set(wrap2, { opacity: Math.min(self.progress * 5, 1) * Math.max(1 - (self.progress - 0.8) * 5, 0) });
        },
      });
    }
  }

  // ─── Scroll sections (fixed, scroll-driven) ───────────────
  function initScrollSections() {
    const sections = document.querySelectorAll('.scroll-section');
    const scrollContainer = document.getElementById('scroll-container');
    const totalH = scrollContainer.offsetHeight;

    sections.forEach((section) => {
      const enterFrac = parseFloat(section.dataset.enter || 0);
      const leaveFrac = parseFloat(section.dataset.leave || 1);
      const animType  = section.dataset.animation || 'fade-up';
      const persist   = section.dataset.persist === 'true';
      const anim      = ANIMATIONS[animType] || ANIMATIONS['fade-up'];

      // Stats section: also manage overlay
      const isStats = section.id === 'section-stats';

      let hasAnimated = false;

      ScrollTrigger.create({
        trigger: scrollContainer,
        start:   `top+=${totalH * enterFrac} top`,
        end:     persist ? `+=${totalH * leaveFrac}` : `top+=${totalH * leaveFrac} top`,
        onEnter: () => {
          if (!hasAnimated) {
            hasAnimated = true;
            if (anim.children) {
              const kids = section.querySelectorAll('h2, p, .section-label, .diff-item, .service-item, .cta-buttons, .stat-item');
              gsap.fromTo(kids, anim.from, { ...anim.to, delay: 0.1 });
            } else {
              gsap.fromTo(section, anim.from, anim.to);
            }
          } else {
            gsap.to(section, { opacity: 1, duration: 0.6 });
          }
          section.classList.add('active');
          if (isStats) showOverlay(0.91);
        },
        onLeave: () => {
          if (!persist) {
            gsap.to(section, { opacity: 0, duration: 0.5 });
            section.classList.remove('active');
          }
          if (isStats) hideOverlay();
        },
        onEnterBack: () => {
          gsap.to(section, { opacity: 1, duration: 0.6 });
          section.classList.add('active');
          if (isStats) showOverlay(0.91);
        },
        onLeaveBack: () => {
          gsap.to(section, { opacity: 0, duration: 0.5 });
          section.classList.remove('active');
          if (isStats) hideOverlay();
        },
      });
    });
  }

  // ─── Animated counters ────────────────────────────────────
  function initCounters() {
    const counters = document.querySelectorAll('.stat-number');
    counters.forEach((el) => {
      const target = parseFloat(el.dataset.target);
      let obj = { val: 0 };
      ScrollTrigger.create({
        trigger: el,
        start: 'top 80%',
        once: true,
        onEnter: () => {
          gsap.to(obj, {
            val: target,
            duration: 2.2,
            ease: 'power2.out',
            onUpdate: () => {
              el.textContent = Number.isInteger(target)
                ? Math.round(obj.val).toLocaleString('pt-BR')
                : obj.val.toFixed(1);
            },
          });
        },
      });
    });
  }

  // ─── Canvas background (decorative gradient animation) ────
  // Since we have no video frames, we animate a soft gradient canvas
  function initCanvas() {
    const canvas = document.getElementById('main-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const dpr = window.devicePixelRatio || 1;

    function resize() {
      canvas.width  = window.innerWidth  * dpr;
      canvas.height = window.innerHeight * dpr;
      ctx.scale(dpr, dpr);
    }
    resize();
    window.addEventListener('resize', resize);

    // Animate soft pastel gradient on canvas
    let progress = 0; // 0 → 1 as user scrolls

    const scrollContainer = document.getElementById('scroll-container');
    const totalH = scrollContainer.offsetHeight;

    ScrollTrigger.create({
      trigger: scrollContainer,
      start: 'top top',
      end: `+=${totalH}`,
      scrub: 1,
      onUpdate: (self) => {
        progress = self.progress;
      },
    });

    // Color stops that shift with scroll
    const colors = [
      { r: 245, g: 225, b: 220 }, // blush
      { r: 230, g: 180, b: 185 }, // rose
      { r: 200, g: 160, b: 170 }, // mauve
      { r: 245, g: 240, b: 230 }, // beige
    ];

    function lerpColor(a, b, t) {
      return {
        r: Math.round(a.r + (b.r - a.r) * t),
        g: Math.round(a.g + (b.g - a.g) * t),
        b: Math.round(a.b + (b.b - a.b) * t),
      };
    }

    function getColor(p) {
      const idx = Math.floor(p * (colors.length - 1));
      const frac = (p * (colors.length - 1)) - idx;
      const a = colors[Math.min(idx, colors.length - 1)];
      const b = colors[Math.min(idx + 1, colors.length - 1)];
      return lerpColor(a, b, frac);
    }

    let time = 0;

    function draw() {
      const W = window.innerWidth;
      const H = window.innerHeight;
      ctx.clearRect(0, 0, W, H);

      const c1 = getColor(progress);
      const c2 = getColor((progress + 0.3) % 1);

      // Animated radial gradient
      const cx = W * (0.5 + 0.2 * Math.sin(time * 0.4));
      const cy = H * (0.5 + 0.15 * Math.cos(time * 0.3));
      const radius = Math.max(W, H) * (0.8 + 0.15 * Math.sin(time * 0.25));

      const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, radius);
      grad.addColorStop(0, `rgba(${c1.r},${c1.g},${c1.b},0.55)`);
      grad.addColorStop(0.5, `rgba(${c2.r},${c2.g},${c2.b},0.30)`);
      grad.addColorStop(1, 'rgba(245,240,234,0)');

      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, W, H);

      // Floating orbs
      const orbs = [
        { x: 0.15 + 0.08 * Math.sin(time * 0.5), y: 0.25 + 0.06 * Math.cos(time * 0.4), r: 0.18, a: 0.12 },
        { x: 0.78 + 0.06 * Math.cos(time * 0.35), y: 0.60 + 0.08 * Math.sin(time * 0.5), r: 0.22, a: 0.10 },
        { x: 0.55 + 0.05 * Math.sin(time * 0.6), y: 0.18 + 0.05 * Math.cos(time * 0.45), r: 0.14, a: 0.09 },
      ];

      orbs.forEach((orb) => {
        const ox = orb.x * W;
        const oy = orb.y * H;
        const or = orb.r * Math.min(W, H);
        const og = ctx.createRadialGradient(ox, oy, 0, ox, oy, or);
        og.addColorStop(0, `rgba(${c1.r},${c1.g},${c1.b},${orb.a})`);
        og.addColorStop(1, 'rgba(245,240,234,0)');
        ctx.fillStyle = og;
        ctx.beginPath();
        ctx.arc(ox, oy, or, 0, Math.PI * 2);
        ctx.fill();
      });

      time += 0.008;
    }

    gsap.ticker.add(draw);
  }

  // ─── Reveal animations for detail sections below scroll ───
  function initDetailSections() {
    // Service detail sections
    document.querySelectorAll('.service-detail-image').forEach((el, i) => {
      gsap.fromTo(el,
        { x: i % 2 === 0 ? -60 : 60, opacity: 0 },
        {
          x: 0, opacity: 1, duration: 1.1, ease: 'power3.out',
          scrollTrigger: { trigger: el, start: 'top 80%', once: true },
        }
      );
    });

    document.querySelectorAll('.service-detail-text').forEach((el, i) => {
      const children = el.querySelectorAll('.section-label, h2, .detail-desc, .price-row, .btn-primary');
      gsap.fromTo(children,
        { y: 40, opacity: 0 },
        {
          y: 0, opacity: 1, duration: 0.9, ease: 'power3.out', stagger: 0.08,
          scrollTrigger: { trigger: el, start: 'top 75%', once: true },
        }
      );
    });

    // Salon section
    const salonText = document.querySelector('.salon-text');
    const salonImg  = document.querySelector('.salon-image');
    if (salonText) {
      gsap.fromTo(salonText,
        { x: -50, opacity: 0 },
        { x: 0, opacity: 1, duration: 1.1, ease: 'power3.out',
          scrollTrigger: { trigger: salonText, start: 'top 80%', once: true }
        }
      );
    }
    if (salonImg) {
      gsap.fromTo(salonImg,
        { x: 50, opacity: 0 },
        { x: 0, opacity: 1, duration: 1.1, ease: 'power3.out',
          scrollTrigger: { trigger: salonImg, start: 'top 80%', once: true }
        }
      );
    }

    // Contact cards
    const cards = document.querySelectorAll('.contact-card');
    gsap.fromTo(cards,
      { y: 50, opacity: 0 },
      {
        y: 0, opacity: 1, duration: 0.9, ease: 'power3.out', stagger: 0.12,
        scrollTrigger: { trigger: '.contact-grid', start: 'top 80%', once: true },
      }
    );

    // Hours block
    const hours = document.querySelector('.hours-block');
    if (hours) {
      gsap.fromTo(hours,
        { scale: 0.95, opacity: 0 },
        { scale: 1, opacity: 1, duration: 1.0, ease: 'power3.out',
          scrollTrigger: { trigger: hours, start: 'top 85%', once: true }
        }
      );
    }

    // Salon features
    const feats = document.querySelectorAll('.salon-feat');
    gsap.fromTo(feats,
      { y: 30, opacity: 0 },
      {
        y: 0, opacity: 1, duration: 0.8, ease: 'power3.out', stagger: 0.1,
        scrollTrigger: { trigger: '.salon-features', start: 'top 85%', once: true },
      }
    );

    // Contact title
    const cTitle = document.querySelector('.contact-title');
    if (cTitle) {
      gsap.fromTo(cTitle,
        { y: 60, opacity: 0, scale: 0.92 },
        { y: 0, opacity: 1, scale: 1, duration: 1.2, ease: 'power3.out',
          scrollTrigger: { trigger: cTitle, start: 'top 80%', once: true }
        }
      );
    }

    // Price rows hover effect (CSS)
    document.querySelectorAll('.price-row').forEach((row) => {
      row.addEventListener('mouseenter', () => {
        gsap.to(row, { x: 6, duration: 0.3, ease: 'power2.out' });
      });
      row.addEventListener('mouseleave', () => {
        gsap.to(row, { x: 0, duration: 0.3, ease: 'power2.out' });
      });
    });
  }

  // ─── Hero parallax ────────────────────────────────────────
  function initHeroParallax() {
    const heroImg = document.querySelector('.hero-img');
    if (!heroImg) return;
    gsap.to(heroImg, {
      yPercent: 20,
      ease: 'none',
      scrollTrigger: {
        trigger: '#hero',
        start: 'top top',
        end: 'bottom top',
        scrub: true,
      },
    });
  }

  // ─── Init all ─────────────────────────────────────────────
  function init() {
    gsap.registerPlugin(ScrollTrigger);
    initLenis();
    initHeader();
    initCanvas();
    initHeroParallax();
    initMarquees();
    initScrollSections();
    initCounters();
    initDetailSections();
  }

  simulateLoad(() => {
    hideLoader();
    init();
  });

})();
