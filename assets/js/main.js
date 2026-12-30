/**
 * Main Application Logic for Vicky Juni Hendri Portfolio
 * "The Friendly Analyst" Design System
 */

document.addEventListener('DOMContentLoaded', () => {
  'use strict';

  // 1. Mobile Menu Toggle
  const mobileMenuBtn = document.getElementById('mobile-menu-btn');
  const mobileMenu = document.getElementById('mobile-menu');
  const mobileMenuCloseBtn = document.getElementById('mobile-menu-close');
  const mobileNavLinks = document.querySelectorAll('.mobile-nav-link');

  function openMobileMenu() {
    if (!mobileMenu) return;
    mobileMenu.classList.remove('hidden');
    document.body.style.overflow = 'hidden';
  }

  function closeMobileMenu() {
    if (!mobileMenu) return;
    mobileMenu.classList.add('hidden');
    document.body.style.overflow = '';
  }

  if (mobileMenuBtn) {
    mobileMenuBtn.addEventListener('click', openMobileMenu);
  }

  if (mobileMenuCloseBtn) {
    mobileMenuCloseBtn.addEventListener('click', closeMobileMenu);
  }

  mobileNavLinks.forEach((link) => {
    link.addEventListener('click', () => {
      closeMobileMenu();
    });
  });

  // 2. Active Navigation on Scroll (ScrollSpy)
  const sections = document.querySelectorAll('section[id], footer[id]');
  const desktopNavLinks = document.querySelectorAll('.desktop-nav-link');

  function updateActiveNavLink() {
    const scrollPos = window.scrollY + 200;

    sections.forEach((sec) => {
      const top = sec.offsetTop;
      const height = sec.offsetHeight;
      const id = sec.getAttribute('id');

      if (scrollPos >= top && scrollPos < top + height) {
        desktopNavLinks.forEach((link) => {
          if (link.getAttribute('href') === `#${id}`) {
            link.classList.add('text-amber-brand', 'font-semibold');
            link.classList.remove('text-white/80');
            link.classList.add('after:content-[\'\']', 'after:absolute', 'after:bottom-0', 'after:left-0', 'after:w-full', 'after:h-[2px]', 'after:bg-amber-brand', 'after:rounded-full');
          } else {
            link.classList.remove('text-amber-brand', 'font-semibold');
            link.classList.add('text-white/80');
            link.classList.remove('after:content-[\'\']', 'after:absolute', 'after:bottom-0', 'after:left-0', 'after:w-full', 'after:h-[2px]', 'after:bg-amber-brand', 'after:rounded-full');
          }
        });
      }
    });
  }

  window.addEventListener('scroll', updateActiveNavLink, { passive: true });
  updateActiveNavLink();

  // 3. KPI Animated Number Counters
  const kpiSection = document.getElementById('about');
  let counted = false;

  function formatCounterValue(value, isDecimal, suffix, lang) {
    const isId = lang === 'id';
    if (isDecimal) {
      const fixed = Number(value).toFixed(2);
      return (isId ? fixed.replace('.', ',') : fixed) + suffix;
    }
    const separator = isId ? '.' : ',';
    const intStr = Math.floor(value).toString().replace(/\B(?=(\d{3})+(?!\d))/g, separator);
    return intStr + suffix;
  }

  function updateCountersForLanguage(lang) {
    const activeLang = lang || (document.documentElement.lang === 'id' ? 'id' : 'en');
    document.querySelectorAll('.kpi-counter').forEach((counter) => {
      const target = parseFloat(counter.getAttribute('data-target'));
      const isDecimal = counter.getAttribute('data-decimal') === 'true';
      const suffix = counter.getAttribute('data-suffix') || '';
      counter.textContent = formatCounterValue(target, isDecimal, suffix, activeLang);
    });
  }

  function animateCounters() {
    const prefersReducedMotion =
      window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) {
      updateCountersForLanguage(document.documentElement.lang);
      return;
    }

    const counterElements = document.querySelectorAll('.kpi-counter');
    counterElements.forEach((counter) => {
      const target = parseFloat(counter.getAttribute('data-target'));
      const isDecimal = counter.getAttribute('data-decimal') === 'true';
      const suffix = counter.getAttribute('data-suffix') || '';
      const duration = 500;
      const start = 0;
      const startTime = performance.now();

      function updateCounter(currentTime) {
        const elapsed = currentTime - startTime;
        const progress = Math.min(elapsed / duration, 1);
        
        // Ease-out cubic
        const easeOut = 1 - Math.pow(1 - progress, 3);
        const currentVal = start + (target - start) * easeOut;
        const activeLang = document.documentElement.lang === 'id' ? 'id' : 'en';

        if (progress < 1) {
          counter.textContent = formatCounterValue(currentVal, isDecimal, suffix, activeLang);
          requestAnimationFrame(updateCounter);
        } else {
          counter.textContent = formatCounterValue(target, isDecimal, suffix, activeLang);
        }
      }

      requestAnimationFrame(updateCounter);
    });
  }

  updateCountersForLanguage(document.documentElement.lang);
  window.addEventListener('languageChanged', (e) => {
    updateCountersForLanguage(e && e.detail && e.detail.lang);
  });

  if (kpiSection && 'IntersectionObserver' in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && !counted) {
            counted = true;
            animateCounters();
          }
        });
      },
      { threshold: 0.25 }
    );
    observer.observe(kpiSection);
  }

  // 4. Modal System (MBG Case Study, ERP Case Study, CV Preview, Lightbox)
  const modals = document.querySelectorAll('.modal-dialog');
  const modalTriggers = document.querySelectorAll('[data-open-modal]');
  const modalCloseBtns = document.querySelectorAll('[data-close-modal]');
  let lastFocusedElement = null;

  function getFocusableElements(container) {
    return container.querySelectorAll(
      'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
    );
  }

  function openModal(modalId, triggerEl = null) {
    const modal = document.getElementById(modalId);
    if (!modal) return;
    lastFocusedElement = triggerEl || document.activeElement;
    modal.classList.remove('hidden', 'modal-enter');
    modal.classList.add('flex');
    // Force reflow so enter animation replays smoothly on each open
    void modal.offsetWidth;
    modal.classList.add('modal-enter');
    const modalPanel = modal.firstElementChild;
    if (modalPanel) {
      modalPanel.classList.remove('modal-content-enter');
      void modalPanel.offsetWidth;
      modalPanel.classList.add('modal-content-enter');
    }
    document.body.style.overflow = 'hidden';

    // Focus close button or first focusable element for accessibility
    const focusable = getFocusableElements(modal);
    if (focusable.length > 0) {
      focusable[0].focus();
    }
  }

  function closeModal(modal) {
    if (!modal) return;
    modal.classList.add('hidden');
    modal.classList.remove('flex');
    document.body.style.overflow = '';

    // Return focus to triggering element
    if (lastFocusedElement && typeof lastFocusedElement.focus === 'function') {
      lastFocusedElement.focus();
    }
  }

  modalTriggers.forEach((trigger) => {
    trigger.addEventListener('click', (e) => {
      e.preventDefault();
      const modalId = trigger.getAttribute('data-open-modal');
      openModal(modalId, trigger);
    });
  });

  modalCloseBtns.forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      const modal = btn.closest('.modal-dialog');
      closeModal(modal);
    });
  });

  modals.forEach((modal) => {
    // Close on clicking backdrop
    modal.addEventListener('click', (e) => {
      if (e.target === modal || e.target.classList.contains('modal-backdrop-clickable')) {
        closeModal(modal);
      }
    });

    // Trap focus inside open modal
    modal.addEventListener('keydown', (e) => {
      if (e.key !== 'Tab') return;
      const focusable = getFocusableElements(modal);
      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];

      if (e.shiftKey) {
        if (document.activeElement === first) {
          e.preventDefault();
          last.focus();
        }
      } else {
        if (document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    });
  });

  // Lightbox Image Preview
  const lightboxModal = document.getElementById('modal-lightbox');
  const lightboxImg = document.getElementById('lightbox-img');
  const lightboxCaption = document.getElementById('lightbox-caption');

  document.addEventListener('click', (e) => {
    const trigger = e.target.closest('[data-lightbox-src]');
    if (trigger && lightboxModal && lightboxImg) {
      e.preventDefault();
      const src = trigger.getAttribute('data-lightbox-src');
      const captionKey = trigger.getAttribute('data-lightbox-caption-i18n');
      const currentLang = document.documentElement.lang === 'id' ? 'id' : 'en';
      const dict = window.i18nManager ? window.i18nManager.getDictionary(currentLang) : null;
      const caption = (captionKey && dict && dict[captionKey]) || trigger.getAttribute('data-lightbox-caption') || '';
      lightboxImg.onerror = function () {
        if (!this.dataset.tried) {
          this.dataset.tried = '1';
          this.src = 'assets/images/certificates/' + src.split('/').pop();
        }
      };
      lightboxImg.removeAttribute('data-tried');
      lightboxImg.src = src;
      if (lightboxCaption) lightboxCaption.textContent = caption;
      openModal('modal-lightbox', trigger);
    }
  });

  // Open lightbox on Enter or Space key press if focused on trigger
  document.addEventListener('keydown', (e) => {
    if (e.key === ' ' || e.key === 'Enter') {
      const trigger = e.target.closest('[data-lightbox-src]');
      if (trigger) {
        e.preventDefault();
        trigger.click();
      }
    }
  });

  // Close modals on Escape key
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      modals.forEach((modal) => {
        if (!modal.classList.contains('hidden')) {
          closeModal(modal);
        }
      });
      closeMobileMenu();
    }
  });

  // 5. Back to Top Button
  const backToTopBtn = document.getElementById('back-to-top');
  if (backToTopBtn) {
    window.addEventListener(
      'scroll',
      () => {
        if (window.scrollY > 400) {
          backToTopBtn.classList.remove('opacity-0', 'pointer-events-none');
          backToTopBtn.classList.add('opacity-100', 'pointer-events-auto');
        } else {
          backToTopBtn.classList.add('opacity-0', 'pointer-events-none');
          backToTopBtn.classList.remove('opacity-100', 'pointer-events-auto');
        }
      },
      { passive: true }
    );

    backToTopBtn.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  // 6. Copy Email Button in Footer
  const copyEmailBtn = document.getElementById('copy-email-btn');
  if (copyEmailBtn) {
    const EMAIL_ADDRESS = 'vickyjunihendri@gmail.com';
    const labelSpan = copyEmailBtn.querySelector('[data-i18n="footer_copy_email"]');
    let resetTimer = null;

    function copyFallback(text) {
      const textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.setAttribute('readonly', '');
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      let success = false;
      try {
        success = document.execCommand('copy');
      } catch (err) {
        success = false;
      }
      document.body.removeChild(textarea);
      return success;
    }

    function showCopiedFeedback() {
      if (!labelSpan) return;
      const isIndonesian = document.documentElement.lang === 'id';
      labelSpan.textContent = isIndonesian ? 'Tersalin!' : 'Copied!';
      copyEmailBtn.classList.add('is-copied');

      if (resetTimer) clearTimeout(resetTimer);
      resetTimer = setTimeout(() => {
        const currentLang = document.documentElement.lang === 'id' ? 'id' : 'en';
        const dict = window.i18nManager ? window.i18nManager.getDictionary(currentLang) : null;
        labelSpan.textContent = (dict && dict.footer_copy_email) || (currentLang === 'id' ? 'Salin Email' : 'Copy Email');
        copyEmailBtn.classList.remove('is-copied');
        resetTimer = null;
      }, 2000);
    }

    copyEmailBtn.addEventListener('click', async () => {
      let copied = false;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        try {
          await navigator.clipboard.writeText(EMAIL_ADDRESS);
          copied = true;
        } catch (err) {
          copied = copyFallback(EMAIL_ADDRESS);
        }
      } else {
        copied = copyFallback(EMAIL_ADDRESS);
      }
      if (copied) {
        showCopiedFeedback();
      }
    });
  }

  // 7. Navbar Scroll Elevation
  const siteHeader = document.querySelector('header');

  function updateScrollUI() {
    if (siteHeader) {
      siteHeader.classList.toggle('is-scrolled', window.scrollY > 40);
    }
  }

  window.addEventListener('scroll', updateScrollUI, { passive: true });
  updateScrollUI();

  // 8. Staggered Scroll Reveal Microinteraction
  const prefersReducedMotion =
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const revealTargets = document.querySelectorAll(
    '#about .bg-forest, .project-card, #achievement > div, #experience .space-y-6 > div, #certificates .grid > *, #skills .grid > *'
  );

  revealTargets.forEach((el) => {
    el.classList.add('reveal-item');
    const parent = el.parentElement;
    if (parent) {
      const index = Array.from(parent.children).indexOf(el);
      if (index > 0 && index < 6) {
        el.style.setProperty('--reveal-delay', `${index * 70}ms`);
      }
    }
  });

  if (prefersReducedMotion || !('IntersectionObserver' in window)) {
    revealTargets.forEach((el) => el.classList.add('is-visible'));
  } else {
    const revealObserver = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -30px 0px' }
    );

    revealTargets.forEach((el) => revealObserver.observe(el));
  }

  // Open modal from URL query parameter (e.g. ?modal=modal-mbg)
  const urlParams = new URLSearchParams(window.location.search);
  const targetModal = urlParams.get('modal');
  if (targetModal) {
    setTimeout(() => {
      openModal(targetModal);
    }, 200);
  }
});
