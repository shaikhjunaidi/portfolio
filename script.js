document.documentElement.classList.add('js-enabled');

document.addEventListener('DOMContentLoaded', () => {
  // Dynamic copyright year
  const yearEl = document.getElementById('year');
  if (yearEl) {
    yearEl.textContent = new Date().getFullYear();
  }

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isTouch = window.matchMedia('(hover: none)').matches;

  // Entrance choreography for hero lines
  if (!prefersReducedMotion) {
    const lineInners = document.querySelectorAll('.hero-title .line-inner');
    lineInners.forEach((line, index) => {
      line.animate(
        [
          { transform: 'translateY(108%)', opacity: 0 },
          { transform: 'translateY(0%)', opacity: 1 }
        ],
        {
          duration: 750,
          delay: 80 + index * 110,
          easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
          fill: 'both'
        }
      );
    });
  }

  // Mobile drawer toggle
  const menuBtn = document.getElementById('mobileMenuBtn');
  const drawer = document.getElementById('mobileDrawer');
  const closeBtn = document.getElementById('mobileDrawerClose');

  function setDrawer(open) {
    if (!drawer || !menuBtn) return;
    drawer.classList.toggle('open', open);
    drawer.setAttribute('aria-hidden', String(!open));
    menuBtn.setAttribute('aria-expanded', String(open));
    document.body.style.overflow = open ? 'hidden' : '';
  }

  if (menuBtn && drawer) {
    menuBtn.addEventListener('click', () => setDrawer(true));
    if (closeBtn) closeBtn.addEventListener('click', () => setDrawer(false));
    drawer.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => setDrawer(false));
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && drawer.classList.contains('open')) setDrawer(false);
    });
  }

  // Spotlight radial cursor tracking on cards (desktop hover only)
  if (!isTouch && !prefersReducedMotion) {
    document.querySelectorAll('.spotlight-card').forEach((card) => {
      card.addEventListener('pointermove', (e) => {
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        card.style.setProperty('--mouse-x', `${x}px`);
        card.style.setProperty('--mouse-y', `${y}px`);
      });
    });

    // Subtle magnetic pull on hero CTA pills
    document.querySelectorAll('.magnetic').forEach((btn) => {
      btn.addEventListener('pointermove', (e) => {
        const rect = btn.getBoundingClientRect();
        const dx = (e.clientX - (rect.left + rect.width / 2)) * 0.14;
        const dy = (e.clientY - (rect.top + rect.height / 2)) * 0.14;
        btn.style.transform = `translate(${dx}px, ${dy}px)`;
      });
      btn.addEventListener('pointerleave', () => {
        btn.style.transform = '';
      });
    });
  }

  // Orvante-style scroll-fill statement words
  const statementText = document.getElementById('statementText');
  if (statementText) {
    const words = statementText.textContent.trim().split(/\s+/);
    statementText.innerHTML = words.map((w) => `<span class="word">${w}</span>`).join(' ');
    const wordEls = Array.from(statementText.querySelectorAll('.word'));

    function updateStatementFill() {
      if (prefersReducedMotion) {
        wordEls.forEach((el) => el.classList.add('lit'));
        return;
      }
      const rect = statementText.getBoundingClientRect();
      const vh = window.innerHeight || 800;
      const progress = Math.min(1, Math.max(0, (vh * 0.78 - rect.top) / (rect.height + vh * 0.38)));
      const litCount = Math.round(progress * wordEls.length);
      wordEls.forEach((el, idx) => {
        el.classList.toggle('lit', idx < litCount);
      });
    }

    updateStatementFill();
    window.addEventListener('scroll', updateStatementFill, { passive: true });
    window.addEventListener('resize', updateStatementFill, { passive: true });
  }

  // IntersectionObserver for scroll reveals (only animate elements genuinely below viewport)
  const revealEls = Array.from(document.querySelectorAll('.reveal'));
  if (!prefersReducedMotion && 'IntersectionObserver' in window) {
    const vh = window.innerHeight || 900;
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.05, rootMargin: '80px 0px' }
    );

    revealEls.forEach((el) => {
      const rect = el.getBoundingClientRect();
      if (rect.top <= vh + 80) {
        el.classList.add('is-visible');
      } else {
        el.classList.add('will-animate');
        observer.observe(el);
      }
    });

    window.addEventListener('hashchange', () => {
      revealEls.forEach((el) => el.classList.add('is-visible'));
    });

    // Safety fallback so nothing ever remains hidden
    setTimeout(() => {
      revealEls.forEach((el) => el.classList.add('is-visible'));
    }, 1200);
  } else {
    revealEls.forEach((el) => el.classList.add('is-visible'));
  }

  // Interactive CivicFix filter tabs inside mockup
  const civicTabs = document.querySelectorAll('[data-civic-filter]');
  const civicRows = document.querySelectorAll('#civicList .ui-row');
  civicTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      civicTabs.forEach((t) => t.classList.remove('active'));
      tab.classList.add('active');
      const filter = tab.getAttribute('data-civic-filter');
      civicRows.forEach((row) => {
        const match = filter === 'all' || row.getAttribute('data-status') === filter;
        row.style.display = match ? 'flex' : 'none';
      });
    });
  });

  // Interactive CVForge template switcher inside mockup
  const cvTabs = document.querySelectorAll('[data-cv-theme]');
  const cvSheet = document.getElementById('cvPreviewSheet');
  cvTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      if (!cvSheet) return;
      cvTabs.forEach((t) => t.classList.remove('active'));
      tab.classList.add('active');
      cvSheet.className = `cv-sheet ${tab.getAttribute('data-cv-theme')}`;
    });
  });
});
