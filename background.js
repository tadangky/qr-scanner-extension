// Service worker: menu chuột phải, phím tắt chọn vùng, mở cửa sổ kết quả.

const MENU = {
  image: "scan-image",
  snip: "scan-snip",
  page: "scan-page"
};

chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.removeAll(() => {
    chrome.contextMenus.create({ id: MENU.image, title: "Quét mã QR trong ảnh này", contexts: ["image"] });
    chrome.contextMenus.create({
      id: MENU.snip, title: "Chọn vùng để quét QR…",
      contexts: ["page", "frame", "selection", "link", "image", "video"]
    });
    chrome.contextMenus.create({
      id: MENU.page, title: "Quét mã QR trên cả màn hình tab",
      contexts: ["page", "frame", "selection", "link", "video"]
    });
  });
});

// Trang mà Chrome không cho extension chèn script / chụp.
function isRestricted(url) {
  if (!url) return true;
  const u = url.toLowerCase();
  return /^(chrome|chrome-extension|edge|about|view-source|devtools|chrome-search):/.test(u) ||
    u.includes("chromewebstore.google.com") || u.includes("chrome.google.com/webstore");
}

function warnRestricted(tab) {
  chrome.notifications.create({
    type: "basic",
    iconUrl: "icons/icon128.png",
    title: "Không quét được trên trang này",
    message: "Chrome không cho extension chạy trên trang hệ thống (chrome://…) và Cửa hàng Chrome. " +
      "Hãy chụp màn hình rồi dán (Ctrl+V) vào cửa sổ của extension."
  });
  if (tab && tab.id) {
    chrome.action.setBadgeBackgroundColor({ tabId: tab.id, color: "#f59e0b" });
    chrome.action.setBadgeText({ tabId: tab.id, text: "!" });
    setTimeout(() => chrome.action.setBadgeText({ tabId: tab.id, text: "" }).catch(() => {}), 4000);
  }
}

// Chrome giới hạn ~2 lần chụp/giây, nên thử lại một lần nếu bị từ chối.
async function captureTab(windowId) {
  for (let i = 0; i < 2; i++) {
    try {
      return await chrome.tabs.captureVisibleTab(windowId, { format: "png" });
    } catch (e) {
      if (i === 0) await new Promise((r) => setTimeout(r, 600));
    }
  }
  return null;
}

function warnCaptureFailed() {
  chrome.notifications.create({
    type: "basic",
    iconUrl: "icons/icon128.png",
    title: "Không chụp được màn hình",
    message: "Chrome chưa cho chụp tab lúc này. Hãy thử lại sau giây lát."
  });
}

async function openResult(job) {
  await chrome.storage.session.set({ pendingJob: job });
  await chrome.windows.create({
    url: chrome.runtime.getURL("result.html"),
    type: "popup",
    width: 460,
    height: 660
  });
}

// ---- Kéo khung chọn vùng ----
async function startSnip(tab) {
  if (!tab || isRestricted(tab.url)) return warnRestricted(tab);
  let rect;
  try {
    await chrome.scripting.executeScript({ target: { tabId: tab.id }, files: ["snip.js"] });
    const [res] = await chrome.scripting.executeScript({
      target: { tabId: tab.id },
      func: () => window.__qrSnipStart()
    });
    rect = res && res.result;
  } catch (e) {
    console.warn("[QR] Không chèn được khung chọn:", e && e.message);
    return warnRestricted(tab); // vd. trang file:// chưa bật "Cho phép truy cập URL tệp"
  }
  if (!rect) return; // người dùng huỷ
  const screenshot = await captureTab(tab.windowId);
  if (!screenshot) return warnCaptureFailed();
  await openResult({ type: "region", screenshot, rect, at: Date.now() });
}

// ---- Tìm vị trí ảnh được bấm chuột phải (để cắt từ ảnh chụp khi offline) ----
async function findImageRect(tabId, frameId, srcUrl) {
  try {
    const [res] = await chrome.scripting.executeScript({
      target: { tabId, frameIds: [frameId || 0] },
      args: [srcUrl],
      func: (src) => {
        if (window.top !== window) return null; // ảnh trong iframe: toạ độ không khớp với tab
        const imgs = [...document.images].filter((i) => i.currentSrc === src || i.src === src);
        for (const img of imgs) {
          const r = img.getBoundingClientRect();
          const visible = r.width > 5 && r.height > 5 && r.bottom > 0 && r.right > 0 &&
            r.top < innerHeight && r.left < innerWidth;
          if (visible) {
            const x = Math.max(0, r.left), y = Math.max(0, r.top);
            return { x, y, w: Math.min(innerWidth, r.right) - x, h: Math.min(innerHeight, r.bottom) - y,
                     vw: innerWidth, vh: innerHeight };
          }
        }
        return null;
      }
    });
    return res ? res.result : null;
  } catch (e) {
    return null;
  }
}

chrome.contextMenus.onClicked.addListener(async (info, tab) => {
  if (info.menuItemId === MENU.snip) return startSnip(tab);

  if (tab && isRestricted(tab.url)) return warnRestricted(tab);
  const screenshot = await captureTab(tab ? tab.windowId : undefined);

  if (info.menuItemId === MENU.image) {
    const rect = tab ? await findImageRect(tab.id, info.frameId, info.srcUrl) : null;
    await openResult({ type: "image", src: info.srcUrl, screenshot, rect, at: Date.now() });
  } else if (info.menuItemId === MENU.page) {
    await openResult({ type: "page", screenshot, at: Date.now() });
  }
});

chrome.commands.onCommand.addListener((command, tab) => {
  if (command === "start-snip") startSnip(tab);
});

// Popup gửi yêu cầu chọn vùng (popup sẽ tự đóng khi người dùng bấm vào trang).
chrome.runtime.onMessage.addListener((msg) => {
  if (msg && msg.action === "start-snip") {
    chrome.tabs.get(msg.tabId).then(startSnip).catch(() => {});
  }
});
