const resultsBox = document.getElementById("results");
const preview = document.getElementById("preview");

function show(url) {
  preview.src = url;
  preview.style.display = "block";
}

// Giải mã một nguồn; trả về {results, url} hoặc null nếu không đọc được ảnh.
async function attempt(getBitmap) {
  try {
    const bmp = await getBitmap();
    const results = await QR.decode(bmp);
    return { results, bmp };
  } catch (e) {
    return null;
  }
}

async function loadBitmap(src) {
  const res = await fetch(src);
  if (!res.ok) throw new Error("HTTP " + res.status);
  return createImageBitmap(await res.blob());
}

(async () => {
  const { pendingJob: job } = await chrome.storage.session.get("pendingJob");
  await chrome.storage.session.remove("pendingJob");
  if (!job) {
    UI.showStatus(resultsBox, "Không có ảnh nào để quét.", "warn");
    return;
  }
  UI.showStatus(resultsBox, "Đang quét…");

  // Danh sách cách thử theo thứ tự ưu tiên.
  const tries = [];
  if (job.type === "region") {
    tries.push({ get: () => QR.crop(job.screenshot, job.rect) });
  }
  if (job.type === "image") {
    if (job.src) tries.push({ get: () => loadBitmap(job.src), original: true });
    if (job.rect && job.screenshot)
      tries.push({ get: () => QR.crop(job.screenshot, job.rect),
                   note: "Không đọc được ảnh gốc (có thể do offline), đã quét vùng ảnh trên màn hình." });
  }
  if (job.screenshot && job.type !== "region")
    tries.push({ get: () => loadBitmap(job.screenshot),
                 note: job.type === "image" ? "Đã quét cả màn hình tab thay cho ảnh gốc." : "" });

  let firstReadable = null, found = null;
  for (const t of tries) {
    const r = await attempt(t.get);
    if (!r) continue;
    if (!firstReadable) firstReadable = { ...r, t };
    if (r.results.length) { found = { ...r, t }; break; }
  }

  const pick = found || firstReadable;
  if (!pick) {
    UI.showStatus(resultsBox, "Không đọc được ảnh này.", "err");
    return;
  }
  show(await QR.toObjectURL(pick.bmp));
  UI.showResults(resultsBox, pick.results,
    job.type === "region" ? "Không tìm thấy mã QR trong vùng đã chọn. Thử kéo khung sát mã hơn." : undefined);
  if (found && found.t.note) {
    const n = document.createElement("div");
    n.className = "msg";
    n.textContent = found.t.note;
    resultsBox.prepend(n);
  }
  await UI.addHistory(pick.results);
})();

// Esc đóng cửa sổ kết quả
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") window.close();
});
