const UI = (() => {

  function initTheme() {
    const saved = localStorage.getItem('qrio-theme');
    const pref  = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    setTheme(saved || pref);
    document.getElementById('theme-toggle').addEventListener('click', () => {
      setTheme(document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark');
    });
  }

  function setTheme(t) {
    document.documentElement.dataset.theme = t;
    localStorage.setItem('qrio-theme', t);
  }

  function initTabs() {
    const qrWrap         = document.querySelector('.qr-stage-wrap');
    const scanZone       = document.getElementById('scan-zone');
    const previewActions = document.getElementById('preview-actions');

    document.querySelectorAll('.tab').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.tab').forEach(b => b.classList.remove('active'));
        document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
        btn.classList.add('active');
        document.getElementById(`tab-${btn.dataset.tab}`)?.classList.add('active');

        if (btn.dataset.tab === 'scan') {
          qrWrap.style.display         = 'none';
          scanZone.style.display       = 'block';
          previewActions.style.display = 'none';
        } else {
          qrWrap.style.display         = '';
          scanZone.style.display       = 'none';
          previewActions.style.display = QRGen.hasQR() ? 'block' : 'none';
        }
      });
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    initTheme();
    initTabs();
    QRGen.init();
    Scanner.init();
  });

})();