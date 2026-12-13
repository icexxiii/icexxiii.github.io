// Live service indicator: asks the server every 30 s whether it is still up.
(function () {
  var badge = document.getElementById('status');
  var text = document.getElementById('statusText');
  if (!badge || !text) return;
  function set(state, label) { badge.className = 'status' + (state ? ' ' + state : ''); text.textContent = label; }
  function check() {
    var ctrl = new AbortController();
    var t = setTimeout(function () { ctrl.abort(); }, 8000);
    fetch('/?ping=' + Date.now(), { method: 'HEAD', cache: 'no-store', signal: ctrl.signal })
      .then(function (r) { set(r.ok ? '' : 'down', r.ok ? 'Service available' : 'Service unavailable'); })
      .catch(function () { set('down', navigator.onLine ? 'Service unavailable' : 'You are offline'); })
      .finally(function () { clearTimeout(t); });
  }
  setInterval(check, 30000);
  window.addEventListener('online', check);
  document.addEventListener('visibilitychange', function () { if (!document.hidden) check(); });
})();
