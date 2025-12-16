// script.js - tabs, copy-to-clipboard, theme toggle (persist)

document.addEventListener('DOMContentLoaded', () => {
  // Tab behavior
  const tabs = document.querySelectorAll('[role="tab"]');
  const sections = document.querySelectorAll('.framework-section');

  function activateTab(tab) {
    tabs.forEach(t => {
      t.classList.remove('active');
      t.setAttribute('aria-selected', 'false');
    });
    sections.forEach(s => s.hidden = true);

    tab.classList.add('active');
    tab.setAttribute('aria-selected', 'true');
    const id = tab.getAttribute('aria-controls');
    const panel = document.getElementById(id);
    if (panel) {
      panel.hidden = false;
      // Move focus to heading for screen-readers
      const heading = panel.querySelector('h2, h3');
      if (heading) heading.setAttribute('tabindex','-1'), heading.focus();
    }
  }

  tabs.forEach(tab => {
    tab.addEventListener('click', () => activateTab(tab));
    tab.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
        e.preventDefault();
        const arr = Array.from(tabs);
        const idx = arr.indexOf(tab);
        const next = arr[(idx + (e.key === 'ArrowRight' ? 1 : -1) + arr.length) % arr.length];
        next.focus();
        activateTab(next);
      }
    });
  });

  // Initialize first tab
  const initial = document.querySelector('[role="tab"].active') || document.querySelector('[role="tab"]');
  if (initial) activateTab(initial);

  // Copy code
  document.querySelectorAll('.copy-btn').forEach(btn => {
    btn.addEventListener('click', async () => {
      const target = btn.dataset.target;
      const pre = document.querySelector(target);
      if (!pre) return;
      const text = pre.innerText.trim();
      try {
        await navigator.clipboard.writeText(text);
        flash(btn, 'Copiado');
      } catch (err) {
        // fallback
        const ta = document.createElement('textarea');
        ta.value = text;
        document.body.appendChild(ta);
        ta.select();
        try { document.execCommand('copy'); flash(btn, 'Copiado'); } 
        catch { flash(btn, 'Error'); }
        ta.remove();
      }
    });
  });

  function flash(btn, msg) {
    const original = btn.innerHTML;
    btn.innerHTML = `<i class="bi bi-check-circle"></i> ${msg}`;
    btn.disabled = true;
    setTimeout(() => { btn.innerHTML = original; btn.disabled = false; }, 1100);
  }

  // Theme toggle (light/dark) persisted
  const themeToggle = document.getElementById('theme-toggle');
  const root = document.documentElement;
  const body = document.body;

  function applyTheme(theme){
    body.setAttribute('data-theme', theme);
    if (theme === 'dark') {
      themeToggle.innerHTML = '<i class="bi bi-sun-fill"></i>';
      themeToggle.setAttribute('aria-pressed','true');
    } else {
      themeToggle.innerHTML = '<i class="bi bi-moon-stars"></i>';
      themeToggle.setAttribute('aria-pressed','false');
    }
    localStorage.setItem('site-theme', theme);
  }

  // init theme from storage or prefers-color-scheme
  const stored = localStorage.getItem('site-theme');
  const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
  applyTheme(stored || (prefersDark ? 'dark' : 'light'));

  themeToggle.addEventListener('click', () => {
    const current = body.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
    applyTheme(current === 'dark' ? 'light' : 'dark');
  });

  // small enhancement: smooth scroll to main when clicking "Explorar" indicators
  document.querySelectorAll('.scroll-indicator').forEach(el => {
    el.addEventListener('click', () => {
      document.getElementById('main').scrollIntoView({behavior:'smooth', block:'start'});
    });
  });
});