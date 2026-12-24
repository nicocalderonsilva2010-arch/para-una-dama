window.LiquidInteractions = (() => {
  const storageKey = "rocio-letter-progress";
  const panelStorageKey = "rocio-letter-panel";

  function scrollWindowToTop(instant = false) {
    if (!instant) {
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    const previousBehavior = document.documentElement.style.scrollBehavior;
    document.documentElement.style.scrollBehavior = "auto";
    window.scrollTo(0, 0);
    document.documentElement.style.scrollBehavior = previousBehavior;
  }

  function scrollToId(id) {
    const target = document.getElementById(id);
    if (!target) return;
    const panel = target.closest(".page-panel");
    if (panel && !panel.classList.contains("active")) {
      activatePanel(panel.dataset.panel, false);
      requestAnimationFrame(() => {
        if (panel.dataset.panel === "inicio") scrollWindowToTop(true);
        else target.scrollIntoView({ behavior: "smooth", block: "start" });
      });
      return;
    }
    if (panel && panel.dataset.panel === "inicio") {
      scrollWindowToTop(true);
      return;
    }
    target.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function activatePanel(panelName, scroll = true, persist = true) {
    const panels = document.querySelectorAll(".page-panel");
    let activePanel = null;
    panels.forEach(panel => {
      const active = panel.dataset.panel === panelName;
      panel.hidden = !active;
      panel.classList.toggle("active", active);
      if (active) activePanel = panel;
    });
    document.querySelectorAll("[data-panel-target]").forEach(button => {
      const active = button.dataset.panelTarget === panelName;
      button.classList.toggle("active", active);
      if (active) button.setAttribute("aria-current", "page");
      else button.removeAttribute("aria-current");
    });
    if (!activePanel) return;
    document.body.classList.toggle("intro-panel-active", panelName === "inicio");
    document.documentElement.classList.toggle("intro-panel-active", panelName === "inicio");
    if (panelName === "inicio") {
      const giftStage = document.getElementById("gift-stage");
      const openButton = document.getElementById("open-letter");
      if (giftStage) giftStage.classList.remove("opening");
      if (openButton) openButton.disabled = false;
    }
    const marker = document.getElementById("section-marker");
    const firstSection = activePanel.querySelector(".section[data-section]");
    if (marker) {
      marker.textContent = panelName === "inicio"
        ? "Inicio"
        : firstSection && firstSection.dataset.section || "Carta";
      marker.classList.add("visible");
    }
    if (persist) {
      localStorage.setItem(panelStorageKey, panelName);
      localStorage.setItem(storageKey, "0");
    }
    requestAnimationFrame(() => {
      window.dispatchEvent(new Event("resize"));
      if (scroll) scrollWindowToTop(panelName === "inicio");
    });
  }

  function setupPanelNavigation() {
    document.querySelectorAll("[data-panel-target]").forEach(button => {
      button.addEventListener("click", () => {
        activatePanel(button.dataset.panelTarget);
      });
    });
  }

  function setupWelcomeLoader() {
    const loader = document.getElementById("welcome-loader");
    if (!loader) return;
    window.setTimeout(() => {
      document.body.classList.remove("is-loading");
      loader.classList.add("is-leaving");
      window.setTimeout(() => loader.remove(), 400);
    }, 2800);
  }

  function setupIntro() {
    const openButton = document.getElementById("open-letter");
    const stage = document.getElementById("gift-stage");
    openButton.addEventListener("click", () => {
      stage.classList.remove("opening");
      window.requestAnimationFrame(() => stage.classList.add("opening"));
      openButton.disabled = true;
      setTimeout(() => {
        scrollToId("letter");
        document.querySelectorAll("[data-gift-locked]").forEach(control => {
          control.disabled = false;
          control.removeAttribute("aria-disabled");
          control.removeAttribute("data-gift-locked");
        });
        document.getElementById("panel-nav").classList.remove("is-locked");
        openButton.disabled = false;
      }, 900);
    });
  }

  function setupProgress() {
    function update() {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const progress = max > 0 ? Math.min(100, Math.max(0, (window.scrollY / max) * 100)) : 0;
      localStorage.setItem(storageKey, String(Math.round(progress)));
      const activePanel = document.querySelector(".page-panel.active");
      if (activePanel) localStorage.setItem(panelStorageKey, activePanel.dataset.panel);
    }
    window.addEventListener("scroll", update, { passive: true });
    if (document.body.classList.contains("is-loading")) {
      activatePanel("inicio", false, false);
      scrollWindowToTop(true);
      update();
      return;
    }
    const savedProgress = Number(localStorage.getItem(storageKey));
    let savedPanelName = localStorage.getItem(panelStorageKey);
    if (!savedPanelName && savedProgress > 0) savedPanelName = "carta";
    const savedPanel = Array.from(document.querySelectorAll(".page-panel"))
      .find(panel => panel.dataset.panel === savedPanelName);
    if (!savedPanel) {
      update();
      return;
    }

    activatePanel(savedPanelName, false, false);
    requestAnimationFrame(() => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const progress = Number.isFinite(savedProgress) ? Math.min(100, Math.max(0, savedProgress)) : 0;
      const previousBehavior = document.documentElement.style.scrollBehavior;
      document.documentElement.style.scrollBehavior = "auto";
      window.scrollTo(0, max * progress / 100);
      document.documentElement.style.scrollBehavior = previousBehavior;
      update();
    });
  }

  function setupCards() {
    document.querySelectorAll(".glass-card").forEach(card => {
      card.addEventListener("click", () => {
        card.classList.toggle("active");
        const description = card.querySelector(".card-description");
        const hint = card.querySelector(".card-hint");
        description.textContent = card.classList.contains("active") ? card.dataset.description : "";
        if (hint) hint.hidden = card.classList.contains("active");
        card.setAttribute("aria-expanded", String(card.classList.contains("active")));
      });
    });
  }

  function showToast(message) {
    const toast = document.getElementById("secret-toast");
    document.getElementById("secret-toast-text").textContent = message;
    toast.classList.add("show");
    clearTimeout(showToast.timer);
    showToast.timer = setTimeout(() => toast.classList.remove("show"), 5200);
  }

  function setupSecrets() {
    const star = document.querySelector(".secret-star");
    const flower = document.getElementById("flower-secret");
    star.addEventListener("click", () => {
      star.classList.add("found");
      star.textContent = "♥";
      star.style.color = "#edcfd1";
      showToast("Encontraste la estrella.");
    });
    flower.addEventListener("click", () => {
      flower.classList.toggle("active");
      showToast("Me acordé de ti.");
    });
  }

  function setupLetterGuide() {
    const letter = document.getElementById("letter");
    const guide = document.querySelector(".letter-guide");
    if (!letter || !guide) return;
    const buttons = Array.from(guide.querySelectorAll("[data-letter-target]"));
    const sections = buttons.map(button => document.getElementById(button.dataset.letterTarget)).filter(Boolean);
    const fill = document.getElementById("letter-progress-fill");
    const label = document.getElementById("letter-guide-label");
    const count = document.getElementById("letter-guide-count");
    let updateQueued = false;

    function update() {
      updateQueued = false;
      const bounds = letter.getBoundingClientRect();
      const scrollable = Math.max(1, letter.offsetHeight - window.innerHeight);
      const progress = Math.min(1, Math.max(0, -bounds.top / scrollable));
      fill.style.transform = `scaleX(${progress})`;
      const marker = window.innerHeight * .42;
      let currentIndex = 0;
      sections.forEach((section, index) => {
        if (section.getBoundingClientRect().top <= marker) currentIndex = index;
      });
      const current = sections[currentIndex];
      label.textContent = current?.dataset.section || "Unas palabras para ti";
      count.textContent = `${String(currentIndex + 1).padStart(2, "0")} / ${String(sections.length).padStart(2, "0")}`;
      buttons.forEach((button, index) => {
        if (index === currentIndex) button.setAttribute("aria-current", "location");
        else button.removeAttribute("aria-current");
      });
    }

    buttons.forEach(button => {
      button.addEventListener("click", () => {
        document.getElementById(button.dataset.letterTarget)?.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    });
    window.addEventListener("scroll", () => {
      if (updateQueued) return;
      updateQueued = true;
      window.requestAnimationFrame(update);
    }, { passive: true });
    window.addEventListener("resize", update);
    update();

    const reactionResponse = document.getElementById("letter-reaction-response");
    const responses = {
      "Me hizo sonreír": "Me alegra haberte sacado una sonrisa 💗",
      "Me llegó al corazón": "Gracias por leerme con tanto cariño 💗",
      "Quiero hablarlo contigo": "Cuando quieras, aquí estoy para escucharte 💗"
    };
    document.querySelectorAll("[data-reaction]").forEach(button => {
      button.setAttribute("aria-pressed", "false");
      button.addEventListener("click", () => {
        document.querySelectorAll("[data-reaction]").forEach(option => {
          const selected = option === button;
          option.classList.toggle("selected", selected);
          option.setAttribute("aria-pressed", String(selected));
        });
        reactionResponse.textContent = responses[button.dataset.reaction];
      });
    });
  }

  function setupSections() {
    const network = document.getElementById("light-network");
    if (!("IntersectionObserver" in window)) {
      network.classList.add("active");
      return;
    }
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add("active");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: .45 });
    observer.observe(network);
  }

  function setupFinal() {
    document.getElementById("finish-letter").addEventListener("click", () => {
      showToast("Espera al contador: aún falta tu último regalo 💝");
      scrollToId("final");
    });
    document.getElementById("read-again").addEventListener("click", () => scrollToId("letter"));
    document.getElementById("back-to-start").addEventListener("click", () => scrollToId("intro"));
  }

  function setupChristmasFireworks() {
    const overlay = document.getElementById("fireworks-overlay");
    const canvas = document.getElementById("fireworks-canvas");
    const context = canvas.getContext("2d");
    const repeatButton = document.getElementById("firework-repeat");
    const closeButton = document.getElementById("fireworks-close");
    const countdownDate = document.getElementById("christmas-countdown-date");
    const timeZone = "America/Bogota";
    const storagePrefix = "rocio-fireworks-";
    let repeatLeft = 3;
    let active = false;
    let frame = 0;
    let particles = [];
    let target = null;
    let blastTimer = null;
    let vibrationTimer = null;
    let vibrationStopTimer = null;
    const finalTextElements = Array.from(document.querySelectorAll(
      ".final-screen .eyebrow, .final-screen h2, .final-screen .final-secondary, .final-screen .final-wish, .final-screen .final-actions button"
    ));
    const originalFinalMarkup = new Map(finalTextElements.map(element => [element, element.innerHTML]));

    function scatterFinalLetters() {
      finalTextElements.forEach(element => {
        element.innerHTML = originalFinalMarkup.get(element);
        const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
        const textNodes = [];
        while (walker.nextNode()) textNodes.push(walker.currentNode);
        let order = 0;
        textNodes.forEach(node => {
          const fragment = document.createDocumentFragment();
          const segments = "Segmenter" in Intl
            ? Array.from(new Intl.Segmenter("es", { granularity: "grapheme" }).segment(node.nodeValue), part => part.segment)
            : Array.from(node.nodeValue);
          segments.forEach(character => {
            if (/^\s+$/.test(character)) {
              fragment.append(document.createTextNode(character));
              return;
            }
            const letter = document.createElement("span");
            letter.className = "firework-fall-letter";
            letter.textContent = character;
            letter.style.setProperty("--scatter-x", `${Math.round((Math.random() - .5) * 540)}px`);
            letter.style.setProperty("--scatter-rotate", `${Math.round((Math.random() - .5) * 110)}deg`);
            letter.style.animationDelay = `${Math.random() * .28 + order * .004}s`;
            order += 1;
            fragment.append(letter);
          });
          node.replaceWith(fragment);
        });
      });
      document.querySelector(".final-screen")?.classList.add("is-dispersing");
    }

    function restoreFinalLetters() {
      document.querySelector(".final-screen")?.classList.remove("is-dispersing");
      finalTextElements.forEach(element => { element.innerHTML = originalFinalMarkup.get(element); });
    }

    function stopVibration() {
      window.clearInterval(vibrationTimer);
      window.clearTimeout(vibrationStopTimer);
      vibrationTimer = null;
      vibrationStopTimer = null;
      if (navigator.vibrate) navigator.vibrate(0);
    }

    function startVibration() {
      stopVibration();
      if (!navigator.vibrate) return;
      navigator.vibrate([150, 60, 230]);
      vibrationTimer = window.setInterval(() => navigator.vibrate([130, 55, 190]), 1350);
      vibrationStopTimer = window.setTimeout(stopVibration, 16000);
    }

    function bogotaParts(date) {
      const values = new Intl.DateTimeFormat("en-US", {
        timeZone, year: "numeric", month: "numeric", day: "numeric"
      }).formatToParts(date);
      return Object.fromEntries(values.map(item => [item.type, Number(item.value)]));
    }

    function nextFirework() {
      const now = new Date();
      const year = bogotaParts(now).year;
      for (let candidateYear = year; candidateYear <= year + 1; candidateYear += 1) {
        for (const day of [24, 25]) {
          const date = new Date(Date.UTC(candidateYear, 11, day, 27)); // 10 p. m. en Bogotá (UTC−5)
          const key = `${storagePrefix}${candidateYear}-12-${day}`;
          if (date > now && localStorage.getItem(key) !== "done") return { date, key, day, year: candidateYear };
        }
      }
      return null;
    }

    function resizeCanvas() {
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(window.innerWidth * ratio);
      canvas.height = Math.round(window.innerHeight * ratio);
      canvas.style.width = `${window.innerWidth}px`;
      canvas.style.height = `${window.innerHeight}px`;
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
    }

    function makeLetters() {
      const layer = document.getElementById("firework-letters");
      layer.replaceChildren();
      const letters = "GRACIASPOREXISTIRMINIÑA";
      for (let index = 0; index < 54; index += 1) {
        const glyph = document.createElement("span");
        glyph.textContent = letters[index % letters.length];
        glyph.style.left = `${(index * 37 + Math.random() * 12) % 100}%`;
        glyph.style.animationDelay = `${Math.random() * 1.7}s`;
        glyph.style.animationDuration = `${3.2 + Math.random() * 2.2}s`;
        layer.append(glyph);
      }
    }

    function burst(x, y, color) {
      const amount = 140 + Math.floor(Math.random() * 90);
      for (let index = 0; index < amount; index += 1) {
        const angle = Math.PI * 2 * index / amount;
        const speed = 1.4 + Math.random() * 4.3;
        particles.push({ x, y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed,
          life: 1, decay: .009 + Math.random() * .009, size: 1.2 + Math.random() * 2.2, color });
      }
    }

    function animateFireworks(startedAt) {
      cancelAnimationFrame(frame);
      resizeCanvas();
      particles = [];
      const colors = ["#fff1f3", "#f5b6c5", "#e76b8a", "#ffcf9e", "#c7496b"];
      let nextBurstAt = startedAt;
      function draw(now) {
        context.clearRect(0, 0, window.innerWidth, window.innerHeight);
        if (now >= nextBurstAt && now - startedAt < 16000) {
          const burstCount = Math.random() < .28 ? 2 : 1;
          for (let index = 0; index < burstCount; index += 1) {
            burst(window.innerWidth * (.04 + Math.random() * .92), window.innerHeight * (.08 + Math.random() * .68), colors[Math.floor(Math.random() * colors.length)]);
          }
          nextBurstAt = now + 130 + Math.random() * 170;
        }
        particles = particles.filter(particle => particle.life > 0);
        particles.forEach(particle => {
          particle.x += particle.vx;
          particle.y += particle.vy;
          particle.vy += .035;
          particle.vx *= .992;
          particle.life -= particle.decay;
          context.globalAlpha = Math.max(0, particle.life);
          context.fillStyle = particle.color;
          context.shadowBlur = 14;
          context.shadowColor = particle.color;
          context.beginPath();
          context.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
          context.fill();
        });
        context.globalAlpha = 1;
        context.shadowBlur = 0;
        if (now - startedAt < 17000) frame = requestAnimationFrame(draw);
      }
      frame = requestAnimationFrame(draw);
    }

    function showRepeatButton() {
      repeatButton.hidden = false;
      repeatButton.disabled = repeatLeft <= 0;
      repeatButton.textContent = repeatLeft > 0 ? `Repetir fuegos (${repeatLeft})` : "Ya repetiste los fuegos 3 veces";
    }

    function celebrate(source = "prueba") {
      if (source === "repeat") {
        if (repeatLeft <= 0) return;
        repeatLeft -= 1;
      }
      activatePanel("final", false, false);
      active = true;
      showRepeatButton();
      overlay.classList.add("is-active");
      overlay.setAttribute("aria-hidden", "false");
      document.body.classList.add("fireworks-active");
      scatterFinalLetters();
      window.clearTimeout(blastTimer);
      overlay.classList.remove("is-blasting");
      blastTimer = window.setTimeout(() => {
        if (!active) return;
        overlay.classList.add("is-blasting");
        makeLetters();
        startVibration();
        animateFireworks(performance.now());
        window.requestAnimationFrame(() => closeButton.focus({ preventScroll: true }));
      }, 1350);
    }

    function closeCelebration() {
      active = false;
      overlay.classList.remove("is-active");
      overlay.setAttribute("aria-hidden", "true");
      document.body.classList.remove("fireworks-active");
      cancelAnimationFrame(frame);
      window.clearTimeout(blastTimer);
      stopVibration();
      restoreFinalLetters();
      context.clearRect(0, 0, window.innerWidth, window.innerHeight);
      repeatButton.focus({ preventScroll: true });
    }

    function updateCountdown() {
      if (!target) target = nextFirework();
      if (!target) return;
      const now = new Date();
      const remaining = target.date - now;
      if (remaining <= 0) {
        localStorage.setItem(target.key, "done");
        const eventLabel = `${target.day} de diciembre · 9:00 p. m. (hora de Honduras)`;
        countdownDate.textContent = eventLabel;
        celebrate("automatico");
        target = nextFirework();
        return;
      }
      const totalSeconds = Math.floor(remaining / 1000);
      document.getElementById("firework-days").textContent = String(Math.floor(totalSeconds / 86400)).padStart(2, "0");
      document.getElementById("firework-hours").textContent = String(Math.floor(totalSeconds / 3600) % 24).padStart(2, "0");
      document.getElementById("firework-minutes").textContent = String(Math.floor(totalSeconds / 60) % 60).padStart(2, "0");
      document.getElementById("firework-seconds").textContent = String(totalSeconds % 60).padStart(2, "0");
      countdownDate.textContent = `${target.day} de diciembre · 9:00 p. m. (hora de Honduras)`;
    }

    repeatButton.addEventListener("click", () => celebrate("repeat"));
    closeButton.addEventListener("click", closeCelebration);
    overlay.addEventListener("click", event => { if (event.target === overlay) closeCelebration(); });
    window.addEventListener("resize", () => { if (active) resizeCanvas(); });
    window.setInterval(updateCountdown, 1000);
    updateCountdown();

    const pressed = new Set();
    let chordUsed = false;
    window.addEventListener("keydown", event => {
      const element = event.target;
      if (element instanceof HTMLElement && (element.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(element.tagName))) return;
      pressed.add(event.key.toLowerCase());
      if (!chordUsed && pressed.has("r") && pressed.has("c")) {
        chordUsed = true;
        celebrate("prueba");
      }
    });
    window.addEventListener("keyup", event => {
      pressed.delete(event.key.toLowerCase());
      if (!pressed.has("r") && !pressed.has("c")) chordUsed = false;
    });
    window.addEventListener("blur", () => { pressed.clear(); chordUsed = false; });
  }

  function setupLetterMusic() {
    const audio = document.getElementById("letter-music");
    if (!audio) return;
    audio.volume = 0.4;
    audio.load();
    const openButton = document.getElementById("open-letter");
    const toggleButton = document.getElementById("letter-music-toggle");
    const musicStatus = document.getElementById("letter-music-status");
    const art = document.querySelector(".music-art");
    const bars = art ? Array.from(art.querySelectorAll("i")) : [];
    let animationFrame = 0;

    function animateBars() {
      if (animationFrame || !bars.length) return;
      const tick = () => {
        const beat = audio.currentTime * 7.2;
        bars.forEach((bar, index) => {
          const wobble = Math.abs(Math.sin(beat + index * .92)) * .82;
          bar.style.setProperty("--bar-level", String(audio.paused ? .14 : .2 + wobble));
        });
        animationFrame = window.requestAnimationFrame(tick);
      };
      tick();
    }

    function stopBars() {
      window.cancelAnimationFrame(animationFrame);
      animationFrame = 0;
      bars.forEach(bar => bar.style.setProperty("--bar-level", ".18"));
    }

    const start = event => {
      audio.play().then(() => {
        animateBars();
        art?.classList.add("is-playing");
        if (musicStatus) musicStatus.textContent = "Sonando";
      }).catch(() => {
        if (musicStatus) musicStatus.textContent = audio.error ? "No se pudo cargar musica/fondo-carta.mp3." : "Toca Reproducir música para empezar.";
      });
    };
    function updateMusicControl() {
      const playing = !audio.paused;
      art?.classList.toggle("is-playing", playing);
      if (toggleButton) {
        toggleButton.textContent = playing ? "Pausar música" : "Reproducir música";
        toggleButton.setAttribute("aria-pressed", String(playing));
      }
      if (musicStatus) musicStatus.textContent = playing ? "Sonando" : "Pausada";
    }
    audio.addEventListener("pause", updateMusicControl);
    audio.addEventListener("play", () => {
      updateMusicControl();
      animateBars();
    });
    audio.addEventListener("error", () => {
      if (musicStatus) musicStatus.textContent = "No se pudo cargar musica/fondo-carta.mp3.";
    });
    audio.addEventListener("pause", stopBars);
    toggleButton?.addEventListener("click", event => {
      if (audio.paused) start(event);
      else audio.pause();
    });
    start();
    document.addEventListener("pointerdown", event => {
      if (event.target instanceof Element && event.target.closest("#letter-music-toggle")) return;
      start(event);
    });
    document.addEventListener("keydown", start);
    openButton?.addEventListener("click", start, { capture: true });
  }

  function setupSpotifyPanel() {
    const playlist = document.getElementById("spotify-playlist");
    const emptyState = document.getElementById("spotify-empty");
    if (!playlist || !emptyState) return;
    const storageKey = "rocio-spotify-embeds";
    const starterTracksKey = "rocio-spotify-starter-tracks-v2";
    const starterTracks = [
      { title: "te quiero tanto", kind: "track", embedUrl: "https://open.spotify.com/embed/track/6pfKQaiWcelILwxkf6adUz?utm_source=generator" },
      { title: "Amor", kind: "track", embedUrl: "https://open.spotify.com/embed/track/3IejapVLfOvBLaXlB2I0fK?utm_source=generator" },
      { title: "San Lucas", kind: "track", embedUrl: "https://open.spotify.com/embed/track/3aZxnqYFM8UI2jLgUD3B2a?utm_source=generator" },
      { title: "Vilo", kind: "track", embedUrl: "https://open.spotify.com/embed/track/0ZDjv0WP5Qy7EIZwDyRRKg?utm_source=generator" }
    ];
    let entries = [];

    function saveEntries() {
      localStorage.setItem(storageKey, JSON.stringify(entries));
    }

    function renderEntries() {
      playlist.replaceChildren();
      emptyState.hidden = entries.length > 0;
      entries.forEach((entry, index) => {
        const card = document.createElement("article");
        card.className = "spotify-item";
        const header = document.createElement("div");
        header.className = "spotify-item-header";
        const name = document.createElement("span");
        name.textContent = entry.title;
        const remove = document.createElement("button");
        remove.className = "spotify-remove";
        remove.type = "button";
        remove.setAttribute("aria-label", `Quitar ${entry.title}`);
        remove.textContent = "×";
        remove.addEventListener("click", () => {
          entries.splice(index, 1);
          saveEntries();
          renderEntries();
        });
        const embed = document.createElement("iframe");
        embed.src = entry.embedUrl;
        embed.title = `Reproductor de Spotify: ${entry.title}`;
        embed.loading = "lazy";
        embed.allow = "autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture";
        embed.referrerPolicy = "strict-origin-when-cross-origin";
        embed.height = entry.kind === "track" ? "152" : "352";
        header.append(name, remove);
        card.append(header, embed);
        playlist.appendChild(card);
      });
    }

    try {
      const saved = JSON.parse(localStorage.getItem(storageKey) || "[]");
      if (Array.isArray(saved)) {
        entries = saved.filter(entry =>
          entry &&
          typeof entry.title === "string" &&
          typeof entry.kind === "string" &&
          ["track", "album", "playlist", "artist", "episode", "show"].includes(entry.kind) &&
          typeof entry.embedUrl === "string" &&
          entry.embedUrl.startsWith("https://open.spotify.com/embed/")
        );
      }
    } catch {
      showToast("No se pudieron cargar los enlaces guardados de Spotify.");
    }

    try {
      if (localStorage.getItem(starterTracksKey) !== "true") {
        starterTracks.forEach((track, index) => {
          const existing = entries.find(entry => entry.embedUrl === track.embedUrl);
          if (!existing) entries.push(track);
          else if (existing.title === `Canción ${index + 1}`) existing.title = track.title;
        });
        saveEntries();
        localStorage.setItem(starterTracksKey, "true");
      }
    } catch {
      showToast("No se pudieron guardar las canciones iniciales.");
    }

    renderEntries();
  }

  function setupCounter() {
    const days = document.getElementById("counter-days");
    const hours = document.getElementById("counter-hours");
    const minutes = document.getElementById("counter-minutes");
    if (!days || !hours || !minutes) return;
    const firstDay = new Date(2026, 4, 4, 0, 0, 0).getTime();
    function update() {
      const elapsed = Math.max(0, Date.now() - firstDay);
      const totalMinutes = Math.floor(elapsed / 60000);
      days.textContent = String(Math.floor(totalMinutes / 1440));
      hours.textContent = String(Math.floor((totalMinutes % 1440) / 60)).padStart(2, "0");
      minutes.textContent = String(totalMinutes % 60).padStart(2, "0");
    }
    update();
    window.setInterval(update, 60000);
  }

  function setupPhotoPicker() {
    const picker = document.getElementById("photo-picker");
    if (!picker) return;
    let objectUrls = [];
    picker.addEventListener("change", () => {
      const photos = Array.from(picker.files).filter(file => file.type.startsWith("image/"));
      if (photos.length !== 4) {
        showToast("Elige exactamente cuatro imágenes: primero dos mías y luego dos de mi niña.");
        picker.value = "";
        return;
      }
      objectUrls.forEach(url => URL.revokeObjectURL(url));
      objectUrls = photos.map(file => URL.createObjectURL(file));
      document.querySelectorAll(".photo-slot").forEach((slot, index) => {
        const image = slot.querySelector("img");
        image.src = objectUrls[index];
        image.hidden = false;
        slot.classList.add("has-photo");
      });
      showToast("Listo. Cambié las fotos.");
      picker.value = "";
    });
  }

  function setupPet() {
    const world = document.getElementById("pet-world");
    const pet = document.getElementById("pet-character");
    const petImage = document.getElementById("pet-character-image");
    const foodLayer = document.getElementById("pet-food-layer");
    const treatList = document.getElementById("pet-treats");
    const dayCount = document.getElementById("pet-day-count");
    const meter = document.getElementById("pet-meter-fill");
    const status = document.getElementById("pet-care-status");
    const speech = document.getElementById("pet-speech");
    const foodOptions = [
      { id: "alimento1", name: "Dona", x: 13, y: 72 },
      { id: "alimento2", name: "Galletita", x: 67, y: 73 },
      { id: "alimento3", name: "Malteada", x: 86, y: 47 }
    ];
    const skins = ["mascota", "skinmascota1", "skinmascota2"];
    const storageKey = "rocio-pet-care-v1";
    const walkLane = { minX: 8, maxX: 92, minY: 76, maxY: 80 };

    function constrainPetPosition(x, y) {
      return {
        x: Math.max(walkLane.minX, Math.min(walkLane.maxX, x)),
        y: Math.max(walkLane.minY, Math.min(walkLane.maxY, y))
      };
    }

    function localDateKey() {
      const now = new Date();
      return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
    }

    function defaultState() {
      return { date: localDateKey(), fed: [], skin: "mascota", position: { x: 48, y: 78 } };
    }

    function loadState() {
      const raw = localStorage.getItem(storageKey);
      if (!raw) return defaultState();
      try {
        const saved = JSON.parse(raw);
        const valid = saved &&
          Array.isArray(saved.fed) &&
          skins.includes(saved.skin) &&
          saved.position &&
          Number.isFinite(saved.position.x) &&
          Number.isFinite(saved.position.y);
        if (!valid) throw new Error("Invalid pet state");
        return {
          date: localDateKey(),
          fed: saved.date === localDateKey() ? saved.fed.filter(id => foodOptions.some(food => food.id === id)) : [],
          skin: saved.skin,
          position: {
            ...constrainPetPosition(saved.position.x, saved.position.y)
          }
        };
      } catch {
        showToast("No se pudo recuperar el progreso de Kuromi; empezamos de nuevo hoy.");
        return defaultState();
      }
    }

    let petState = loadState();
    let isDraggingPet = false;

    function saveState() {
      localStorage.setItem(storageKey, JSON.stringify(petState));
    }

    function updatePetPosition() {
      petState.position = constrainPetPosition(petState.position.x, petState.position.y);
      pet.style.left = `${petState.position.x}%`;
      pet.style.top = `${petState.position.y}%`;
    }

    function feedFood(foodId) {
      if (petState.fed.includes(foodId)) return;
      petState.fed.push(foodId);
      saveState();
      pet.classList.remove("pet-happy");
      requestAnimationFrame(() => pet.classList.add("pet-happy"));
      window.setTimeout(() => pet.classList.remove("pet-happy"), 620);
      speech.textContent = ["¡Qué rico!", "¡Gracias!", "¡Me gustó!"][petState.fed.length - 1];
      renderPet();
      if (petState.fed.length === foodOptions.length) {
        speech.textContent = "¡Gracias!";
        showToast("Kuromi ya comió todo.");
      }
    }

    function addFoodButton(food, parent, className) {
      const button = document.createElement("button");
      const image = document.createElement("img");
      button.type = "button";
      button.className = className;
      button.setAttribute("aria-label", `Darle ${food.name} a Kuromi`);
      image.src = `assets/pets/${food.id}.png`;
      image.alt = "";
      button.appendChild(image);
      if (className === "pet-treat") {
        const label = document.createElement("span");
        label.textContent = food.name;
        button.appendChild(label);
      }
      button.addEventListener("click", () => feedFood(food.id));
      if (className === "pet-food") {
        button.style.left = `${food.x}%`;
        button.style.top = `${food.y}%`;
        let dragging = false;
        let moved = false;
        let suppressClick = false;
        let initialPosition = { x: food.x, y: food.y };
        button.addEventListener("pointerdown", event => {
          dragging = true;
          moved = false;
          suppressClick = false;
          initialPosition = { x: Number.parseFloat(button.style.left), y: Number.parseFloat(button.style.top) };
          button.setPointerCapture(event.pointerId);
          button.classList.add("dragging");
        });
        button.addEventListener("pointermove", event => {
          if (!dragging) return;
          const rect = world.getBoundingClientRect();
          const x = (event.clientX - rect.left) / rect.width * 100;
          const y = (event.clientY - rect.top) / rect.height * 100;
          if (Math.abs(x - initialPosition.x) + Math.abs(y - initialPosition.y) > 2) moved = true;
          button.style.left = `${Math.max(5, Math.min(95, x))}%`;
          button.style.top = `${Math.max(10, Math.min(88, y))}%`;
        });
        button.addEventListener("pointerup", () => {
          if (!dragging) return;
          dragging = false;
          button.classList.remove("dragging");
          if (moved) {
            const foodRect = button.getBoundingClientRect();
            const petRect = pet.getBoundingClientRect();
            const foodX = foodRect.left + foodRect.width / 2;
            const foodY = foodRect.top + foodRect.height / 2;
            const petX = petRect.left + petRect.width / 2;
            const petY = petRect.top + petRect.height / 2;
            if (Math.hypot(foodX - petX, foodY - petY) < petRect.width * .72) feedFood(food.id);
            else {
              button.style.left = `${food.x}%`;
              button.style.top = `${food.y}%`;
            }
            suppressClick = true;
          }
        });
        button.addEventListener("pointercancel", () => {
          dragging = false;
          button.classList.remove("dragging");
          button.style.left = `${food.x}%`;
          button.style.top = `${food.y}%`;
        });
        button.addEventListener("click", event => {
          if (suppressClick) {
            suppressClick = false;
            event.stopImmediatePropagation();
          }
        }, true);
      }
      parent.appendChild(button);
      return button;
    }

    function renderPet() {
      const fedCount = petState.fed.length;
      dayCount.textContent = `${fedCount} / ${foodOptions.length}`;
      meter.style.width = `${fedCount / foodOptions.length * 100}%`;
      status.textContent = fedCount === foodOptions.length
        ? "Kuromi ya comió todo."
        : fedCount === 0
          ? "Toca algo para darle de comer."
          : `Le ${fedCount === foodOptions.length - 1 ? "falta" : "faltan"} ${foodOptions.length - fedCount} ${foodOptions.length - fedCount === 1 ? "comida" : "comidas"}.`;
      petImage.src = `assets/pets/${petState.skin}.png`;
      petImage.alt = petState.skin === "mascota" ? "Kuromi" : petState.skin === "skinmascota1" ? "Hello Kitty" : "Cinnamoroll";
      updatePetPosition();
      foodLayer.replaceChildren();
      treatList.replaceChildren();
      foodOptions.forEach(food => {
        if (petState.fed.includes(food.id)) return;
        addFoodButton(food, foodLayer, "pet-food");
        addFoodButton(food, treatList, "pet-treat");
      });
      document.querySelectorAll(".pet-skin").forEach(button => {
        const selected = button.dataset.skin === petState.skin;
        button.classList.toggle("active", selected);
        button.setAttribute("aria-pressed", String(selected));
      });
    }

    document.querySelectorAll(".pet-skin").forEach(button => {
      button.addEventListener("click", () => {
        petState.skin = button.dataset.skin;
        saveState();
        renderPet();
      });
    });

    let petStart = null;
    pet.addEventListener("pointerdown", event => {
      isDraggingPet = true;
      petStart = { x: event.clientX, y: event.clientY };
      pet.setPointerCapture(event.pointerId);
      pet.classList.add("dragging");
    });
    pet.addEventListener("pointermove", event => {
      if (!isDraggingPet) return;
      const rect = world.getBoundingClientRect();
      petState.position = constrainPetPosition(
        (event.clientX - rect.left) / rect.width * 100,
        (event.clientY - rect.top) / rect.height * 100
      );
      updatePetPosition();
    });
    pet.addEventListener("pointerup", () => {
      if (!isDraggingPet) return;
      isDraggingPet = false;
      pet.classList.remove("dragging");
      saveState();
      if (petStart) {
        pet.classList.remove("pet-happy");
        requestAnimationFrame(() => pet.classList.add("pet-happy"));
      }
    });
    pet.addEventListener("pointercancel", () => {
      isDraggingPet = false;
      pet.classList.remove("dragging");
    });
    pet.addEventListener("keydown", event => {
      const movement = { ArrowLeft: [-4,0], ArrowRight: [4,0], ArrowUp: [0,-4], ArrowDown: [0,4] }[event.key];
      if (!movement) return;
      event.preventDefault();
      petState.position = constrainPetPosition(petState.position.x + movement[0], petState.position.y + movement[1]);
      updatePetPosition();
      saveState();
    });

    renderPet();
    window.setInterval(() => {
      if (!document.getElementById("panel-mascota").classList.contains("active") || isDraggingPet) return;
      petState.position.x = Math.max(walkLane.minX + 8, Math.min(walkLane.maxX - 8, petState.position.x + (Math.random() * 18 - 9)));
      petState.position.y = Math.max(walkLane.minY, Math.min(walkLane.maxY, petState.position.y + (Math.random() * 4 - 2)));
      updatePetPosition();
      saveState();
    }, 6500);
  }

  function setupEffects() {
    const button = document.getElementById("effects-toggle");
    let enabled = localStorage.getItem("rocio-effects") !== "off";
    button.classList.toggle("off", !enabled);
    button.setAttribute("aria-pressed", String(enabled));
    button.setAttribute("aria-label", enabled ? "Desactivar efectos" : "Activar efectos");
    window.LiquidAnimations.setEffects(enabled);
    button.addEventListener("click", () => {
      enabled = !enabled;
      window.LiquidAnimations.setEffects(enabled);
      button.classList.toggle("off", !enabled);
      button.setAttribute("aria-pressed", String(enabled));
      button.setAttribute("aria-label", enabled ? "Desactivar efectos" : "Activar efectos");
      localStorage.setItem("rocio-effects", enabled ? "on" : "off");
    });
  }

  function setupReadingMode() {
    const button = document.getElementById("reading-mode-toggle");
    let active = false;
    button.addEventListener("click", () => {
      active = !active;
      document.body.classList.toggle("reading-mode", active);
      button.setAttribute("aria-pressed", String(active));
      button.setAttribute("aria-label", active ? "Salir del modo de lectura" : "Activar modo de lectura");
    });
  }

  function setupSectionMarker() {
    const marker = document.getElementById("section-marker");
    const sections = document.querySelectorAll(".section[data-section]");
    if (!marker || !("IntersectionObserver" in window)) return;
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          marker.textContent = entry.target.dataset.section || "Carta";
          marker.classList.add("visible");
        }
      });
    }, { threshold: .18, rootMargin: "-12% 0px -58% 0px" });
    sections.forEach(section => observer.observe(section));
  }

  function setupConstellation() {
    const canvas = document.getElementById("constellation-canvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const points = [
      [.13,.62],[.27,.38],[.42,.53],[.56,.28],[.70,.48],[.84,.22],[.91,.68],[.64,.76]
    ].map(([x,y]) => ({ x, y, lit: false }));
    let width = 0;
    let height = 0;
    function resize() {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = rect.width;
      height = rect.height;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr,0,0,dpr,0,0);
      draw();
    }
    function draw() {
      ctx.clearRect(0,0,width,height);
      ctx.lineWidth = 1;
      ctx.strokeStyle = "rgba(236,207,210,.12)";
      for (let i=0;i<points.length-1;i++) {
        const a=points[i], b=points[i+1];
        ctx.beginPath();
        ctx.moveTo(a.x*width,a.y*height);
        ctx.lineTo(b.x*width,b.y*height);
        ctx.stroke();
      }
      points.forEach((point,index) => {
        const x=point.x*width, y=point.y*height;
        ctx.beginPath();
        ctx.arc(x,y,point.lit ? 4 : 2.2,0,Math.PI*2);
        ctx.fillStyle=point.lit ? "rgba(255,246,246,.95)" : "rgba(216,172,178,.58)";
        ctx.shadowColor="rgba(237,192,199,.9)";
        ctx.shadowBlur=point.lit ? 18 : 7;
        ctx.fill();
        ctx.shadowBlur=0;
        if (point.lit) {
          ctx.beginPath();
          ctx.moveTo(x-8,y); ctx.lineTo(x+8,y);
          ctx.moveTo(x,y-8); ctx.lineTo(x,y+8);
          ctx.strokeStyle="rgba(255,240,242,.28)";
          ctx.stroke();
        }
      });
    }
    canvas.addEventListener("pointerdown", event => {
      const rect = canvas.getBoundingClientRect();
      const px = event.clientX - rect.left;
      const py = event.clientY - rect.top;
      let nearest = null;
      let nearestDistance = 42;
      points.forEach(point => {
        const dx = px - point.x*width;
        const dy = py - point.y*height;
        const distance = Math.sqrt(dx*dx+dy*dy);
        if (distance < nearestDistance) { nearestDistance=distance; nearest=point; }
      });
      if (nearest) {
        nearest.lit = true;
        draw();
        if (points.every(point => point.lit)) {
          showToast("Encontraste todas las estrellas.");
        }
      }
    });
    resize();
    window.addEventListener("resize", resize);
  }

  function setupTouchDetails() {
    document.querySelectorAll(".glass-card, .memory-card, .future-card").forEach(card => {
      card.addEventListener("pointermove", event => {
        if (event.pointerType !== "mouse") return;
        const rect=card.getBoundingClientRect();
        const x=(event.clientX-rect.left)/rect.width-.5;
        const y=(event.clientY-rect.top)/rect.height-.5;
        card.style.transform=`perspective(700px) rotateX(${y*-3}deg) rotateY(${x*3}deg)`;
      });
      card.addEventListener("pointerleave", () => { card.style.transform=""; });
    });
    document.addEventListener("pointerdown", event => {
      if (event.pointerType === "mouse" && event.shiftKey) return;
      const ripple=document.createElement("span");
      ripple.className="touch-ripple";
      ripple.style.left=`${event.clientX}px`;
      ripple.style.top=`${event.clientY}px`;
      document.body.appendChild(ripple);
      setTimeout(() => ripple.remove(),700);
    }, { passive:true });
  }

  function setupHoldHeart() {
    const heart = document.getElementById("hold-heart");
    const bar = document.getElementById("hold-progress-bar");
    const caption = document.getElementById("hold-caption");
    if (!heart) return;
    let timer = null;
    let progress = 0;
    let complete = false;

    function stopHold() {
      clearInterval(timer);
      heart.classList.remove("holding");
      if (!complete) {
        progress = 0;
        bar.style.width = "0";
        caption.textContent = "Mantén presionado";
      }
    }
    function startHold() {
      if (complete) return;
      heart.classList.add("holding");
      caption.textContent = "Sigue...";
      timer = setInterval(() => {
        progress += 2;
        bar.style.width = `${Math.min(progress, 100)}%`;
        if (progress >= 100) {
          complete = true;
          clearInterval(timer);
          heart.classList.remove("holding");
          heart.classList.add("complete");
          caption.textContent = "Listo.";
        }
      }, 24);
    }
    heart.addEventListener("pointerdown", event => {
      event.preventDefault();
      heart.setPointerCapture?.(event.pointerId);
      startHold();
    });
    heart.addEventListener("pointerup", stopHold);
    heart.addEventListener("pointercancel", stopHold);
    heart.addEventListener("pointerleave", stopHold);
  }

  function init() {
    setupWelcomeLoader();
    setupPanelNavigation();
    setupIntro();
    setupProgress();
    setupCards();
    setupSecrets();
    setupLetterGuide();
    setupSections();
    setupFinal();
    setupChristmasFireworks();
    setupLetterMusic();
    setupSpotifyPanel();
    setupEffects();
    setupReadingMode();
    setupSectionMarker();
    setupConstellation();
    setupTouchDetails();
    setupHoldHeart();
    setupCounter();
    setupPhotoPicker();
    setupPet();

  }

  return { init, scrollToId };
})();
