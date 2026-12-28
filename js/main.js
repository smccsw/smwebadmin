(function () {
  'use strict';

  var reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Clear the retired colour choice without affecting cookie preferences.
  try { localStorage.removeItem('theme'); } catch (e) {}

  // Hero fade-in on load
  function initHero() {
    if (document.querySelector('.hero-content')) {
      requestAnimationFrame(function () {
        requestAnimationFrame(function () {
          document.body.classList.add('hero-loaded');
        });
      });
    }
  }
  initHero();

  // Play the existing scroll preview only when it is visible.
  var preview = document.getElementById('case-study-video');
  var previewToggle = document.querySelector('.case-study__preview-toggle');
  if (preview && previewToggle) {
    var previewPaused = reducedMotion;
    function syncPreview() { previewToggle.textContent = preview.paused ? 'Play preview' : 'Pause preview'; }
    function playPreview() {
      if (!preview.src) preview.src = preview.dataset.src;
      preview.play().catch(syncPreview);
    }
    preview.addEventListener('play', syncPreview);
    preview.addEventListener('pause', syncPreview);
    preview.addEventListener('error', function () {
      previewToggle.hidden = true;
      preview.parentElement.classList.add('mockup-screen--fallback');
    });
    previewToggle.hidden = false;
    previewToggle.addEventListener('click', function () {
      if (preview.paused) { previewPaused = false; playPreview(); }
      else { previewPaused = true; preview.pause(); }
    });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting && !previewPaused) playPreview();
          else preview.pause();
        });
      }, {threshold: 0.15}).observe(preview);
    }
  }

  // Scroll-linked: fade hero shapes when scrolled past hero
  var hero = document.querySelector('.hero');
  if (hero && !reducedMotion) {
    var heroHeight = hero.offsetHeight;
    function updateScrollState() {
      if (window.scrollY > heroHeight * 0.4) {
        document.body.classList.add('scroll-past-hero');
      } else {
        document.body.classList.remove('scroll-past-hero');
      }
    }
    window.addEventListener('scroll', updateScrollState, { passive: true });
    updateScrollState();
  }

  // Mouse-follow: spotlight + parallax on hero shapes
  var spotlight = document.querySelector('.hero-spotlight');
  if ((spotlight || hero) && !reducedMotion) {
    hero.addEventListener('mousemove', function (e) {
      var rect = hero.getBoundingClientRect();
      var x = (e.clientX - rect.left) / rect.width;
      var y = (e.clientY - rect.top) / rect.height;
      var mx = x * 2 - 1;
      var my = y * 2 - 1;
      hero.style.setProperty('--mx', mx);
      hero.style.setProperty('--my', my);
      if (spotlight) {
        spotlight.style.setProperty('--spotlight-x', (x * 100) + '%');
        spotlight.style.setProperty('--spotlight-y', (y * 100) + '%');
      }
    });
    hero.addEventListener('mouseleave', function () {
      hero.style.setProperty('--mx', '0');
      hero.style.setProperty('--my', '0');
      if (spotlight) {
        spotlight.style.setProperty('--spotlight-x', '50%');
        spotlight.style.setProperty('--spotlight-y', '50%');
      }
    });
  }

  // Hamburger: toggle mobile nav
  var navToggle = document.querySelector('.nav-toggle');
  var mainNav = document.getElementById('main-nav');
  if (navToggle && mainNav) {
    navToggle.addEventListener('click', function (e) {
      e.stopPropagation();
      var open = document.body.classList.toggle('nav-open');
      navToggle.setAttribute('aria-expanded', open);
      navToggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    });
    mainNav.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () {
        document.body.classList.remove('nav-open');
        navToggle.setAttribute('aria-expanded', 'false');
        navToggle.setAttribute('aria-label', 'Open menu');
      });
    });
    document.addEventListener('click', function (e) {
      if (!document.body.classList.contains('nav-open')) return;
      var t = e.target;
      if (mainNav.contains(t) || navToggle.contains(t)) return;
      document.body.classList.remove('nav-open');
      navToggle.setAttribute('aria-expanded', 'false');
      navToggle.setAttribute('aria-label', 'Open menu');
    });
  }

  // Smooth scroll for anchor links
  document.querySelectorAll('a[href^="#"]').forEach(function (anchor) {
    anchor.addEventListener('click', function (e) {
      var id = this.getAttribute('href');
      if (id === '#') return;
      var target = document.querySelector(id);
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });

  // Contact details obfuscation (injected at runtime)
  var contactsHost = document.getElementById('contact-links');
  if (contactsHost) {
    var emailUser = 'hello';
    var emailDomain = 'smwebadmin.com';
    var emailAddress = emailUser + '@' + emailDomain;
    var telE164 = '+44' + '7624428679';
    var phoneHref = 'tel:' + telE164;
    var whatsappHref = 'https://wa.me/' + '447624428679';
    var phoneLabel =
      'Call ' + ('07624' + ' ' + '428679') + ', international ' + telE164;

    var iconPhone = '<i class="fa-solid fa-phone" aria-hidden="true"></i>';
    var iconMail = '<i class="fa-solid fa-envelope" aria-hidden="true"></i>';
    var iconWhatsApp = '<i class="fa-brands fa-whatsapp" aria-hidden="true"></i>';

    contactsHost.innerHTML =
      '<a class="contact-links__btn" href="' + phoneHref + '" aria-label="' + phoneLabel + '">' + iconPhone + '</a>' +
      '<a class="contact-links__btn" href="mailto:' + emailAddress + '" aria-label="Email ' + emailAddress + '">' + iconMail + '</a>' +
      '<a class="contact-links__btn" href="' + whatsappHref + '" target="_blank" rel="noopener noreferrer" aria-label="Message SM Web Admin on WhatsApp (opens WhatsApp in a new tab)">' + iconWhatsApp + '</a>';
  }
})();
