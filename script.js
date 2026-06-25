
// ==========================================
// HEADER — HIDE ON SCROLL DOWN, SHOW ON UP
// ==========================================
(function() {
  const header = document.getElementById('header');
  let lastScroll = 0;
  window.addEventListener('scroll', () => {
    const current = window.scrollY;
    if (current > lastScroll && current > 100) {
      header.classList.add('hidden');
    } else {
      header.classList.remove('hidden');
    }
    if (current > 30) header.classList.add('scrolled');
    else header.classList.remove('scrolled');
    lastScroll = current;
  }, { passive: true });
})();

// ==========================================
// BURGER MENU
// ==========================================
const burger = document.getElementById('burger');
const navOverlay = document.getElementById('navOverlay');
burger.addEventListener('click', () => {
  burger.classList.toggle('open');
  navOverlay.classList.toggle('open');
  document.body.style.overflow = navOverlay.classList.contains('open') ? 'hidden' : '';
});
function closeNav() {
  burger.classList.remove('open');
  navOverlay.classList.remove('open');
  document.body.style.overflow = '';
}
navOverlay.addEventListener('click', (e) => {
  if (e.target === navOverlay) closeNav();
});

// ==========================================
// HERO CANVAS — PARALLAX 3D SPHERES
// ==========================================
(function() {
  const canvas = document.getElementById('heroCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  let W, H, mouseX = 0, mouseY = 0, animFrame;

  const particles = [];
  const PARTICLE_COUNT = 60;
  const spheres = [
    { x: 0.5, y: 0.45, r: 120, depth: 1.0, color: 'rgba(255,107,0,', blur: false },
    { x: 0.3, y: 0.35, r: 70, depth: 0.5, color: 'rgba(255,180,80,', blur: true },
    { x: 0.72, y: 0.6, r: 55, depth: 0.7, color: 'rgba(200,80,0,', blur: true },
    { x: 0.2, y: 0.65, r: 35, depth: 0.3, color: 'rgba(255,140,50,', blur: true },
    { x: 0.8, y: 0.25, r: 30, depth: 0.4, color: 'rgba(255,100,20,', blur: true },
  ];

  for (let i = 0; i < PARTICLE_COUNT; i++) {
    particles.push({
      x: Math.random(), y: Math.random(),
      vx: (Math.random() - 0.5) * 0.0005,
      vy: (Math.random() - 0.5) * 0.0005,
      r: Math.random() * 2 + 0.5,
      opacity: Math.random() * 0.5 + 0.1,
      depth: Math.random() * 0.5 + 0.1
    });
  }

  function resize() {
    const container = canvas.parentElement;
    W = canvas.width = container.clientWidth;
    H = canvas.height = container.clientHeight;
  }
  resize();
  window.addEventListener('resize', resize);

  document.addEventListener('mousemove', (e) => {
    const rect = canvas.getBoundingClientRect();
    mouseX = (e.clientX - rect.left - W / 2) / W;
    mouseY = (e.clientY - rect.top - H / 2) / H;
  });

  function drawSphere(s) {
    const px = s.x * W + mouseX * 80 * s.depth;
    const py = s.y * H + mouseY * 60 * s.depth;

    // Glow
    const glow = ctx.createRadialGradient(px, py, 0, px, py, s.r * 2.5);
    glow.addColorStop(0, s.color + '0.08)');
    glow.addColorStop(1, s.color + '0)');
    ctx.beginPath();
    ctx.arc(px, py, s.r * 2.5, 0, Math.PI * 2);
    ctx.fillStyle = glow;
    ctx.fill();

    // Glass sphere
    const grad = ctx.createRadialGradient(px - s.r * 0.3, py - s.r * 0.3, 0, px, py, s.r);
    grad.addColorStop(0, s.color + '0.6)');
    grad.addColorStop(0.4, s.color + '0.2)');
    grad.addColorStop(0.8, s.color + '0.05)');
    grad.addColorStop(1, s.color + '0.15)');

    ctx.save();
    if (s.blur) { ctx.filter = 'blur(2px)'; }
    ctx.beginPath();
    ctx.arc(px, py, s.r, 0, Math.PI * 2);
    ctx.fillStyle = grad;
    ctx.fill();
    ctx.restore();

    // Specular highlight
    const spec = ctx.createRadialGradient(px - s.r * 0.28, py - s.r * 0.28, 0, px - s.r * 0.28, py - s.r * 0.28, s.r * 0.45);
    spec.addColorStop(0, 'rgba(255,255,255,0.35)');
    spec.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.beginPath();
    ctx.arc(px, py, s.r, 0, Math.PI * 2);
    ctx.fillStyle = spec;
    ctx.fill();

    // Edge highlight
    ctx.beginPath();
    ctx.arc(px, py, s.r, 0, Math.PI * 2);
    ctx.strokeStyle = s.color + '0.4)';
    ctx.lineWidth = 1.5;
    ctx.stroke();
  }

  function draw() {
    ctx.clearRect(0, 0, W, H);

    // Particles
    particles.forEach(p => {
      p.x += p.vx; p.y += p.vy;
      if (p.x < 0) p.x = 1; if (p.x > 1) p.x = 0;
      if (p.y < 0) p.y = 1; if (p.y > 1) p.y = 0;
      const px = p.x * W + mouseX * 30 * p.depth;
      const py = p.y * H + mouseY * 20 * p.depth;
      ctx.beginPath();
      ctx.arc(px, py, p.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(255,140,60,${p.opacity})`;
      ctx.fill();
    });

    // Connection lines between particles
    particles.forEach((p1, i) => {
      particles.slice(i + 1, i + 5).forEach(p2 => {
        const dx = (p1.x - p2.x) * W;
        const dy = (p1.y - p2.y) * H;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 80) {
          ctx.beginPath();
          ctx.moveTo(p1.x * W + mouseX * 30 * p1.depth, p1.y * H + mouseY * 20 * p1.depth);
          ctx.lineTo(p2.x * W + mouseX * 30 * p2.depth, p2.y * H + mouseY * 20 * p2.depth);
          ctx.strokeStyle = `rgba(255,107,0,${0.1 * (1 - dist / 80)})`;
          ctx.lineWidth = 0.5;
          ctx.stroke();
        }
      });
    });

    // Spheres (back to front by depth)
    spheres.slice().sort((a, b) => a.depth - b.depth).forEach(drawSphere);

    animFrame = requestAnimationFrame(draw);
  }
  draw();
})();

// ==========================================
// MAP TOOLTIP
// ==========================================
(function() {
  const tooltip = document.getElementById('mapTooltip');
  const pins = document.querySelectorAll('.map-pin-group');

  pins.forEach(pin => {
    pin.addEventListener('mouseenter', (e) => {
      document.getElementById('tooltipCity').textContent = pin.dataset.city;
      document.getElementById('tooltipRole').textContent = pin.dataset.role;
      document.getElementById('tooltipAddress').textContent = pin.dataset.address;
      tooltip.classList.add('visible');
    });
    pin.addEventListener('mouseleave', () => {
      tooltip.classList.remove('visible');
    });
    pin.addEventListener('mousemove', (e) => {
      const container = tooltip.closest('.map-interactive-container');
      const rect = container.getBoundingClientRect();
      let x = e.clientX - rect.left + 16;
      let y = e.clientY - rect.top - 20;
      if (x + 220 > rect.width) x = e.clientX - rect.left - 236;
      tooltip.style.left = x + 'px';
      tooltip.style.top = y + 'px';
    });
  });
})();

// ==========================================
// SERVICES ACCORDION
// ==========================================
(function() {
  const categories = document.querySelectorAll('.service-category');
  categories.forEach(cat => {
    const header = cat.querySelector('.service-cat-header');
    header.addEventListener('click', () => {
      const isOpen = cat.classList.contains('open');
      // Close all
      categories.forEach(c => c.classList.remove('open'));
      // Open clicked if it wasn't open
      if (!isOpen) cat.classList.add('open');
    });
  });
  // Open first by default
  if (categories.length) categories[0].classList.add('open');
})();

// ==========================================
// COUNTER ANIMATION
// ==========================================
(function() {
  const counters = document.querySelectorAll('[data-target]');
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting || entry.target.dataset.animated) return;
      entry.target.dataset.animated = '1';
      const target = parseInt(entry.target.dataset.target);
      const suffix = entry.target.dataset.suffix || '';
      let current = 0;
      const duration = 2000;
      const step = target / (duration / 16);
      const timer = setInterval(() => {
        current = Math.min(current + step, target);
        entry.target.textContent = Math.round(current) + suffix;
        if (current >= target) clearInterval(timer);
      }, 16);
    });
  }, { threshold: 0.5 });
  counters.forEach(c => observer.observe(c));
})();

// ==========================================
// FADE UP ON SCROLL
// ==========================================
(function() {
  const els = document.querySelectorAll('.fade-up');
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
      }
    });
  }, { threshold: 0.15 });
  els.forEach(el => observer.observe(el));
})();

// ==========================================
// REVIEWS SLIDER
// ==========================================
(function() {
  const track = document.getElementById('reviewsTrack');
  const prevBtn = document.getElementById('reviewPrev');
  const nextBtn = document.getElementById('reviewNext');
  let index = 0;
  const cards = track.querySelectorAll('.review-card');
  const total = cards.length;

  function getVisible() {
    const w = window.innerWidth;
    if (w >= 1024) return 3;
    if (w >= 640) return 2;
    return 1;
  }
  function getCardWidth() {
    return cards[0].getBoundingClientRect().width + 24;
  }
  function update() {
    const max = Math.max(0, total - getVisible());
    index = Math.min(index, max);
    track.style.transform = `translateX(-${index * getCardWidth()}px)`;
  }
  prevBtn.addEventListener('click', () => { index = Math.max(0, index - 1); update(); });
  nextBtn.addEventListener('click', () => { index = Math.min(total - getVisible(), index + 1); update(); });
  window.addEventListener('resize', update);

  // Touch swipe
  let startX = 0;
  track.addEventListener('touchstart', e => { startX = e.touches[0].clientX; }, { passive: true });
  track.addEventListener('touchend', e => {
    const diff = startX - e.changedTouches[0].clientX;
    if (Math.abs(diff) > 50) {
      if (diff > 0) nextBtn.click();
      else prevBtn.click();
    }
  }, { passive: true });
})();

// ==========================================
// FORM MICRO-INTERACTIONS
// ==========================================
(function() {
  const groups = document.querySelectorAll('.field-group');
  groups.forEach(group => {
    const input = group.querySelector('input, textarea');
    if (!input) return;
    input.addEventListener('focus', () => { group.classList.add('focused'); });
    input.addEventListener('blur', () => {
      group.classList.remove('focused');
      if (input.value.trim()) group.classList.add('has-value');
      else group.classList.remove('has-value');
    });
    input.addEventListener('input', () => {
      if (input.value.trim()) group.classList.add('has-value');
      else group.classList.remove('has-value');
      group.classList.remove('error-state');
      input.classList.remove('error');
    });
  });

  const form = document.getElementById('contactForm');
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    let valid = true;
    const name = document.getElementById('inputName');
    const phone = document.getElementById('inputPhone');
    const fgName = document.getElementById('fg-name');
    const fgPhone = document.getElementById('fg-phone');

    fgName.classList.remove('error-state'); name.classList.remove('error', 'success');
    fgPhone.classList.remove('error-state'); phone.classList.remove('error', 'success');

    if (!name.value.trim() || name.value.trim().length < 2) {
      fgName.classList.add('error-state'); name.classList.add('error'); valid = false;
    } else { name.classList.add('success'); }

    const phoneVal = phone.value.replace(/\D/g, '');
    if (phoneVal.length < 10) {
      fgPhone.classList.add('error-state'); phone.classList.add('error'); valid = false;
    } else { phone.classList.add('success'); }

    if (valid) {
      const btn = form.querySelector('.btn-submit span');
      btn.textContent = 'Отправляем...';
      setTimeout(() => {
        btn.textContent = '✓ Заявка отправлена!';
        form.reset();
        document.querySelectorAll('.field-group').forEach(g => g.classList.remove('has-value', 'focused'));
        document.querySelectorAll('.form-input, .form-textarea').forEach(i => i.classList.remove('success', 'error'));
        setTimeout(() => { btn.textContent = 'Отправить заявку →'; }, 3000);
      }, 1200);
    }
  });
})();

// ==========================================
// SCROLL TO TOP
// ==========================================
(function() {
  const btn = document.getElementById('scrollTop');
  window.addEventListener('scroll', () => {
    if (window.scrollY > 400) btn.classList.add('visible');
    else btn.classList.remove('visible');
  }, { passive: true });
  btn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
})();
