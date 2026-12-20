'use strict';
const q = s => document.querySelector(s);
const help = q('#help');
const install = q('#install');
let pendingInstall = null;
let lang = 'en';
const requested = new URLSearchParams(location.search).get('lang');
try { lang = requested || localStorage.getItem('sci-app-language') || 'en'; } catch { lang = requested || 'en'; }
function applyLanguage(value) {
  lang = value === 'fr' ? 'fr' : 'en';
  document.documentElement.lang = lang === 'fr' ? 'fr-CA' : 'en-CA';
  document.querySelectorAll('[data-en][data-fr]').forEach(el => el.textContent = el.dataset[lang]);
  q('#lang').textContent = lang === 'fr' ? 'EN' : 'FR';
  q('#lang').setAttribute('aria-label', lang === 'fr' ? 'English' : 'Français');
  q('.dock').setAttribute('aria-label', lang === 'fr' ? 'Navigation de l’application' : 'App navigation');
  document.querySelectorAll('a[data-local]').forEach(a => {
    const url = new URL(a.href);
    url.searchParams.set('lang', lang);
    a.href = url.pathname + url.search;
  });
  try { localStorage.setItem('sci-app-language', lang); } catch {}
}
applyLanguage(lang);
q('#lang').addEventListener('click', () => applyLanguage(lang === 'en' ? 'fr' : 'en'));
function showHelp() { if (!help.open) help.showModal(); }
q('#install-help').addEventListener('click', showHelp);
q('#close-help').addEventListener('click', () => help.close());
window.addEventListener('beforeinstallprompt', event => { event.preventDefault(); pendingInstall = event; });
function installed() {
  const yes = window.matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  install.hidden = yes;
  q('#installed').hidden = !yes;
}
window.addEventListener('appinstalled', () => { pendingInstall = null; install.hidden = true; q('#installed').hidden = false; });
installed();
install.addEventListener('click', async () => {
  if (!pendingInstall) { showHelp(); return; }
  const event = pendingInstall;
  pendingInstall = null;
  try { await event.prompt(); await event.userChoice; } catch { showHelp(); }
});
function updateConnection() { q('#offline').hidden = navigator.onLine; }
window.addEventListener('online', updateConnection);
window.addEventListener('offline', updateConnection);
updateConnection();
if ('serviceWorker' in navigator) navigator.serviceWorker.register('/app/sw.js', {scope:'/app/'}).catch(error => console.warn('App offline shell unavailable:', error));
