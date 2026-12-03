/* Theme: runs in <head> before the stylesheets paint, so there is no flash of the wrong theme.
   A classic script (not a module) because the CSP allows no inline scripts and modules run too late.
   Mode is 'system' (default), 'light' or 'dark'. Only an explicit choice is saved, in localStorage 'theme'. */
(function () {
  var KEY = 'theme';
  var root = document.documentElement;
  var mq = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;
  var mode = 'system';
  try { var saved = localStorage.getItem(KEY); if (saved === 'light' || saved === 'dark') mode = saved; } catch (e) { /* storage blocked */ }

  function apply() {
    root.setAttribute('data-theme', mode === 'system' ? (mq && mq.matches ? 'dark' : 'light') : mode);
    root.setAttribute('data-theme-mode', mode);
  }
  apply();
  if (mq) {
    var onChange = function () { if (mode === 'system') apply(); };
    if (mq.addEventListener) mq.addEventListener('change', onChange); else if (mq.addListener) mq.addListener(onChange);
  }

  window.mysirenTheme = {
    get: function () { return mode; },
    set: function (m) {
      mode = m === 'light' || m === 'dark' ? m : 'system';
      try { if (mode === 'system') localStorage.removeItem(KEY); else localStorage.setItem(KEY, mode); } catch (e) { /* storage blocked */ }
      apply();
    },
  };
})();
