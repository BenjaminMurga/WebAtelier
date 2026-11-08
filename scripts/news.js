/**
 * WebAtelier - Novedades: tema y navegación móvil
 *
 * Réplica acotada de scripts/landing.js para una página sin escenario 3D, sin
 * auditor en vivo, sin playground y sin bloques de instalación. Mantiene la
 * misma lógica, los mismos atributos y los mismos selectores que landing.js
 * para que la cabecera y el drawer se comporten igual que en index.html.
 *
 * El tema vive en el atributo [data-theme] del elemento raíz y no se persiste,
 * igual que en landing.js.
 */

document.addEventListener('DOMContentLoaded', () => {
  // ==========================================================================
  // 1. Menú de Hamburguesa Móvil y Drawer Accesible
  // ==========================================================================
  const menuToggle = document.getElementById('menu-toggle');
  const mobileDrawer = document.getElementById('mobile-drawer');
  const mobileNavLinks = document.querySelectorAll('.mobile-nav-link');

  function openDrawer() {
    if (!menuToggle || !mobileDrawer) return;
    menuToggle.classList.add('is-active');
    menuToggle.setAttribute('aria-expanded', 'true');
    menuToggle.setAttribute('aria-label', 'Cerrar menú de navegación');
    mobileDrawer.classList.add('is-open');
    mobileDrawer.setAttribute('aria-hidden', 'false');
    document.body.classList.add('drawer-open');
  }

  function closeDrawer() {
    if (!menuToggle || !mobileDrawer) return;
    menuToggle.classList.remove('is-active');
    menuToggle.setAttribute('aria-expanded', 'false');
    menuToggle.setAttribute('aria-label', 'Abrir menú de navegación');
    mobileDrawer.classList.remove('is-open');
    mobileDrawer.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('drawer-open');
  }

  if (menuToggle && mobileDrawer) {
    menuToggle.addEventListener('click', () => {
      const isOpen = mobileDrawer.classList.contains('is-open');
      if (isOpen) {
        closeDrawer();
      } else {
        openDrawer();
      }
    });

    mobileNavLinks.forEach(link => {
      link.addEventListener('click', () => {
        closeDrawer();
      });
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && mobileDrawer.classList.contains('is-open')) {
        closeDrawer();
      }
    });
  }

  // ==========================================================================
  // 2. Selectores de Tema Cromático (Escritorio, Drawer y Botón Rápido Móvil)
  // ==========================================================================
  const themeToggles = document.querySelectorAll('[data-set-theme]');
  const mobileQuickThemeBtn = document.getElementById('mobile-theme-btn');

  function applyTheme(theme) {
    if (theme === 'auto') {
      document.documentElement.removeAttribute('data-theme');
    } else {
      document.documentElement.setAttribute('data-theme', theme);
    }
    themeToggles.forEach(b => {
      if (b.getAttribute('data-set-theme') === theme) {
        b.classList.add('active');
      } else {
        b.classList.remove('active');
      }
    });
  }

  themeToggles.forEach(btn => {
    btn.addEventListener('click', () => {
      const targetTheme = btn.getAttribute('data-set-theme');
      applyTheme(targetTheme);
    });
  });

  if (mobileQuickThemeBtn) {
    mobileQuickThemeBtn.addEventListener('click', () => {
      const currentTheme = document.documentElement.getAttribute('data-theme');
      const isSystemDark = window.matchMedia('(prefers-color-scheme: dark)').matches;

      let nextTheme = 'dark';
      if (currentTheme === 'dark' || (!currentTheme && isSystemDark)) {
        nextTheme = 'light';
      } else {
        nextTheme = 'dark';
      }
      applyTheme(nextTheme);
    });
  }

  // ==========================================================================
  // 3. Selectores de Tamaño de Fuente Ergonómico
  // ==========================================================================
  const fontToggles = document.querySelectorAll('[data-set-font]');
  fontToggles.forEach(btn => {
    btn.addEventListener('click', () => {
      const size = btn.getAttribute('data-set-font');
      if (size === 'small') {
        document.documentElement.style.fontSize = '92%';
      } else if (size === 'large') {
        document.documentElement.style.fontSize = '112%';
      } else {
        document.documentElement.style.fontSize = '';
      }
      fontToggles.forEach(b => {
        if (b.getAttribute('data-set-font') === size) {
          b.classList.add('active');
        } else {
          b.classList.remove('active');
        }
      });
    });
  });
});
