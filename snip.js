// Lớp phủ kéo khung chọn vùng, được chèn vào trang khi cần.
// window.__qrSnipStart() trả về Promise: {x, y, w, h, vw, vh} (px CSS) hoặc null nếu huỷ.
(() => {
  if (window.__qrSnipStart) return;

  const CSS = `
    :host { all: initial; }
    .ov { position: fixed; inset: 0; z-index: 2147483647; cursor: crosshair;
          touch-action: none; user-select: none; background: rgba(15,23,42,.45);
          font: 14px/1.4 system-ui, "Segoe UI", Roboto, sans-serif; }
    .ov.drag { background: transparent; }
    .box { position: fixed; display: none; border: 2px solid #3b82f6; border-radius: 4px;
           box-shadow: 0 0 0 100vmax rgba(15,23,42,.45); pointer-events: none; }
    .size { position: absolute; right: 0; bottom: -24px; background: #1e293b; color: #fff;
            font-size: 11px; padding: 2px 6px; border-radius: 4px; white-space: nowrap; }
    .bar { position: fixed; top: 16px; left: 50%; transform: translateX(-50%);
           display: flex; align-items: center; gap: 10px; padding: 8px 8px 8px 14px;
           background: #1e293b; color: #fff; border-radius: 999px; cursor: default;
           box-shadow: 0 6px 24px rgba(0,0,0,.3); pointer-events: none; }
    .ov.drag .bar { opacity: 0; pointer-events: none; }
    kbd { background: #334155; border-radius: 4px; padding: 1px 6px; font: 12px ui-monospace, monospace; }
    button { all: unset; pointer-events: auto; cursor: pointer; background: #ef4444; color: #fff; padding: 12px 18px;
             border-radius: 999px; font-weight: 600; line-height: 20px; }
    button:hover { background: #dc2626; }
  `;

  window.__qrSnipStart = () => new Promise((resolve) => {
    const host = document.createElement("div");
    const root = host.attachShadow({ mode: "closed" });
    root.innerHTML = `<style>${CSS}</style>
      <div class="ov">
        <div class="bar"><span>Kéo khung quanh mã QR</span><kbd>Esc</kbd><button type="button">Huỷ</button></div>
        <div class="box"><span class="size"></span></div>
      </div>`;
    const ov = root.querySelector(".ov");
    const box = root.querySelector(".box");
    const size = root.querySelector(".size");
    document.documentElement.appendChild(host);

    let start = null, pid = null, rect = null, done = false;

    const finish = (result) => {
      if (done) return;
      done = true;
      window.removeEventListener("keydown", onKey, true);
      host.remove();
      // Đợi trang vẽ lại (bỏ lớp phủ) trước khi trả kết quả, để ảnh chụp không dính lớp phủ.
      // requestAnimationFrame bị Chrome tạm dừng khi tab bị che, nên có thêm hẹn giờ dự phòng.
      let sent = false;
      const send = () => { if (!sent) { sent = true; resolve(result); } };
      requestAnimationFrame(() => requestAnimationFrame(send));
      setTimeout(send, 120);
    };

    const onKey = (e) => {
      if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); finish(null); }
    };
    window.addEventListener("keydown", onKey, true);

    // Thanh hướng dẫn cho chuột xuyên qua (kéo khung được cả khi mã QR nằm dưới nó); chỉ nút Huỷ chặn.
    const cancel = root.querySelector("button");
    cancel.addEventListener("pointerdown", (e) => e.stopPropagation());
    cancel.addEventListener("click", (e) => { e.stopPropagation(); finish(null); });

    ov.addEventListener("pointerdown", (e) => {
      if ((e.pointerType === "mouse" && e.button !== 0) || pid !== null) return;
      e.preventDefault();
      pid = e.pointerId;
      start = { x: e.clientX, y: e.clientY };
      try { ov.setPointerCapture(pid); } catch (_) {}
      ov.classList.add("drag");
    });

    ov.addEventListener("pointermove", (e) => {
      if (e.pointerId !== pid) return;
      const x = Math.max(0, Math.min(e.clientX, innerWidth));
      const y = Math.max(0, Math.min(e.clientY, innerHeight));
      rect = { x: Math.min(start.x, x), y: Math.min(start.y, y),
               w: Math.abs(x - start.x), h: Math.abs(y - start.y) };
      Object.assign(box.style, { display: "block", left: rect.x + "px", top: rect.y + "px",
                                 width: rect.w + "px", height: rect.h + "px" });
      size.textContent = `${Math.round(rect.w)} × ${Math.round(rect.h)}`;
    });

    const end = (e) => {
      if (e.pointerId !== pid) return;
      pid = null;
      ov.classList.remove("drag");
      if (e.type === "pointercancel" || !rect || rect.w < 12 || rect.h < 12) {
        box.style.display = "none";
        rect = null;
        return; // chạm nhầm: cho chọn lại
      }
      finish({ ...rect, vw: innerWidth, vh: innerHeight });
    };
    ov.addEventListener("pointerup", end);
    ov.addEventListener("pointercancel", end);
  });
})();
