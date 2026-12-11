// 站点交互脚本：深浅主题切换、复制按钮、Skills 分类筛选、移动端导航高亮
(function () {
  "use strict";

  /* ---------------------------------------------------- 主题切换 */
  var root = document.documentElement;
  var stored = null;
  try { stored = localStorage.getItem("theme"); } catch (e) { stored = null; }

  // 本站主调为浅色：默认始终浅色，只有用户显式点过切换按钮才跟随其选择。
  // 不读取系统偏好，避免在深色系统上首屏跳成深色、与既定视觉不符。
  if (stored === "dark") {
    root.classList.add("dark");
  } else {
    root.classList.remove("dark");
  }

  var toggle = document.querySelector("[data-theme-toggle]");
  function syncToggle() {
    if (!toggle) return;
    var dark = root.classList.contains("dark");
    toggle.textContent = dark ? "浅色" : "深色";
    toggle.setAttribute("aria-label", dark ? "切换到浅色主题" : "切换到深色主题");
  }
  syncToggle();

  if (toggle) {
    toggle.addEventListener("click", function () {
      var dark = root.classList.toggle("dark");
      try { localStorage.setItem("theme", dark ? "dark" : "light"); } catch (e) { /* ignore */ }
      syncToggle();
    });
  }

  /* ---------------------------------------------------- 复制按钮 */
  document.querySelectorAll("[data-copy]").forEach(function (button) {
    button.addEventListener("click", function () {
      var value = button.getAttribute("data-copy");
      var done = function () {
        var old = button.textContent;
        button.textContent = "已复制";
        button.classList.add("done");
        setTimeout(function () {
          button.textContent = old;
          button.classList.remove("done");
        }, 1600);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(value).then(done, function () {});
      } else {
        // 降级：非 HTTPS 或老浏览器
        var ta = document.createElement("textarea");
        ta.value = value;
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.select();
        try { document.execCommand("copy"); done(); } catch (e) { /* ignore */ }
        document.body.removeChild(ta);
      }
    });
  });

  /* ---------------------------------------------------- Skills 分类筛选 */
  // 可能存在多组筛选器（首页与子页各一组），逐组独立绑定
  document.querySelectorAll("[data-skill-tabs]").forEach(function (tabs) {
    var grid = tabs.parentElement
      ? tabs.parentElement.querySelector("[data-skill-grid]")
      : null;
    if (!grid) return;
    var cards = Array.prototype.slice.call(grid.querySelectorAll("[data-skill-card]"));
    tabs.addEventListener("click", function (e) {
      var btn = e.target.closest(".tab-btn");
      if (!btn) return;
      tabs.querySelectorAll(".tab-btn").forEach(function (b) { b.classList.remove("active"); });
      btn.classList.add("active");
      var cat = btn.getAttribute("data-cat");
      cards.forEach(function (card) {
        card.style.display = (cat === "all" || card.getAttribute("data-cat") === cat) ? "" : "none";
      });
    });
  });

  /* ---------------------------------------------------- 二级页面返回顶部 */
  document.querySelectorAll("[data-to-top]").forEach(function (toTop) {
    toTop.addEventListener("click", function (e) {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  });
})();
