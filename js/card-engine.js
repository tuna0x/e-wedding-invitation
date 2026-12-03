/**
 * Unified Wedding Invitation Engine (3 Distinct Editions)
 * - Bản 1 (editorial-kinetic): Minimalist Warm Ivory 3D Envelope -> Clean Editorial Flow
 * - Bản 2 (obsidian-cinema):   Modern Obsidian Velvet + Tear-Off Ticket + Spotlight + Voice + Quiz
 * - Bản 3 (blush-botanical):   TikTok Minh Anh Blush Floral -> Inline 3-Insert Envelope Hero & 9 Sections
 */
const WEDDING_PRESETS = {
  'editorial-kinetic': {
    theme: 'editorial-kinetic',
    gate: 'curtain-split',
    fx: 'gold-ember',
    groom: 'Minh Khang',
    bride: 'Thảo Vy',
    guest: 'Quý Khách & Gia Đình',
  },
  'obsidian-cinema': {
    theme: 'obsidian-cinema',
    gate: 'cinema-letterbox',
    fx: 'star-warp',
    groom: 'Minh Khang',
    bride: 'Thảo Vy',
    guest: 'Quý Khách & Gia Đình',
  },
  'blush-botanical': {
    theme: 'blush-botanical',
    gate: 'inline-envelope',
    fx: 'gold-ember',
    groom: 'Minh Khang',
    bride: 'Thảo Vy',
    guest: 'Quý Khách & Gia Đình',
  },
};

document.addEventListener('DOMContentLoaded', () => {
  const hasGSAP = typeof window.gsap !== 'undefined';
  if (hasGSAP && typeof window.ScrollTrigger !== 'undefined') {
    window.gsap.registerPlugin(window.ScrollTrigger);
  }

  const params = new URLSearchParams(window.location.search);
  const presetKey = params.get('preset') || 'editorial-kinetic';
  const preset = WEDDING_PRESETS[presetKey] || WEDDING_PRESETS['editorial-kinetic'];

  if (params.get('preview') === '1') {
    document.body.classList.add('is-preview');
  }

  const config = {
    theme: params.get('theme') || preset.theme,
    gate: params.get('gate') || preset.gate,
    fx: params.get('fx') || preset.fx,
    groom: params.get('groom') || preset.groom,
    bride: params.get('bride') || preset.bride,
    guest: params.get('khach') || params.get('guest') || preset.guest,
    dateText: params.get('date') || '20.12.2026',
    venue: params.get('venue') || 'Diamond Palace, Quận 1, TP. Hồ Chí Minh',
    groomParents: params.get('gp') || 'Ông Nguyễn Văn An',
    brideParents: params.get('bp') || 'Ông Lê Hoàng Dũng',
  };

  applyWeddingConfig(config);

  const syncHeroPhotos = (src) => {
    document.querySelectorAll('.js-sync-hero').forEach((img) => { img.src = src; });
  };
  try {
    const customHero = localStorage.getItem('wedding_custom_hero');
    if (customHero) syncHeroPhotos(customHero);
  } catch (_) {}
  window.addEventListener('message', (ev) => {
    if (ev.data && ev.data.type === 'UPDATE_HERO_PHOTO' && ev.data.dataUrl) {
      syncHeroPhotos(ev.data.dataUrl);
    }
  });

  // Gate Mode Routing
  const isBlushInline = config.theme === 'blush-botanical';
  const gateOverlay = document.getElementById('gate-overlay');
  if (gateOverlay) {
    gateOverlay.style.display = isBlushInline ? 'none' : 'flex';
    gateOverlay.querySelectorAll('.gate-stage').forEach((st) => {
      const targetGate = config.theme === 'obsidian-cinema' ? 'cinema-letterbox' : 'curtain-split';
      st.classList.toggle('is-active', st.dataset.gate === targetGate);
    });
  }

  const fxEngine = new window.AtmosphericFX(document.getElementById('fx-canvas'));
  fxEngine.setMode(config.fx);
  fxEngine.start();

  const celebration = new window.CelebrationBurst(document.getElementById('celebration-canvas'));
  const audio = new window.WeddingAudioEngine();
  const vinylWidget = document.getElementById('vinyl-widget');
  const vinylStatus = document.getElementById('vinyl-status');

  const syncAudioUI = () => {
    vinylWidget.classList.toggle('is-playing', audio.isPlaying);
    vinylStatus.textContent = audio.isPlaying ? 'Đang phát nhạc' : 'Chạm bật nhạc';
  };
  vinylWidget.addEventListener('click', () => {
    audio.toggle();
    syncAudioUI();
  });

  const revealHeroSmoothly = () => {
    document.body.classList.remove('gate-locked');
    if (hasGSAP) {
      window.gsap.timeline()
        .fromTo('#hero-photo-modern', { scale: 1.09 }, { scale: 1, duration: 2.2, ease: 'power2.out' }, 0)
        .fromTo('.hero-content > *', { y: 24, opacity: 0 }, { y: 0, opacity: 1, duration: 0.95, stagger: 0.12, ease: 'power3.out' }, 0.12);
      if (typeof window.ScrollTrigger !== 'undefined') window.ScrollTrigger.refresh();
    }
    checkReveals();
  };

  // =========================================================================
  // BẢN 1 (MINIMALIST): WARM IVORY 3D ENVELOPE OVERLAY
  // =========================================================================
  const env3d = document.getElementById('env-3d-trigger');
  const flap1 = env3d ? env3d.querySelector('.env-flap-3d') : null;
  if (env3d && flap1 && config.theme === 'editorial-kinetic') {
    const idleFloat = hasGSAP
      ? window.gsap.to(env3d, { y: -7, duration: 2.6, repeat: -1, yoyo: true, ease: 'sine.inOut' })
      : null;

    gateOverlay.addEventListener('mousemove', (e) => {
      if (gateOverlay.dataset.unlocked === '1' || !hasGSAP) return;
      const nx = (e.clientX / window.innerWidth - 0.5) * 2;
      const ny = (e.clientY / window.innerHeight - 0.5) * 2;
      window.gsap.to(env3d, { rotationY: nx * 7, rotationX: -ny * 5, duration: 0.65, ease: 'power2.out', overwrite: 'auto' });
    });

    env3d.addEventListener('click', () => {
      if (gateOverlay.dataset.unlocked === '1') return;
      gateOverlay.dataset.unlocked = '1';
      if (idleFloat) idleFloat.pause();
      audio.playChimeBurst();
      setTimeout(() => { audio.start(); syncAudioUI(); }, 420);

      if (!hasGSAP) {
        gateOverlay.style.display = 'none';
        revealHeroSmoothly();
        return;
      }

      window.gsap.timeline({
        onComplete: () => {
          gateOverlay.style.display = 'none';
          revealHeroSmoothly();
        },
      })
        .to('.env-pre-header, .env-caption', { y: -10, opacity: 0, duration: 0.45, ease: 'power2.inOut' }, 0)
        .to(env3d, { rotationX: 0, rotationY: 0, y: 18, duration: 0.65, ease: 'power2.out' }, 0)
        .to('.wax-seal-btn', { scale: 0.9, duration: 0.14, ease: 'power2.out' }, 0)
        .to('.wax-seal-btn', { y: -18, scale: 1.12, opacity: 0, duration: 0.42, ease: 'power2.out' }, 0.14)
        .to('.wax-sprig', { x: 22, y: -18, rotation: 30, opacity: 0, duration: 0.48, ease: 'power2.out' }, 0.14)
        .to('.silk-thread', { scaleX: 0, opacity: 0, duration: 0.42, ease: 'power2.inOut' }, 0.16)
        .to(flap1, {
          rotationX: 180,
          duration: 0.9,
          ease: 'power2.inOut',
          onUpdate: () => {
            const deg = window.gsap.getProperty(flap1, 'rotationX');
            flap1.style.zIndex = deg >= 88 ? '2' : '6';
          },
        }, 0.22)
        .to('.env-letter', { y: -148, scale: 1.05, duration: 1.0, ease: 'power3.out' }, 0.64)
        .to('.env-back, .env-pocket, .env-flap-3d', { y: 76, opacity: 0, duration: 0.75, ease: 'power2.inOut' }, 1.05)
        .to('.env-letter', { scale: 1.22, opacity: 0, duration: 0.7, ease: 'power2.inOut' }, 1.25)
        .to(gateOverlay, { opacity: 0, duration: 0.55, ease: 'power2.out' }, 1.35);
    });
  }

  // =========================================================================
  // BẢN 2 (MODERN): TEAR-OFF TICKET GATE
  // =========================================================================
  const tearTrack = document.getElementById('tear-track');
  const tearKnob = document.getElementById('tear-knob');
  const tearTicket = () => {
    if (!gateOverlay || gateOverlay.dataset.unlocked === '1') return;
    gateOverlay.dataset.unlocked = '1';
    audio.playChimeBurst();
    setTimeout(() => { audio.start(); syncAudioUI(); }, 350);

    if (!hasGSAP) {
      gateOverlay.style.display = 'none';
      revealHeroSmoothly();
      return;
    }

    const maxX = Math.max(160, (tearTrack ? tearTrack.clientWidth : 280) - 54);
    window.gsap.timeline({
      onComplete: () => {
        gateOverlay.style.display = 'none';
        revealHeroSmoothly();
      },
    })
      .to(tearKnob, { x: maxX, duration: 0.3, ease: 'power2.out' })
      .to('#ticket-stub-part', { y: 40, rotation: 6, opacity: 0, duration: 0.6, ease: 'power3.inOut' }, 0.2)
      .to('#ticket-main-part', { y: -20, scale: 1.04, opacity: 0, duration: 0.68, ease: 'power3.inOut' }, 0.32)
      .to(gateOverlay, { opacity: 0, duration: 0.55, ease: 'power2.out' }, 0.52);
  };

  if (tearTrack && tearKnob && config.theme === 'obsidian-cinema') {
    let dragging = false;
    let startX = 0;
    let moved = 0;
    tearKnob.addEventListener('pointerdown', (e) => { e.stopPropagation(); dragging = true; startX = e.clientX; moved = 0; });
    window.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      const maxX = Math.max(120, tearTrack.clientWidth - 54);
      moved = Math.max(0, Math.min(maxX, e.clientX - startX));
      tearKnob.style.transform = `translateX(${moved}px)`;
      if (moved >= maxX * 0.78) { dragging = false; tearTicket(); }
    });
    window.addEventListener('pointerup', () => {
      if (!dragging) return;
      dragging = false;
      if (moved < 12) tearTicket();
      else if (hasGSAP) window.gsap.to(tearKnob, { x: 0, duration: 0.3, ease: 'power2.out' });
      else tearKnob.style.transform = 'translateX(0)';
    });
    tearTrack.addEventListener('click', () => { if (moved < 12) tearTicket(); });
  }

  // =========================================================================
  // BẢN 3 (BLUSH TIKTOK): INLINE ENVELOPE HERO WITH 3 POP-OUT INSERTS
  // =========================================================================
  const envInline = document.getElementById('inline-env-stage');
  const flap3 = envInline ? envInline.querySelector('.env-flap-3d') : null;
  let env3Opened = false;

  if (envInline && flap3 && isBlushInline) {
    envInline.addEventListener('click', () => {
      if (env3Opened) return;
      env3Opened = true;
      envInline.classList.add('is-opened');

      const joinWord = document.getElementById('env-join-word');
      if (joinWord) joinWord.textContent = 'and';

      audio.playChimeBurst();
      setTimeout(() => { audio.start(); syncAudioUI(); }, 350);

      if (!hasGSAP) {
        document.body.classList.remove('gate-locked');
        initBlushScrollChoreography();
        return;
      }

      window.gsap.timeline({
        onComplete: () => {
          document.body.classList.remove('gate-locked');
          initBlushScrollChoreography();
        },
      })
        .to(['#env-prompt-top', '#env-sub-label', '#env-cover-date'], { opacity: 0, y: -6, duration: 0.4, ease: 'power2.out' }, 0)
        .to('.seal-ring-btn', { scale: 0.85, opacity: 0, duration: 0.35, ease: 'power2.out' }, 0)
        .to(flap3, {
          rotationX: 180,
          duration: 0.9,
          ease: 'power2.inOut',
          onUpdate: () => {
            const deg = window.gsap.getProperty(flap3, 'rotationX');
            flap3.style.zIndex = deg >= 88 ? '2' : '6';
          },
        }, 0.14)
        .to('.env-botanical.top-bloom', { opacity: 1, y: -10, duration: 0.85, ease: 'power2.out' }, 0.42)
        .to('.env-botanical.top-left', { y: 150, x: -2, rotation: -8, duration: 0.95, ease: 'power2.inOut' }, 0.25)
        .to('.pop-ticket', { opacity: 1, y: -92, x: -4, rotation: -7, scale: 1, duration: 0.95, ease: 'power3.out' }, 0.5)
        .to('.pop-polaroid.center-l', { opacity: 1, y: -104, x: 0, rotation: -1, scale: 1, duration: 0.95, ease: 'power3.out' }, 0.62)
        .to('.pop-polaroid.right-p', { opacity: 1, y: -92, x: 4, rotation: 7, scale: 1, duration: 1.0, ease: 'power3.out' }, 0.72);
    });
  }

  // Spotlight & Modern Modules
  window.addEventListener('mousemove', (e) => {
    document.documentElement.style.setProperty('--mx', `${e.clientX}px`);
    document.documentElement.style.setProperty('--my', `${e.clientY}px`);
  });

  const voiceBtn = document.getElementById('voice-note-btn');
  const voiceIcon = document.getElementById('voice-play-icon');
  if (voiceBtn) {
    voiceBtn.addEventListener('click', () => {
      const playing = audio.toggle();
      syncAudioUI();
      voiceBtn.classList.toggle('is-playing', playing);
      if (voiceIcon) voiceIcon.textContent = playing ? '❚❚' : '▶';
    });
  }

  initHoldToToast(celebration, audio);
  initMiniQuiz();

  document.getElementById('btn-replay-gate').addEventListener('click', () => {
    window.location.reload();
  });

  // Scroll Progress
  const progressBar = document.getElementById('scroll-progress');
  window.addEventListener('scroll', () => {
    const sy = window.scrollY;
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    if (progressBar) progressBar.style.width = `${Math.min(100, (sy / maxScroll) * 100)}%`;
  }, { passive: true });

  // Scroll Reveal Observer (Bản 1 & 2 standard; Bản 3 uses dedicated scroll choreography after envelope unlock)
  const revealEls = document.querySelectorAll('.reveal-clip');
  const blushDrawPaths = isBlushInline ? document.querySelectorAll('.style-blush .js-draw-svg') : [];
  if (isBlushInline) {
    blushDrawPaths.forEach((pathEl) => {
      try {
        const len = pathEl.getTotalLength();
        pathEl.style.strokeDasharray = `${len}`;
        pathEl.style.strokeDashoffset = `${len}`;
      } catch {}
    });
    if (!hasGSAP) document.body.classList.add('no-gsap');
  }

  let blushChoreoInitialized = false;
  function initBlushScrollChoreography() {
    if (!isBlushInline || blushChoreoInitialized) return;
    blushChoreoInitialized = true;

    document.querySelectorAll('.style-blush.reveal-clip, #blush-families-section').forEach((sec) => {
      sec.style.opacity = '1';
      sec.style.transform = 'none';
      sec.classList.add('is-visible');
    });

    const canUseScrollTrigger = hasGSAP && typeof window.ScrollTrigger !== 'undefined';
    if (!canUseScrollTrigger) {
      document.body.classList.add('no-gsap');
      const obs = new IntersectionObserver(
        (entries) => {
          entries.forEach((en) => {
            if (!en.isIntersecting) return;
            en.target.querySelectorAll('.js-draw-svg').forEach((p) => { p.style.strokeDashoffset = '0'; });
            en.target.classList.add('is-visible');
          });
        },
        { threshold: 0.12 }
      );
      document.querySelectorAll('.style-blush, #blush-families-section').forEach((el) => obs.observe(el));
      return;
    }

    const gsap = window.gsap;

    // 1. Self-drawing SVG calligraphy, rings, garlands, dividers, vine & heart
    const drawTriggers = [
      '#blush-date-section',
      '#blush-families-section',
      '.js-event-card',
      '.event-ornament-divider',
      '#blush-album-section',
      '.blush-countdown-box',
      '#blush-closing-section',
    ];
    drawTriggers.forEach((sel) => {
      document.querySelectorAll(sel).forEach((container) => {
        const paths = container.querySelectorAll('.js-draw-svg');
        if (!paths.length) return;
        gsap.to(paths, {
          strokeDashoffset: 0,
          duration: 1.35,
          stagger: 0.14,
          ease: 'power2.inOut',
          scrollTrigger: {
            trigger: container,
            start: 'top 86%',
            once: true,
          },
        });
      });
    });

    // 2. Date lockup + romantic quote rise
    gsap.from('#blush-date-section .editorial-day-lockup', {
      y: 28,
      scale: 0.9,
      opacity: 0,
      duration: 0.9,
      ease: 'power3.out',
      scrollTrigger: { trigger: '#blush-date-section', start: 'top 86%', once: true },
    });
    gsap.from('#blush-date-section .quote-condensed', {
      y: 18,
      opacity: 0,
      duration: 0.85,
      delay: 0.16,
      ease: 'power3.out',
      scrollTrigger: { trigger: '#blush-date-section', start: 'top 84%', once: true },
    });

    // 3. Full-bleed portrait curtain clip reveal + gentle un-zoom
    const portraitImg = document.querySelector('#blush-portrait-section .js-portrait-anim');
    if (portraitImg) {
      gsap.fromTo(
        portraitImg,
        { clipPath: 'inset(12% 5% 12% 5% round 16px)', scale: 1.08, opacity: 0.3 },
        {
          clipPath: 'inset(0% 0% 0% 0% round 6px)',
          scale: 1,
          opacity: 1,
          duration: 1.15,
          ease: 'power3.out',
          scrollTrigger: { trigger: '#blush-portrait-section', start: 'top 85%', once: true },
        }
      );
    }

    // 4. Polaroid couple frames slide from opposing sides with organic tilt + family split fade
    const leftPol = document.querySelector('#blush-families-section .js-polaroid-left');
    const rightPol = document.querySelector('#blush-families-section .js-polaroid-right');
    if (leftPol) {
      gsap.fromTo(
        leftPol,
        { x: -42, y: 24, rotation: -6, opacity: 0 },
        {
          x: 0,
          y: 0,
          rotation: -1.5,
          opacity: 1,
          duration: 1.0,
          ease: 'power3.out',
          scrollTrigger: { trigger: '.polaroid-pair', start: 'top 86%', once: true },
        }
      );
    }
    if (rightPol) {
      gsap.fromTo(
        rightPol,
        { x: 42, y: 24, rotation: 6, opacity: 0 },
        {
          x: 0,
          y: 0,
          rotation: 1.5,
          opacity: 1,
          duration: 1.0,
          delay: 0.12,
          ease: 'power3.out',
          scrollTrigger: { trigger: '.polaroid-pair', start: 'top 86%', once: true },
        }
      );
    }
    gsap.from('#blush-families-section .families-split .family-col', {
      y: 24,
      opacity: 0,
      duration: 0.85,
      stagger: 0.14,
      ease: 'power3.out',
      scrollTrigger: { trigger: '.families-split', start: 'top 88%', once: true },
    });

    // 5. Double-bordered blush event cards lift cleanly one by one
    document.querySelectorAll('#blush-events-section .js-event-card').forEach((card) => {
      gsap.from(card, {
        y: 34,
        scale: 0.97,
        opacity: 0,
        duration: 0.9,
        ease: 'power3.out',
        scrollTrigger: { trigger: card, start: 'top 88%', once: true },
      });
    });

    // 6. Album extending line draw + staggered gallery tile reveal
    const albumLine = document.querySelector('#blush-album-section .js-album-line');
    if (albumLine) {
      gsap.fromTo(
        albumLine,
        { scaleX: 0, transformOrigin: 'left center' },
        {
          scaleX: 1,
          duration: 1.05,
          ease: 'power3.inOut',
          scrollTrigger: { trigger: '#blush-album-section', start: 'top 86%', once: true },
        }
      );
    }
    gsap.from('#blush-album-section .album-tile', {
      y: 28,
      scale: 0.94,
      opacity: 0,
      duration: 0.8,
      stagger: 0.08,
      ease: 'power3.out',
      scrollTrigger: { trigger: '#blush-album-section .album-grid-2col', start: 'top 86%', once: true },
    });

    // 7. Floating botanical sprigs parallax scrub while scrolling
    document.querySelectorAll('.js-parallax-sprig').forEach((sprig) => {
      const speed = Number(sprig.dataset.speed || -40);
      const isRight = sprig.classList.contains('right-side');
      if (isRight) gsap.set(sprig, { scaleX: -1, rotation: 10 });
      gsap.to(sprig, {
        y: speed,
        rotation: isRight ? 2 : 7,
        ease: 'none',
        scrollTrigger: {
          trigger: sprig.closest('section') || sprig,
          start: 'top bottom',
          end: 'bottom top',
          scrub: 1.2,
        },
      });
    });

    // 8. RSVP pills & countdown grid stagger
    gsap.from('#blush-rsvp-form > *', {
      y: 20,
      opacity: 0,
      duration: 0.72,
      stagger: 0.07,
      ease: 'power3.out',
      scrollTrigger: { trigger: '#blush-rsvp-form', start: 'top 86%', once: true },
    });
    gsap.from('.blush-countdown-box .blush-cd-grid > div', {
      y: 20,
      scale: 0.9,
      opacity: 0,
      duration: 0.75,
      stagger: 0.08,
      ease: 'back.out(1.4)',
      scrollTrigger: { trigger: '.blush-countdown-box', start: 'top 86%', once: true },
    });

    // 9. Closing thank-you glassmorphic overlay rise
    const closingOverlay = document.querySelector('#blush-closing-section .js-closing-overlay');
    if (closingOverlay) {
      gsap.from(closingOverlay, {
        y: 42,
        opacity: 0,
        duration: 0.95,
        ease: 'power3.out',
        scrollTrigger: { trigger: '#blush-closing-section', start: 'top 84%', once: true },
      });
    }

    window.ScrollTrigger.refresh();
  }

  if (!isBlushInline) {
    if (hasGSAP && typeof window.ScrollTrigger !== 'undefined') {
      revealEls.forEach((sec) => {
        sec.style.opacity = '1';
        sec.style.transform = 'none';
        const children = sec.querySelectorAll(':scope > *, :scope > .band-inner > *');
        window.gsap.from(children, {
          y: 26,
          opacity: 0,
          duration: 0.85,
          stagger: 0.09,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: sec,
            start: 'top 86%',
            once: true,
            onEnter: () => sec.classList.add('is-visible'),
          },
        });
      });
    } else {
      const obs = new IntersectionObserver(
        (entries) => entries.forEach((en) => { if (en.isIntersecting) en.target.classList.add('is-visible'); }),
        { threshold: 0.1 }
      );
      revealEls.forEach((el) => obs.observe(el));
    }
  }

  function checkReveals() {
    revealEls.forEach((el) => {
      if (el.getBoundingClientRect().top < window.innerHeight * 0.95) el.classList.add('is-visible');
    });
  }

  startCountdown();

  // Lightbox Zoom
  const lbModal = document.getElementById('lightbox-modal');
  const lbImg = document.getElementById('lightbox-img');
  document.querySelectorAll('.film-frame[data-zoom]').forEach((frame) => {
    frame.addEventListener('click', () => {
      lbImg.src = frame.dataset.zoom;
      lbModal.classList.add('is-open');
    });
  });
  document.querySelectorAll('.js-zoom-img').forEach((img) => {
    img.addEventListener('click', () => {
      lbImg.src = img.src;
      lbModal.classList.add('is-open');
    });
  });
  lbModal.addEventListener('click', () => lbModal.classList.remove('is-open'));

  // .ics Calendar Export
  const calBtn = document.getElementById('btn-add-calendar');
  if (calBtn) {
    calBtn.addEventListener('click', () => {
      const ics = [
        'BEGIN:VCALENDAR',
        'VERSION:2.0',
        'PRODID:-//Wedding Invitation//VI',
        'BEGIN:VEVENT',
        `SUMMARY:Lễ Thành Hôn ${config.groom} & ${config.bride}`,
        `DESCRIPTION:Trân trọng kính mời ${config.guest} đến chung vui cùng gia đình hai họ.`,
        `LOCATION:${config.venue}`,
        'DTSTART:20261220T040000Z',
        'DTEND:20261220T073000Z',
        'END:VEVENT',
        'END:VCALENDAR',
      ].join('\r\n');
      const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = `Le-Thanh-Hon-${config.groom}-${config.bride}.ics`.replace(/\s+/g, '-');
      a.click();
      showToast('Đã tải tệp lưu lịch hẹn (.ics) vào thiết bị.');
    });
  }

  // Edition 1 & 2 Pill-group RSVP
  const rsvpState = { status: 'Sẽ tham dự', side: 'Nhà Trai', count: '2 người' };
  document.querySelectorAll('.pill-group').forEach((group) => {
    const key = group.dataset.group;
    group.querySelectorAll('.choice-chip').forEach((chip) => {
      chip.addEventListener('click', () => {
        group.querySelectorAll('.choice-chip').forEach((c) => c.classList.remove('is-selected'));
        chip.classList.add('is-selected');
        if (key) rsvpState[key] = chip.dataset.val;
      });
    });
  });

  loadSavedWishes();

  document.getElementById('rsvp-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const name = document.getElementById('rsvp-name').value.trim() || 'Quý khách';
    const wish = document.getElementById('rsvp-wish').value.trim() || 'Chúc hai bạn trăm năm hạnh phúc!';
    const entry = { name, side: rsvpState.side, rsvpChoice: rsvpState.status, count: rsvpState.count, wish };
    prependWishRow(entry);
    saveWish(entry);
    celebration.fire();
    audio.playChimeBurst();
    showToast('Cảm ơn bạn đã xác nhận tham dự và gửi lời chúc!');
    e.target.reset();
  });

  // Edition 3 Blush RSVP Form
  const blushForm = document.getElementById('blush-rsvp-form');
  if (blushForm) {
    let blushAttend = 'Sẽ tham dự';
    const chips = blushForm.querySelectorAll('.blush-attend-chip');
    chips.forEach((chip) => {
      chip.addEventListener('click', () => {
        chips.forEach((c) => c.classList.remove('is-selected'));
        chip.classList.add('is-selected');
        blushAttend = chip.dataset.attend;
      });
    });

    blushForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = document.getElementById('blush-name').value.trim() || 'Quý khách';
      const rel = document.getElementById('blush-rel').value.trim() || 'Khách quý';
      const wish = document.getElementById('blush-wish').value.trim() || 'Chúc hai bạn trăm năm hạnh phúc!';
      saveWish({ name, side: rel, rsvpChoice: blushAttend, count: '1+', wish });
      celebration.fire();
      audio.playChimeBurst();
      showToast(`Cảm ơn ${name}! Lời chúc & xác nhận đã được gửi tới dâu rể.`);
      e.target.reset();
    });
  }

  // QR Gift Modal
  const modal = document.getElementById('gift-modal');
  document.querySelectorAll('.js-open-gift').forEach((btn) => {
    btn.addEventListener('click', () => modal.classList.add('is-open'));
  });
  document.getElementById('btn-close-gift').addEventListener('click', () => modal.classList.remove('is-open'));
  modal.addEventListener('click', (e) => { if (e.target === modal) modal.classList.remove('is-open'); });

  const bankData = {
    groom: { title: `Nhà Trai — ${config.groom}`, info: 'Vietcombank • 1029 8888 6868', acc: '102988886868' },
    bride: { title: `Nhà Gái — ${config.bride}`, info: 'Techcombank • 1903 6688 9999', acc: '190366889999' },
  };
  let activeBank = 'groom';
  document.querySelectorAll('[data-bank]').forEach((b) => {
    b.addEventListener('click', () => {
      activeBank = b.dataset.bank;
      document.getElementById('qr-title').textContent = bankData[activeBank].title;
      document.getElementById('qr-bank-info').textContent = bankData[activeBank].info;
    });
  });
  document.getElementById('btn-copy-stk').addEventListener('click', () => {
    const acc = bankData[activeBank].acc;
    if (navigator.clipboard) navigator.clipboard.writeText(acc);
    showToast(`Đã sao chép số tài khoản: ${acc}`);
  });
});

function applyWeddingConfig(config) {
  document.documentElement.setAttribute('data-theme', config.theme);
  document.querySelectorAll('[data-groom]').forEach((el) => (el.textContent = config.groom));
  document.querySelectorAll('[data-bride]').forEach((el) => (el.textContent = config.bride));
  document.querySelectorAll('[data-guest]').forEach((el) => (el.textContent = config.guest));
  document.querySelectorAll('[data-date]').forEach((el) => (el.textContent = config.dateText));
  document.querySelectorAll('[data-venue]').forEach((el) => (el.textContent = config.venue));
  document.querySelectorAll('[data-groom-parents]').forEach((el) => (el.textContent = config.groomParents));
  document.querySelectorAll('[data-bride-parents]').forEach((el) => (el.textContent = config.brideParents));

  const groomLast = config.groom.trim().split(/\s+/).pop().toUpperCase();
  const brideLast = config.bride.trim().split(/\s+/).pop().toUpperCase();
  document.querySelectorAll('[data-groom-short]').forEach((el) => (el.textContent = groomLast));
  document.querySelectorAll('[data-bride-short]').forEach((el) => (el.textContent = brideLast));

  const mono = `${config.groom.charAt(0)}&${config.bride.charAt(0)}`;
  document.querySelectorAll('[data-monogram]').forEach((el) => (el.textContent = mono));
  document.title = `Thiệp Cưới ${config.groom} & ${config.bride}`;
}

function startCountdown() {
  const target = Date.now() + 18 * 86400000 + 17 * 3600000 + 4 * 60000 + 10000;
  const pad = (n) => String(n).padStart(2, '0');
  const tick = () => {
    const diff = Math.max(0, target - Date.now());
    const d = pad(Math.floor(diff / 86400000));
    const h = pad(Math.floor((diff / 3600000) % 24));
    const m = pad(Math.floor((diff / 60000) % 60));
    const s = pad(Math.floor((diff / 1000) % 60));
    document.querySelectorAll('.js-cd-d').forEach((el) => (el.textContent = d));
    document.querySelectorAll('.js-cd-h').forEach((el) => (el.textContent = h));
    document.querySelectorAll('.js-cd-m').forEach((el) => (el.textContent = m));
    document.querySelectorAll('.js-cd-s').forEach((el) => (el.textContent = s));
  };
  tick();
  setInterval(tick, 1000);
}

function prependWishRow(entry) {
  const feed = document.getElementById('wishes-feed');
  if (!feed) return;
  const row = document.createElement('div');
  row.className = 'wish-card';
  row.innerHTML = `<div class="wish-header">${escapeHtml(entry.name)} · ${escapeHtml(entry.side)} · ${escapeHtml(entry.rsvpChoice)} (${escapeHtml(entry.count)})</div><div>“${escapeHtml(entry.wish)}”</div>`;
  feed.prepend(row);
}

function saveWish(entry) {
  try {
    const list = JSON.parse(localStorage.getItem('wedding_wishes_v1') || '[]');
    list.unshift(entry);
    localStorage.setItem('wedding_wishes_v1', JSON.stringify(list.slice(0, 20)));
  } catch (_) {}
}

function loadSavedWishes() {
  try {
    const list = JSON.parse(localStorage.getItem('wedding_wishes_v1') || '[]');
    list.slice().reverse().forEach(prependWishRow);
  } catch (_) {}
}

function showToast(msg) {
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.classList.add('is-show');
  setTimeout(() => t.classList.remove('is-show'), 2800);
}

function initHoldToToast(celebration, audio) {
  const btn = document.getElementById('toast-hold-btn');
  const ring = document.getElementById('toast-ring-path');
  const countEl = document.getElementById('toast-count');
  if (!btn || !ring || !countEl) return;

  let count = 128;
  try {
    const saved = parseInt(localStorage.getItem('wedding_toast_count') || '128', 10);
    if (!Number.isNaN(saved)) count = saved;
  } catch (_) {}
  countEl.textContent = String(count);

  const total = 326.7;
  let progress = 0;
  let holding = false;
  let done = false;
  let raf = null;

  const loop = () => {
    progress = holding ? Math.min(100, progress + 2.6) : Math.max(0, progress - 3.5);
    ring.style.strokeDashoffset = String(total - (total * progress) / 100);

    if (progress >= 100 && !done) {
      done = true;
      holding = false;
      count += 1;
      countEl.textContent = String(count);
      try { localStorage.setItem('wedding_toast_count', String(count)); } catch (_) {}
      celebration.fire();
      audio.playChimeBurst();
      showToast('🥂 Chúc mừng! Bạn đã nâng ly chúc phúc hai bạn!');
      setTimeout(() => { done = false; progress = 0; ring.style.strokeDashoffset = String(total); }, 1200);
      return;
    }
    if (holding || progress > 0) raf = requestAnimationFrame(loop);
  };

  btn.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    holding = true;
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(loop);
  });
  window.addEventListener('pointerup', () => { holding = false; });
  window.addEventListener('pointercancel', () => { holding = false; });
}

function initMiniQuiz() {
  const wrap = document.getElementById('quiz-options');
  const reveal = document.getElementById('quiz-reveal');
  if (!wrap || !reveal) return;
  const opts = wrap.querySelectorAll('.quiz-option');
  opts.forEach((opt) => {
    opt.addEventListener('click', () => {
      opts.forEach((o) => {
        o.classList.remove('is-picked');
        const pct = o.querySelector('.quiz-pct');
        if (pct) pct.style.display = 'inline';
      });
      opt.classList.add('is-picked');
      reveal.style.display = 'block';
    });
  });
}

function escapeHtml(s) {
  return s.replace(/[&<>"']/g, (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
}
