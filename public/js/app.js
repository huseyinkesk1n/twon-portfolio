/* ===== twon Portfolio — JavaScript v2.0 ===== */

// Force scroll to top on page refresh
if ('scrollRestoration' in history) {
  history.scrollRestoration = 'manual';
}
window.scrollTo(0, 0);
if (window.location.hash) {
  history.replaceState(null, null, window.location.pathname + window.location.search);
}

let currentLang = localStorage.getItem('lang') || 'en';

document.addEventListener('DOMContentLoaded', () => {
  initPreloader();
  initParticles();
  initNavbar();
  initActiveNav();
  initBackToTop();
  initThemeToggle();
  initRotatingText();
  initTestimonialCarousel();
  initProgressBar();
  initPageTransitions();
  fetchSiteData().then(() => {
    initSplitText();
    initScrollReveal();
    initAdvancedGrid();
    initTextHighlight();
  });
  initCountUp();
  initContactForm();
  updateLangButtons();

  if (window.innerWidth > 768) {
    initCursor();
    initMagneticButtons();
    initParallax();
    initGlitch();
    initUISounds();
    initGradientShift();
    initSmoothScroll();
  }
});

function setLang(lang) {
  if (currentLang === lang) return;
  currentLang = lang;
  localStorage.setItem('lang', lang);
  updateLangButtons();
  fetchSiteData();
}

function updateLangButtons() {
  const btnTr = document.getElementById('btn-tr');
  const btnEn = document.getElementById('btn-en');
  const langSwitch = document.getElementById('lang-switch');
  if (btnTr) btnTr.classList.toggle('active', currentLang === 'tr');
  if (btnEn) btnEn.classList.toggle('active', currentLang === 'en');
  if (langSwitch) langSwitch.setAttribute('data-active', currentLang);
}

async function fetchSiteData() {
  try {
    const res = await fetch('/api/data');
    if (!res.ok) throw new Error('Data fetch failed');
    const allData = await res.json();
    const data = allData[currentLang];
    
    // Update texts
    if (data && data.siteData) {
      const heroTitle = document.getElementById('heroTitle');
      if (heroTitle) heroTitle.innerHTML = data.siteData.heroTitle;
      
      const aboutText = document.getElementById('aboutText');
      if (aboutText) aboutText.innerHTML = data.siteData.aboutText;
    }

    // Update static i18n
    if (data && data.static) {
      document.querySelectorAll('[data-i18n]').forEach(el => {
        const key = el.getAttribute('data-i18n');
        if (data.static[key]) el.innerHTML = data.static[key];
      });
      document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
        const key = el.getAttribute('data-i18n-placeholder');
        if (data.static[key]) el.setAttribute('placeholder', data.static[key]);
      });
    }
    
    // Render portfolio (replace skeletons)
    const grid = document.getElementById('portfolio-grid');
    if (grid && data.portfolio) {
      grid.innerHTML = data.portfolio.map(item => `
        <div class="portfolio-card reveal-scale active" data-video="${item.videoUrl}">
          <div class="card-glow"></div>
          <div class="portfolio-thumb">
            <img src="${item.thumbUrl}" alt="${item.name}">
            <div class="portfolio-overlay">
              <div class="play-btn">▶</div>
            </div>
          </div>
          <div class="portfolio-info">
            <div class="portfolio-name">${item.name}</div>
            <div class="portfolio-desc">${item.desc}</div>
          </div>
        </div>
      `).join('');
      
      initModal(); // Attach listeners to new cards
      initSplitText();
      initScrollReveal(); // Trigger reveals for newly loaded texts and split words
      if (window.innerWidth > 768) {
        initTilt();
      }
    }
  } catch(e) {
    console.error('Data fetch error:', e);
  }
}

/* ===== PARTICLES ===== */
function initParticles() {
  const canvas = document.getElementById('particles-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  let particles = [];
  const PARTICLE_COUNT = 60;

  function resize() {
    canvas.width = canvas.parentElement.offsetWidth;
    canvas.height = canvas.parentElement.offsetHeight;
  }
  resize();
  window.addEventListener('resize', resize);

  class Particle {
    constructor() { this.reset(); }
    reset() {
      this.x = Math.random() * canvas.width;
      this.y = Math.random() * canvas.height;
      this.size = Math.random() * 2 + 0.5;
      this.speedX = (Math.random() - 0.5) * 0.5;
      this.speedY = (Math.random() - 0.5) * 0.5;
      this.opacity = Math.random() * 0.5 + 0.1;
    }
    update() {
      this.x += this.speedX;
      this.y += this.speedY;
      if (this.x < 0 || this.x > canvas.width || this.y < 0 || this.y > canvas.height) this.reset();
    }
    draw() {
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(139, 92, 246, ${this.opacity})`;
      ctx.fill();
    }
  }

  for (let i = 0; i < PARTICLE_COUNT; i++) particles.push(new Particle());

  function connectParticles() {
    for (let a = 0; a < particles.length; a++) {
      for (let b = a + 1; b < particles.length; b++) {
        const dx = particles[a].x - particles[b].x;
        const dy = particles[a].y - particles[b].y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 120) {
          ctx.beginPath();
          ctx.strokeStyle = `rgba(139, 92, 246, ${0.08 * (1 - dist / 120)})`;
          ctx.lineWidth = 0.5;
          ctx.moveTo(particles[a].x, particles[a].y);
          ctx.lineTo(particles[b].x, particles[b].y);
          ctx.stroke();
        }
      }
    }
  }

  function animate() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    particles.forEach(p => { p.update(); p.draw(); });
    connectParticles();
    requestAnimationFrame(animate);
  }
  animate();
}

/* ===== NAVBAR ===== */
function initNavbar() {
  const navbar = document.querySelector('.navbar');
  const hamburger = document.querySelector('.hamburger');
  const navLinks = document.querySelector('.nav-links');

  window.addEventListener('scroll', () => {
    navbar.classList.toggle('scrolled', window.scrollY > 50);
  });

  if (hamburger) {
    hamburger.addEventListener('click', () => {
      hamburger.classList.toggle('active');
      navLinks.classList.toggle('open');
      document.body.style.overflow = navLinks.classList.contains('open') ? 'hidden' : '';
    });
  }

  document.querySelectorAll('.nav-links a').forEach(link => {
    link.addEventListener('click', () => {
      hamburger?.classList.remove('active');
      navLinks?.classList.remove('open');
      document.body.style.overflow = '';
    });
  });
}

/* ===== ACTIVE NAV INDICATOR (5) ===== */
function initActiveNav() {
  const sections = document.querySelectorAll('section[id]');
  const navLinks = document.querySelectorAll('.nav-links a[data-section]');
  
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const id = entry.target.id;
        navLinks.forEach(link => {
          link.classList.toggle('active', link.dataset.section === id);
        });
      }
    });
  }, { threshold: 0.3, rootMargin: '-80px 0px -50% 0px' });

  sections.forEach(section => observer.observe(section));
}

/* ===== SCROLL REVEAL ===== */
function initScrollReveal() {
  const reveals = document.querySelectorAll('.reveal, .reveal-left, .reveal-right, .reveal-scale');
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry, i) => {
      if (entry.isIntersecting) {
        setTimeout(() => entry.target.classList.add('active'), i * 100);
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15, rootMargin: '0px 0px -50px 0px' });
  reveals.forEach(el => observer.observe(el));
}



function initModal() {
  const modal = document.getElementById('modal-overlay');
  if(!modal) return;
  const closeBtn = document.getElementById('modal-close');
  const iframe = modal.querySelector('iframe');
  const modalTitle = modal.querySelector('.modal-details h3');
  const modalDesc = modal.querySelector('.modal-details p');

  document.querySelectorAll('.portfolio-card').forEach(card => {
    if(card.dataset.modalInit) return;
    card.dataset.modalInit = 'true';

    card.addEventListener('click', () => {
      const videoUrl = card.dataset.video;
      const title = card.querySelector('.portfolio-name')?.textContent;
      const desc = card.querySelector('.portfolio-desc')?.textContent;
      
      if(iframe) iframe.src = videoUrl;
      
      modalTitle.textContent = title || '';
      modalDesc.textContent = desc || '';
      
      modal.classList.add('active');
      document.body.style.overflow = 'hidden';
    });
  });

  if (!closeBtn.dataset.modalInit) {
    closeBtn.dataset.modalInit = 'true';
    const closeModal = () => {
      modal.classList.remove('active');
      document.body.style.overflow = '';
      setTimeout(() => {
        if(iframe) iframe.src = '';
      }, 300);
    };
    closeBtn.addEventListener('click', closeModal);
    modal.addEventListener('click', (e) => { if (e.target === modal) closeModal(); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && modal.classList.contains('active')) closeModal(); });
  }
}

/* ===== COUNT UP WITH EASING (6) ===== */
function initCountUp() {
  const counters = document.querySelectorAll('[data-count]');
  
  function easeOutCubic(t) {
    return 1 - Math.pow(1 - t, 3);
  }

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const el = entry.target;
        const target = parseInt(el.dataset.count, 10);
        const suffix = el.dataset.suffix || '';
        const duration = 2000; // 2 seconds
        const startTime = performance.now();

        function updateCount(currentTime) {
          const elapsed = currentTime - startTime;
          const progress = Math.min(elapsed / duration, 1);
          const easedProgress = easeOutCubic(progress);
          const current = Math.round(easedProgress * target);
          el.textContent = current + suffix;
          
          if (progress < 1) {
            requestAnimationFrame(updateCount);
          }
        }
        
        requestAnimationFrame(updateCount);
        observer.unobserve(el);
      }
    });
  }, { threshold: 0.5 });
  counters.forEach(c => observer.observe(c));
}

/* ===== CONTACT FORM ===== */
function initContactForm() {
  const form = document.getElementById('contact-form');
  if (!form) return;

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const btn = form.querySelector('.btn-submit');
    const originalText = btn.innerHTML;
    btn.innerHTML = '✓ Mesajınız Gönderildi!';
    btn.style.background = '#22c55e';
    setTimeout(() => {
      btn.innerHTML = originalText;
      btn.style.background = '';
      form.reset();
    }, 3000);
  });
}

/* ===== PREMIUM UI EFFECTS ===== */

// 1. Custom Cursor
function initCursor() {
  const dot = document.getElementById('cursor-dot');
  const outline = document.getElementById('cursor-outline');
  if (!dot || !outline) return;

  let mouseX = window.innerWidth/2, mouseY = window.innerHeight/2;
  let outlineX = window.innerWidth/2, outlineY = window.innerHeight/2;

  window.addEventListener('mousemove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
    dot.style.transform = `translate(${mouseX}px, ${mouseY}px) translate(-50%, -50%)`;
  });

  const animateOutline = () => {
    let distX = mouseX - outlineX;
    let distY = mouseY - outlineY;
    outlineX += distX * 0.15;
    outlineY += distY * 0.15;
    outline.style.transform = `translate(${outlineX}px, ${outlineY}px) translate(-50%, -50%)`;
    requestAnimationFrame(animateOutline);
  };
  animateOutline();
}

// 2. 3D Tilt Effect
function initTilt() {
  const cards = document.querySelectorAll('.portfolio-card, .service-card');
  cards.forEach(card => {
    if (card.dataset.tiltInit) return;
    card.dataset.tiltInit = 'true';
    card.classList.add('tilt-card');
    
    let glareWrap = card.querySelector('.tilt-glare-wrap');
    if (!glareWrap) {
      glareWrap = document.createElement('div');
      glareWrap.className = 'tilt-glare-wrap';
      const glare = document.createElement('div');
      glare.className = 'tilt-glare';
      glareWrap.appendChild(glare);
      card.appendChild(glareWrap);
    }
    const glare = card.querySelector('.tilt-glare');

    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const centerX = rect.width / 2;
      const centerY = rect.height / 2;
      const rotateX = ((y - centerY) / centerY) * -10;
      const rotateY = ((x - centerX) / centerX) * 10;

      card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(1.02, 1.02, 1.02)`;
      
      if (glare) {
        glare.style.transform = `translate(-50%, -50%) translate(${x}px, ${y}px)`;
        glare.style.opacity = '1';
      }
    });

    card.addEventListener('mouseleave', () => {
      card.style.transform = `perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)`;
      if (glare) glare.style.opacity = '0';
    });
  });
}

// 3. Magnetic Buttons
function initMagneticButtons() {
  const magnets = document.querySelectorAll('.magnetic');
  magnets.forEach(btn => {
    btn.addEventListener('mousemove', (e) => {
      const rect = btn.getBoundingClientRect();
      const h = rect.width / 2;
      const w = rect.height / 2;
      const x = e.clientX - rect.left - h;
      const y = e.clientY - rect.top - w;
      btn.style.transform = `translate(${x * 0.3}px, ${y * 0.3}px)`;
    });
    btn.addEventListener('mouseleave', () => {
      btn.style.transform = `translate(0px, 0px)`;
    });
  });
}

// 4. Enhanced Parallax (11)
function initParallax() {
  const gradients = document.querySelectorAll('.hero-gradient');
  const parallaxElements = document.querySelectorAll('.parallax-element');
  
  window.addEventListener('scroll', () => {
    const scroll = window.scrollY;
    
    // Hero gradients parallax
    gradients.forEach((g, i) => {
      const speed = (i + 1) * 0.15;
      g.style.transform = `translateY(${scroll * speed}px)`;
    });

    // Section elements parallax
    parallaxElements.forEach(el => {
      const rect = el.getBoundingClientRect();
      const centerY = rect.top + rect.height / 2;
      const viewCenter = window.innerHeight / 2;
      const offset = (centerY - viewCenter) * 0.04;
      el.style.transform = `translateY(${offset}px)`;
    });
  });

  const floatCards = document.querySelectorAll('.about-float-card');
  window.addEventListener('mousemove', (e) => {
    const x = (window.innerWidth - e.pageX * 2) / 90;
    const y = (window.innerHeight - e.pageY * 2) / 90;
    floatCards.forEach((c, i) => {
      const factor = i === 0 ? 1 : -1;
      c.style.transform = `translate(${x * factor}px, ${y * factor}px)`;
    });
  });
}

// 5. Glitch Effect
function initGlitch() {
  const text = document.querySelector('.hero-title .gradient-text');
  if (!text) return;
  setInterval(() => {
    text.classList.add('is-glitching');
    setTimeout(() => {
      text.classList.remove('is-glitching');
    }, 400); 
  }, 3500); 
}

// 6. Preloader
function initPreloader() {
  const preloader = document.getElementById('preloader');
  if (!preloader) return;

  document.body.style.overflow = 'hidden';

  // Wait 1.2 seconds to simulate loading, then open doors
  setTimeout(() => {
    preloader.classList.add('preloader-loaded');
    document.body.style.overflow = '';
    setTimeout(() => preloader.classList.add('preloader-hidden'), 1000);
  }, 1200);
}

// 7. UI Sounds
function initUISounds() {
  const AudioContext = window.AudioContext || window.webkitAudioContext;
  if (!AudioContext) return;
  const ctx = new AudioContext();

  const playSound = (type) => {
    if (ctx.state === 'suspended') ctx.resume();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);

    if (type === 'hover') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(800, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(1200, ctx.currentTime + 0.05);
      gain.gain.setValueAtTime(0.005, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.05);
      osc.start();
      osc.stop(ctx.currentTime + 0.05);
    } else if (type === 'click') {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(150, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(50, ctx.currentTime + 0.1);
      gain.gain.setValueAtTime(0.02, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.1);
      osc.start();
      osc.stop(ctx.currentTime + 0.1);
    }
  };

  document.querySelectorAll('a, button, .portfolio-card').forEach(el => {
    el.addEventListener('mouseenter', () => playSound('hover'));
    el.addEventListener('click', () => playSound('click'));
  });
}

// 8. Split Text Reveal
function initSplitText() {
  const headings = document.querySelectorAll('.section-title');
  headings.forEach(heading => {
    if (heading.querySelector('.split-word')) return;
    let html = heading.innerHTML;
    // Replace <br> with space-padded <br> to split correctly
    html = html.replace(/<br\s*\/?>/gi, ' <br> ');
    const words = html.trim().split(/\s+/);
    
    heading.innerHTML = '';
    let delayCounter = 0;
    
    words.forEach((word, i) => {
      if (word.toLowerCase() === '<br>') {
        heading.appendChild(document.createElement('br'));
      } else {
        const span = document.createElement('span');
        span.className = 'split-word reveal';
        const needsSpace = (i < words.length - 1) && (words[i+1].toLowerCase() !== '<br>');
        span.innerHTML = word + (needsSpace ? '&nbsp;' : '');
        span.style.transitionDelay = `${delayCounter * 0.1}s`;
        heading.appendChild(span);
        delayCounter++;
      }
    });
  });
}

/* ===== NEW FEATURES ===== */

// 9. Smooth Scroll (1) - Lenis-style
function initSmoothScroll() {
  let currentScroll = window.scrollY;
  let targetScroll = window.scrollY;
  let isScrolling = false;

  window.addEventListener('wheel', (e) => {
    e.preventDefault();
    targetScroll += e.deltaY * 0.8;
    targetScroll = Math.max(0, Math.min(targetScroll, document.body.scrollHeight - window.innerHeight));
    if (!isScrolling) {
      isScrolling = true;
      smoothScrollLoop();
    }
  }, { passive: false });

  function smoothScrollLoop() {
    currentScroll += (targetScroll - currentScroll) * 0.1;
    
    if (Math.abs(targetScroll - currentScroll) < 0.5) {
      currentScroll = targetScroll;
      isScrolling = false;
    }
    
    window.scrollTo(0, currentScroll);
    
    if (isScrolling) {
      requestAnimationFrame(smoothScrollLoop);
    }
  }

  // Handle anchor clicks with smooth scroll
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', (e) => {
      const href = anchor.getAttribute('href');
      if (href === '#') return;
      e.preventDefault();
      const target = document.querySelector(href);
      if (target) {
        targetScroll = target.offsetTop - 80;
        if (!isScrolling) {
          isScrolling = true;
          smoothScrollLoop();
        }
      }
    });
  });
}

// 10. Back to Top (7)
function initBackToTop() {
  const btn = document.getElementById('back-to-top');
  if (!btn) return;

  window.addEventListener('scroll', () => {
    btn.classList.toggle('visible', window.scrollY > 500);
  });

  btn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
}

// 11. Theme Toggle (8)
function initThemeToggle() {
  const toggle = document.getElementById('theme-toggle');
  if (!toggle) return;
  
  const savedTheme = localStorage.getItem('theme') || 'dark';
  document.documentElement.setAttribute('data-theme', savedTheme);
  updateThemeIcon(savedTheme);

  toggle.addEventListener('click', () => {
    const current = document.documentElement.getAttribute('data-theme');
    const next = current === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    localStorage.setItem('theme', next);
    updateThemeIcon(next);
  });
}

function updateThemeIcon(theme) {
  const icon = document.querySelector('.theme-toggle .icon');
  if (icon) {
    icon.style.transform = 'rotate(360deg)';
    setTimeout(() => {
      icon.textContent = theme === 'dark' ? '🌙' : '☀️';
      icon.style.transform = 'rotate(0deg)';
    }, 200);
  }
}

// 12. Rotating Text (3)
function initRotatingText() {
  const wrapper = document.getElementById('rotating-text');
  if (!wrapper) return;
  
  const words = wrapper.querySelectorAll('.rotating-word');
  if (words.length === 0) return;
  
  let currentIndex = 0;

  setInterval(() => {
    const current = words[currentIndex];
    current.classList.remove('active');
    current.classList.add('exit');
    
    currentIndex = (currentIndex + 1) % words.length;
    const next = words[currentIndex];
    
    setTimeout(() => {
      current.classList.remove('exit');
      next.classList.add('active');
    }, 400);
  }, 3000);
}

// 13. Testimonial Carousel (13)
function initTestimonialCarousel() {
  const track = document.getElementById('testimonial-track');
  const dotsContainer = document.getElementById('carousel-dots');
  const prevBtn = document.getElementById('carousel-prev');
  const nextBtn = document.getElementById('carousel-next');
  
  if (!track || !dotsContainer) return;
  
  const cards = track.querySelectorAll('.testimonial-card');
  if (cards.length === 0) return;
  
  let currentSlide = 0;
  let autoplayTimer;

  // Create dots
  cards.forEach((_, i) => {
    const dot = document.createElement('button');
    dot.className = `carousel-dot${i === 0 ? ' active' : ''}`;
    dot.setAttribute('aria-label', `Slide ${i + 1}`);
    dot.addEventListener('click', () => goToSlide(i));
    dotsContainer.appendChild(dot);
  });

  function goToSlide(index) {
    currentSlide = index;
    track.style.transform = `translateX(-${currentSlide * 100}%)`;
    
    dotsContainer.querySelectorAll('.carousel-dot').forEach((dot, i) => {
      dot.classList.toggle('active', i === currentSlide);
    });
    
    resetAutoplay();
  }

  function nextSlide() {
    goToSlide((currentSlide + 1) % cards.length);
  }

  function prevSlide() {
    goToSlide((currentSlide - 1 + cards.length) % cards.length);
  }

  function resetAutoplay() {
    clearInterval(autoplayTimer);
    autoplayTimer = setInterval(nextSlide, 5000);
  }

  if (prevBtn) prevBtn.addEventListener('click', prevSlide);
  if (nextBtn) nextBtn.addEventListener('click', nextSlide);

  // Start autoplay
  autoplayTimer = setInterval(nextSlide, 5000);

  // Pause on hover
  const carousel = document.getElementById('testimonial-carousel');
  if (carousel) {
    carousel.addEventListener('mouseenter', () => clearInterval(autoplayTimer));
    carousel.addEventListener('mouseleave', () => {
      autoplayTimer = setInterval(nextSlide, 5000);
    });
  }
}

// 14. Gradient Shift (12)
function initGradientShift() {
  const heroBg = document.querySelector('.hero-bg');
  if (!heroBg) return;

  document.addEventListener('mousemove', (e) => {
    const x = (e.clientX / window.innerWidth * 100).toFixed(1);
    const y = (e.clientY / window.innerHeight * 100).toFixed(1);
    heroBg.style.setProperty('--mouse-x', x + '%');
    heroBg.style.setProperty('--mouse-y', y + '%');
  });
}

// 15. Scroll Progress Bar (1)
function initProgressBar() {
  const progressBar = document.getElementById('scroll-progress');
  if (!progressBar) return;

  window.addEventListener('scroll', () => {
    const winScroll = document.body.scrollTop || document.documentElement.scrollTop;
    const height = document.documentElement.scrollHeight - document.documentElement.clientHeight;
    const scrolled = (winScroll / height) * 100;
    progressBar.style.width = scrolled + '%';
  });
}

// 16. Page Transitions (11)
function initPageTransitions() {
  const overlay = document.getElementById('page-transition');
  if (!overlay) return;

  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', (e) => {
      const href = anchor.getAttribute('href');
      if (href === '#' || href === '#contact') return; // Don't transition for small movements or contact 
      
      const target = document.querySelector(href);
      if (target) {
        e.preventDefault();
        overlay.classList.add('active');
        
        setTimeout(() => {
          // Fallback if smooth scroll is off, handled by smoothScroll loop usually
          if (window.innerWidth <= 768) {
             const targetScroll = target.offsetTop - 80;
             window.scrollTo({ top: targetScroll });
          }
          overlay.classList.remove('active');
        }, 300);
      }
    });
  });
}

// 17. Staggered Grid Reveal & Lazy Loading (8, 9)
function initAdvancedGrid() {
  const grid = document.getElementById('portfolio-grid');
  if (!grid) return;

  // Staggered Reveal
  const observer = new IntersectionObserver((entries) => {
    let delay = 0;
    entries.forEach((entry) => {
      if (entry.isIntersecting && !entry.target.classList.contains('stagger-visible')) {
        setTimeout(() => {
          entry.target.classList.add('stagger-visible');
        }, delay);
        delay += 150; // 150ms stagger
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -50px 0px' });

  // Add classes to all real cards (skip skeletons)
  grid.querySelectorAll('.portfolio-card:not(.skeleton-card)').forEach(card => {
    card.classList.add('stagger-enter');
    observer.observe(card);
    
    // Lazy loading for images inside cards
    const img = card.querySelector('img');
    if (img) {
      img.classList.add('lazy-image');
      
      // Artificial delay to show the blur effect for demo
      setTimeout(() => {
        if(img.complete) {
          img.classList.add('loaded');
        } else {
          img.addEventListener('load', () => img.classList.add('loaded'));
        }
      }, Math.random() * 500 + 500); 
    }
  });
}

// 19. Text Highlight (Phase 2)
function initTextHighlight() {
  const aboutText = document.getElementById('aboutText');
  if (!aboutText) return;
  
  aboutText.classList.add('text-highlight');
  
  window.addEventListener('scroll', () => {
    const rect = aboutText.getBoundingClientRect();
    const windowHeight = window.innerHeight;
    
    // Calculate how much of the text is visible
    let progress = 0;
    if (rect.top < windowHeight && rect.bottom > 0) {
      const totalScrollable = rect.height + windowHeight;
      const scrolled = windowHeight - rect.top;
      progress = Math.max(0, Math.min(100, (scrolled / totalScrollable) * 100));
    }
    
    // Adjust logic to fill faster
    progress = progress * 1.5; 
    if (progress > 100) progress = 100;
    
    aboutText.style.setProperty('--scroll-percent', progress + '%');
  });
}
