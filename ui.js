// Hiển thị kết quả + lịch sử (dùng chung cho popup và trang kết quả).

const UI = (() => {
  function el(tag, attrs = {}, ...kids) {
    const e = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) {
      if (k === "class") e.className = v;
      else if (k.startsWith("on")) e.addEventListener(k.slice(2), v);
      else e.setAttribute(k, v);
    }
    for (const k of kids) if (k != null) e.append(k);
    return e;
  }

  async function copy(text, btn) {
    try {
      await navigator.clipboard.writeText(text);
      if (!btn.dataset.label) btn.dataset.label = btn.textContent;
      btn.textContent = "Đã chép ✓";
      clearTimeout(btn._t);
      btn._t = setTimeout(() => (btn.textContent = btn.dataset.label), 2000);
    } catch (e) {
      btn.textContent = "Lỗi chép";
    }
  }

  function card(text) {
    const info = QR.classify(text);
    const actions = el("div", { class: "actions" });
    const copyBtn = el("button", { onclick: () => copy(text, copyBtn) }, "Sao chép");
    actions.append(copyBtn);
    const notes = [];
    if (info.kind === "url") {
      const risky = info.warnings.length > 0;
      actions.append(el("button", {
        class: risky ? "danger" : "primary",
        onclick: () => chrome.tabs.create({ url: info.href })
      }, risky ? "Vẫn mở liên kết" : "Mở liên kết"));
      if (risky) notes.push(el("div", { class: "msg warn" }, el("b", {}, "⚠ Cẩn thận: "),
        ...info.warnings.flatMap((w, i) => (i ? [el("br"), w] : [w]))));
    }
    if (info.kind === "blocked") {
      notes.push(el("div", { class: "msg err" },
        `Đã chặn: link dạng "${info.scheme}" có thể chạy mã độc nên không cho mở. Bạn vẫn có thể sao chép nội dung.`));
    }
    if (info.kind === "wifi") {
      const pw = info.fields[1][1];
      if (pw) {
        const b = el("button", { onclick: () => copy(pw, b) }, "Chép mật khẩu");
        actions.append(b);
      }
    }
    const domain = info.kind === "url"
      ? el("div", { class: "domain" }, "Tên miền: ", el("b", {}, info.host))
      : null;
    const body = info.fields
      ? el("dl", {}, ...info.fields.flatMap(([k, v]) => [el("dt", {}, k), el("dd", {}, v || "—")]))
      : el("pre", {}, text);
    return el("div", { class: "card" }, el("div", { class: "tag " + info.kind }, info.label), domain, body, ...notes, actions);
  }

  function showResults(container, results, emptyMsg) {
    container.replaceChildren();
    if (!results.length) {
      container.append(el("div", { class: "msg warn" }, emptyMsg || "Không tìm thấy mã QR nào trong ảnh."));
      return;
    }
    if (results.length > 1) container.append(el("div", { class: "msg" }, `Tìm thấy ${results.length} mã QR.`));
    results.forEach((r) => container.append(card(r)));
  }

  function showStatus(container, text, cls = "") {
    container.replaceChildren(el("div", { class: "msg " + cls }, text));
  }

  async function addHistory(results) {
    if (!results.length) return;
    const { history = [] } = await chrome.storage.local.get("history");
    const now = Date.now();
    const items = results.map((text) => ({ text, at: now }));
    const merged = [...items, ...history.filter((h) => !results.includes(h.text))].slice(0, 50);
    await chrome.storage.local.set({ history: merged });
  }

  async function renderHistory(container) {
    const { history = [] } = await chrome.storage.local.get("history");
    container.replaceChildren();
    if (!history.length) {
      container.append(el("div", { class: "muted" }, "Chưa có lịch sử."));
      return;
    }
    for (const h of history) {
      const row = el("div", { class: "hrow", title: "Bấm để sao chép" },
        el("span", { class: "htext" }, h.text),
        el("span", { class: "hdate" }, new Date(h.at).toLocaleString("vi-VN")));
      row.addEventListener("click", () => copy(h.text, row.querySelector(".hdate")));
      container.append(row);
    }
  }

  return { showResults, showStatus, addHistory, renderHistory };
})();
