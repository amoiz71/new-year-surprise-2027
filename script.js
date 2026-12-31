/**
 * A New Year Surprise 2027
 * 1. Midnight Starfield, Golden Sparkles, Floating Particles & Shooting Stars
 * 2. Live Countdown to January 1, 2027 00:00:00 PKT (Asia/Karachi, UTC+05:00)
 * 3. Golden & Heart-Shaped Fireworks Celebration Reveal
 * 4. Our Beautiful Memories — Cinematic Reveal & Floating Hearts Ambience
 * 5. A Letter From My Heart — Interactive Animated Envelope & Writing Reveal
 * 6. Cinematic Background Music — User-Triggered Start & Climax Volume Swell
 * 7. Final Romantic Ending — Side-by-Side Couple Diptych & Ambience
 */

(() => {
  'use strict';

  const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  let prefersReducedMotion = reducedMotionQuery.matches;
  const hasFinePointer = window.matchMedia('(pointer: fine)').matches;

  function randomRange(min, max) {
    return min + Math.random() * (max - min);
  }

  function pickRandom(list) {
    return list[Math.floor(Math.random() * list.length)];
  }

  /**
   * Pre-renders a reusable radial glow sprite once on an offscreen canvas
   * to avoid expensive per-frame createRadialGradient allocations.
   */
  function createGlowSprite(r, g, b, size = 32, innerStop = 0.35) {
    const sprite = document.createElement('canvas');
    sprite.width = size;
    sprite.height = size;
    const sCtx = sprite.getContext('2d');
    if (!sCtx) return sprite;

    const half = size / 2;
    const grad = sCtx.createRadialGradient(half, half, 0, half, half, half);
    grad.addColorStop(0, `rgba(${r}, ${g}, ${b}, 1)`);
    grad.addColorStop(innerStop, `rgba(${r}, ${g}, ${b}, 0.42)`);
    grad.addColorStop(1, `rgba(${r}, ${g}, ${b}, 0)`);

    sCtx.fillStyle = grad;
    sCtx.fillRect(0, 0, size, size);
    return sprite;
  }

  /* ========================================================================
     1. Midnight Starfield & Floating Ambient Particles (Sprite-Cached)
     ======================================================================== */
  function initStarfield() {
    const canvas = document.getElementById('starfield');
    if (!canvas) return null;

    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return null;

    let width = 0;
    let height = 0;
    let dpr = 1;

    // Gentle cursor parallax state (desktop fine pointer only)
    const parallax = {
      targetX: 0,
      targetY: 0,
      currentX: 0,
      currentY: 0,
    };

    let stars = [];
    let particles = [];
    let shootingStars = [];
    let nextShootingStarDelay = randomRange(5.5, 11.5);

    const STAR_PALETTE = [
      { r: 255, g: 247, b: 224 }, // Warm starlight white
      { r: 247, g: 228, b: 178 }, // Soft champagne gold
      { r: 228, g: 192, b: 118 }, // Classic gold
      { r: 214, g: 226, b: 255 }, // Subtle celestial silver-blue
    ];

    const PARTICLE_PALETTE = [
      { r: 247, g: 224, b: 168 },
      { r: 223, g: 185, b: 108 },
      { r: 255, g: 238, b: 196 },
    ];

    // Pre-cached glow sprites (zero per-frame gradient allocations)
    const starSprites = STAR_PALETTE.map((c) => createGlowSprite(c.r, c.g, c.b, 32, 0.32));
    const particleSprites = PARTICLE_PALETTE.map((c) => createGlowSprite(c.r, c.g, c.b, 32, 0.35));

    function resizeCanvas() {
      width = window.innerWidth;
      height = window.innerHeight;
      // Cap DPR at 1.5 to keep retina sharpness with ~44% less GPU fill cost
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);

      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      populateScene();
    }

    function populateScene() {
      const area = width * height;
      const isCompact = width < 640;

      const starCount = Math.max(42, Math.min(isCompact ? 64 : 108, Math.floor(area / 12500)));
      const particleCount = Math.max(12, Math.min(isCompact ? 16 : 28, Math.floor(area / 46000)));

      stars = Array.from({ length: starCount }, createStar);
      particles = Array.from({ length: particleCount }, () => createParticle(true));
    }

    function createStar() {
      const isSparkle = Math.random() < 0.14;
      const paletteIndex = isSparkle ? 1 : Math.floor(Math.random() * STAR_PALETTE.length);
      const color = STAR_PALETTE[paletteIndex];
      const depth = randomRange(0.25, 1);

      return {
        x: Math.random() * width,
        y: Math.random() * height,
        radius: isSparkle ? randomRange(1.3, 2.1) : randomRange(0.5, 1.4),
        baseAlpha: isSparkle ? randomRange(0.58, 0.92) : randomRange(0.24, 0.78),
        twinkleSpeed: randomRange(0.45, 1.45),
        twinklePhase: Math.random() * Math.PI * 2,
        isSparkle,
        depth,
        colorStyle: `rgb(${color.r}, ${color.g}, ${color.b})`,
        sprite: starSprites[paletteIndex],
      };
    }

    function createParticle(initialSpread = false) {
      const paletteIndex = Math.floor(Math.random() * PARTICLE_PALETTE.length);
      const depth = randomRange(0.4, 1.15);

      return {
        x: Math.random() * width,
        y: initialSpread ? Math.random() * height : height + randomRange(10, 56),
        radius: randomRange(1.3, 3.0) * (0.72 + depth * 0.32),
        alpha: randomRange(0.16, 0.48),
        speedY: randomRange(6, 16) * depth,
        swayAmplitude: randomRange(8, 26),
        swaySpeed: randomRange(0.32, 0.75),
        swayPhase: Math.random() * Math.PI * 2,
        depth,
        sprite: particleSprites[paletteIndex],
      };
    }

    function spawnShootingStar() {
      const startX = randomRange(width * 0.15, width * 0.85);
      const startY = randomRange(height * 0.05, height * 0.36);
      const angle = randomRange(Math.PI * 0.14, Math.PI * 0.28);
      const speed = randomRange(520, 740);

      shootingStars.push({
        x: startX,
        y: startY,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        length: randomRange(85, 138),
        life: 0,
        maxLife: randomRange(0.65, 1.0),
      });
    }

    function drawSparkleRays(x, y, size, alpha, colorStyle) {
      ctx.globalAlpha = alpha * 0.52;
      ctx.strokeStyle = colorStyle;
      ctx.lineWidth = 0.8;

      const ray = size * 3.2;
      ctx.beginPath();
      ctx.moveTo(x - ray, y);
      ctx.lineTo(x + ray, y);
      ctx.moveTo(x, y - ray);
      ctx.lineTo(x, y + ray);
      ctx.stroke();
    }

    function render(deltaSeconds, elapsed) {
      ctx.clearRect(0, 0, width, height);

      if (hasFinePointer && !prefersReducedMotion) {
        parallax.currentX += (parallax.targetX - parallax.currentX) * 0.05;
        parallax.currentY += (parallax.targetY - parallax.currentY) * 0.05;
      }

      // 1. Twinkling Golden & Celestial Stars (cached sprite glow)
      for (let i = 0; i < stars.length; i++) {
        const star = stars[i];
        const twinkle = prefersReducedMotion
          ? 1
          : 0.6 + 0.4 * Math.sin(elapsed * star.twinkleSpeed + star.twinklePhase);
        const alpha = star.baseAlpha * twinkle;

        const px = star.x + parallax.currentX * star.depth * 12;
        const py = star.y + parallax.currentY * star.depth * 12;

        if (star.isSparkle || star.radius > 1.2) {
          const haloRadius = star.radius * (star.isSparkle ? 5.0 : 3.1);
          ctx.globalAlpha = alpha * 0.58;
          ctx.drawImage(star.sprite, px - haloRadius, py - haloRadius, haloRadius * 2, haloRadius * 2);
        }

        ctx.globalAlpha = alpha;
        ctx.fillStyle = star.colorStyle;
        ctx.beginPath();
        ctx.arc(px, py, star.radius, 0, Math.PI * 2);
        ctx.fill();

        if (star.isSparkle && alpha > 0.48) {
          drawSparkleRays(px, py, star.radius, alpha, star.colorStyle);
        }
      }

      // 2. Floating Golden Bokeh Particles (cached sprite drawImage)
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];

        if (!prefersReducedMotion) {
          p.y -= p.speedY * deltaSeconds;
          p.x += Math.sin(elapsed * p.swaySpeed + p.swayPhase) * p.swayAmplitude * deltaSeconds * 0.45;

          if (p.y < -30) {
            p.y = height + randomRange(12, 48);
            p.x = Math.random() * width;
          }
          if (p.x < -30) p.x = width + 25;
          if (p.x > width + 30) p.x = -25;
        }

        const edgeFade = Math.min(1, Math.max(0, Math.min(p.y / 110, (height - p.y) / 110)));
        const pulse = prefersReducedMotion ? 1 : 0.8 + 0.2 * Math.sin(elapsed * 1.1 + p.swayPhase);
        const alpha = p.alpha * edgeFade * pulse;

        if (alpha <= 0.01) continue;

        const px = p.x + parallax.currentX * p.depth * 20;
        const py = p.y + parallax.currentY * p.depth * 20;
        const glowRadius = p.radius * 3.3;

        ctx.globalAlpha = alpha;
        ctx.drawImage(p.sprite, px - glowRadius, py - glowRadius, glowRadius * 2, glowRadius * 2);
      }

      // 3. Occasional Subtle Shooting Star
      ctx.globalAlpha = 1;
      if (!prefersReducedMotion) {
        nextShootingStarDelay -= deltaSeconds;
        if (nextShootingStarDelay <= 0) {
          spawnShootingStar();
          nextShootingStarDelay = randomRange(7.5, 14.5);
        }

        for (let i = shootingStars.length - 1; i >= 0; i--) {
          const s = shootingStars[i];
          s.life += deltaSeconds;

          if (s.life >= s.maxLife) {
            shootingStars.splice(i, 1);
            continue;
          }

          s.x += s.vx * deltaSeconds;
          s.y += s.vy * deltaSeconds;

          const progress = s.life / s.maxLife;
          const opacity = Math.sin(progress * Math.PI) * 0.72;
          const magnitude = Math.hypot(s.vx, s.vy);
          const tailX = s.x - (s.vx / magnitude) * s.length;
          const tailY = s.y - (s.vy / magnitude) * s.length;

          const trail = ctx.createLinearGradient(s.x, s.y, tailX, tailY);
          trail.addColorStop(0, `rgba(255, 246, 220, ${opacity})`);
          trail.addColorStop(0.35, `rgba(223, 185, 108, ${opacity * 0.45})`);
          trail.addColorStop(1, 'rgba(223, 185, 108, 0)');

          ctx.strokeStyle = trail;
          ctx.lineWidth = 1.4;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(s.x, s.y);
          ctx.lineTo(tailX, tailY);
          ctx.stroke();

          ctx.fillStyle = `rgba(255, 249, 232, ${opacity})`;
          ctx.beginPath();
          ctx.arc(s.x, s.y, 1.5, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.globalAlpha = 1;
    }

    if (hasFinePointer) {
      window.addEventListener(
        'pointermove',
        (event) => {
          if (prefersReducedMotion || !width || !height) return;
          parallax.targetX = -((event.clientX / width - 0.5) * 2);
          parallax.targetY = -((event.clientY / height - 0.5) * 2);
        },
        { passive: true }
      );
    }

    resizeCanvas();

    return {
      resize: resizeCanvas,
      render,
    };
  }

  /* ========================================================================
     2. Golden & Heart-Shaped Fireworks Engine (Sprite-Cached, Zero-Alloc Loop)
     ======================================================================== */
  function initFireworks(requestMasterLoop) {
    const canvas = document.getElementById('fireworks');
    if (!canvas) return null;

    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return null;

    let width = 0;
    let height = 0;
    let dpr = 1;
    let isActive = false;
    let showMode = 'grand'; // 'grand' during full-screen midnight celebration, 'ambient' while reading story

    const rockets = [];
    const sparks = [];
    const flashes = [];
    const scheduledTimers = [];
    let nextLaunchDelay = 0;

    // Pre-cached flash & rocket glow sprites
    const goldFlashSprite = createGlowSprite(255, 228, 166, 64, 0.42);
    const heartFlashSprite = createGlowSprite(252, 196, 164, 64, 0.42);
    const rocketHeadSprite = createGlowSprite(255, 244, 210, 24, 0.4);

    const GOLD_PALETTES = [
      // Molten royal gold & pure white brilliance
      [
        { r: 255, g: 255, b: 248 },
        { r: 255, g: 244, b: 210 },
        { r: 247, g: 214, b: 132 },
        { r: 224, g: 174, b: 78 },
        { r: 197, g: 138, b: 54 },
      ],
      // Warm champagne & starlight white
      [
        { r: 255, g: 253, b: 245 },
        { r: 252, g: 236, b: 194 },
        { r: 242, g: 208, b: 138 },
        { r: 224, g: 184, b: 108 },
      ],
      // Romantic champagne, ivory & rose-gold
      [
        { r: 255, g: 250, b: 240 },
        { r: 248, g: 214, b: 146 },
        { r: 244, g: 172, b: 164 },
        { r: 230, g: 188, b: 112 },
      ],
    ];

    const HEART_PALETTE = [
      { r: 255, g: 252, b: 242 }, // Starlight white-gold
      { r: 255, g: 232, b: 178 }, // Bright champagne gold
      { r: 247, g: 202, b: 114 }, // Rich warm gold
      { r: 248, g: 152, b: 160 }, // Romantic rose glow
      { r: 255, g: 194, b: 180 }, // Warm blush champagne
    ];

    function resizeCanvas() {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);

      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function pushSpark(spark) {
      const maxSparks = width < 640 ? 280 : 480;
      if (sparks.length >= maxSparks) {
        sparks.shift();
      }
      sparks.push(spark);
    }

    function launchRocket(options = {}) {
      const startX = options.startX ?? randomRange(width * 0.12, width * 0.88);
      const targetX = options.targetX ?? startX + randomRange(-width * 0.12, width * 0.12);
      const targetY = options.targetY ?? randomRange(height * 0.12, height * 0.44);
      const roll = Math.random();
      const type =
        options.type ??
        (roll < 0.34 ? 'heart' : roll < 0.58 ? 'brocade' : roll < 0.8 ? 'willow' : 'chrysanthemum');
      const scale = options.scale ?? randomRange(0.95, 1.22);
      const duration = randomRange(0.68, 1.05);

      rockets.push({
        startX,
        startY: height + 14,
        x: startX,
        y: height + 14,
        targetX: Math.max(width * 0.1, Math.min(width * 0.9, targetX)),
        targetY,
        elapsed: 0,
        duration,
        type,
        scale,
        trail: [],
      });
    }

    function createBurst(x, y, type, scale = 1) {
      const isCompact = width < 640;

      flashes.push({
        x,
        y,
        radius: (isCompact ? 120 : 195) * scale,
        life: 0,
        maxLife: 0.45,
        sprite: type === 'heart' ? heartFlashSprite : goldFlashSprite,
      });

      if (type === 'heart') {
        createHeartBurst(x, y, isCompact, scale);
      } else if (type === 'brocade') {
        createBrocadeBurst(x, y, isCompact, scale);
      } else if (type === 'willow') {
        createWillowBurst(x, y, isCompact, scale);
      } else {
        createChrysanthemumBurst(x, y, isCompact, scale);
      }
    }

    function createHeartBurst(x, y, isCompact, scaleMultiplier = 1) {
      const scale = (isCompact ? randomRange(7.4, 9.4) : randomRange(10.6, 14.0)) * scaleMultiplier;
      const tilt = randomRange(-0.16, 0.16);
      const cosTilt = Math.cos(tilt);
      const sinTilt = Math.sin(tilt);
      const count = isCompact ? 50 : 76;

      for (let i = 0; i < count; i++) {
        const t = (i / count) * Math.PI * 2;
        const hx = 16 * Math.pow(Math.sin(t), 3);
        const hy = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));

        const rx = hx * cosTilt - hy * sinTilt;
        const ry = hx * sinTilt + hy * cosTilt;
        const speedJitter = randomRange(0.95, 1.05);
        const c = i % 4 === 0 ? HEART_PALETTE[3] : pickRandom(HEART_PALETTE);

        pushSpark({
          x,
          y,
          prevX: x,
          prevY: y,
          vx: rx * scale * speedJitter,
          vy: ry * scale * speedJitter,
          drag: 0.956,
          gravity: 22,
          life: 0,
          maxLife: randomRange(1.85, 2.45),
          size: randomRange(1.8, 2.9),
          twinkle: true,
          strokeRgb: `rgb(${c.r}, ${c.g}, ${c.b})`,
        });
      }

      const innerCount = isCompact ? 20 : 30;
      for (let i = 0; i < innerCount; i++) {
        const t = (i / innerCount) * Math.PI * 2;
        const hx = 16 * Math.pow(Math.sin(t), 3);
        const hy = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
        const rx = hx * cosTilt - hy * sinTilt;
        const ry = hx * sinTilt + hy * cosTilt;

        pushSpark({
          x,
          y,
          prevX: x,
          prevY: y,
          vx: rx * scale * 0.58,
          vy: ry * scale * 0.58,
          drag: 0.95,
          gravity: 18,
          life: 0,
          maxLife: randomRange(1.35, 1.9),
          size: randomRange(1.2, 2.0),
          twinkle: true,
          strokeRgb: 'rgb(255, 251, 236)',
        });
      }
    }

    function createBrocadeBurst(x, y, isCompact, scaleMultiplier = 1) {
      const palette = pickRandom(GOLD_PALETTES);
      const count = isCompact ? 46 : 74;
      const maxSpeed = (isCompact ? 210 : 300) * scaleMultiplier;

      for (let i = 0; i < count; i++) {
        const angle = (i / count) * Math.PI * 2 + randomRange(-0.06, 0.06);
        const layer = i % 3 === 0 ? randomRange(0.55, 0.8) : randomRange(0.84, 1.06);
        const speed = maxSpeed * layer;
        const c = i % 5 === 0 ? { r: 255, g: 254, b: 246 } : pickRandom(palette);

        pushSpark({
          x,
          y,
          prevX: x,
          prevY: y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          drag: 0.96,
          gravity: 54,
          life: 0,
          maxLife: randomRange(1.85, 2.6),
          size: randomRange(1.7, 2.8),
          twinkle: true,
          strokeRgb: `rgb(${c.r}, ${c.g}, ${c.b})`,
        });
      }

      const coreCount = isCompact ? 14 : 22;
      for (let i = 0; i < coreCount; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = randomRange(30, maxSpeed * 0.36);

        pushSpark({
          x,
          y,
          prevX: x,
          prevY: y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          drag: 0.94,
          gravity: 26,
          life: 0,
          maxLife: randomRange(1.2, 1.75),
          size: randomRange(1.3, 2.0),
          twinkle: true,
          strokeRgb: 'rgb(255, 250, 232)',
        });
      }
    }

    function createWillowBurst(x, y, isCompact, scaleMultiplier = 1) {
      const palette = pickRandom(GOLD_PALETTES);
      const count = isCompact ? 42 : 64;
      const maxSpeed = (isCompact ? 190 : 270) * scaleMultiplier;

      for (let i = 0; i < count; i++) {
        const angle = (i / count) * Math.PI * 2 + randomRange(-0.08, 0.08);
        const speed = randomRange(maxSpeed * 0.38, maxSpeed);
        const c = pickRandom(palette);

        pushSpark({
          x,
          y,
          prevX: x,
          prevY: y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          drag: 0.964,
          gravity: 74,
          life: 0,
          maxLife: randomRange(1.75, 2.5),
          size: randomRange(1.5, 2.6),
          twinkle: Math.random() < 0.7,
          strokeRgb: `rgb(${c.r}, ${c.g}, ${c.b})`,
        });
      }
    }

    function createChrysanthemumBurst(x, y, isCompact, scaleMultiplier = 1) {
      const palette = pickRandom(GOLD_PALETTES);
      const outerCount = isCompact ? 40 : 62;
      const outerSpeed = (isCompact ? 185 : 265) * scaleMultiplier;

      for (let i = 0; i < outerCount; i++) {
        const angle = (i / outerCount) * Math.PI * 2 + randomRange(-0.05, 0.05);
        const speed = outerSpeed * randomRange(0.84, 1.08);
        const c = pickRandom(palette);

        pushSpark({
          x,
          y,
          prevX: x,
          prevY: y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          drag: 0.958,
          gravity: 48,
          life: 0,
          maxLife: randomRange(1.45, 2.1),
          size: randomRange(1.6, 2.7),
          twinkle: Math.random() < 0.55,
          strokeRgb: `rgb(${c.r}, ${c.g}, ${c.b})`,
        });
      }

      const innerCount = isCompact ? 16 : 24;
      for (let i = 0; i < innerCount; i++) {
        const angle = (i / innerCount) * Math.PI * 2;
        const speed = outerSpeed * randomRange(0.42, 0.58);

        pushSpark({
          x,
          y,
          prevX: x,
          prevY: y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          drag: 0.95,
          gravity: 34,
          life: 0,
          maxLife: randomRange(1.15, 1.65),
          size: randomRange(1.3, 2.0),
          twinkle: true,
          strokeRgb: 'rgb(255, 252, 238)',
        });
      }
    }

    function scheduleTimer(callback, delayMs) {
      const id = window.setTimeout(callback, delayMs);
      scheduledTimers.push(id);
    }

    function clearScheduledTimers() {
      while (scheduledTimers.length > 0) {
        window.clearTimeout(scheduledTimers.pop());
      }
    }

    function hasWork() {
      return isActive || rockets.length > 0 || sparks.length > 0 || flashes.length > 0;
    }

    function render(deltaSeconds, elapsed) {
      if (!hasWork()) return;

      ctx.clearRect(0, 0, width, height);

      if (isActive && !prefersReducedMotion) {
        nextLaunchDelay -= deltaSeconds;
        if (nextLaunchDelay <= 0) {
          launchRocket();

          if (showMode === 'grand') {
            if (Math.random() < 0.52) {
              scheduleTimer(() => {
                if (isActive) launchRocket();
              }, randomRange(190, 390));
            }
            if (Math.random() < 0.24) {
              scheduleTimer(() => {
                if (isActive) launchRocket({ type: Math.random() < 0.5 ? 'heart' : 'brocade' });
              }, randomRange(440, 700));
            }
            nextLaunchDelay = randomRange(0.85, 1.5);
          } else {
            if (Math.random() < 0.18) {
              scheduleTimer(() => {
                if (isActive) launchRocket({ scale: randomRange(0.85, 1.05) });
              }, randomRange(300, 540));
            }
            nextLaunchDelay = randomRange(2.1, 3.4);
          }
        }
      }

      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.lineCap = 'round';

      // 1. Atmospheric burst flashes (cached sprite)
      for (let i = flashes.length - 1; i >= 0; i--) {
        const f = flashes[i];
        f.life += deltaSeconds;
        if (f.life >= f.maxLife) {
          flashes.splice(i, 1);
          continue;
        }

        const progress = f.life / f.maxLife;
        const alpha = (1 - progress) * 0.3;
        const radius = f.radius * (0.55 + progress * 0.72);

        ctx.globalAlpha = alpha;
        ctx.drawImage(f.sprite, f.x - radius, f.y - radius, radius * 2, radius * 2);
      }

      // 2. Ascending golden rockets
      for (let i = rockets.length - 1; i >= 0; i--) {
        const rocket = rockets[i];
        rocket.elapsed += deltaSeconds;
        const t = Math.min(1, rocket.elapsed / rocket.duration);
        const easeOut = 1 - Math.pow(1 - t, 2.2);

        rocket.x = rocket.startX + (rocket.targetX - rocket.startX) * t;
        rocket.y = rocket.startY + (rocket.targetY - rocket.startY) * easeOut;

        rocket.trail.push({ x: rocket.x, y: rocket.y });
        if (rocket.trail.length > 8) rocket.trail.shift();

        if (rocket.trail.length > 1) {
          ctx.strokeStyle = 'rgb(247, 224, 168)';
          for (let j = 1; j < rocket.trail.length; j++) {
            const prev = rocket.trail[j - 1];
            const curr = rocket.trail[j];
            const ratio = j / rocket.trail.length;

            ctx.globalAlpha = ratio * 0.72;
            ctx.lineWidth = 1.2 + ratio * 1.4;
            ctx.beginPath();
            ctx.moveTo(prev.x, prev.y);
            ctx.lineTo(curr.x, curr.y);
            ctx.stroke();
          }
        }

        ctx.globalAlpha = 0.92;
        ctx.drawImage(rocketHeadSprite, rocket.x - 9, rocket.y - 9, 18, 18);

        if (t >= 1) {
          createBurst(rocket.x, rocket.y, rocket.type, rocket.scale);
          rockets.splice(i, 1);
        }
      }

      // 3. Burst sparks (fast velocity-streak lines + glowing cores, zero gradient allocs)
      const frameScale = deltaSeconds * 60;
      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i];
        s.life += deltaSeconds;

        if (s.life >= s.maxLife) {
          sparks.splice(i, 1);
          continue;
        }

        s.prevX = s.x;
        s.prevY = s.y;

        const dragFactor = Math.pow(s.drag, frameScale);
        s.vx *= dragFactor;
        s.vy = s.vy * dragFactor + s.gravity * deltaSeconds;
        s.x += s.vx * deltaSeconds;
        s.y += s.vy * deltaSeconds;

        const progress = s.life / s.maxLife;
        let alpha = Math.pow(1 - progress, 1.45);
        if (s.twinkle && progress > 0.45) {
          alpha *= 0.55 + 0.45 * Math.sin(elapsed * 26 + i * 1.7);
        }

        if (alpha <= 0.015) continue;

        // Silky velocity-based streak (avoids per-spark arrays & LinearGradient allocations)
        const tailX = s.x - s.vx * 0.055;
        const tailY = s.y - s.vy * 0.055;

        ctx.globalAlpha = alpha * 0.78;
        ctx.strokeStyle = s.strokeRgb;
        ctx.lineWidth = s.size * 0.9;
        ctx.beginPath();
        ctx.moveTo(tailX, tailY);
        ctx.lineTo(s.x, s.y);
        ctx.stroke();

        ctx.globalAlpha = alpha;
        ctx.fillStyle = 'rgb(255, 250, 236)';
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.size * (0.65 + (1 - progress) * 0.35), 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.restore();
    }

    function startCelebrationShow() {
      if (isActive) return;
      isActive = true;
      showMode = 'grand';
      nextLaunchDelay = 3.1;

      if (prefersReducedMotion) return;

      requestMasterLoop();

      // Grand choreographed midnight opening spectacle
      launchRocket({
        startX: width * 0.24,
        targetX: width * 0.22,
        targetY: height * 0.26,
        type: 'brocade',
        scale: 1.16,
      });

      scheduleTimer(() => {
        if (!isActive) return;
        launchRocket({
          startX: width * 0.76,
          targetX: width * 0.78,
          targetY: height * 0.25,
          type: 'brocade',
          scale: 1.16,
        });
      }, 220);

      scheduleTimer(() => {
        if (!isActive) return;
        launchRocket({
          startX: width * 0.5,
          targetX: width * 0.5,
          targetY: height * 0.22,
          type: 'heart',
          scale: 1.24,
        });
      }, 500);

      scheduleTimer(() => {
        if (!isActive) return;
        launchRocket({
          startX: width * 0.18,
          targetX: width * 0.19,
          targetY: height * 0.34,
          type: 'willow',
          scale: 1.08,
        });
        launchRocket({
          startX: width * 0.82,
          targetX: width * 0.81,
          targetY: height * 0.34,
          type: 'chrysanthemum',
          scale: 1.08,
        });
      }, 980);

      scheduleTimer(() => {
        if (!isActive) return;
        launchRocket({
          startX: width * 0.34,
          targetX: width * 0.32,
          targetY: height * 0.28,
          type: 'heart',
          scale: 1.1,
        });
        launchRocket({
          startX: width * 0.66,
          targetX: width * 0.68,
          targetY: height * 0.28,
          type: 'heart',
          scale: 1.1,
        });
      }, 1560);

      scheduleTimer(() => {
        if (!isActive) return;
        launchRocket({
          startX: width * 0.5,
          targetX: width * 0.5,
          targetY: height * 0.18,
          type: 'brocade',
          scale: 1.28,
        });
      }, 2220);
    }

    function setMode(mode) {
      showMode = mode === 'ambient' ? 'ambient' : 'grand';
    }

    function stopCelebrationShow() {
      isActive = false;
      clearScheduledTimers();
      rockets.length = 0;
      sparks.length = 0;
      flashes.length = 0;
      ctx.clearRect(0, 0, width, height);
    }

    // Interactive celebration touch: click/tap sky to launch a heart or golden firework
    function handlePointerDown(event) {
      if (!isActive || prefersReducedMotion) return;
      if (event.target && event.target.closest('a, button, .letter-card, .music-player, .story-intro')) return;
      const targetX = event.clientX;
      const targetY = Math.min(event.clientY, height * 0.65);
      const type = Math.random() < 0.55 ? 'heart' : pickRandom(['brocade', 'willow', 'chrysanthemum']);
      launchRocket({
        startX: Math.max(width * 0.15, Math.min(width * 0.85, targetX + randomRange(-60, 60))),
        targetX,
        targetY: Math.max(height * 0.12, targetY),
        type,
      });
      requestMasterLoop();
    }

    window.addEventListener('pointerdown', handlePointerDown, { passive: true });
    resizeCanvas();

    return {
      resize: resizeCanvas,
      render,
      hasWork,
      start: startCelebrationShow,
      stop: stopCelebrationShow,
      setMode,
    };
  }

  /* ========================================================================
     3. Midnight Lock & Live Countdown Controller (Jan 1, 2027 00:00:00 PKT)
     ======================================================================== */
  function initCountdown(fireworks, musicController) {
    // Real target: January 1, 2027 at 12:00 AM Pakistan Standard Time (UTC+05:00)
    const REAL_TARGET_TIMESTAMP_MS = Date.parse('2027-01-01T00:00:00+05:00');

    const countdownView = document.getElementById('countdown-view');
    const celebrationView = document.getElementById('celebration-view');
    const unlockStoryBtn = document.getElementById('unlock-story-btn');
    const celebrationMemoriesCta = document.getElementById('celebration-memories-cta');
    const storyContent = document.getElementById('story-content');
    const scrollCue = document.getElementById('scroll-cue');
    const elements = {
      days: document.getElementById('cd-days'),
      hours: document.getElementById('cd-hours'),
      minutes: document.getElementById('cd-minutes'),
      seconds: document.getElementById('cd-seconds'),
    };

    if (!countdownView || !celebrationView || !elements.days) return null;

    const lastValues = {
      days: null,
      hours: null,
      minutes: null,
      seconds: null,
    };

    let activeTargetMs = REAL_TARGET_TIMESTAMP_MS;
    let timerId = null;
    let hasUnlockedMidnight = false;

    function padTwo(value) {
      return String(value).padStart(2, '0');
    }

    function updateUnit(key, formattedValue) {
      const el = elements[key];
      if (!el || lastValues[key] === formattedValue) return;

      const isInitialRender = lastValues[key] === null;
      lastValues[key] = formattedValue;
      el.textContent = formattedValue;

      if (!isInitialRender && !prefersReducedMotion) {
        el.classList.remove('is-ticking');
        void el.offsetWidth; // trigger clean reflow for subtle tick glow
        el.classList.add('is-ticking');
      }
    }

    function enforceMidnightLock() {
      document.body.classList.add('midnight-locked');
      if (storyContent) storyContent.hidden = true;
      if (scrollCue) scrollCue.hidden = true;
      if (celebrationMemoriesCta) celebrationMemoriesCta.hidden = true;
      if (unlockStoryBtn) {
        unlockStoryBtn.hidden = false;
        unlockStoryBtn.disabled = false;
      }
      if (musicController) musicController.lockBeforeMidnight();
    }

    function triggerCelebration(instant = false) {
      if (hasUnlockedMidnight) return;
      hasUnlockedMidnight = true;

      if (timerId !== null) {
        window.clearTimeout(timerId);
        timerId = null;
      }

      document.body.classList.add('is-celebrating');

      const revealCelebrationView = () => {
        countdownView.hidden = true;
        celebrationView.hidden = false;
        window.requestAnimationFrame(() => {
          celebrationView.classList.add('is-visible');
        });
        if (fireworks) fireworks.start();
      };

      if (instant || prefersReducedMotion) {
        revealCelebrationView();
      } else {
        countdownView.classList.add('is-exiting');
        // Launch opening celebration spectacle as the transition begins
        if (fireworks) fireworks.start();
        window.setTimeout(() => {
          countdownView.hidden = true;
          celebrationView.hidden = false;
          window.requestAnimationFrame(() => {
            celebrationView.classList.add('is-visible');
          });
        }, 720);
      }
    }

    function resetCountdown(targetTimestampMs = REAL_TARGET_TIMESTAMP_MS) {
      activeTargetMs = targetTimestampMs;
      hasUnlockedMidnight = false;
      lastValues.days = null;
      lastValues.hours = null;
      lastValues.minutes = null;
      lastValues.seconds = null;

      if (timerId !== null) {
        window.clearTimeout(timerId);
        timerId = null;
      }

      document.body.classList.remove('is-celebrating', 'intro-locked');
      if (fireworks) fireworks.stop();

      celebrationView.classList.remove('is-visible');
      celebrationView.hidden = true;
      countdownView.classList.remove('is-exiting');
      countdownView.hidden = false;

      enforceMidnightLock();
      window.scrollTo({ top: 0, behavior: 'auto' });
      tick();
    }

    /**
     * Temporary test helper: runs a live N-second countdown to verify exact
     * automatic midnight unlock without altering the real Jan 1, 2027 PKT target.
     */
    function startTestCountdown(seconds = 5) {
      const clampedSeconds = Math.max(1, Math.min(60, Number(seconds) || 5));
      resetCountdown(Date.now() + clampedSeconds * 1000);
    }

    function tick() {
      const remainingMs = activeTargetMs - Date.now();

      if (remainingMs <= 0) {
        const wasAlreadyPastMidnight = lastValues.seconds === null;
        updateUnit('days', '00');
        updateUnit('hours', '00');
        updateUnit('minutes', '00');
        updateUnit('seconds', '00');
        triggerCelebration(wasAlreadyPastMidnight);
        return;
      }

      const totalSeconds = Math.ceil(remainingMs / 1000);
      const days = Math.floor(totalSeconds / 86400);
      const hours = Math.floor((totalSeconds % 86400) / 3600);
      const minutes = Math.floor((totalSeconds % 3600) / 60);
      const seconds = totalSeconds % 60;

      updateUnit('days', padTwo(days));
      updateUnit('hours', padTwo(hours));
      updateUnit('minutes', padTwo(minutes));
      updateUnit('seconds', padTwo(seconds));

      // Align next tick cleanly to the exact second boundary
      const delayToNextSecond = (remainingMs % 1000) || 1000;
      timerId = window.setTimeout(tick, Math.max(50, delayToNextSecond));
    }

    // Unlock button transitions from Midnight Celebration -> Story Intro (START OUR STORY)
    if (unlockStoryBtn) {
      unlockStoryBtn.addEventListener('click', () => {
        if (!hasUnlockedMidnight) return;
        unlockStoryBtn.disabled = true;
        unlockStoryBtn.hidden = true;
        if (celebrationMemoriesCta) celebrationMemoriesCta.hidden = false;
        if (musicController) musicController.openStoryIntro();
      });
    }

    // Ensure lock state on initial load before checking time
    enforceMidnightLock();

    // Prevent pre-midnight hash navigation jumps if user reloads with #memories etc.
    if (window.location.hash && Date.now() < REAL_TARGET_TIMESTAMP_MS) {
      window.scrollTo(0, 0);
    }

    // Private owner preview / test modes (never alter the real Jan 1, 2027 PKT target)
    const params = new URLSearchParams(window.location.search);
    const previewMode = params.get('preview');
    const testParam = params.get('test');

    if (previewMode === 'unlocked' || previewMode === 'midnight') {
      triggerCelebration(true);
    } else if (testParam !== null) {
      const testSeconds = testParam === '' || testParam === 'countdown' ? 5 : Number(testParam);
      startTestCountdown(Number.isFinite(testSeconds) && testSeconds > 0 ? testSeconds : 5);
    } else {
      tick();
    }

    return {
      triggerCelebration,
      resetCountdown: () => resetCountdown(REAL_TARGET_TIMESTAMP_MS),
      startTestCountdown,
      syncNow: () => {
        if (!hasUnlockedMidnight) {
          if (timerId !== null) {
            window.clearTimeout(timerId);
            timerId = null;
          }
          tick();
        }
      },
    };
  }

  /* ========================================================================
     Shared Ambient Floating Hearts & Golden Particles Helper
     ======================================================================== */
  function populateFloatingAmbience(container, options = {}) {
    if (!container || prefersReducedMotion) return;

    const isCompact = window.innerWidth < 640;
    const heartCount = isCompact ? (options.mobileHearts ?? 10) : (options.desktopHearts ?? 16);
    const moteCount = isCompact ? (options.mobileMotes ?? 14) : (options.desktopMotes ?? 24);
    const heartColors = [
      'rgba(247, 224, 168, 0.42)',
      'rgba(235, 176, 164, 0.44)',
      'rgba(223, 185, 108, 0.36)',
      'rgba(246, 152, 162, 0.36)',
    ];

    const heartSvgPath =
      'M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z';

    const fragment = document.createDocumentFragment();

    for (let i = 0; i < heartCount; i++) {
      const heart = document.createElement('span');
      heart.className = 'floating-heart';
      const size = randomRange(11, 20);
      heart.style.left = `${randomRange(4, 96)}%`;
      heart.style.top = `${randomRange(16, 98)}%`;
      heart.style.setProperty('--float-duration', `${randomRange(11, 19).toFixed(1)}s`);
      heart.style.setProperty('--float-delay', `${(-randomRange(0, 18)).toFixed(1)}s`);
      heart.style.setProperty('--float-drift', `${randomRange(-36, 36).toFixed(0)}px`);
      heart.style.setProperty('--float-rise', `${(-randomRange(240, 440)).toFixed(0)}px`);
      heart.style.setProperty('--float-rotate', `${randomRange(-18, 18).toFixed(0)}deg`);
      heart.style.setProperty('--float-opacity', randomRange(0.24, 0.52).toFixed(2));
      heart.style.setProperty('--heart-color', pickRandom(heartColors));

      heart.innerHTML = `<svg viewBox="0 0 24 24" width="${size.toFixed(0)}" height="${size.toFixed(0)}" fill="currentColor" aria-hidden="true"><path d="${heartSvgPath}"/></svg>`;
      fragment.appendChild(heart);
    }

    for (let i = 0; i < moteCount; i++) {
      const mote = document.createElement('span');
      mote.className = 'floating-mote';
      const size = randomRange(2.5, 5.5);
      mote.style.width = `${size.toFixed(1)}px`;
      mote.style.height = `${size.toFixed(1)}px`;
      mote.style.left = `${randomRange(3, 97)}%`;
      mote.style.top = `${randomRange(12, 98)}%`;
      mote.style.setProperty('--float-duration', `${randomRange(9, 17).toFixed(1)}s`);
      mote.style.setProperty('--float-delay', `${(-randomRange(0, 16)).toFixed(1)}s`);
      mote.style.setProperty('--float-drift', `${randomRange(-28, 28).toFixed(0)}px`);
      mote.style.setProperty('--float-rise', `${(-randomRange(200, 380)).toFixed(0)}px`);
      mote.style.setProperty('--float-opacity', randomRange(0.26, 0.62).toFixed(2));
      fragment.appendChild(mote);
    }

    container.appendChild(fragment);
  }

  /* ========================================================================
     4. Our Beautiful Memories — Reveal Animations & Viewport-Paused Ambience
     ======================================================================== */
  function initMemoriesSection() {
    // Cinematic scroll reveal via IntersectionObserver
    const revealElements = document.querySelectorAll('[data-reveal]');
    if (revealElements.length > 0) {
      if (prefersReducedMotion || !('IntersectionObserver' in window)) {
        revealElements.forEach((el) => el.classList.add('is-revealed'));
      } else {
        const observer = new IntersectionObserver(
          (entries) => {
            entries.forEach((entry) => {
              if (entry.isIntersecting) {
                entry.target.classList.add('is-revealed');
                observer.unobserve(entry.target);
              }
            });
          },
          {
            threshold: 0.16,
            rootMargin: '0px 0px -48px 0px',
          }
        );

        revealElements.forEach((el) => observer.observe(el));
      }
    }

    // Pause off-screen section ambient animations automatically to save GPU/CPU
    const ambientSections = document.querySelectorAll('#memories, #love-letter, #forever');
    if (ambientSections.length > 0) {
      if (!('IntersectionObserver' in window)) {
        ambientSections.forEach((el) => el.classList.add('is-in-view'));
      } else {
        const sectionObserver = new IntersectionObserver(
          (entries) => {
            entries.forEach((entry) => {
              entry.target.classList.toggle('is-in-view', entry.isIntersecting);
            });
          },
          { rootMargin: '80px 0px 80px 0px' }
        );
        ambientSections.forEach((el) => sectionObserver.observe(el));
      }
    }

    // Populate lightweight floating hearts & golden dust particles in the memories sky
    populateFloatingAmbience(document.getElementById('memories-ambience'), {
      mobileHearts: 5,
      desktopHearts: 7,
      mobileMotes: 6,
      desktopMotes: 9,
    });
  }

  /* ========================================================================
     5. A Letter From My Heart — Interactive Envelope & Writing Reveal
     ======================================================================== */
  function initLoveLetterSection(musicController) {
    const envelopeStage = document.getElementById('envelope-stage');
    const envelopeTrigger = document.getElementById('envelope-trigger');
    const envelopeSparkles = document.getElementById('envelope-sparkles');
    const letterCard = document.getElementById('letter-card');
    const recipientEl = document.getElementById('letter-recipient');
    const bodyEl = document.getElementById('letter-body');
    const signatureEl = document.getElementById('letter-signature');
    const controlsEl = document.getElementById('letter-controls');
    const skipBtn = document.getElementById('letter-skip-btn');

    if (!envelopeStage || !envelopeTrigger || !letterCard || !recipientEl || !bodyEl || !signatureEl) {
      return;
    }

    // Populate lightweight floating hearts & golden dust in the letter section
    populateFloatingAmbience(document.getElementById('letter-ambience'), {
      mobileHearts: 4,
      desktopHearts: 5,
      mobileMotes: 5,
      desktopMotes: 7,
    });

    // Exact love letter content
    const LETTER_RECIPIENT = 'To My Begum, Mrs. Moiz Raj ❤️';
    const LETTER_PARAGRAPHS = [
      {
        text: 'As we step into 2027, I want you to know that I am not just wishing for another beautiful year with you. I am promising to keep choosing you, standing beside you, and building a better future with you. ✨',
        className: 'letter-paragraph',
      },
      {
        text: 'I promise you loyalty, honesty and support, not only when life is easy, but especially when things get difficult. 🤝❤️',
        className: 'letter-paragraph',
      },
      {
        text: "And one thing I want you to remember: your dream of becoming a doctor 🩺 matters to me just as much as it matters to you. I want to see you achieve it, wear that doctor's coat with pride, and look back knowing that I was there cheering for you through every difficult step. 🥹",
        className: 'letter-paragraph',
      },
      {
        text: "I don't know exactly what the future holds, but I know what I want in it: you, your happiness 🌸, your success, and a life where we never have to face the difficult days alone. 🫶",
        className: 'letter-paragraph',
      },
      {
        text: 'Happy New Year 2027, Begum. ❤️✨',
        className: 'letter-paragraph letter-paragraph--closing',
      },
    ];
    const LETTER_SIGNATURE = [
      { text: 'With love,', className: 'letter-signature-line' },
      { text: 'YOUR MIYAN G ❤️', className: 'letter-signature-name' },
    ];

    let isOpened = false;
    let isTyping = false;
    let typingTimerId = null;

    /**
     * Splits text into grapheme clusters so emojis like ❤️ appear atomically.
     */
    function splitGraphemes(text) {
      if (typeof Intl !== 'undefined' && typeof Intl.Segmenter === 'function') {
        const segmenter = new Intl.Segmenter('en', { granularity: 'grapheme' });
        return Array.from(segmenter.segment(text), (part) => part.segment);
      }

      const codePoints = Array.from(text);
      const clusters = [];
      for (let i = 0; i < codePoints.length; i++) {
        const char = codePoints[i];
        if (char === '\uFE0F' && clusters.length > 0) {
          clusters[clusters.length - 1] += char;
        } else {
          clusters.push(char);
        }
      }
      return clusters;
    }

    function createSealSparkles() {
      if (!envelopeSparkles || prefersReducedMotion) return;
      envelopeSparkles.innerHTML = '';

      const sparkCount = 16;
      const fragment = document.createDocumentFragment();
      for (let i = 0; i < sparkCount; i++) {
        const spark = document.createElement('span');
        spark.className = 'seal-spark';
        const angle = (i / sparkCount) * Math.PI * 2 + randomRange(-0.18, 0.18);
        const distance = randomRange(44, 108);
        spark.style.setProperty('--spark-x', `${(Math.cos(angle) * distance).toFixed(1)}px`);
        spark.style.setProperty('--spark-y', `${(Math.sin(angle) * distance).toFixed(1)}px`);
        spark.style.setProperty('--spark-size', `${randomRange(3.5, 6.5).toFixed(1)}px`);
        fragment.appendChild(spark);
      }
      envelopeSparkles.appendChild(fragment);
    }

    function buildLetterSegments() {
      recipientEl.textContent = '';
      bodyEl.innerHTML = '';
      signatureEl.innerHTML = '';

      const segments = [
        {
          createEl: () => recipientEl,
          chars: splitGraphemes(LETTER_RECIPIENT),
          pauseAfter: 520,
          baseSpeed: 36,
        },
      ];

      LETTER_PARAGRAPHS.forEach((item) => {
        segments.push({
          createEl: () => {
            const p = document.createElement('p');
            p.className = item.className;
            bodyEl.appendChild(p);
            return p;
          },
          chars: splitGraphemes(item.text),
          pauseAfter: 440,
          baseSpeed: 24,
        });
      });

      LETTER_SIGNATURE.forEach((item, index) => {
        segments.push({
          createEl: () => {
            const span = document.createElement('span');
            span.className = item.className;
            signatureEl.appendChild(span);
            return span;
          },
          chars: splitGraphemes(item.text),
          pauseAfter: index === 0 ? 320 : 0,
          baseSpeed: 34,
        });
      });

      return segments;
    }

    function renderCompleteLetterImmediately() {
      if (typingTimerId !== null) {
        window.clearTimeout(typingTimerId);
        typingTimerId = null;
      }
      isTyping = false;

      recipientEl.textContent = LETTER_RECIPIENT;
      bodyEl.innerHTML = '';
      LETTER_PARAGRAPHS.forEach((item) => {
        const p = document.createElement('p');
        p.className = item.className;
        p.textContent = item.text;
        bodyEl.appendChild(p);
      });

      signatureEl.innerHTML = '';
      LETTER_SIGNATURE.forEach((item) => {
        const span = document.createElement('span');
        span.className = item.className;
        span.textContent = item.text;
        signatureEl.appendChild(span);
      });

      if (controlsEl) controlsEl.hidden = true;
    }

    function startWritingReveal() {
      if (prefersReducedMotion) {
        renderCompleteLetterImmediately();
        return;
      }

      const segments = buildLetterSegments();
      const cursor = document.createElement('span');
      cursor.className = 'typing-cursor';
      cursor.setAttribute('aria-hidden', 'true');

      isTyping = true;
      if (controlsEl) controlsEl.hidden = false;

      let segmentIndex = 0;
      let charIndex = 0;
      let currentElement = null;

      function typeNextCharacter() {
        if (!isTyping) return;

        if (segmentIndex >= segments.length) {
          cursor.remove();
          isTyping = false;
          if (controlsEl) controlsEl.hidden = true;
          return;
        }

        const current = segments[segmentIndex];
        if (charIndex === 0) {
          currentElement = current.createEl();
          currentElement.textContent = '';
          currentElement.appendChild(cursor);
        }

        if (charIndex < current.chars.length) {
          const nextChar = current.chars[charIndex];
          cursor.insertAdjacentText('beforebegin', nextChar);
          charIndex += 1;

          // Natural cadence pauses on punctuation for realistic writing feel
          let delay = current.baseSpeed + randomRange(-5, 9);
          if (nextChar === ',' || nextChar === ';') {
            delay += 130;
          } else if (nextChar === '.' || nextChar === ':' || nextChar === '!' || nextChar === '?') {
            delay += 260;
          } else if (nextChar === ' ') {
            delay = Math.max(14, delay * 0.72);
          }

          typingTimerId = window.setTimeout(typeNextCharacter, delay);
        } else {
          segmentIndex += 1;
          charIndex = 0;
          currentElement = null;
          typingTimerId = window.setTimeout(typeNextCharacter, current.pauseAfter);
        }
      }

      typingTimerId = window.setTimeout(typeNextCharacter, 320);
    }

    function openEnvelope() {
      if (isOpened) return;
      isOpened = true;

      envelopeTrigger.setAttribute('aria-expanded', 'true');
      envelopeTrigger.disabled = true;

      // Smoothly ramp background music from 20% to 85% only when the letter opens
      if (musicController) {
        musicController.onLetterOpened();
      }

      if (prefersReducedMotion) {
        envelopeStage.hidden = true;
        letterCard.hidden = false;
        letterCard.classList.add('is-visible');
        renderCompleteLetterImmediately();
        return;
      }

      envelopeTrigger.classList.add('is-opening');
      createSealSparkles();

      // Step 1: Flap opens & inner letter glides up; Step 2: Envelope fades gracefully
      window.setTimeout(() => {
        envelopeStage.classList.add('is-fading-out');
      }, 920);

      // Step 3: Reveal full letter card & begin writing effect
      window.setTimeout(() => {
        envelopeStage.hidden = true;
        letterCard.hidden = false;
        window.requestAnimationFrame(() => {
          letterCard.classList.add('is-visible');
          startWritingReveal();
        });
      }, 1520);
    }

    // Envelope opens strictly through explicit user interaction
    envelopeTrigger.addEventListener('click', openEnvelope);

    if (skipBtn) {
      skipBtn.addEventListener('click', renderCompleteLetterImmediately);
    }
  }

  /* ========================================================================
     6. Cinematic Background Music Controller
     ======================================================================== */
  function initBackgroundMusic(fireworks) {
    const audio = document.getElementById('bg-music');
    const storyIntro = document.getElementById('story-intro');
    const startStoryBtn = document.getElementById('start-story-btn');
    const storyContent = document.getElementById('story-content');
    const scrollCue = document.getElementById('scroll-cue');
    const musicPlayer = document.getElementById('music-player');
    const toggleBtn = document.getElementById('music-toggle-btn');
    const muteBtn = document.getElementById('music-mute-btn');

    if (!audio || !storyIntro || !startStoryBtn || !musicPlayer || !toggleBtn || !muteBtn) {
      document.body.classList.remove('intro-locked', 'midnight-locked');
      return null;
    }

    const INITIAL_VOLUME = 0.2;
    const CLIMAX_VOLUME = 0.85;
    const CLIMAX_RAMP_MS = 4500;

    let isIntroUnlocked = false;
    let storyStarted = false;
    let isPlayPending = false;
    let hasSwelledOnLetterOpen = false;
    let currentTargetVolume = INITIAL_VOLUME;
    let activeVolumeLevel = 0;
    let volumeRampFrameId = null;

    // Optional Web Audio GainNode strictly for hosted devices where audio.volume is read-only (e.g. iOS Safari)
    let audioContext = null;
    let gainNode = null;
    let useGainNode = false;

    function applyVolume(level) {
      const clamped = Math.max(0, Math.min(1, level));
      activeVolumeLevel = clamped;

      if (useGainNode && gainNode && audioContext) {
        gainNode.gain.setTargetAtTime(audio.muted ? 0 : clamped, audioContext.currentTime, 0.03);
      } else {
        audio.volume = clamped;
      }
    }

    function setupVolumeEngine() {
      // Test whether HTMLAudioElement.volume is writable
      const probe = 0.2;
      audio.volume = probe;
      const isVolumeWritable = Math.abs(audio.volume - probe) < 0.02;

      if (!isVolumeWritable && window.location.protocol !== 'file:') {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (AudioCtx && !audioContext) {
          try {
            audioContext = new AudioCtx();
            const source = audioContext.createMediaElementSource(audio);
            gainNode = audioContext.createGain();
            gainNode.gain.value = 0.02;
            source.connect(gainNode);
            gainNode.connect(audioContext.destination);
            useGainNode = true;
          } catch (_err) {
            useGainNode = false;
          }
        }
      }
    }

    function cancelVolumeRamp() {
      if (volumeRampFrameId !== null) {
        window.cancelAnimationFrame(volumeRampFrameId);
        volumeRampFrameId = null;
      }
    }

    /**
     * Smoothly eases audio volume to target without restarting playback.
     */
    function rampVolume(targetVolume, durationMs) {
      cancelVolumeRamp();
      currentTargetVolume = Math.max(0, Math.min(1, targetVolume));

      const startVolume = activeVolumeLevel;
      const delta = currentTargetVolume - startVolume;
      if (Math.abs(delta) < 0.004 || durationMs <= 0) {
        applyVolume(currentTargetVolume);
        return;
      }

      const startTime = performance.now();

      function step(now) {
        const progress = Math.min(1, (now - startTime) / durationMs);
        // Smooth cinematic cubic ease-in-out
        const eased =
          progress < 0.5
            ? 4 * progress * progress * progress
            : 1 - Math.pow(-2 * progress + 2, 3) / 2;

        applyVolume(startVolume + delta * eased);

        if (progress < 1) {
          volumeRampFrameId = window.requestAnimationFrame(step);
        } else {
          volumeRampFrameId = null;
        }
      }

      volumeRampFrameId = window.requestAnimationFrame(step);
    }

    function syncPlayerUI() {
      const isPlaying = !audio.paused && !audio.ended;
      const isMuted = audio.muted;

      musicPlayer.classList.toggle('is-playing', isPlaying);
      musicPlayer.classList.toggle('is-muted', isMuted);

      toggleBtn.setAttribute('aria-pressed', String(isPlaying));
      toggleBtn.setAttribute('aria-label', isPlaying ? 'Pause background music' : 'Play background music');

      muteBtn.setAttribute('aria-pressed', String(isMuted));
      muteBtn.setAttribute('aria-label', isMuted ? 'Unmute background music' : 'Mute background music');
    }

    function safePlay() {
      if (!audio.paused || isPlayPending) return;
      isPlayPending = true;

      if (audioContext && audioContext.state === 'suspended') {
        audioContext.resume().catch(() => {});
      }

      const playPromise = audio.play();
      if (playPromise && typeof playPromise.then === 'function') {
        playPromise
          .then(() => {
            isPlayPending = false;
            syncPlayerUI();
          })
          .catch(() => {
            isPlayPending = false;
            syncPlayerUI();
          });
      } else {
        isPlayPending = false;
        syncPlayerUI();
      }
    }

    function lockBeforeMidnight() {
      isIntroUnlocked = false;
      storyIntro.classList.add('is-hidden');
      storyIntro.hidden = true;
      startStoryBtn.disabled = true;
    }

    function openStoryIntro() {
      if (storyStarted) return;
      isIntroUnlocked = true;
      document.body.classList.add('intro-locked');
      startStoryBtn.disabled = false;
      storyIntro.hidden = false;
      window.requestAnimationFrame(() => {
        storyIntro.classList.remove('is-hidden');
      });
    }

    function startStory() {
      if (!isIntroUnlocked || storyStarted) return;
      storyStarted = true;
      startStoryBtn.disabled = true;

      setupVolumeEngine();
      applyVolume(0.02);
      safePlay();
      rampVolume(INITIAL_VOLUME, 1200);

      // Reveal the full love story content and unlock scrolling
      if (storyContent) storyContent.hidden = false;
      if (scrollCue) scrollCue.hidden = false;
      if (fireworks) fireworks.setMode('ambient');

      document.body.classList.remove('intro-locked', 'midnight-locked');
      storyIntro.classList.add('is-hidden');

      musicPlayer.hidden = false;
      window.requestAnimationFrame(() => {
        musicPlayer.classList.add('is-visible');
        syncPlayerUI();
      });

      window.setTimeout(() => {
        storyIntro.hidden = true;
      }, 1050);
    }

    function triggerLetterVolumeSwell() {
      if (!storyStarted || hasSwelledOnLetterOpen) return;
      hasSwelledOnLetterOpen = true;

      // Respect manual mute/pause: never auto-unmute, auto-play, or restart the song
      if (audio.paused || audio.muted) {
        currentTargetVolume = CLIMAX_VOLUME;
        applyVolume(CLIMAX_VOLUME);
        return;
      }

      // Smoothly ramp the continuously playing track from 20% to 85% over 4.5 seconds
      rampVolume(CLIMAX_VOLUME, CLIMAX_RAMP_MS);
    }

    startStoryBtn.addEventListener('click', startStory);

    toggleBtn.addEventListener('click', () => {
      if (audio.paused) {
        safePlay();
        rampVolume(currentTargetVolume, 500);
      } else {
        cancelVolumeRamp();
        audio.pause();
        syncPlayerUI();
      }
    });

    muteBtn.addEventListener('click', () => {
      audio.muted = !audio.muted;
      if (useGainNode && gainNode && audioContext) {
        gainNode.gain.setTargetAtTime(audio.muted ? 0 : activeVolumeLevel, audioContext.currentTime, 0.04);
      }
      syncPlayerUI();
    });

    audio.addEventListener('play', syncPlayerUI);
    audio.addEventListener('pause', syncPlayerUI);
    audio.addEventListener('volumechange', syncPlayerUI);

    return {
      lockBeforeMidnight,
      openStoryIntro,
      onLetterOpened: triggerLetterVolumeSwell,
    };
  }

  /* ========================================================================
     7. Final Romantic Ending Section — Floating Hearts & Golden Particles
     ======================================================================== */
  function initFinaleSection() {
    populateFloatingAmbience(document.getElementById('finale-ambience'), {
      mobileHearts: 5,
      desktopHearts: 7,
      mobileMotes: 6,
      desktopMotes: 9,
    });
  }

  /* ========================================================================
     Unified Single Master Animation Loop & Global Lifecycle Management
     ======================================================================== */
  let masterFrameId = null;
  let lastMasterTimestamp = 0;
  let lastStarfieldTimestamp = 0;

  const starfield = initStarfield();
  const fireworks = initFireworks(startMasterLoop);
  const musicController = initBackgroundMusic(fireworks);
  const countdown = initCountdown(fireworks, musicController);
  initMemoriesSection();
  initLoveLetterSection(musicController);
  initFinaleSection();

  function renderMasterFrame(timestamp) {
    if (document.hidden) {
      masterFrameId = null;
      return;
    }

    const deltaSeconds = lastMasterTimestamp
      ? Math.min((timestamp - lastMasterTimestamp) / 1000, 0.05)
      : 0.016;
    lastMasterTimestamp = timestamp;
    const elapsed = timestamp * 0.001;

    const fireworksActive = Boolean(fireworks && fireworks.hasWork());

    // Render starfield at ~30fps when idle (half the GPU work) or smoothly alongside fireworks
    const starInterval = fireworksActive ? 32 : 34;
    if (starfield && (prefersReducedMotion || timestamp - lastStarfieldTimestamp >= starInterval)) {
      const starDelta = lastStarfieldTimestamp
        ? Math.min((timestamp - lastStarfieldTimestamp) / 1000, 0.08)
        : deltaSeconds;
      lastStarfieldTimestamp = timestamp;
      starfield.render(starDelta, elapsed);
    }

    if (fireworksActive) {
      fireworks.render(deltaSeconds, elapsed);
    }

    if (!prefersReducedMotion) {
      masterFrameId = window.requestAnimationFrame(renderMasterFrame);
    } else {
      masterFrameId = null;
    }
  }

  function startMasterLoop() {
    if (document.hidden) return;
    if (prefersReducedMotion) {
      if (starfield) starfield.render(0, performance.now() * 0.001);
      return;
    }
    if (masterFrameId === null) {
      lastMasterTimestamp = 0;
      lastStarfieldTimestamp = 0;
      masterFrameId = window.requestAnimationFrame(renderMasterFrame);
    }
  }

  function stopMasterLoop() {
    if (masterFrameId !== null) {
      window.cancelAnimationFrame(masterFrameId);
      masterFrameId = null;
    }
  }

  // Start unified canvas loop once
  startMasterLoop();

  let resizeTimer = null;
  window.addEventListener(
    'resize',
    () => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => {
        if (starfield) starfield.resize();
        if (fireworks) fireworks.resize();
        if (prefersReducedMotion && starfield) {
          starfield.render(0, performance.now() * 0.001);
        }
      }, 140);
    },
    { passive: true }
  );

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      stopMasterLoop();
    } else {
      startMasterLoop();
      if (countdown) countdown.syncNow();
    }
  });

  reducedMotionQuery.addEventListener('change', (event) => {
    prefersReducedMotion = event.matches;
    if (prefersReducedMotion) {
      stopMasterLoop();
      if (starfield) starfield.render(0, performance.now() * 0.001);
    } else {
      startMasterLoop();
    }
  });

  // Expose minimal controller on window for convenient testing in DevTools
  window.newYearSurprise = {
    testCountdown: (seconds = 5) => countdown && countdown.startTestCountdown(seconds),
    triggerCelebration: () => countdown && countdown.triggerCelebration(false),
    resetCountdown: () => countdown && countdown.resetCountdown(),
  };
})();
