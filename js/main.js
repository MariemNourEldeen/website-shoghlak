/* Shoghlak - global app logic for navbar/theme + seed */

(function(){
  const d = document;

  function $(sel){ return d.querySelector(sel); }
  function $all(sel){ return Array.from(d.querySelectorAll(sel)); }

  function navTemplate({ user }){
    const isLoggedIn = !!user;
    const name = user?.name || '';
    const avatar = (name || 'U').trim().slice(0,1).toUpperCase();

    const left = `
      <div class="navLeft">
        <a href="/index.html" class="brand" data-nav="home" aria-label="Shoghlak home">
          <div class="logo" aria-hidden="true">S</div>
          <div class="brandText">
            <b>Shoghlak</b>
            <span>Jobs & Learning</span>
          </div>
        </a>
        <nav class="navLinks" aria-label="Main navigation">
          <a href="/index.html" data-route="home">Home</a>
          <a href="/jobs.html" data-route="jobs">Jobs</a>
          <a href="/courses.html" data-route="courses">Courses</a>
          <a href="/profile.html" data-route="profile">Profile</a>
        </nav>
      </div>
    `;

    const right = isLoggedIn ? `
      <div class="navRight">
        <div class="pill" title="Signed in">
          <div class="pillAvatar" aria-hidden="true">${escapeHtml(avatar)}</div>
          <div style="display:flex; flex-direction:column;">
            <span style="font-weight:950; line-height:1.1;">${escapeHtml(name)}</span>
            <span class="small" style="margin-top:2px;">Logged in</span>
          </div>
        </div>
        <button class="btn btn--danger" type="button" data-action="logout">Logout</button>
      </div>
    ` : `
      <div class="navRight">
        <button class="btn" type="button" data-nav="auth" data-action="signin">Sign In</button>
        <button class="btn btn--primary" type="button" data-nav="auth" data-action="register">Register</button>
      </div>
    `;

    return `<div class="container navbar">${left}${right}</div>`;
  }

  function escapeHtml(str){
    return String(str).replace(/[&<>"']/g, m => ({'&':'&amp;','<':'<','>':'>','"':'"',"'":'&#039;'}[m]));
  }

  function currentRoute(){
    const p = (location.pathname || '/').toLowerCase();
    if (p.endsWith('jobs.html')) return 'jobs';
    if (p.endsWith('courses.html')) return 'courses';
    if (p.endsWith('profile.html')) return 'profile';
    return 'home';
  }

  function setActiveLink(route){
    const header = $('#site-header');
    if (!header) return;
    $all('[data-route]',).forEach(()=>{});
    const links = header.querySelectorAll('[data-route]');
    links.forEach(a => {
      const r = a.getAttribute('data-route');
      a.classList.toggle('is-active', r === route);
    });
  }

  function applyTheme(theme){
    const root = d.documentElement;
    root.setAttribute('data-theme', theme);
    const icon = $('#themeIcon');
    const label = $('#themeLabel');
    if (icon && label){
      if (theme === 'light'){
        icon.textContent = '☀️';
        label.textContent = 'Light';
      } else {
        icon.textContent = '🌙';
        label.textContent = 'Dark';
      }
    }
  }

  function initThemeToggle(){
    const btn = $('#themeToggle');
    if (!btn) return;

    const stored = localStorage.getItem('shoghlak_theme');
    const prefersLight = window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches;
    const theme = stored || (prefersLight ? 'light' : 'dark');
    applyTheme(theme);

    btn.addEventListener('click', () => {
      const current = d.documentElement.getAttribute('data-theme') || 'dark';
      const next = current === 'dark' ? 'light' : 'dark';
      localStorage.setItem('shoghlak_theme', next);
      applyTheme(next);
    });
  }

  function initNavbar(){
    const header = $('#site-header');
    if (!header) return;

    const user = window.ShoghlakStorage?.getCurrentUser?.() || null;
    const html = navTemplate({ user });
    header.innerHTML = html;

    // active link
    setActiveLink(currentRoute());

    header.addEventListener('click', (e) => {
      const target = e.target;
      if (!(target instanceof HTMLElement)) return;

      const logoutBtn = target.closest('[data-action="logout"]');
      if (logoutBtn){
        window.ShoghlakStorage.logout();
        location.href = '/index.html';
      }

      const auth = target.closest('[data-nav="auth"]');
      if (auth){
        const action = target.getAttribute('data-action');
        const mode = action === 'register' ? 'register' : 'signin';
        location.href = '/auth.html?mode=' + encodeURIComponent(mode);
      }

      const routeLink = target.closest('[data-route]');
      if (routeLink){
        // allow navigation normally
      }
    });
  }

  function wireLandingActions(){
    $all('[data-nav]').forEach(btn => {
      btn.addEventListener('click', () => {
        const nav = btn.getAttribute('data-nav');
        if (nav === 'jobs') location.href = '/jobs.html';
        if (nav === 'courses') location.href = '/courses.html';
        if (nav === 'auth') location.href = '/auth.html';
      });
    });
  }

  function guardProtectedPages(){
    const isProtected = ['jobs.html','courses.html','profile.html'].includes(location.pathname.split('/').pop());
    if (!isProtected) return;
    const user = window.ShoghlakStorage?.getCurrentUser?.();
    if (!user && location.pathname.endsWith('profile.html')){
      location.href = '/auth.html?mode=signin&redirect=profile';
    }
  }

  // Initialize
  document.addEventListener('DOMContentLoaded', () => {
    window.ShoghlakStorage?.ensureSeeded?.();
    initNavbar();
    initThemeToggle();
    wireLandingActions();
    guardProtectedPages();

    const year = $('#year');
    if (year) year.textContent = String(new Date().getFullYear());
  });
})();

