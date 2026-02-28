const Scanner = (() => {

  function tryDecode(img, width, height) {
    const canvas = document.createElement('canvas');
    canvas.width  = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    ctx.drawImage(img, 0, 0, width, height);
    const imgData = ctx.getImageData(0, 0, width, height);
    return jsQR(imgData.data, width, height, { inversionAttempts: 'attemptBoth' });
  }

  function decodeFile(file) {
    if (!file) return;
    const resultEl = document.getElementById('scan-result');
    const textEl   = document.getElementById('scan-result-text');
    const errorEl  = document.getElementById('scan-error');
    resultEl.style.display = 'none';
    errorEl.style.display  = 'none';

    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        const sizes = [800, 600, img.width, 1200, 400];
        let code = null;

        for (const size of sizes) {
          const scale = size / Math.max(img.width, img.height);
          const w = Math.round(img.width  * scale);
          const h = Math.round(img.height * scale);
          code = tryDecode(img, w, h);
          if (code) break;
        }

        if (code) {
          const text = code.data;
          textEl.textContent     = text;
          resultEl.style.display = 'block';

          // Show Open button only for URLs
          const openBtn = document.getElementById('scan-open');
          const isURL   = /^https?:\/\/.+/i.test(text.trim());
          if (isURL) {
            openBtn.href          = text.trim();
            openBtn.style.display = 'inline-flex';
          } else {
            openBtn.style.display = 'none';
          }
        } else {
          errorEl.style.display = 'flex';
        }
      };
      img.onerror = () => { errorEl.style.display = 'flex'; };
      img.src = e.target.result;
    };
    reader.onerror = () => { errorEl.style.display = 'flex'; };
    reader.readAsDataURL(file);
  }

  function init() {
    const scanDrop  = document.getElementById('scan-drop');
    const scanInput = document.getElementById('scan-input');
    const copyBtn   = document.getElementById('scan-copy');

    scanDrop.addEventListener('click',   () => scanInput.click());
    scanInput.addEventListener('change', () => {
      if (scanInput.files[0]) decodeFile(scanInput.files[0]);
    });

    scanDrop.addEventListener('dragover', (e) => {
      e.preventDefault();
      scanDrop.classList.add('drag-over');
    });
    scanDrop.addEventListener('dragleave', () => scanDrop.classList.remove('drag-over'));
    scanDrop.addEventListener('drop', (e) => {
      e.preventDefault();
      scanDrop.classList.remove('drag-over');
      const file = e.dataTransfer.files[0];
      if (file?.type.startsWith('image/')) decodeFile(file);
    });

    copyBtn.addEventListener('click', () => {
      const text = document.getElementById('scan-result-text').textContent;
      navigator.clipboard.writeText(text).then(() => {
        copyBtn.textContent = 'Copied!';
        setTimeout(() => {
          copyBtn.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="14" height="14" x="8" y="8" rx="2" ry="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/></svg> Copy`;
        }, 1800);
      }).catch(() => {
        const ta = document.createElement('textarea');
        ta.value = text;
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
        copyBtn.textContent = 'Copied!';
        setTimeout(() => {
          copyBtn.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="14" height="14" x="8" y="8" rx="2" ry="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/></svg> Copy`;
        }, 1800);
      });
    });
  }

  return { init };
})();