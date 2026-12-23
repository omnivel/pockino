(() => {
  const field = () =>
      !!document.activeElement &&
      document.activeElement.matches("input:not([type=range]):not([type=file]):not([type=date])"),
    set = (on) => document.body.classList.toggle("typing", on),
    vv = window.visualViewport;
  let full = innerHeight;
  addEventListener("focusin", () => {
    if (field()) set(true);
  });
  addEventListener("focusout", () => set(false));
  const check = () => {
    const h = vv ? vv.height : innerHeight;
    full = Math.max(full, h);
    set(field() && h < full - 120);
  };
  (vv || window).addEventListener("resize", check);
})();
(function () {
  var b = document.body,
    m = document.querySelectorAll(".modal-backdrop"),
    lk = document.getElementById("lock");
  function sync() {
    b.classList.toggle(
      "modal-open",
      !!document.querySelector(".modal-backdrop.open") || !!(lk && !lk.hidden),
    );
  }
  var mo = new MutationObserver(sync);
  m.forEach(function (x) {
    mo.observe(x, { attributes: true, attributeFilter: ["class"] });
  });
  if (lk) mo.observe(lk, { attributes: true, attributeFilter: ["hidden"] });
  sync();
})();
/* Sheet ko kahin se bhi neeche swipe karke band karo (handle, title, form, ya bahar ka dim area) */
(function () {
  var mq = window.matchMedia("(max-width:760px)");
  document.querySelectorAll(".modal").forEach(function (m) {
    var g = document.createElement("div");
    g.className = "grab";
    g.setAttribute("aria-hidden", "true");
    m.insertBefore(g, m.firstChild);
  });
  document.querySelectorAll(".modal-backdrop").forEach(function (bd) {
    var sheet = bd.querySelector(".modal"),
      sy = 0,
      dy = 0,
      v = 0,
      ly = 0,
      lt = 0,
      mode = 0,
      top = false,
      busy = false,
      H = 1;
    function clean() {
      sheet.classList.remove("dragging");
      bd.classList.remove("dragging-bd");
      sheet.style.transform = "";
      sheet.style.transition = "";
      bd.style.removeProperty("--bdo");
      busy = false;
    }
    function snap() {
      sheet.classList.remove("dragging");
      bd.classList.remove("dragging-bd");
      sheet.style.transform = "";
      bd.style.removeProperty("--bdo");
    }
    function dismiss() {
      busy = true;
      sheet.classList.remove("dragging");
      bd.classList.remove("dragging-bd");
      sheet.style.transition = "transform .32s cubic-bezier(.32,.72,0,1)";
      sheet.style.transform = "translateY(100%)";
      bd.style.setProperty("--bdo", "0");
      setTimeout(function () {
        bd.classList.remove("open");
        clean();
      }, 330);
    }
    bd.addEventListener(
      "touchstart",
      function (e) {
        if (busy || !mq.matches || e.touches.length !== 1) {
          mode = 0;
          return;
        }
        sy = ly = e.touches[0].clientY;
        lt = e.timeStamp;
        dy = 0;
        v = 0;
        mode = 1;
        top = sheet.scrollTop <= 0 || e.target === bd || !!(e.target.closest && e.target.closest(".grab"));
      },
      { passive: true },
    );
    bd.addEventListener(
      "touchmove",
      function (e) {
        if (mode === 0 || mode === 3 || busy) return;
        var y = e.touches[0].clientY,
          d = y - sy;
        if (mode === 1) {
          if (Math.abs(d) < 4) return;
          if (d > 0 && top) {
            mode = 2;
            sheet.classList.add("dragging");
            bd.classList.add("dragging-bd");
            H = Math.max(1, sheet.offsetHeight);
            var a = document.activeElement;
            if (a && a !== document.body && a.blur) a.blur();
          } else {
            mode = 3;
            return;
          }
        }
        if (e.cancelable) e.preventDefault();
        dy = Math.max(0, d);
        var dt = Math.max(1, e.timeStamp - lt);
        v = 0.6 * v + 0.4 * ((y - ly) / dt);
        ly = y;
        lt = e.timeStamp;
        sheet.style.transform = "translateY(" + dy + "px)";
        bd.style.setProperty("--bdo", (1 - Math.min(1, dy / H)).toFixed(3));
      },
      { passive: false },
    );
    function end(e) {
      if (mode !== 2) {
        mode = 0;
        return;
      }
      mode = 0;
      if (e.timeStamp - lt > 90) v = 0;
      if (dy > Math.min(140, sheet.offsetHeight * 0.3) || v > 0.55) dismiss();
      else snap();
    }
    bd.addEventListener("touchend", end);
    bd.addEventListener("touchcancel", end);
  });
})();
