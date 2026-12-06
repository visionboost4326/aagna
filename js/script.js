/**
 * Aagna Beauty Care & Salon — Interactive Scripts
 * Pure Vanilla JavaScript (ES6+)
 */

(function () {
  'use strict';

  const WHATSAPP_NUMBER = '918511153551';

  /* ------------------------------------------------------------------------
     DOM References
     ------------------------------------------------------------------------ */
  const header = document.getElementById('site-header');
  const scrollProgress = document.getElementById('scroll-progress');
  const backToTopBtn = document.getElementById('back-to-top');

  const navToggle = document.getElementById('nav-toggle');
  const mobileDrawer = document.getElementById('mobile-drawer');
  const drawerLinks = document.querySelectorAll('.mobile-drawer__link, .mobile-drawer__cta');
  const navLinks = document.querySelectorAll('.nav-link');
  const sections = document.querySelectorAll('main section[id]');

  const serviceSelectLinks = document.querySelectorAll('[data-service-select]');
  const serviceSelectEl = document.getElementById('service');

  const filterBtns = document.querySelectorAll('.gallery-filter-btn');
  const galleryItems = document.querySelectorAll('.gallery-item');

  const lightbox = document.getElementById('lightbox');
  const lightboxImg = document.getElementById('lightbox-img');
  const lightboxTitle = document.getElementById('lightbox-title');
  const lightboxCounter = document.getElementById('lightbox-counter');
  const lightboxClose = document.getElementById('lightbox-close');
  const lightboxPrev = document.getElementById('lightbox-prev');
  const lightboxNext = document.getElementById('lightbox-next');

  const appointmentForm = document.getElementById('appointment-form');
  const formFeedback = document.getElementById('form-feedback');
  const dateInput = document.getElementById('preferred-date');

  /* ------------------------------------------------------------------------
     1. Scroll Progress, Sticky Navbar, Back-to-Top & Active Link Spy
     ------------------------------------------------------------------------ */
  function updateScrollState() {
    const scrollY = window.scrollY || window.pageYOffset;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const progress = docHeight > 0 ? Math.min(100, (scrollY / docHeight) * 100) : 0;

    if (scrollProgress) {
      scrollProgress.style.width = progress + '%';
    }

    if (header) {
      if (scrollY > 40) {
        header.classList.add('is-scrolled');
      } else {
        header.classList.remove('is-scrolled');
      }
    }

    if (backToTopBtn) {
      if (scrollY > 480) {
        backToTopBtn.classList.add('is-visible');
      } else {
        backToTopBtn.classList.remove('is-visible');
      }
    }

    // Active section highlight in desktop navbar
    let currentSectionId = 'home';
    const offset = 150;
    sections.forEach((sec) => {
      if (scrollY >= sec.offsetTop - offset) {
        currentSectionId = sec.getAttribute('id');
      }
    });

    navLinks.forEach((link) => {
      const target = link.getAttribute('href');
      if (target === '#' + currentSectionId) {
        link.classList.add('is-active');
      } else {
        link.classList.remove('is-active');
      }
    });
  }

  window.addEventListener('scroll', updateScrollState, { passive: true });
  updateScrollState();

  if (backToTopBtn) {
    backToTopBtn.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  /* ------------------------------------------------------------------------
     2. Mobile Navigation Drawer
     ------------------------------------------------------------------------ */
  function setMobileMenu(open) {
    if (!navToggle || !mobileDrawer || !header) return;
    navToggle.classList.toggle('is-active', open);
    navToggle.setAttribute('aria-expanded', String(open));
    mobileDrawer.classList.toggle('is-open', open);
    mobileDrawer.setAttribute('aria-hidden', String(!open));
    header.classList.toggle('menu-open', open);
    document.body.classList.toggle('no-scroll', open);
  }

  if (navToggle) {
    navToggle.addEventListener('click', () => {
      const isOpen = navToggle.classList.contains('is-active');
      setMobileMenu(!isOpen);
    });
  }

  drawerLinks.forEach((link) => {
    link.addEventListener('click', () => setMobileMenu(false));
  });

  /* ------------------------------------------------------------------------
     3. Smooth Anchor Scrolling & Service Pre-Selection
     ------------------------------------------------------------------------ */
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', function (e) {
      const targetId = this.getAttribute('href');
      if (!targetId || targetId === '#') return;
      const targetEl = document.querySelector(targetId);
      if (!targetEl) return;

      e.preventDefault();
      const headerHeight = header ? header.offsetHeight : 76;
      const topPos = targetEl.getBoundingClientRect().top + window.scrollY - headerHeight + 4;
      window.scrollTo({ top: Math.max(0, topPos), behavior: 'smooth' });
    });
  });

  serviceSelectLinks.forEach((trigger) => {
    trigger.addEventListener('click', () => {
      const chosenService = trigger.getAttribute('data-service-select');
      if (serviceSelectEl && chosenService) {
        serviceSelectEl.value = chosenService;
        clearFieldError(serviceSelectEl);
      }
    });
  });

  /* ------------------------------------------------------------------------
     4. Scroll Reveal Animations (IntersectionObserver)
     ------------------------------------------------------------------------ */
  const revealElements = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && revealElements.length > 0) {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-revealed');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    );

    revealElements.forEach((el) => revealObserver.observe(el));
  } else {
    revealElements.forEach((el) => el.classList.add('is-revealed'));
  }

  /* ------------------------------------------------------------------------
     5. Gallery Filter & Lightbox Modal
     ------------------------------------------------------------------------ */
  let visibleGalleryItems = Array.from(galleryItems);
  let activeLightboxIndex = 0;

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const category = btn.getAttribute('data-filter');

      filterBtns.forEach((b) => {
        b.classList.remove('is-active');
        b.setAttribute('aria-pressed', 'false');
      });
      btn.classList.add('is-active');
      btn.setAttribute('aria-pressed', 'true');

      galleryItems.forEach((item) => {
        const itemCat = item.getAttribute('data-category');
        const show = category === 'all' || itemCat === category;
        item.classList.toggle('is-hidden', !show);
      });

      visibleGalleryItems = Array.from(galleryItems).filter(
        (item) => !item.classList.contains('is-hidden')
      );
    });
  });

  function renderLightboxImage(index) {
    if (!visibleGalleryItems.length) return;
    activeLightboxIndex = (index + visibleGalleryItems.length) % visibleGalleryItems.length;
    const item = visibleGalleryItems[activeLightboxIndex];
    const img = item.querySelector('img');
    const title = item.getAttribute('data-caption') || (img ? img.alt : 'Aagna Beauty Care & Salon');

    if (lightboxImg && img) {
      lightboxImg.style.opacity = '0';
      lightboxImg.src = img.src;
      lightboxImg.alt = img.alt;
      lightboxImg.onload = () => {
        lightboxImg.style.opacity = '1';
      };
    }

    if (lightboxTitle) {
      lightboxTitle.textContent = title;
    }

    if (lightboxCounter) {
      lightboxCounter.textContent = `${activeLightboxIndex + 1} / ${visibleGalleryItems.length}`;
    }
  }

  function openLightbox(item) {
    visibleGalleryItems = Array.from(galleryItems).filter(
      (el) => !el.classList.contains('is-hidden')
    );
    const idx = visibleGalleryItems.indexOf(item);
    if (idx === -1 || !lightbox) return;

    renderLightboxImage(idx);
    lightbox.classList.add('is-open');
    lightbox.setAttribute('aria-hidden', 'false');
    document.body.classList.add('no-scroll');
    if (lightboxClose) lightboxClose.focus();
  }

  function closeLightbox() {
    if (!lightbox) return;
    lightbox.classList.remove('is-open');
    lightbox.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('no-scroll');
  }

  galleryItems.forEach((item) => {
    item.addEventListener('click', () => openLightbox(item));
    item.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openLightbox(item);
      }
    });
  });

  if (lightboxClose) lightboxClose.addEventListener('click', closeLightbox);
  if (lightboxPrev) {
    lightboxPrev.addEventListener('click', () => renderLightboxImage(activeLightboxIndex - 1));
  }
  if (lightboxNext) {
    lightboxNext.addEventListener('click', () => renderLightboxImage(activeLightboxIndex + 1));
  }

  if (lightbox) {
    lightbox.addEventListener('click', (e) => {
      if (e.target === lightbox) {
        closeLightbox();
      }
    });
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (lightbox && lightbox.classList.contains('is-open')) {
        closeLightbox();
      } else if (mobileDrawer && mobileDrawer.classList.contains('is-open')) {
        setMobileMenu(false);
      }
    }

    if (lightbox && lightbox.classList.contains('is-open')) {
      if (e.key === 'ArrowLeft') renderLightboxImage(activeLightboxIndex - 1);
      if (e.key === 'ArrowRight') renderLightboxImage(activeLightboxIndex + 1);
    }
  });

  /* ------------------------------------------------------------------------
     6. Appointment Inquiry Form Validation & WhatsApp Submission
     ------------------------------------------------------------------------ */
  if (dateInput) {
    const today = new Date();
    const yyyy = today.getFullYear();
    const mm = String(today.getMonth() + 1).padStart(2, '0');
    const dd = String(today.getDate()).padStart(2, '0');
    dateInput.setAttribute('min', `${yyyy}-${mm}-${dd}`);
  }

  function setFieldError(input, message) {
    const group = input.closest('.form-group');
    const errorEl = group ? group.querySelector('.form-error') : null;
    input.classList.add('is-invalid');
    if (errorEl) errorEl.textContent = message;
  }

  function clearFieldError(input) {
    const group = input.closest('.form-group');
    const errorEl = group ? group.querySelector('.form-error') : null;
    input.classList.remove('is-invalid');
    if (errorEl) errorEl.textContent = '';
  }

  function showFormFeedback(type, htmlMessage) {
    if (!formFeedback) return;
    formFeedback.className = `form-feedback is-visible form-feedback--${type}`;
    formFeedback.innerHTML = htmlMessage;
  }

  if (appointmentForm) {
    const fullNameEl = document.getElementById('full-name');
    const phoneEl = document.getElementById('phone-number');
    const messageEl = document.getElementById('message');

    [fullNameEl, phoneEl, serviceSelectEl, dateInput].forEach((field) => {
      if (!field) return;
      field.addEventListener('input', () => clearFieldError(field));
      field.addEventListener('change', () => clearFieldError(field));
    });

    appointmentForm.addEventListener('submit', (e) => {
      e.preventDefault();
      let isValid = true;

      const fullName = fullNameEl ? fullNameEl.value.trim() : '';
      const rawPhone = phoneEl ? phoneEl.value.trim() : '';
      const digitsOnly = rawPhone.replace(/\D/g, '');
      const selectedService = serviceSelectEl ? serviceSelectEl.value.trim() : '';
      const preferredDate = dateInput ? dateInput.value.trim() : '';
      const notes = messageEl ? messageEl.value.trim() : '';

      if (fullName.length < 2) {
        setFieldError(fullNameEl, 'Please enter your full name.');
        isValid = false;
      } else {
        clearFieldError(fullNameEl);
      }

      if (digitsOnly.length < 10 || digitsOnly.length > 15) {
        setFieldError(phoneEl, 'Please enter a valid 10-digit phone number.');
        isValid = false;
      } else {
        clearFieldError(phoneEl);
      }

      if (!selectedService) {
        setFieldError(serviceSelectEl, 'Please select a service.');
        isValid = false;
      } else {
        clearFieldError(serviceSelectEl);
      }

      if (!preferredDate) {
        setFieldError(dateInput, 'Please choose a preferred date.');
        isValid = false;
      } else {
        clearFieldError(dateInput);
      }

      if (!isValid) {
        showFormFeedback(
          'error',
          'Please complete all required fields highlighted above before submitting your inquiry.'
        );
        return;
      }

      const formattedDate = new Date(preferredDate + 'T00:00:00').toLocaleDateString('en-IN', {
        weekday: 'short',
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      });

      const lines = [
        'Hello Aagna Beauty Care & Salon,',
        'I would like to submit an appointment inquiry:',
        '',
        `*Name:* ${fullName}`,
        `*Phone:* ${rawPhone}`,
        `*Service:* ${selectedService}`,
        `*Preferred Date:* ${formattedDate}`,
      ];

      if (notes) {
        lines.push(`*Message:* ${notes}`);
      }

      lines.push('', 'Please let me know your available time slots. Thank you!');

      const whatsappUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
        lines.join('\n')
      )}`;

      window.open(whatsappUrl, '_blank', 'noopener,noreferrer');

      showFormFeedback(
        'info',
        `Your appointment inquiry has been prepared in WhatsApp. Please send the pre-filled message to our team to check slot availability—your booking is confirmed once our salon responds. <br><a href="${whatsappUrl}" target="_blank" rel="noopener noreferrer" style="text-decoration: underline; font-weight: 500; color: #A6834B;">Open WhatsApp again if it didn't launch &rarr;</a>`
      );
    });
  }
})();
