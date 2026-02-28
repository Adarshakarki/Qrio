const QRGen = (() => {

  let qrCode   = null;
  let logoData = null;
  let timer    = null;

  let frontId = 'qr-output';
  let backId  = 'qr-output-next';

  const state = {
    type:    'url',
    dot:     'square',
    fgColor: '#000000',
    bgColor: '#ffffff',
    gradient: false,
    grad1:   '#6366f1',
    grad2:   '#ec4899',
    enc:     'WPA',
  };

  /* Build QR data string */
  function buildData() {
    switch (state.type) {
      case 'url':      return document.getElementById('url-input').value.trim() || null;
      case 'text':     return document.getElementById('text-input').value.trim() || null;
      case 'image':    return document.getElementById('img-url').value.trim() || null;
      case 'wifi': {
        const ssid = document.getElementById('wifi-ssid').value.trim();
        if (!ssid) return null;
        return `WIFI:T:${state.enc};S:${ssid};P:${document.getElementById('wifi-pass').value};;`;
      }
      case 'vcard': {
        const first = document.getElementById('vc-first').value.trim();
        const last  = document.getElementById('vc-last').value.trim();
        if (!first && !last) return null;
        return [
          'BEGIN:VCARD', 'VERSION:3.0',
          `N:${last};${first}`,
          `FN:${(first + ' ' + last).trim()}`,
          document.getElementById('vc-phone').value.trim() ? `TEL:${document.getElementById('vc-phone').value.trim()}` : '',
          document.getElementById('vc-email').value.trim() ? `EMAIL:${document.getElementById('vc-email').value.trim()}` : '',
          document.getElementById('vc-org').value.trim()   ? `ORG:${document.getElementById('vc-org').value.trim()}` : '',
          document.getElementById('vc-url').value.trim()   ? `URL:${document.getElementById('vc-url').value.trim()}` : '',
          'END:VCARD',
        ].filter(Boolean).join('\n');
      }
      case 'location': {
        const lat = document.getElementById('loc-lat').value.trim();
        const lng = document.getElementById('loc-lng').value.trim();
        return (lat && lng) ? `geo:${lat},${lng}` : null;
      }
    }
    return null;
  }

  const DOT_MAP = { square: 'square', rounded: 'rounded', dots: 'dots', classy: 'classy', 'extra-rounded': 'extra-rounded' };

  function buildOptions(data) {
    const fgColor    = state.gradient ? state.grad1 : state.fgColor;
    const dotOptions = state.gradient
      ? { type: DOT_MAP[state.dot], gradient: { type: 'linear', rotation: 45, colorStops: [{ offset: 0, color: state.grad1 }, { offset: 1, color: state.grad2 }] } }
      : { type: DOT_MAP[state.dot], color: state.fgColor };

    return {
      width: 1000, height: 1000,
      ...(data ? { data } : {}),
      dotsOptions:          dotOptions,
      backgroundOptions:    { color: state.bgColor },
      cornersSquareOptions: { type: 'square', color: fgColor },
      cornersDotOptions:    { type: 'square', color: fgColor },
      qrOptions:            { errorCorrectionLevel: logoData ? 'H' : 'M' },
      imageOptions:         { crossOrigin: 'anonymous', margin: 8 },
      ...(logoData ? { image: logoData } : {}),
    };
  }

  function showOutput(hasData) {
    document.getElementById('qr-placeholder').style.display    = hasData ? 'none'  : 'flex';
    document.getElementById('preview-actions').style.display   = hasData ? 'block' : 'none';
    if (!hasData) {
      document.getElementById(frontId).innerHTML = '';
      document.getElementById(backId).innerHTML  = '';
      qrCode = null;
    }
  }

  /* Double-buffer crossfade */
  function renderInto(data, fast) {
    if (typeof QRCodeStyling === 'undefined') {
      console.error('QRCodeStyling not loaded — check CDN/internet.');
      return;
    }

    const front = document.getElementById(frontId);
    const back  = document.getElementById(backId);
    const ms    = fast ? 80 : 240;

    back.innerHTML = '';

    try {
      const newQR = new QRCodeStyling(buildOptions(data));
      qrCode = newQR;
      newQR.append(back);

      requestAnimationFrame(() => {
        back.style.transition  = `opacity ${ms}ms ease`;
        front.style.transition = `opacity ${ms}ms ease`;
        back.style.opacity     = '1';
        front.style.opacity    = '0';

        setTimeout(() => {
          front.innerHTML    = '';
          front.style.opacity    = '0';
          front.style.transition = '';
          back.style.transition  = '';
          [frontId, backId] = [backId, frontId];
        }, ms + 20);
      });
    } catch (err) {
      console.error('QR render error:', err);
      showOutput(false);
    }
  }

  function render() {
    const data = buildData();
    if (!data) { showOutput(false); return; }
    showOutput(true);
    renderInto(data, false);
  }

  function updateColors() {
    const data = buildData();
    if (!data) return;
    if (!qrCode) { render(); return; }
    renderInto(data, true);
  }

  function scheduleRender() {
    clearTimeout(timer);
    timer = setTimeout(render, 260);
  }

  /* Hex ↔ swatch sync */
  function isValidHex(h) { return /^[0-9a-fA-F]{6}$/.test(h); }

  function syncColorPair(swatchId, hexId, stateKey) {
    const swatch = document.getElementById(swatchId);
    const hexIn  = document.getElementById(hexId);
    if (!swatch || !hexIn) return;

    swatch.addEventListener('input', () => {
      hexIn.value     = swatch.value.slice(1).toUpperCase();
      state[stateKey] = swatch.value;
      updateColors();
    });

    hexIn.addEventListener('input', () => {
      const raw = hexIn.value.replace(/[^0-9a-fA-F]/g, '').slice(0, 6);
      hexIn.value = raw.toUpperCase();
      if (isValidHex(raw)) {
        swatch.value    = '#' + raw;
        state[stateKey] = '#' + raw;
        clearTimeout(timer);
        timer = setTimeout(updateColors, 120);
      }
    });

    hexIn.addEventListener('blur', () => {
      if (hexIn.value.length > 0 && hexIn.value.length < 6) {
        const padded    = hexIn.value.padEnd(6, '0');
        hexIn.value     = padded.toUpperCase();
        swatch.value    = '#' + padded;
        state[stateKey] = '#' + padded;
        updateColors();
      }
    });
  }
  function init() {
    // Type pills
    document.querySelectorAll('.type-pill[data-type]').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.type-pill[data-type]').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        state.type = btn.dataset.type;
        document.querySelectorAll('.form-section').forEach(s => s.classList.remove('active'));
        document.getElementById(`form-${state.type}`)?.classList.add('active');
        scheduleRender();
      });
    });

    // WiFi encryption
    document.querySelectorAll('.type-pill[data-enc]').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.type-pill[data-enc]').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        state.enc = btn.dataset.enc;
        scheduleRender();
      });
    });

    // Dot styles
    document.querySelectorAll('.dot-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.dot-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        state.dot = btn.dataset.dot;
        render();
      });
    });

    // Color pairs
    syncColorPair('fg-color', 'fg-hex-input', 'fgColor');
    syncColorPair('bg-color', 'bg-hex-input', 'bgColor');
    syncColorPair('grad-1',   'grad-1-hex',   'grad1');
    syncColorPair('grad-2',   'grad-2-hex',   'grad2');

    // Gradient toggle
    document.getElementById('use-gradient').addEventListener('change', (e) => {
      state.gradient = e.target.checked;
      document.getElementById('gradient-fields').classList.toggle('open', state.gradient);
      updateColors();
    });

    // Logo upload
    const logoInput       = document.getElementById('logo-input');
    const logoLabel       = document.getElementById('logo-label');
    const logoPreviewWrap = document.getElementById('logo-preview-wrap');
    const logoPreviewImg  = document.getElementById('logo-preview-img');
    const logoRemove      = document.getElementById('logo-remove');

    /* Crop to square + round corners, returns a data URL */
    function processLogo(src) {
      return new Promise((resolve) => {
        const img = new Image();
        img.onload = () => {
          const size   = Math.min(img.width, img.height);
          const radius = size * 0.18; // ~18% corner radius
          const canvas = document.createElement('canvas');
          canvas.width  = size;
          canvas.height = size;
          const ctx = canvas.getContext('2d');
          const sx  = (img.width  - size) / 2;
          const sy  = (img.height - size) / 2;

          // Clip to rounded square
          ctx.beginPath();
          ctx.moveTo(radius, 0);
          ctx.lineTo(size - radius, 0);
          ctx.quadraticCurveTo(size, 0, size, radius);
          ctx.lineTo(size, size - radius);
          ctx.quadraticCurveTo(size, size, size - radius, size);
          ctx.lineTo(radius, size);
          ctx.quadraticCurveTo(0, size, 0, size - radius);
          ctx.lineTo(0, radius);
          ctx.quadraticCurveTo(0, 0, radius, 0);
          ctx.closePath();
          ctx.clip();

          ctx.drawImage(img, sx, sy, size, size, 0, 0, size, size);
          resolve(canvas.toDataURL('image/png'));
        };
        img.src = src;
      });
    }

    document.getElementById('logo-upload-btn').addEventListener('click', () => logoInput.click());

    logoInput.addEventListener('change', () => {
      const file = logoInput.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = async (e) => {
        const processed = await processLogo(e.target.result);
        logoData = processed;
        logoPreviewImg.src = processed;
        logoPreviewWrap.style.display = 'block';
        logoLabel.textContent = file.name.length > 18 ? file.name.slice(0, 15) + '…' : file.name;
        render();
      };
      reader.readAsDataURL(file);
    });

    logoRemove.addEventListener('click', (e) => {
      e.stopPropagation();
      logoData = null;
      logoInput.value = '';
      logoLabel.textContent = 'Upload image';
      logoPreviewWrap.style.display = 'none';
      logoPreviewImg.src = '';
      render();
    });

    // All text inputs
    document.querySelectorAll('.field-input').forEach(el => {
      el.addEventListener('input', scheduleRender);
    });

    // Download
    document.getElementById('btn-download-png').addEventListener('click', () => {
      if (qrCode) {
        qrCode.download({ name: 'qrio-code', extension: 'png' });
      }
    });

    // Geolocation
    const locBtn = document.getElementById('use-location-btn');
    if (locBtn) {
      locBtn.addEventListener('click', () => {
        if (!navigator.geolocation) { alert('Geolocation not supported.'); return; }
        const orig = locBtn.innerHTML;
        locBtn.textContent = 'Detecting…'; locBtn.disabled = true;
        navigator.geolocation.getCurrentPosition(
          (pos) => {
            document.getElementById('loc-lat').value = pos.coords.latitude.toFixed(6);
            document.getElementById('loc-lng').value = pos.coords.longitude.toFixed(6);
            locBtn.innerHTML = orig; locBtn.disabled = false;
            scheduleRender();
          },
          () => { locBtn.innerHTML = orig; locBtn.disabled = false; alert('Could not get location.'); }
        );
      });
    }
  }

  return { init, hasQR: () => qrCode !== null };

})();