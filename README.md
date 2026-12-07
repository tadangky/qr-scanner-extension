# Offline QR Scanner

**English** | [Tiếng Việt](README.vi.md)

A lightweight Chrome extension (Manifest V3) that reads QR codes from images, web pages, or any area you select on screen. **Works fully offline**: no network calls, no data collection.

**Supported browsers:** Google Chrome and other Chromium-based browsers (Microsoft Edge, Brave, Cốc Cốc, Opera…).

> The extension's interface is in Vietnamese. Menu labels are quoted below with an English translation.

---

## Key features

- **Area snipping:** Press <kbd>Alt+Shift+S</kbd>, the page dims, and you drag a box around the QR code. This is the most reliable way to read small codes or codes on busy pages. Works with mouse, touch and pen (the page doesn't scroll while dragging, and buttons are at least 44px tall); cancel with <kbd>Esc</kbd> or the **Huỷ** (Cancel) button.
- **Scan your own images:** Drag and drop, pick a file, or paste from the clipboard with <kbd>Ctrl+V</kbd>.
- **Right-click scan on web images:** Choose **"Quét mã QR trong ảnh này"** (Scan QR in this image). If you're offline and the original image can't be reloaded, the extension crops that image's area from a screenshot instead.
- **Full-tab scan:** Finds every QR code currently visible on the page.
- **Multiple codes at once:** An image containing several QR codes returns all of them.
- **Multi-pass decoding for hard images:** When the first pass fails, it retries with a white quiet zone, upscaling, contrast stretching with Otsu thresholding, and noise-reducing downscaling. It uses Chrome's built-in `BarcodeDetector` when the operating system supports it, and the bundled `jsQR` library otherwise.
- **Content detection:** Links, Wi‑Fi (shows network name and password, with a copy-password button), VietQR/EMVCo payment codes, email, phone, SMS, vCard contacts, and plain text.
- **Risky link warnings:** Warns before opening links that use unencrypted `http://`, internationalized lookalike domains (`xn--…`), URL shorteners (`bit.ly`, `tinyurl.com`, `t.co`…), or an `@` that disguises the real domain.
- **Dangerous scheme blocking:** Never opens `javascript:`, `data:`, `file:`, `vbscript:` or `blob:` links.
- **No auto-open:** Links open only when you click the button. The real domain is shown in bold so lookalike sites are easier to spot.
- **Scan history:** The last 50 results are stored locally; click a row to copy it.
- **Light and dark mode:** Click the 🌓 / 🌙 / ☀️ button in the window header to choose Auto (follows your OS), Dark or Light; your choice is remembered.
- **Restricted page notice:** Shows a notification and a <kbd>!</kbd> badge when used on `chrome://` pages or the Chrome Web Store.

---

## Installation

1. Download `qr-scanner-extension.zip` and **unzip** it to a folder.
2. Open Chrome and go to `chrome://extensions/` (Edge: `edge://extensions/`).
3. Turn on **Developer mode** in the top-right corner.
4. Click **Load unpacked** and select **the folder that contains `manifest.json`**.
5. Click the puzzle-piece icon 🧩 in the toolbar and **pin** 📌 *Quét mã QR Offline*.

> **Notes:**
> - **Load unpacked** does not accept `.zip` files; you must select the unzipped folder.
> - To update: overwrite the old folder, then click the reload button ↻ on the extension's card.
> - To scan local HTML files (`file://`), open the extension's **Details** and enable **Allow access to file URLs**.

---

## Usage

| Action | Shortcut / Trigger | Description |
| :--- | :--- | :--- |
| **Snip an area** | <kbd>Alt+Shift+S</kbd>, the popup button, or right-click → **"Chọn vùng để quét QR…"** | The page dims; drag a box around the QR code. Results open in a separate window. |
| **Open the scanner** | <kbd>Alt+Shift+Q</kbd> or click the icon | Drag and drop, pick a file, or paste an image (<kbd>Ctrl+V</kbd>). |
| **Scan a web image** | Right-click an image → **"Quét mã QR trong ảnh này"** | Scans that image directly, no snipping needed. |
| **Scan the whole tab** | **"Quét cả màn hình tab"** button, or right-click → **"Quét mã QR trên cả màn hình tab"** | Finds every QR code visible on the page. |
| **Cancel snipping** | <kbd>Esc</kbd> or the **Huỷ** button | Exits snipping mode. A too-small selection (accidental tap) lets you try again. |
| **Close the result window** | <kbd>Esc</kbd> | Closes the result window after snipping or a right-click scan. |
| **Switch theme** | 🌓 / 🌙 / ☀️ button in the header | Cycles between Auto, Dark and Light. |
| **View history** | **"Lịch sử quét"** section in the popup | Click a row to copy; includes a clear-history button. |

Change shortcuts at `chrome://extensions/shortcuts`.

---

## Permissions and why they're needed

| Permission | Used for |
| :--- | :--- |
| `activeTab` | Capturing the current tab when you ask for a scan. |
| `scripting` | Showing the snipping overlay and locating the right-clicked image on the page. |
| `contextMenus` | Adding QR scan items to the right-click menu. |
| `storage` | Keeping scan history on your device and passing images to the result window. |
| `notifications` | Telling you when a page doesn't allow scanning. |
| `<all_urls>` (host) | Reloading the original image when you right-click it (including images from other domains), which gives a sharper result than a screenshot. The extension does **not** read or send page content anywhere. |

---

## Known issues

- **Very small and blurry codes** (around 2px per module and smeared) may not decode. Zoom in on the page (<kbd>Ctrl</kbd> + <kbd>+</kbd>) and snip again.
- **Browser system pages** (`chrome://`, `edge://`) and the **Chrome Web Store** don't allow extensions to run. Take a screenshot and paste it into the popup with <kbd>Ctrl+V</kbd>.
- **Images inside iframes** that can't be reloaded offline: the extension scans the whole tab instead of cropping the exact image area.
- **`BarcodeDetector`** is only built in on macOS, ChromeOS and Android. On Windows/Linux the extension uses `jsQR` (still finds multiple codes by scanning repeatedly).

---

## Privacy

- **Zero data collection:** No tracking, no analytics, nothing sent anywhere.
- **No network dependency:** All decoding happens in the browser using a bundled library (`lib/jsQR.js`).
- **Your data stays on your device:** Scan history lives in `chrome.storage.local` and can be cleared at any time. Screenshots are held only temporarily for the current session and removed right after scanning.

---

## Project structure

```text
├── manifest.json        Extension manifest (MV3)
├── background.js        Service worker: context menus, shortcuts, tab capture
├── snip.js              Snipping overlay (injected into the page on demand)
├── qr.js                Multi-pass decoder + content classification + link checks
├── ui.js                Result and history rendering
├── popup.html / .js     Window shown when you click the icon
├── result.html / .js    Result window for snipping / right-click scans
├── theme.js             Light/dark/auto theme switch
├── style.css            Styles (light/dark)
├── lib/jsQR.js          QR decoding library (Apache-2.0)
└── icons/               Icons
```

---

## Development

1. Edit the code in the project folder.
2. Go to `chrome://extensions/` and click the reload button ↻ on the extension's card.
3. Service worker errors are under the **service worker** link on the extension's card; for the popup, right-click it → **Inspect**.

---

## Credits

- [**jsQR**](https://github.com/cozmo/jsQR) by Cosmo Wolfe, Apache License 2.0 (see `lib/jsQR-LICENSE`).
- Area snipping, the enhanced decoding passes and link warnings were inspired by [**QR Snip**](https://github.com/IsaacJoel06/qr-snip) by Isaac Joel Mithran, MIT License.

Details in [THIRD_PARTY_NOTICES.txt](THIRD_PARTY_NOTICES.txt).

---

## License

Distributed under the [MIT License](LICENSE).
