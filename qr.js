// Bộ giải mã QR dùng chung cho popup và trang kết quả.
// Thứ tự: BarcodeDetector có sẵn của Chrome (nếu HĐH hỗ trợ) -> jsQR tìm nhiều mã
// -> các lượt tăng cường cho ảnh khó (thêm viền trắng, phóng to, nhị phân hoá Otsu).
// Ý tưởng các lượt tăng cường và cảnh báo link tham khảo từ dự án QR Snip
// (https://github.com/IsaacJoel06/qr-snip, MIT, © 2026 Isaac Joel Mithran).

const QR = (() => {
  const MAX_DIM = 2400;
  const OPTS = { inversionAttempts: "attemptBoth" };

  async function toBitmap(source) {
    if (source instanceof ImageBitmap) return source;
    if (source instanceof Blob) return await createImageBitmap(source);
    if (typeof source === "string") {
      const res = await fetch(source);
      if (!res.ok) throw new Error("HTTP " + res.status);
      return await createImageBitmap(await res.blob());
    }
    throw new Error("Nguồn ảnh không hợp lệ");
  }

  // Cắt vùng từ ảnh chụp màn hình. rect tính bằng px CSS của trang,
  // vw/vh là kích thước khung nhìn để quy đổi sang px thật (DPI cao, zoom).
  async function crop(source, rect) {
    const full = await toBitmap(source);
    const sx = full.width / rect.vw;
    const sy = full.height / rect.vh;
    const x = Math.max(0, Math.round(rect.x * sx));
    const y = Math.max(0, Math.round(rect.y * sy));
    const w = Math.min(full.width - x, Math.round(rect.w * sx));
    const h = Math.min(full.height - y, Math.round(rect.h * sy));
    if (w < 4 || h < 4) throw new Error("Vùng chọn quá nhỏ");
    return await createImageBitmap(full, x, y, w, h);
  }

  async function toObjectURL(bitmap) {
    const c = new OffscreenCanvas(bitmap.width, bitmap.height);
    c.getContext("2d").drawImage(bitmap, 0, 0);
    return URL.createObjectURL(await c.convertToBlob({ type: "image/png" }));
  }

  async function tryBarcodeDetector(bitmap) {
    if (!("BarcodeDetector" in self)) return [];
    try {
      const formats = await BarcodeDetector.getSupportedFormats();
      if (!formats.includes("qr_code")) return [];
      const det = new BarcodeDetector({ formats: ["qr_code"] });
      const codes = await det.detect(bitmap);
      return codes.map((c) => c.rawValue).filter(Boolean);
    } catch (e) {
      return [];
    }
  }

  // Vẽ ảnh lên canvas nền trắng, có thể phóng/thu (scale) và thêm viền (pad = tỉ lệ cạnh).
  function render(bitmap, { scale = 1, pad = 0, smooth = true } = {}) {
    const iw = Math.max(1, Math.round(bitmap.width * scale));
    const ih = Math.max(1, Math.round(bitmap.height * scale));
    const p = pad ? Math.max(4, Math.round(Math.max(iw, ih) * pad)) : 0;
    const w = iw + p * 2, h = ih + p * 2;
    const canvas = new OffscreenCanvas(w, h);
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, w, h);
    ctx.imageSmoothingEnabled = smooth;
    ctx.drawImage(bitmap, p, p, iw, ih);
    return { ctx, w, h };
  }

  // Lượt chính: tìm nhiều mã, mỗi lần thấy một mã thì tô trắng vùng đó rồi quét tiếp.
  function jsqrMulti(bitmap, maxDim, limit = 8) {
    const scale = Math.min(1, maxDim / Math.max(bitmap.width, bitmap.height));
    const { ctx, w, h } = render(bitmap, { scale });
    const out = [];
    for (let i = 0; i < limit; i++) {
      const data = ctx.getImageData(0, 0, w, h);
      const code = jsQR(data.data, w, h, OPTS);
      if (!code) break;
      if (code.data) out.push(code.data);
      const l = code.location;
      const pts = [l.topLeftCorner, l.topRightCorner, l.bottomRightCorner, l.bottomLeftCorner];
      const cx = pts.reduce((s, q) => s + q.x, 0) / 4;
      const cy = pts.reduce((s, q) => s + q.y, 0) / 4;
      ctx.fillStyle = "#fff";
      ctx.beginPath();
      pts.forEach((q, idx) => {
        const x = cx + (q.x - cx) * 1.15, y = cy + (q.y - cy) * 1.15;
        idx ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
      });
      ctx.closePath();
      ctx.fill();
    }
    return out;
  }

  // Chuyển xám, kéo giãn tương phản, rồi nhị phân hoá theo ngưỡng Otsu.
  function otsu(img) {
    const d = img.data, n = d.length / 4;
    const g = new Uint8Array(n);
    let min = 255, max = 0;
    for (let i = 0, p = 0; p < n; i += 4, p++) {
      const v = (d[i] * 299 + d[i + 1] * 587 + d[i + 2] * 114) / 1000 | 0;
      g[p] = v;
      if (v < min) min = v;
      if (v > max) max = v;
    }
    const range = max - min || 1;
    const hist = new Uint32Array(256);
    for (let p = 0; p < n; p++) {
      g[p] = ((g[p] - min) * 255 / range) | 0;
      hist[g[p]]++;
    }
    let sum = 0;
    for (let t = 0; t < 256; t++) sum += t * hist[t];
    let sumB = 0, wB = 0, best = 0, thr = 128;
    for (let t = 0; t < 256; t++) {
      wB += hist[t];
      if (!wB) continue;
      const wF = n - wB;
      if (!wF) break;
      sumB += t * hist[t];
      const diff = sumB / wB - (sum - sumB) / wF;
      const between = wB * wF * diff * diff;
      if (between > best) { best = between; thr = t; }
    }
    const out = new Uint8ClampedArray(d.length);
    for (let p = 0, i = 0; p < n; p++, i += 4) {
      const v = g[p] < thr ? 0 : 255;
      out[i] = out[i + 1] = out[i + 2] = v;
      out[i + 3] = 255;
    }
    return out;
  }

  // Các lượt tăng cường cho mã cắt sát mép, mã quá nhỏ, mờ hoặc tương phản thấp.
  function jsqrEnhanced(bitmap) {
    const side = Math.max(bitmap.width, bitmap.height);
    const fit = (target) => Math.min(1, target / side);
    const passes = [{ pad: 0.1, scale: fit(1600) }];
    if (side <= 700) passes.push({ pad: 0.1, scale: 2, smooth: false });
    if (side <= 450) passes.push({ pad: 0.1, scale: 3, smooth: false });
    if (side <= 700) passes.push({ pad: 0.1, scale: 2, smooth: true });
    if (side <= 300) passes.push({ pad: 0.1, scale: 4, smooth: true });   // mã nhỏ bị mờ
    if (side > 800) passes.push({ pad: 0.1, scale: fit(800) });
    if (side >= 150) passes.push({ pad: 0.1, scale: Math.min(0.5, fit(600)) }); // thu nhỏ để làm mịn nhiễu
    for (const pass of passes) {
      const { ctx, w, h } = render(bitmap, pass);
      const img = ctx.getImageData(0, 0, w, h);
      let code = jsQR(img.data, w, h, OPTS);
      if (!code || !code.data) code = jsQR(otsu(img), w, h, OPTS);
      if (code && code.data) return [code.data];
    }
    return [];
  }

  async function decode(source) {
    const bitmap = await toBitmap(source);
    let results = await tryBarcodeDetector(bitmap);
    if (!results.length) {
      for (const dim of [MAX_DIM, 1200, 700]) {
        results = jsqrMulti(bitmap, dim);
        if (results.length) break;
      }
    }
    if (!results.length) results = jsqrEnhanced(bitmap);
    return [...new Set(results)];
  }

  // ---------- Phân loại nội dung & kiểm tra an toàn link ----------

  const SHORTENERS = new Set([
    "bit.ly", "tinyurl.com", "t.co", "goo.gl", "is.gd", "buff.ly", "ow.ly", "cutt.ly",
    "rebrand.ly", "bl.ink", "shorturl.at", "tiny.cc", "clck.ru", "s.id", "v.gd", "rb.gy",
    "lnkd.in", "fb.me", "amzn.to", "ift.tt", "bit.do", "t.ly", "short.io", "qr.ae", "u.to"
  ]);
  const BLOCKED = ["javascript:", "data:", "vbscript:", "file:", "blob:"];

  function checkUrl(text) {
    const lower = text.toLowerCase();
    const bad = BLOCKED.find((p) => lower.startsWith(p));
    if (bad) return { blocked: true, scheme: bad };
    const candidate = /^www\./i.test(text) ? "https://" + text : text;
    let u;
    try { u = new URL(candidate); } catch (e) { return null; }
    if (u.protocol !== "http:" && u.protocol !== "https:") return null;
    const host = u.hostname.toLowerCase(); // new URL đã đổi tên miền quốc tế sang dạng xn--
    const warnings = [];
    if (u.protocol === "http:")
      warnings.push("Kết nối không mã hoá (http://): dữ liệu gửi đi có thể bị nghe lén.");
    if (host.split(".").some((part) => part.startsWith("xn--")))
      warnings.push(`Tên miền dùng ký tự quốc tế (${host}), có thể giả mạo một trang quen thuộc.`);
    if ([...SHORTENERS].some((s) => host === s || host.endsWith("." + s)))
      warnings.push("Link rút gọn: không biết trước sẽ dẫn tới đâu.");
    if (u.username || u.password)
      warnings.push("Link chứa ký tự @ trước tên miền, tên miền thật là: " + host);
    return { href: u.href, host, warnings };
  }

  function classify(text) {
    const t = text.trim();
    const link = checkUrl(t);
    if (link && link.blocked) return { kind: "blocked", label: "Bị chặn", scheme: link.scheme };
    if (link) return { kind: "url", label: "Liên kết", href: link.href, host: link.host, warnings: link.warnings };
    if (/^WIFI:/i.test(t)) {
      const get = (k) => {
        const m = t.match(new RegExp("[:;]" + k + ":((?:\\\\.|[^;])*)", "i"));
        return m ? m[1].replace(/\\(.)/g, "$1") : "";
      };
      return {
        kind: "wifi", label: "Wi-Fi",
        fields: [["Tên mạng", get("S")], ["Mật khẩu", get("P")], ["Bảo mật", get("T") || "Không"]]
      };
    }
    if (/^mailto:/i.test(t)) return { kind: "email", label: "Email" };
    if (/^tel:/i.test(t)) return { kind: "tel", label: "Số điện thoại" };
    if (/^smsto?:/i.test(t)) return { kind: "sms", label: "SMS" };
    if (/^BEGIN:VCARD/i.test(t)) return { kind: "vcard", label: "Danh thiếp" };
    if (/^000201/.test(t)) return { kind: "pay", label: "Mã thanh toán (VietQR/EMVCo)" };
    return { kind: "text", label: "Văn bản" };
  }

  return { decode, crop, toObjectURL, classify };
})();
