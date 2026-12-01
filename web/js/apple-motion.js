// APPLE DESIGN & EMIL KOWALSKI MOTION LAYER
// Critically-damped springs, scroll-depth chrome & Sonner-style toasts

(function () {
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // 0. Apple Light / Dark Theme Switcher
  const applyTheme = (theme, animate) => {
    if (animate && !prefersReducedMotion) {
      document.body.classList.add('theme-transitioning');
      setTimeout(() => document.body.classList.remove('theme-transitioning'), 360);
    }
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('2solutions_theme', theme);

    const btn = document.getElementById('themeToggleBtn');
    if (btn) {
      const icon = btn.querySelector('i');
      const label = btn.querySelector('span');
      if (theme === 'light') {
        if (icon) icon.className = 'fa-solid fa-moon';
        if (label) label.textContent = 'Oscuro';
        btn.title = 'Cambiar a fondo oscuro';
      } else {
        if (icon) icon.className = 'fa-solid fa-sun';
        if (label) label.textContent = 'Claro';
        btn.title = 'Cambiar a fondo claro';
      }
    }
  };

  const savedTheme = localStorage.getItem('2solutions_theme');
  const initialTheme = savedTheme || (window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark');
  applyTheme(initialTheme, false);

  document.addEventListener('click', (e) => {
    const toggleBtn = e.target.closest('#themeToggleBtn');
    if (toggleBtn) {
      const current = document.documentElement.getAttribute('data-theme') === 'light' ? 'light' : 'dark';
      applyTheme(current === 'light' ? 'dark' : 'light', true);
    }
  });

  // 1. Navbar scroll depth elevation
  const navbar = document.querySelector('.navbar');
  if (navbar) {
    const onScroll = () => {
      navbar.classList.toggle('scrolled', window.scrollY > 16);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  // 2. Critically-damped spring tilt on Hero Logo Box (interruptible, velocity-preserving)
  const heroCard = document.querySelector('.hero-logo-box');
  if (heroCard && !prefersReducedMotion) {
    let targetX = 0, targetY = 0;
    let currentX = 0, currentY = 0;
    let rafId = null;

    const tick = () => {
      currentX += (targetX - currentX) * 0.14;
      currentY += (targetY - currentY) * 0.14;
      heroCard.style.transform = `perspective(900px) rotateX(${currentX.toFixed(2)}deg) rotateY(${currentY.toFixed(2)}deg)`;

      if (Math.abs(targetX - currentX) > 0.02 || Math.abs(targetY - currentY) > 0.02) {
        rafId = requestAnimationFrame(tick);
      } else {
        rafId = null;
      }
    };

    heroCard.addEventListener('pointermove', (e) => {
      const rect = heroCard.getBoundingClientRect();
      const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
      targetY = nx * 4.5;
      targetX = -ny * 4.5;
      if (!rafId) rafId = requestAnimationFrame(tick);
    });

    heroCard.addEventListener('pointerleave', () => {
      targetX = 0;
      targetY = 0;
      if (!rafId) rafId = requestAnimationFrame(tick);
    });
  }

  // 3. Sonner-style non-blocking toast helper
  let toastContainer = null;
  window.showAppleToast = function (message) {
    if (!toastContainer) {
      toastContainer = document.createElement('div');
      toastContainer.className = 'apple-toast-container';
      document.body.appendChild(toastContainer);
    }

    const toast = document.createElement('div');
    toast.className = 'apple-toast';
    toast.innerHTML = `<span class="apple-toast-dot"></span><span>${message}</span>`;
    toastContainer.appendChild(toast);

    requestAnimationFrame(() => {
      requestAnimationFrame(() => toast.classList.add('visible'));
    });

    setTimeout(() => {
      toast.classList.remove('visible');
      toast.classList.add('leaving');
      setTimeout(() => toast.remove(), 260);
    }, 2600);
  };

  // Enhance add-to-quote feedback without blocking UI
  document.addEventListener('click', (e) => {
    const addBtn = e.target.closest('.btn-add-quote');
    if (addBtn) {
      const card = addBtn.closest('.product-card');
      const title = card ? card.querySelector('.product-name')?.textContent : 'Artículo';
      window.showAppleToast(`Agregado a tu cotización: ${title}`);
    }
  });
})();
