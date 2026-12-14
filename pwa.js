(function () {
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', function () {
      navigator.serviceWorker.register('./sw.js').catch(function (err) {
        console.error('Service worker non registrato:', err);
      });
    });
  }

  // Chiede al browser di non cancellare i dati salvati quando serve spazio
  if (navigator.storage && navigator.storage.persist) {
    navigator.storage.persist().catch(function () {});
  }

  var deferredPrompt = null;
  var installBtn = null;

  window.addEventListener('beforeinstallprompt', function (e) {
    e.preventDefault();
    deferredPrompt = e;
    installBtn = document.createElement('button');
    installBtn.type = 'button';
    installBtn.textContent = 'Installa app';
    installBtn.style.cssText = 'position:fixed;left:16px;bottom:16px;z-index:60;padding:10px 16px;border-radius:12px;background:#f98807;color:#0f172a;font-weight:800;font-size:13px;border:0;box-shadow:0 4px 14px rgba(0,0,0,.4)';
    installBtn.addEventListener('click', function () {
      if (!deferredPrompt) return;
      deferredPrompt.prompt();
      deferredPrompt.userChoice.then(function () {
        deferredPrompt = null;
        if (installBtn) installBtn.remove();
      });
    });
    document.body.appendChild(installBtn);
  });

  window.addEventListener('appinstalled', function () {
    if (installBtn) installBtn.remove();
  });
})();
