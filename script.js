'use strict';

(function initNavbar() {
  const navbar       = document.getElementById('navbar');
  const hamburger    = document.getElementById('hamburger');
  const mobileOverlay= document.getElementById('mobileOverlay');
  const mobileClose  = document.getElementById('mobileClose');
  const mobileLinks  = document.querySelectorAll('.mobile-overlay a');

  if (!navbar) return;

  const onScroll = () => {
    navbar.classList.toggle('scrolled', window.scrollY > 60);
    const btt = document.getElementById('backToTop');
    if (btt) btt.classList.toggle('visible', window.scrollY > 500);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  hamburger && hamburger.addEventListener('click', () => {
    mobileOverlay.classList.add('open');
    document.body.style.overflow = 'hidden';
  });

  const closeMenu = () => {
    mobileOverlay.classList.remove('open');
    document.body.style.overflow = '';
  };
  mobileClose && mobileClose.addEventListener('click', closeMenu);
  mobileLinks.forEach(link => link.addEventListener('click', closeMenu));
})();

(function initParallax() {
  const layer1 = document.querySelector('.layer-1');
  const layer2 = document.querySelector('.layer-2');
  if (!layer1) return;

  window.addEventListener('scroll', () => {
    const y = window.scrollY;
    const shift = y * 0.25;
    layer1.style.transform = `translateY(${shift}px)`;
    if (layer2) layer2.style.transform = `translateY(${shift}px)`;
  }, { passive: true });
})();

(function initParticles() {
  const canvas = document.getElementById('particleCanvas');
  if (!canvas) return;

  const ctx = canvas.getContext('2d');
  let W, H, particles = [], animId;

  const resize = () => {
    W = canvas.width  = canvas.offsetWidth;
    H = canvas.height = canvas.offsetHeight;
  };

  const rand = (a, b) => Math.random() * (b - a) + a;

  const createParticle = () => ({
    x: rand(0, W),
    y: rand(0, H),
    r: rand(0.4, 1.8),
    vx: rand(-0.15, 0.15),
    vy: rand(-0.4, -0.12),
    a: rand(0.2, 0.8),
    da: rand(-0.003, 0.003)
  });

  const init = () => {
    resize();
    const count = Math.floor(W / 10);
    particles = Array.from({ length: count }, createParticle);
  };

  const draw = () => {
    ctx.clearRect(0, 0, W, H);
    particles.forEach(p => {
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(201,151,58,${Math.max(0, Math.min(1, p.a))})`;
      ctx.fill();

      p.x += p.vx;
      p.y += p.vy;
      p.a += p.da;

      if (p.y < -4 || p.x < -4 || p.x > W + 4) {
        p.x = rand(0, W);
        p.y = H + 4;
        p.a = rand(0.2, 0.7);
      }
      if (p.a <= 0 || p.a >= 0.85) p.da *= -1;
    });
    animId = requestAnimationFrame(draw);
  };

  init();
  draw();

  const ro = new ResizeObserver(() => { cancelAnimationFrame(animId); init(); draw(); });
  ro.observe(canvas.parentElement);
})();

(function initReveal() {
  const revealEls = document.querySelectorAll('.reveal-up, .reveal-left, .reveal-right, .reveal-fade');
  if (!revealEls.length) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

  revealEls.forEach(el => observer.observe(el));
})();

(function initCounters() {
  const counters = document.querySelectorAll('.counter');
  if (!counters.length) return;

  const easeOut = t => 1 - Math.pow(1 - t, 3);

  const animateCounter = (el) => {
    const target = parseInt(el.dataset.target, 10);
    const duration = 1800;
    const start = performance.now();

    const update = (now) => {
      const elapsed = now - start;
      const progress = Math.min(elapsed / duration, 1);
      el.textContent = Math.round(easeOut(progress) * target);
      if (progress < 1) requestAnimationFrame(update);
      else el.textContent = target;
    };
    requestAnimationFrame(update);
  };

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        animateCounter(entry.target);
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.5 });

  counters.forEach(c => observer.observe(c));
})();

(function initMenuTabs() {
  const tabs  = document.querySelectorAll('.tab-btn');
  const cards = document.querySelectorAll('.menu-card');
  if (!tabs.length) return;

  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      tabs.forEach(t => t.classList.remove('active'));
      tab.classList.add('active');

      const cat = tab.dataset.cat;

      cards.forEach(card => {
        const match = cat === 'all' || card.dataset.cat === cat;
        card.style.display = match ? '' : 'none';
        if (match) {
          card.classList.remove('visible');
          setTimeout(() => card.classList.add('visible'), 20);
        }
      });
    });
  });
})();

(function initTestimonialsCarousel() {
  const track = document.getElementById('testiTrack');
  const prevBtn = document.getElementById('carouselPrev');
  const nextBtn = document.getElementById('carouselNext');
  const dotsContainer = document.getElementById('carouselDots');
  
  if (!track || !prevBtn || !nextBtn) return;

  const cards = track.querySelectorAll('.testi-card');
  const totalCards = cards.length;
  let currentIndex = 0;
  let cardsPerView = 1;
  let autoTimer;

  function updateCardsPerView() {
    if (window.innerWidth >= 900) cardsPerView = 3;
    else if (window.innerWidth >= 640) cardsPerView = 2;
    else cardsPerView = 1;
  }

  function getMaxIndex() {
    return Math.max(0, totalCards - cardsPerView);
  }

  function updateCarousel() {
    const cardWidth = cards[0].offsetWidth + 24;
    const translateX = -currentIndex * cardWidth;
    track.style.transform = `translateX(${translateX}px)`;
    updateDots();
  }

  function updateDots() {
    if (!dotsContainer) return;
    const maxIndex = getMaxIndex();
    const dotsCount = maxIndex + 1;
    
    dotsContainer.innerHTML = '';
    for (let i = 0; i <= maxIndex; i++) {
      const dot = document.createElement('button');
      dot.classList.add('dot');
      if (i === currentIndex) dot.classList.add('active');
      dot.addEventListener('click', () => {
        currentIndex = i;
        updateCarousel();
        resetAutoTimer();
      });
      dotsContainer.appendChild(dot);
    }
  }

  function nextSlide() {
    const maxIndex = getMaxIndex();
    if (currentIndex < maxIndex) {
      currentIndex++;
    } else {
      currentIndex = 0;
    }
    updateCarousel();
  }

  function prevSlide() {
    const maxIndex = getMaxIndex();
    if (currentIndex > 0) {
      currentIndex--;
    } else {
      currentIndex = maxIndex;
    }
    updateCarousel();
  }

  function resetAutoTimer() {
    if (autoTimer) clearInterval(autoTimer);
    autoTimer = setInterval(nextSlide, 5000);
  }

  function handleResize() {
    updateCardsPerView();
    if (currentIndex > getMaxIndex()) {
      currentIndex = getMaxIndex();
    }
    updateCarousel();
    updateDots();
  }

  prevBtn.addEventListener('click', () => { prevSlide(); resetAutoTimer(); });
  nextBtn.addEventListener('click', () => { nextSlide(); resetAutoTimer(); });

  updateCardsPerView();
  updateCarousel();
  resetAutoTimer();

  window.addEventListener('resize', handleResize);
})();

(function initLightbox() {
  const items     = document.querySelectorAll('.g-item');
  const lightbox  = document.getElementById('lightbox');
  const lbImg     = document.getElementById('lbImg');
  const lbClose   = document.getElementById('lbClose');
  const lbPrev    = document.getElementById('lbPrev');
  const lbNext    = document.getElementById('lbNext');
  if (!lightbox) return;

  let current = 0;
  const srcs = [...items].map(item => item.dataset.src);

  const open = (idx) => {
    current = idx;
    lbImg.src = srcs[idx];
    lightbox.classList.add('open');
    document.body.style.overflow = 'hidden';
  };

  const close = () => {
    lightbox.classList.remove('open');
    document.body.style.overflow = '';
    setTimeout(() => { lbImg.src = ''; }, 400);
  };

  const navigate = (dir) => {
    current = (current + dir + srcs.length) % srcs.length;
    lbImg.style.opacity = '0';
    setTimeout(() => {
      lbImg.src = srcs[current];
      lbImg.style.opacity = '1';
    }, 200);
  };

  lbImg.style.transition = 'opacity 0.2s';

  items.forEach((item, i) => item.addEventListener('click', () => open(i)));
  lbClose.addEventListener('click', close);
  lbPrev.addEventListener('click', () => navigate(-1));
  lbNext.addEventListener('click', () => navigate(1));

  document.addEventListener('keydown', e => {
    if (!lightbox.classList.contains('open')) return;
    if (e.key === 'Escape')      close();
    if (e.key === 'ArrowLeft')   navigate(-1);
    if (e.key === 'ArrowRight')  navigate(1);
  });

  lightbox.addEventListener('click', e => {
    if (e.target === lightbox) close();
  });
})();

(function initReservationForm() {
  const form = document.getElementById('reservationForm');
  if (!form) return;

  const dateInput = document.getElementById('resDate');
  if (dateInput) {
    const today = new Date().toISOString().split('T')[0];
    dateInput.min = today;
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();

    const name   = document.getElementById('resName').value.trim();
    const phone  = document.getElementById('resPhone').value.trim();
    const date   = document.getElementById('resDate').value;
    const time   = document.getElementById('resTime').value;
    const guests = document.getElementById('resGuests').value;

    if (!name || !phone || !date || !time || !guests) {
      showToast('⚠ Please fill in all required fields.');
      return;
    }

    const btn = form.querySelector('button[type="submit"]');
    const originalHtml = btn.innerHTML;
    btn.innerHTML = '<span>Sending…</span> <i class="ri-loader-4-line"></i>';
    btn.disabled = true;

    setTimeout(() => {
      btn.innerHTML = '<span>Reservation Confirmed! ✓</span>';
      btn.style.background = 'linear-gradient(135deg, #4a9e6b, #2d7a4f)';
      showToast(`🎉 Table reserved for ${name} on ${date} at ${time}. We'll confirm shortly!`);

      setTimeout(() => {
        form.reset();
        btn.innerHTML = originalHtml;
        btn.style.background = '';
        btn.disabled = false;
      }, 4000);
    }, 1800);
  });
})();

(function initNewsletter() {
  const form = document.getElementById('newsletterForm');
  if (!form) return;

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    const email = form.querySelector('input').value.trim();
    if (!email) return;
    showToast(`✉ Thank you! ${email} has been subscribed.`);
    form.reset();
  });
})();

(function initBackToTop() {
  const btn = document.getElementById('backToTop');
  if (!btn) return;
  btn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
})();

(function initSmoothScroll() {
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
      const id  = this.getAttribute('href').slice(1);
      const target = document.getElementById(id);
      if (!target) return;
      e.preventDefault();
      const offset = 80;
      const top = target.getBoundingClientRect().top + window.scrollY - offset;
      window.scrollTo({ top, behavior: 'smooth' });
    });
  });
})();

(function initActiveNav() {
  const sections = document.querySelectorAll('section[id]');
  const navLinks = document.querySelectorAll('.nav-link');
  if (!sections.length) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const id = entry.target.id;
        navLinks.forEach(link => {
          link.classList.toggle('active', link.getAttribute('href') === `#${id}`);
        });
      }
    });
  }, { threshold: 0.35, rootMargin: '-80px 0px 0px 0px' });

  sections.forEach(s => observer.observe(s));
})();

(function initDishButtons() {
  document.querySelectorAll('.dish-btn').forEach(btn => {
    btn.addEventListener('click', function () {
      const originalText = this.innerHTML;
      this.innerHTML = 'Added! <i class="ri-check-line"></i>';
      this.style.background = 'var(--clr-gold)';
      this.style.color = '#0a0a0a';
      showToast('✓ Item added to your order!');
      setTimeout(() => {
        this.innerHTML = originalText;
        this.style.background = '';
        this.style.color = '';
      }, 2000);
    });
  });
})();

function showToast(message, duration = 3500) {
  const toast = document.getElementById('toast');
  if (!toast) return;

  toast.textContent = message;
  toast.classList.add('show');

  clearTimeout(toast._timer);
  toast._timer = setTimeout(() => toast.classList.remove('show'), duration);
}