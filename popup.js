const $ = (id) => document.getElementById(id);
const resultsBox = $("results");
const preview = $("preview");

async function scan(source, previewUrl) {
  if (previewUrl) {
    preview.src = previewUrl;
    preview.style.display = "block";
  }
  UI.showStatus(resultsBox, "Đang quét…");
  try {
    const results = await QR.decode(source);
    UI.showResults(resultsBox, results);
    await UI.addHistory(results);
    UI.renderHistory($("history"));
  } catch (e) {
    UI.showStatus(resultsBox, "Không đọc được ảnh: " + e.message, "err");
  }
}

function scanFile(file) {
  if (!file || !file.type.startsWith("image/")) {
    UI.showStatus(resultsBox, "Vui lòng chọn một file ảnh.", "warn");
    return;
  }
  scan(file, URL.createObjectURL(file));
}

// Chọn file
const drop = $("drop");
drop.addEventListener("click", () => $("file").click());
drop.addEventListener("keydown", (e) => (e.key === "Enter" || e.key === " ") && $("file").click());
$("file").addEventListener("change", (e) => scanFile(e.target.files[0]));

// Kéo thả
["dragenter", "dragover"].forEach((ev) =>
  drop.addEventListener(ev, (e) => { e.preventDefault(); drop.classList.add("over"); }));
["dragleave", "drop"].forEach((ev) =>
  drop.addEventListener(ev, (e) => { e.preventDefault(); drop.classList.remove("over"); }));
drop.addEventListener("drop", (e) => scanFile(e.dataTransfer.files[0]));

// Dán ảnh (Ctrl+V)
document.addEventListener("paste", (e) => {
  const item = [...e.clipboardData.items].find((i) => i.type.startsWith("image/"));
  if (item) scanFile(item.getAsFile());
  else UI.showStatus(resultsBox, "Clipboard không có ảnh.", "warn");
});

// Quét màn hình tab hiện tại
$("scanTab").addEventListener("click", async () => {
  try {
    const dataUrl = await chrome.tabs.captureVisibleTab({ format: "png" });
    scan(dataUrl, dataUrl);
  } catch (e) {
    UI.showStatus(resultsBox, "Không chụp được tab này (trang hệ thống của Chrome hoặc Cửa hàng Chrome không cho phép).", "err");
  }
});

// Kéo khung chọn vùng trên trang (kết quả mở trong cửa sổ riêng)
$("snip").addEventListener("click", async () => {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (!tab) return;
  chrome.runtime.sendMessage({ action: "start-snip", tabId: tab.id });
  window.close();
});

// Lịch sử
$("clearHist").addEventListener("click", async () => {
  await chrome.storage.local.remove("history");
  UI.renderHistory($("history"));
});
UI.renderHistory($("history"));
