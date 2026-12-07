// Chế độ giao diện: Tự động (theo hệ điều hành) → Tối → Sáng. Lưu trong chrome.storage.local.
(() => {
  const MODES = ["auto", "dark", "light"];
  const ICON = { auto: "🌓", dark: "🌙", light: "☀️" };
  const NAME = { auto: "Tự động theo hệ thống", dark: "Tối", light: "Sáng" };
  const media = matchMedia("(prefers-color-scheme: dark)");
  let mode = "auto";

  function apply() {
    const dark = mode === "dark" || (mode === "auto" && media.matches);
    document.documentElement.dataset.theme = dark ? "dark" : "light";
    const btn = document.getElementById("themeBtn");
    if (btn) {
      btn.textContent = ICON[mode];
      btn.title = "Giao diện: " + NAME[mode] + " (bấm để đổi)";
      btn.setAttribute("aria-label", btn.title);
    }
  }

  apply(); // áp dụng ngay theo hệ thống để tránh nháy màn hình
  chrome.storage.local.get("theme").then(({ theme }) => {
    if (MODES.includes(theme)) mode = theme;
    apply();
  });
  media.addEventListener("change", apply);
  chrome.storage.onChanged.addListener((ch, area) => {
    if (area === "local" && ch.theme && MODES.includes(ch.theme.newValue)) {
      mode = ch.theme.newValue;
      apply();
    }
  });
  document.addEventListener("DOMContentLoaded", () => {
    apply();
    document.getElementById("themeBtn")?.addEventListener("click", () => {
      mode = MODES[(MODES.indexOf(mode) + 1) % MODES.length];
      chrome.storage.local.set({ theme: mode });
      apply();
    });
  });
})();
