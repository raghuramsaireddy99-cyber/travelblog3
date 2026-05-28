/* ===== Travel Booking — Main JS ===== */

// ─── Navbar scroll effect ───────────────────────────────────────────
const navbar = document.querySelector('.navbar');
const scrollTopBtn = document.querySelector('.scroll-top');

window.addEventListener('scroll', () => {
  if (window.scrollY > 60) {
    navbar?.classList.add('scrolled');
    scrollTopBtn?.classList.add('visible');
  } else {
    navbar?.classList.remove('scrolled');
    scrollTopBtn?.classList.remove('visible');
  }
});

scrollTopBtn?.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

// ─── Mobile menu ────────────────────────────────────────────────────
const hamburger = document.querySelector('.hamburger');
const navMenu = document.querySelector('.nav-menu');

hamburger?.addEventListener('click', () => {
  hamburger.classList.toggle('active');
  navMenu?.classList.toggle('open');
});

document.addEventListener('click', (e) => {
  if (!hamburger?.contains(e.target) && !navMenu?.contains(e.target)) {
    hamburger?.classList.remove('active');
    navMenu?.classList.remove('open');
  }
});

// ─── Search tabs ────────────────────────────────────────────────────
document.querySelectorAll('.search-tab').forEach(tab => {
  tab.addEventListener('click', () => {
    document.querySelectorAll('.search-tab').forEach(t => t.classList.remove('active'));
    tab.classList.add('active');
  });
});

// ─── Package tabs ───────────────────────────────────────────────────
document.querySelectorAll('.pkg-tab').forEach(tab => {
  tab.addEventListener('click', () => {
    document.querySelectorAll('.pkg-tab').forEach(t => t.classList.remove('active'));
    tab.classList.add('active');
    const filter = tab.dataset.filter;
    document.querySelectorAll('.pkg-card').forEach(card => {
      if (filter === 'all' || card.dataset.type === filter) {
        card.style.display = '';
        card.style.animation = 'fadeUp 0.4s ease both';
      } else {
        card.style.display = 'none';
      }
    });
  });
});

// ─── Testimonials slider ────────────────────────────────────────────
(function initSlider() {
  const track = document.querySelector('.testimonials-track');
  const dots = document.querySelectorAll('.slider-dot');
  const prevBtn = document.querySelector('.slider-btn.prev');
  const nextBtn = document.querySelector('.slider-btn.next');
  if (!track) return;

  const cards = track.querySelectorAll('.testimonial-card');
  let current = 0;
  let autoTimer;

  function goTo(index) {
    current = (index + cards.length) % cards.length;
    track.style.transform = `translateX(-${current * 100}%)`;
    dots.forEach((d, i) => d.classList.toggle('active', i === current));
  }

  prevBtn?.addEventListener('click', () => { goTo(current - 1); resetAuto(); });
  nextBtn?.addEventListener('click', () => { goTo(current + 1); resetAuto(); });
  dots.forEach((dot, i) => dot.addEventListener('click', () => { goTo(i); resetAuto(); }));

  function resetAuto() {
    clearInterval(autoTimer);
    autoTimer = setInterval(() => goTo(current + 1), 5000);
  }

  goTo(0);
  resetAuto();
})();

// ─── Gallery lightbox ───────────────────────────────────────────────
(function initLightbox() {
  const lightbox = document.querySelector('.lightbox');
  if (!lightbox) return;
  const lbImg = lightbox.querySelector('img');
  const closeBtn = lightbox.querySelector('.lightbox-close');
  const prevBtn = lightbox.querySelector('.lightbox-prev');
  const nextBtn = lightbox.querySelector('.lightbox-next');
  const items = document.querySelectorAll('.gallery-item img');
  let currentIdx = 0;

  function openAt(i) {
    currentIdx = i;
    lbImg.src = items[i].src;
    lightbox.classList.add('open');
    document.body.style.overflow = 'hidden';
  }

  items.forEach((img, i) => {
    img.parentElement.addEventListener('click', () => openAt(i));
  });

  function close() { lightbox.classList.remove('open'); document.body.style.overflow = ''; }
  closeBtn?.addEventListener('click', close);
  lightbox.addEventListener('click', e => { if (e.target === lightbox) close(); });
  prevBtn?.addEventListener('click', () => openAt((currentIdx - 1 + items.length) % items.length));
  nextBtn?.addEventListener('click', () => openAt((currentIdx + 1) % items.length));

  document.addEventListener('keydown', e => {
    if (!lightbox.classList.contains('open')) return;
    if (e.key === 'Escape') close();
    if (e.key === 'ArrowLeft') prevBtn?.click();
    if (e.key === 'ArrowRight') nextBtn?.click();
  });
})();

// ─── Fade-in on scroll (IntersectionObserver) ──────────────────────
const fadeEls = document.querySelectorAll('.fade-in');
if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });
  fadeEls.forEach(el => observer.observe(el));
}

// ─── Counter animation ──────────────────────────────────────────────
function animateCounter(el, target, duration = 1800) {
  let start = 0;
  const step = target / (duration / 16);
  const timer = setInterval(() => {
    start += step;
    if (start >= target) { el.textContent = target.toLocaleString() + '+'; clearInterval(timer); }
    else { el.textContent = Math.floor(start).toLocaleString() + '+'; }
  }, 16);
}

const counters = document.querySelectorAll('.hero-stat .num[data-count]');
let countersStarted = false;
window.addEventListener('scroll', () => {
  if (countersStarted) return;
  counters.forEach(el => {
    const rect = el.getBoundingClientRect();
    if (rect.top < window.innerHeight) {
      countersStarted = true;
      counters.forEach(c => animateCounter(c, parseInt(c.dataset.count)));
    }
  });
}, { passive: true });

// ─── Newsletter form ─────────────────────────────────────────────────
const nlForm = document.querySelector('.nl-form');
nlForm?.addEventListener('submit', (e) => {
  e.preventDefault();
  const input = nlForm.querySelector('input[type="email"]');
  if (!input.value || !input.value.includes('@')) {
    input.style.borderColor = '#e74c3c';
    return;
  }
  const btn = nlForm.querySelector('.btn');
  btn.textContent = '✓ Subscribed!';
  btn.style.background = '#27ae60';
  input.value = '';
  setTimeout(() => {
    btn.textContent = 'Subscribe';
    btn.style.background = '';
  }, 3000);
});

// ─── Set active nav link ─────────────────────────────────────────────
const currentPage = window.location.pathname.split('/').pop() || 'index.html';
document.querySelectorAll('.nav-menu a').forEach(link => {
  const href = link.getAttribute('href');
  if (href === currentPage || (currentPage === '' && href === 'index.html')) {
    link.classList.add('active');
  }
});