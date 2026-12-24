window.LiquidAnimations = (() => {
  const state = { particles: null, effects: true };

  function initParticles() {
    const canvas = document.getElementById("particle-canvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let particles = [];

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = window.innerWidth * dpr;
      canvas.height = window.innerHeight * dpr;
      canvas.style.width = `${window.innerWidth}px`;
      canvas.style.height = `${window.innerHeight}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = reduceMotion ? 12 : Math.min(42, Math.floor(window.innerWidth / 12));
      particles = Array.from({ length: count }, () => ({
        x: Math.random() * window.innerWidth,
        y: Math.random() * window.innerHeight,
        r: Math.random() * 1.2 + .25,
        vy: -(Math.random() * .12 + .04),
        vx: (Math.random() - .5) * .05,
        alpha: Math.random() * .45 + .12
      }));
    }

    function draw() {
      if (!state.effects) return;
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      particles.forEach(p => {
        p.y += p.vy;
        p.x += p.vx;
        if (p.y < -4) { p.y = window.innerHeight + 4; p.x = Math.random() * window.innerWidth; }
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255, 224, 226, ${p.alpha})`;
        ctx.shadowColor = "rgba(236, 183, 193, .8)";
        ctx.shadowBlur = p.r * 6;
        ctx.fill();
        ctx.shadowBlur = 0;
      });
      if (!reduceMotion) requestAnimationFrame(draw);
    }

    resize();
    draw();
    window.addEventListener("resize", resize);
    state.particles = { resize, draw };
  }

  function initReveal() {
    const elements = document.querySelectorAll(".reveal");
    if (!("IntersectionObserver" in window)) {
      elements.forEach(el => el.classList.add("visible"));
      return;
    }
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: .12, rootMargin: "0px 0px -5% 0px" });
    elements.forEach(el => observer.observe(el));
  }

  function setEffects(enabled) {
    state.effects = enabled;
    document.body.classList.toggle("effects-off", !enabled);
    if (enabled && state.particles) {
      state.particles.resize();
      state.particles.draw();
    }
  }

  return { initParticles, initReveal, setEffects };
})();
