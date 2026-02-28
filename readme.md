# Qrio
<div align= "center";>
  <img src="assets/logo.jpg" alt="Oneshelf" width="100" height="100">
</div>
A free, open-source QR code generator with a liquid glass Apple-style UI. No backend, no sign-up, no ads and everything runs in the browser.

**[Try it out](https://adarshakarki.github.io/Qrio/)**
---

## Features

**Generate**
- 6 QR types - URL, plain text, WiFi credentials, vCard contact, image URL, geo location
- 5 dot shapes - square, rounded, dots, classy, extra-rounded
- Custom foreground and background colors with live hex input
- Linear gradient mode across QR dots
- Center logo -  upload any image, error correction auto-bumps to H
- Download as 1000×1000 PNG

**Scan**
- Upload or drag & drop any QR image to decode it instantly
- Works entirely client-side, no data leaves your device

---

## Dependencies

All loaded from CDN, no npm install required.

| Library | Version | Purpose |
|---|---|---|
| [qr-code-styling](https://github.com/kozakdenys/qr-code-styling) | 1.6.0 | QR generation with custom dot styles |
| [jsQR](https://github.com/cozmo/jsQR) | 1.4.0 | QR decoding from image |
| [Outfit](https://fonts.google.com/specimen/Outfit) | - | UI font |

---

## Screenshots
**1. Qr Generations**
![qrgenlight](assets/screenshots/qrgenlight.png)
![qrgeneratedark](assets/screenshots/qrgendark.png)

---

*a. Styles*

i. Square
![Square](assets/screenshots/qrgendark.png)
ii. Rounded
![Rounded](assets/screenshots/squircle.png)
iii. Dots
![Dots](assets/screenshots/dots.png)
iv. Classy
![Classy](assets/screenshots/diamonds.png)
v. Extra Rounded
![Extra Rounded](assets/screenshots/circle.png)

![qrgeneratelightdots](assets/screenshots/dots.png)


---

*b. Types*

i. Url
![Url](assets/screenshots/qrgendark.png)
ii. Text
![Text](assets/screenshots/text.png)
iii. Wi-fi
![Wifi](assets/screenshots/wifi.png)
iv. Vcard
![Vcard](assets/screenshots/vcard.png)
v. Image
![Image](assets/screenshots/image.png)
Vi. Location
![Location](assets/screenshots/location.png)

---

**2. Qr Scan**
![qrscanlight](assets/screenshots/scanlight.png)
![qrscandark](assets/screenshots/scandark.png)